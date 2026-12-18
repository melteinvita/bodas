"""Run the model checks without a database or photo decoding dependency."""
import json
from pathlib import Path
import unittest

from editor_fields import normalized

REGISTRY = {
    item["id"]: item for item in json.loads(
        (Path(__file__).parent / "registry.json").read_text(encoding="utf-8-sig"))
}


class TestFields(unittest.TestCase):
    def draft(self, **fields):
        return {"composition": "black-tie.editorial", **fields}

    def test_compositions_and_data_preservation(self):
        image = {"id": "305b8a52-c625-4188-b0aa-2e5ad041f238", "x": 20, "y": 93}
        for composition in REGISTRY:
            with self.subTest(composition=composition):
                data = self.draft(composition=composition, photos=[image], order="21", story="niñez " * 665)
                result = normalized(data, REGISTRY)
                self.assertEqual(result["photos"], [image])
                self.assertEqual(result["story"], data["story"].strip())
                self.assertEqual(result["order"], "21")

    def test_allow_incomplete(self):
        result = normalized(self.draft(partner1="", date="", time="", ceremony={"address": ""}), REGISTRY)
        self.assertEqual(result["partner1"], "")
        self.assertEqual(result["date"], "")
        self.assertEqual(result["ceremony"]["address"], "")

    def test_validation(self):
        for fields in (
            {"art": {"font": "different"}}, {"story": "a" * 4001}, {"date": "2027-02-29"},
            {"time": "25:10"}, {"timezone": "MISSING/ZONE"},
            {"ceremony": {"map": "https://a.example@b.example"}},
            {"ceremony": {"map": "javascript:alert(1)"}}, {"ceremony": {"map": "https:// bad"}},
            {"language": "zz"}, {"order": 12}, {"photos": [{"id": "external-url"}]},
        ):
            with self.subTest(fields=tuple(fields)):
                with self.assertRaises(ValueError):
                    normalized(self.draft(**fields), REGISTRY)

    def test_editorial_copy_and_translations(self):
        draft = self.draft(opening_note="Apertura", story_title="Historia", rsvp_text="Venid",
                           closing="Hasta pronto", translations={"en": {"closing": "See you"}})
        result = normalized(draft, REGISTRY)
        for key in ("opening_note", "story_title", "rsvp_text", "closing", "translations"):
            self.assertEqual(result[key], draft[key])
        with self.assertRaises(ValueError):
            normalized(self.draft(story_title="x" * 121), REGISTRY)

    def test_language_program_and_full_place(self):
        data = self.draft(
            date="2028-02-29", time="09:30",
            ceremony={"name": "Lugar ficticio", "time": "10:00", "map": "https://example.test/map"},
            itinerary=[{"time": "10:30", "label": "Llegada"}],
            translations={"en": {"greeting": "Welcome"}}, gifts="Opcional",
        )
        result = normalized(data, REGISTRY)
        for key in ("date", "time", "ceremony", "itinerary", "translations", "gifts"):
            self.assertEqual(result[key], data[key])


if __name__ == "__main__":
    unittest.main()
