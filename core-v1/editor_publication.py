"""Publish a saved editor revision and serve it to authorized guests."""
import datetime as dt
import json
from zoneinfo import ZoneInfo

from core import Conflict, Denied, REGISTRY, instant, now, stamp
from editor_fields import TEXT_LIMITS, identifier, keys, normalized


PHOTO_MAX = {
    "mediterranean-organic.keepsake": 1,
    "foto-cotidiana.moment": 4,
    "french-romance.souvenir": 1,
    "after-midnight.memory": 1,
    "blooming-garden.bloom": 2,
    "blooming-garden.petal": 1,
}
PHOTO_MIN = {"no-personal-photos": 0, "limited-photos": 1, "sufficient-photos": 2}


def wedding_start(draft):
    wall = dt.datetime.fromisoformat(draft["date"] + "T" + draft["time"])
    zone = dt.timezone.utc if draft["timezone"] == "UTC" else ZoneInfo(draft["timezone"])
    choices = set()
    for fold in (0, 1):
        candidate = wall.replace(tzinfo=zone, fold=fold).astimezone(dt.timezone.utc)
        if candidate.astimezone(zone).replace(tzinfo=None) == wall:
            choices.add(candidate)
    if len(choices) != 1:
        raise ValueError("nonexistent or ambiguous wedding time")
    return choices.pop()


def projection(draft):
    if not all(draft[key] for key in ("partner1", "partner2", "date", "time")):
        raise ValueError("missing wedding details")
    if not any(draft[key].get("name") for key in ("ceremony", "celebration")):
        raise ValueError("missing wedding venue")
    composition = draft["composition"]
    minimum = PHOTO_MIN[REGISTRY[composition]["photo_mode"]]
    maximum = PHOTO_MAX.get(composition, len(draft["photos"])) if minimum else 0
    photos = draft["photos"][:maximum]
    if len(photos) < minimum:
        raise ValueError("missing photographs")
    return {**draft, "photos": photos}, wedding_start(draft)


def _published_policy(row, draft, start):
    data = json.loads(row["data"])
    previous, expires = instant(row["start"]), instant(row["expires"])
    current = now()
    if start == previous.replace(second=0, microsecond=0):
        start = previous
    if expires <= max(start, current):
        raise ValueError("invalid expiration")
    for key in ("rsvp_close", "song_close"):
        close = instant(data[key])
        if close == previous and close > current:
            close = start
        if close > start:
            raise ValueError("invalid submission cutoff")
        data[key] = stamp(close)
    for key in ("message_unlock", "photo_open", "capsule_unlock"):
        if key in data:
            value = instant(data[key])
            if value == previous and value > current:
                value = start
            if not start <= value < expires:
                raise ValueError("invalid unlock date")
            data[key] = stamp(value)
    if not instant(data["photo_open"]) < instant(data["photo_close"]) <= expires:
        raise ValueError("invalid photo window")
    if row["composition"] != draft["composition"]:
        data.pop("art", None)
    for key in (*TEXT_LIMITS, "timezone", "language", "ceremony", "celebration", "itinerary", "translations"):
        data[key] = draft[key]
    if draft["order"] == "21":
        data["partner1"], data["partner2"] = data["partner2"], data["partner1"]
    return data, stamp(start)


def publish(core, token, wedding, envelope):
    with core.tx() as conn:
        core._auth(conn, token, wedding, ("couple",))
        keys(envelope, ("version", "revision"))
        version, revision = envelope.get("version"), envelope.get("revision")
        if type(version) is not int or version != 1 or type(revision) is not int or revision < 1:
            raise ValueError("invalid publication revision")
        saved = conn.execute("SELECT revision,data FROM editor_draft WHERE wedding=?", (wedding,)).fetchone()
        if not saved or saved["revision"] != revision:
            raise Conflict("stale draft")
        row = conn.execute("SELECT * FROM wedding WHERE id=?", (wedding,)).fetchone()
        if instant(row["expires"]) <= now():
            raise ValueError("the invitation has expired")
        existing = conn.execute("SELECT revision FROM editor_publication WHERE wedding=?", (wedding,)).fetchone()
        result = {"version": 1, "published_revision": revision}
        if existing and existing["revision"] == revision and row["published"]:
            return result
        draft, start = projection(normalized(json.loads(saved["data"]), REGISTRY))
        policy, start = _published_policy(row, draft, start)
        policy["editor_publication_revision"] = revision
        conn.execute(
            "INSERT INTO editor_publication(wedding,revision,data) VALUES(?,?,?) "
            "ON CONFLICT(wedding) DO UPDATE SET revision=excluded.revision,data=excluded.data",
            (wedding, revision, json.dumps(draft, ensure_ascii=False)),
        )
        conn.execute("DELETE FROM editor_published_photo WHERE wedding=?", (wedding,))
        for photo in draft["photos"]:
            copy = conn.execute(
                "INSERT INTO editor_published_photo(wedding,id,content) "
                "SELECT wedding,id,content FROM editor_photo WHERE wedding=? AND id=?",
                (wedding, photo["id"]),
            )
            if copy.rowcount != 1:
                raise Conflict("missing saved photo")
        conn.execute(
            "UPDATE wedding SET composition=?, data=?, start=?, published=1, modified=? WHERE id=?",
            (draft["composition"], json.dumps(policy, ensure_ascii=False), start, stamp(now()), wedding),
        )
        return result


def guest(core, token, wedding, segments):
    with core.tx() as conn:
        core._auth(conn, token, wedding, ("guest",))
        published = conn.execute(
            "SELECT revision,data FROM editor_publication WHERE wedding=?", (wedding,),
        ).fetchone()
        if not published:
            raise Denied()
        if not segments:
            row = conn.execute("SELECT start FROM wedding WHERE id=?", (wedding,)).fetchone()
            return 200, {"version": 1, "revision": published["revision"], "start": row["start"],
                         "presentation": json.loads(published["data"])}, "application/json"
        revision, photo = segments
        if revision != str(published["revision"]):
            raise Denied()
        image = conn.execute(
            "SELECT content FROM editor_published_photo WHERE wedding=? AND id=?",
            (wedding, identifier(photo)),
        ).fetchone()
        if not image:
            raise Denied()
        return 200, bytes(image["content"]), "image/jpeg"
