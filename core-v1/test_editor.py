"""Fictional end-to-end editor contract tests against the actual CORE dispatcher."""
import datetime as dt
import io
import json
from pathlib import Path
import tempfile
import unittest

from api import dispatch
from core import Core, REGISTRY, now, stamp


class TestEditor(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.db = Path(self.temp.name) / "core.sqlite"
        self.core = Core(self.db)
        self.admin = self.core.bootstrap()
        self.first = self.create()
        self.second = self.create()
        self.wedding = self.first["id"]
        self.token = self.first["couple_token"]
        self.guest = self.core.invite(self.token, self.wedding, "Invitado ficticio", 2)["guest_token"]
        self.service = self.core.grant_service(self.token, self.wedding)

    def create(self):
        return self.core.wedding(self.admin, {
            "composition": "black-tie.editorial", "partner1": "Clara", "partner2": "Álex",
            "start": stamp(now() + dt.timedelta(days=30)), "timezone": "UTC", "published": True,
        })

    def call(self, method="GET", action="editor", data=None, token=None, wedding=None, mime="application/json"):
        body = data if isinstance(data, bytes) else (b"" if data is None else json.dumps(data).encode())
        headers = {"Authorization": "Bearer " + (token or self.token), "Content-Type": mime}
        path = f"/v1/weddings/{wedding or self.wedding}" + ("/" + action if action else "")
        return dispatch(self.core, method, path, headers, body)

    def save(self, data, revision=0):
        return self.call("POST", data={"version": 1, "revision": revision, "draft": data})

    def test_round_trip_all_compositions_and_core_regression(self):
        live = self.call(token=self.guest, action="")[1]
        brief = {"partner1": "", "partner2": "Àlex", "story": "é" * 4000, "order": "21",
                 "translations": {"val": {"greeting": "Benvinguts"}}}
        for revision, composition in enumerate(REGISTRY):
            brief["composition"] = composition
            response = self.save(brief, revision)
            self.assertEqual(response[0], 200, composition)
            self.assertEqual(response[1]["draft"]["story"], brief["story"])
            self.assertEqual(response[1]["revision"], revision + 1)
        self.core = Core(self.db)
        recovered = self.call()[1]
        self.assertEqual(recovered["revision"], 21)
        self.assertEqual(recovered["draft"]["partner1"], "")
        self.assertEqual(recovered["draft"]["translations"], brief["translations"])
        after = self.call(token=self.guest, action="")[1]
        for field in ("published", "composition", "data", "features", "invitation"):
            self.assertEqual(after[field], live[field])

    def test_tenant_roles_conflict_and_no_publication(self):
        for token in (self.guest, self.admin, self.service, self.second["couple_token"]):
            self.assertEqual(self.call(token=token)[0], 403)
            self.assertEqual(self.call("POST", token=token, data={"draft": {}})[0], 403)
        self.assertEqual(self.call(wedding=self.second["id"])[0], 403)
        draft = {"composition": "foto-cotidiana.essence"}
        self.assertEqual(self.save(draft)[0], 200)
        self.assertEqual(self.save(draft)[0], 409)
        self.assertEqual(self.save({**draft, "published": True}, revision=1)[0], 400)
        self.assertEqual(self.call("POST", action="editor/publish", data={})[0], 404)

    def test_rejects_bad_calendar_map_and_options_but_allows_empty_fields(self):
        base = {"composition": "after-midnight.vow", "partner1": "", "date": ""}
        for delta in (
            {"date": "2027-02-29"}, {"time": "25:01"}, {"timezone": "NOT/A_ZONE"},
            {"ceremony": {"map": "javascript:alert(1)"}}, {"celebration": {"time": "9:30"}},
            {"ceremony": {"map": "https://example.test@domain.test"}}, {"story": "x" * 4001},
            {"colors": ["red"]}, {"translations": {"zz": {}}}, {"composition": "unregistered"},
        ):
            self.assertEqual(self.save({**base, **delta})[0], 400, delta)
        self.assertEqual(self.save({**base, "ceremony": {"map": "https://example.test/map"}})[0], 200)

    def test_private_photo_round_trip_reference_and_removal(self):
        from PIL import Image
        output = io.BytesIO()
        Image.new("RGB", (18, 30), "darkred").save(output, "PNG")
        png = output.getvalue()
        self.assertEqual(self.call("POST", "editor-photo", png, token=self.guest, mime="image/png")[0], 403)
        uploaded = self.call("POST", "editor-photo", png, mime="image/png")
        self.assertEqual(uploaded[0], 201)
        photo = uploaded[1]["id"]
        action = "editor-photo/" + photo
        self.assertEqual(self.call(action=action)[2], "image/jpeg")
        self.assertEqual(self.call(action=action, token=self.guest)[0], 403)
        self.assertEqual(self.call(action=action, token=self.second["couple_token"], wedding=self.second["id"])[0], 403)
        draft = {"photos": [{"id": photo, "x": 20, "y": 85}], "composition": "black-tie.signature"}
        other = self.call("POST", data={"version": 1, "revision": 0, "draft": draft},
                          token=self.second["couple_token"], wedding=self.second["id"])
        self.assertEqual(other[0], 400)
        self.assertEqual(self.save(draft)[0], 200)
        self.assertEqual(self.call("POST", action=action, data={})[0], 409)
        self.assertEqual(self.call()[1]["draft"]["photos"][0]["y"], 85)
        self.assertEqual(self.save({**draft, "photos": []}, 1)[0], 200)
        self.assertEqual(self.call("POST", action=action, data={})[0], 200)
        self.assertEqual(self.call(action=action)[0], 403)
        self.assertEqual(self.call()[1]["library"], [])
        self.assertEqual(self.call(action="gallery", token=self.guest)[0], 200)


if __name__ == "__main__":
    unittest.main()
