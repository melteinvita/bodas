"""Versioned private invitation drafts; uses the existing CORE role and transaction."""
import json
from zoneinfo import ZoneInfo

from core import Conflict, Denied, REGISTRY, instant, uid
from editor_fields import (
    LANGUAGES, TEXT_LIMITS, PLACE_LIMITS, TRANSLATABLE, MAX_DRAFT, MAX_PHOTOS,
    MAX_STORED_PHOTO, identifier, keys, normalized,
)


def catalog():
    """Publish metadata only. Backup configuration and assets stay on the preview host."""
    return [{key: entry[key] for key in ("id", "identity", "photo_mode")} for entry in REGISTRY.values()]


def initial(row):
    """Import known CORE data without rewriting legacy values or operational dates."""
    current = json.loads(row["data"])
    start = instant(row["start"])
    zone = current.get("timezone", "UTC")
    if zone != "UTC":
        start = start.astimezone(ZoneInfo(zone))
    draft = {
        **{key: current[key] for key in TEXT_LIMITS if isinstance(current.get(key), str)},
        "composition": row["composition"], "timezone": zone,
        "language": current.get("language", "es"),
        "date": start.date().isoformat(), "time": start.strftime("%H:%M"),
    }
    for section in ("ceremony", "celebration"):
        value = current.get(section)
        if isinstance(value, str):
            draft[section] = {"name": value}
        elif isinstance(value, dict):
            draft[section] = {key: value[key] for key in PLACE_LIMITS if isinstance(value.get(key), str)}
    agenda = current.get("itinerary")
    if isinstance(agenda, list):
        draft["itinerary"] = [{key: item[key] for key in ("label", "time") if isinstance(item.get(key), str)}
                              for item in agenda[:16] if isinstance(item, dict)]
    translated = current.get("translations")
    if isinstance(translated, dict):
        draft["translations"] = {
            language: {key: section[key] for key in TRANSLATABLE if isinstance(section.get(key), str)}
            for language, section in translated.items() if language in LANGUAGES and isinstance(section, dict)
        }
    # Legacy CORE did not validate nested presentation fields. Keep recoverable content
    # in the form for correction and leave the original in CORE.
    return draft


def photo_ids(conn, wedding):
    return [row["id"] for row in conn.execute(
        "SELECT id FROM editor_photo WHERE wedding=? ORDER BY created,id", (wedding,))]


def draft_row(conn, wedding):
    return conn.execute(
        "SELECT revision,data FROM editor_draft WHERE wedding=?", (wedding,)).fetchone()


def read(core, token, wedding):
    with core.tx() as conn:
        core._auth(conn, token, wedding, ("couple",))
        row = conn.execute("SELECT composition,data,start,published FROM wedding WHERE id=?",
                           (wedding,)).fetchone()
        if not row:
            raise Denied()
        draft = draft_row(conn, wedding)
        publication = conn.execute("SELECT revision FROM editor_publication WHERE wedding=?", (wedding,)).fetchone()
        return {
            "version": 1, "revision": draft["revision"] if draft else 0,
            "draft": json.loads(draft["data"]) if draft else initial(row),
            "library": photo_ids(conn, wedding), "live": bool(row["published"]),
            "published_revision": publication["revision"] if publication else None,
        }


def save(core, token, wedding, envelope):
    with core.tx() as conn:
        core._auth(conn, token, wedding, ("couple",))
        keys(envelope, ("version", "revision", "draft"))
        version, revision = envelope.get("version"), envelope.get("revision")
        if type(version) is not int or version != 1 or type(revision) is not int or revision < 0:
            raise ValueError("invalid draft revision")
        row = draft_row(conn, wedding)
        if revision != (row["revision"] if row else 0):
            raise Conflict("stale draft")
        draft = normalized(envelope.get("draft"), REGISTRY)
        encoded = json.dumps(draft, ensure_ascii=False)
        if len(encoded.encode("utf-8")) > MAX_DRAFT:
            raise ValueError("draft too large")
        library = set(photo_ids(conn, wedding))
        if any(item["id"] not in library for item in draft["photos"]):
            raise ValueError("unknown draft photo")
        revision += 1
        conn.execute(
            "INSERT INTO editor_draft(wedding,revision,data) VALUES(?,?,?) "
            "ON CONFLICT(wedding) DO UPDATE SET revision=excluded.revision,data=excluded.data",
            (wedding, revision, encoded))
        return {"version": 1, "revision": revision, "draft": draft}


def upload(core, token, wedding, data, mime):
    from media import sanitized_photo
    with core.tx() as conn:
        core._auth(conn, token, wedding, ("couple",))
        if len(photo_ids(conn, wedding)) >= MAX_PHOTOS:
            raise Conflict("draft photo limit")
        jpeg = sanitized_photo(data, mime)
        if len(jpeg) > MAX_STORED_PHOTO:
            raise ValueError("sanitized photo too large")
        photo = uid()
        conn.execute("INSERT INTO editor_photo(wedding,id,content) VALUES(?,?,?)",
                     (wedding, photo, jpeg))
        return {"id": photo}


def image(core, token, wedding, photo):
    with core.tx() as conn:
        core._auth(conn, token, wedding, ("couple",))
        row = conn.execute("SELECT content FROM editor_photo WHERE wedding=? AND id=?",
                           (wedding, identifier(photo))).fetchone()
        if not row:
            raise Denied()
        return bytes(row["content"])


def delete(core, token, wedding, photo):
    with core.tx() as conn:
        core._auth(conn, token, wedding, ("couple",))
        photo = identifier(photo)
        saved = draft_row(conn, wedding)
        if saved and any(item["id"] == photo for item in json.loads(saved["data"])["photos"]):
            raise Conflict("photo in saved draft")
        cursor = conn.execute("DELETE FROM editor_photo WHERE wedding=? AND id=?", (wedding, photo))
        if cursor.rowcount != 1:
            raise Denied()
        return {"id": photo}


def dispatch(core, method, token, wedding, segments, headers, raw):
    """Return None for unsupported paths. Existing API handles auth errors and encoding."""
    if segments == ["editor", "publish"] and method == "POST":
        from editor_publication import publish
        if len(raw) > MAX_DRAFT:
            return 413, {"error": "too_large"}, "application/json"
        if headers.get("Content-Type", "").split(";")[0] != "application/json":
            return 415, {"error": "unsupported_media_type"}, "application/json"
        return 200, publish(core, token, wedding, json.loads(raw)), "application/json"
    if segments == ["editor"]:
        if method == "GET":
            return 200, read(core, token, wedding), "application/json"
        if len(raw) > MAX_DRAFT:
            return 413, {"error": "too_large"}, "application/json"
        if headers.get("Content-Type", "").split(";")[0] != "application/json":
            return 415, {"error": "unsupported_media_type"}, "application/json"
        return 200, save(core, token, wedding, json.loads(raw)), "application/json"
    if segments == ["editor-photo"] and method == "POST":
        return 201, upload(core, token, wedding, raw, headers.get("Content-Type", "")), "application/json"
    if len(segments) == 2 and segments[0] == "editor-photo":
        if method == "GET":
            return 200, image(core, token, wedding, segments[1]), "image/jpeg"
        if headers.get("Content-Type", "").split(";")[0] != "application/json" or raw != b"{}":
            return 400, {"error": "invalid_request"}, "application/json"
        return 200, delete(core, token, wedding, segments[1]), "application/json"
    return None
