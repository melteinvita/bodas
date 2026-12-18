"""Validation for version 1 invitation drafts, independent of storage and transport."""
import datetime as dt
import re
from urllib.parse import urlsplit
from uuid import UUID
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError


LANGUAGES = ("es", "en", "val")
TEXT_LIMITS = {
    "partner1": 150, "partner2": 150, "initials": 24, "greeting": 500,
    "story": 4000, "opening_note": 300, "story_title": 120, "story_end": 300,
    "day_title": 120, "rsvp_title": 120, "rsvp_text": 500, "gift_title": 120, "closing": 300, "dress_code": 500, "transport": 1200, "lodging": 1200,
    "useful_info": 2000, "contact": 500, "gifts": 1200,
}
PLACE_LIMITS = {"name": 150, "address": 350, "details": 1200, "map": 1024, "time": 5}
TRANSLATABLE = tuple(key for key in TEXT_LIMITS if key not in ("partner1", "partner2", "initials", "contact"))
MAX_DRAFT = 65536
MAX_PHOTOS = 8
MAX_STORED_PHOTO = 2_000_000


def keys(value, allowed):
    if not isinstance(value, dict) or set(value).difference(allowed):
        raise ValueError("unexpected draft fields")
    return value


def text(value, limit):
    if not isinstance(value, str) or len(value) > limit:
        raise ValueError("invalid text")
    value.encode("utf-8", errors="strict")
    if any(ord(char) < 32 and char not in "\t\r\n" for char in value):
        raise ValueError("invalid control character")
    return value.strip()


def identifier(value):
    if not isinstance(value, str) or len(value) != 36 or str(UUID(value)) != value:
        raise ValueError("invalid identifier")
    return value


def clock(value):
    if value and not re.fullmatch(r"(?:[01][0-9]|2[0-3]):[0-5][0-9]", value):
        raise ValueError("invalid time")
    return value


def place(value):
    result = {key: text(item, PLACE_LIMITS[key]) for key, item in keys(value, PLACE_LIMITS).items()}
    if result.get("time"):
        clock(result["time"])
    if result.get("map"):
        link = result["map"]
        if any(char.isspace() for char in link) or "\\" in link:
            raise ValueError("invalid map")
        parsed = urlsplit(link)
        if parsed.scheme != "https" or not parsed.hostname or "@" in parsed.netloc:
            raise ValueError("invalid map")
        _ = parsed.port
    return result


def normalized(data, registry):
    other = ("composition", "date", "time", "timezone", "language", "order", "ceremony",
             "celebration", "itinerary", "translations", "photos")
    keys(data, (*TEXT_LIMITS, *other))
    composition = data.get("composition")
    if not isinstance(composition, str) or composition not in registry:
        raise ValueError("unknown composition")
    result = {"composition": composition}
    result.update({key: text(data.get(key, ""), limit) for key, limit in TEXT_LIMITS.items()})
    result["date"] = text(data.get("date", ""), 10)
    if result["date"] and dt.date.fromisoformat(result["date"]).isoformat() != result["date"]:
        raise ValueError("invalid date")
    result["time"] = clock(text(data.get("time", ""), 5))
    result["timezone"] = text(data.get("timezone", "UTC"), 80)
    try:
        ZoneInfo(result["timezone"]) if result["timezone"] != "UTC" else dt.timezone.utc
    except ZoneInfoNotFoundError as exc:
        raise ValueError("invalid time zone") from exc
    result["language"] = data.get("language", "es")
    result["order"] = data.get("order", "12")
    if result["language"] not in LANGUAGES or result["order"] not in ("12", "21"):
        raise ValueError("invalid language or name order")
    for section in ("ceremony", "celebration"):
        result[section] = place(data.get(section, {}))
    agenda = data.get("itinerary", [])
    if not isinstance(agenda, list) or len(agenda) > 16:
        raise ValueError("invalid itinerary")
    result["itinerary"] = []
    for item in agenda:
        keys(item, ("time", "label"))
        result["itinerary"].append({"time": clock(text(item.get("time", ""), 5)),
                                    "label": text(item.get("label", ""), 180)})
    result["translations"] = {
        language: {key: text(item, TEXT_LIMITS[key])
                   for key, item in keys(fields, TRANSLATABLE).items()}
        for language, fields in keys(data.get("translations", {}), LANGUAGES).items()
    }
    photos = data.get("photos", [])
    if not isinstance(photos, list) or len(photos) > MAX_PHOTOS:
        raise ValueError("invalid photo list")
    result["photos"] = []
    seen = set()
    for item in photos:
        keys(item, ("id", "x", "y"))
        photo = identifier(item.get("id"))
        if photo in seen:
            raise ValueError("duplicate photo")
        seen.add(photo)
        config = {"id": photo, "x": item.get("x", 50), "y": item.get("y", 50)}
        if any(type(config[key]) is not int or not 0 <= config[key] <= 100 for key in ("x", "y")):
            raise ValueError("invalid crop")
        result["photos"].append(config)
    return result
