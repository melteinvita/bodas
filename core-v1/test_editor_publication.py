"""Publication contracts against SQLite or the CI disposable PostgreSQL role."""
import datetime as dt
import io
import os
from pathlib import Path
import unittest

from core import Core, Conflict, REGISTRY, now, stamp
from editor_publication import wedding_start
from test_editor import TestEditor as EditorFixture


class TestPublication(unittest.TestCase):
    create = EditorFixture.create
    call = EditorFixture.call
    save = EditorFixture.save

    def setUp(self):
        import tempfile
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        path = Path(temp.name)
        dsn = os.getenv("PHASE03_TEST_DSN")
        if dsn:
            from pg import PgCore
            self.open_core = lambda: PgCore(dsn, path / "media")
        else:
            self.open_core = lambda: Core(path / "core.sqlite")
        self.core = self.open_core()
        if dsn:
            self.core.assert_runtime_role()
        try:
            self.admin = self.core.bootstrap()
        except Conflict:
            self.admin = self.core.rotate_admin()
        self.first = self.create()
        self.second = self.create()
        self.wedding, self.token = self.first["id"], self.first["couple_token"]
        self.core.publish(self.token, self.wedding, False)
        self.guest = self.core.invite(self.token, self.wedding, "Invitada ficticia", 2)["guest_token"]
        self.service = self.core.grant_service(self.token, self.wedding)
        self.other_guest = self.core.invite(self.second["couple_token"], self.second["id"], "Otra", 1)["guest_token"]
        self.image = self.upload()
        self.other_image = self.upload()

    def upload(self):
        from PIL import Image
        image = io.BytesIO()
        Image.new("RGB", (18, 30), "red").save(image, "PNG")
        status, result, _ = self.call("POST", "editor-photo", image.getvalue(), mime="image/png")
        self.assertEqual(status, 201)
        return result["id"]

    def draft(self, composition="black-tie.editorial", **values):
        day = (now() + dt.timedelta(days=45)).date().isoformat()
        return {"composition": composition, "partner1": "Clara", "partner2": "Álex", "order": "21",
                "date": day, "time": "17:15", "timezone": "Europe/Madrid",
                "ceremony": {"name": "Lugar ficticio", "map": "https://example.test/map"},
                "photos": [{"id": self.image, "x": 20}, {"id": self.other_image}], **values}

    def publish(self, revision, **values):
        return self.call("POST", "editor/publish", {"version": 1, "revision": revision}, **values)

    def live(self, action="published-invitation", **values):
        return self.call(action=action, **{"token": self.guest, **values})

    def test_publish_every_composition(self):
        expected = {"no-personal-photos": 0, "limited-photos": 2, "sufficient-photos": 2}
        one = {"mediterranean-organic.keepsake", "blooming-garden.petal",
               "french-romance.souvenir", "after-midnight.memory"}
        self.assertEqual(self.live()[0], 403)
        for revision, (composition, entry) in enumerate(REGISTRY.items(), 1):
            with self.subTest(composition=composition):
                draft = self.draft(composition)
                self.assertEqual(self.save(draft, revision - 1)[0], 200)
                self.assertEqual(self.publish(revision)[0], 200)
                self.assertEqual(self.publish(revision)[0], 200)
                status, snapshot, _ = self.live()
                self.assertEqual(status, 200)
                self.assertEqual(snapshot["revision"], revision)
                projected = snapshot["presentation"]
                self.assertEqual(projected["composition"], composition)
                self.assertEqual(len(projected["photos"]), 1 if composition in one else expected[entry["photo_mode"]])
                self.assertNotIn("library", snapshot)
                core = self.call(action="", token=self.guest)[1]
                self.assertEqual(core["composition"], composition)
                self.assertEqual(core["data"]["partner1"], "Álex")
                self.assertEqual(core["start"], stamp(wedding_start(draft)))

    def test_refresh_is_atomic_preserves_guest_group_and_copies_selected_photo(self):
        self.assertEqual(self.save(self.draft(photos=[{"id": self.image}], composition="blooming-garden.petal"))[0], 200)
        self.assertEqual(self.publish(1)[0], 200)
        original = self.live()[1]
        self.assertEqual(self.call("POST", "rsvp", {"people": [{"name": "Ana", "slot": 0, "status": "no"}]},
                                   token=self.guest)[0], 200)
        self.assertEqual(self.save(self.draft("black-tie.signature", partner1="Nueva", photos=[]), 1)[0], 200)
        self.assertEqual(self.live()[1], original)
        self.assertEqual(self.publish(1)[0], 409)
        self.assertEqual(self.call("POST", "editor-photo/" + self.image, {})[0], 200)
        picture = f"published-invitation/1/{self.image}"
        self.assertEqual(self.live(picture)[2], "image/jpeg")
        self.assertEqual(self.live(f"published-invitation/1/{self.other_image}")[0], 403)
        self.assertEqual(self.publish(2)[0], 200)
        self.core = self.open_core()
        self.assertEqual(self.live()[1]["presentation"]["partner1"], "Nueva")
        self.assertEqual(self.live(picture)[0], 403)
        self.assertEqual(self.live("")[1]["rsvp"][0]["name"], "Ana")
        self.assertIn(b"SUMMARY:", self.live("calendar")[1])
        self.assertEqual(self.call("POST", "art", {"composition": "black-tie.signature", "art": {}})[0], 409)

    def test_permissions_revision_dates_and_links(self):
        for token in (self.guest, self.admin, self.service, self.second["couple_token"]):
            self.assertEqual(self.publish(1, token=token)[0], 403)
        self.assertEqual(self.save(self.draft(ceremony={"name": "X", "map": "https://a@b.test/"}))[0], 400)
        self.assertEqual(self.save(self.draft(date="2027-03-28", time="02:30"))[0], 200)
        self.assertEqual(self.publish(1)[0], 400)
        self.assertEqual(self.save(self.draft(date="2027-10-31", time="02:30"), 1)[0], 200)
        self.assertEqual(self.publish(2)[0], 400)
        self.assertEqual(self.save(self.draft(date="2099-01-01"), 2)[0], 200)
        self.assertEqual(self.publish(3)[0], 400)
        self.assertEqual(self.live()[0], 403)
        self.assertEqual(self.save(self.draft(), 3)[0], 200)
        self.assertEqual(self.publish(4)[0], 200)
        if os.getenv("PHASE03_TEST_DSN"):
            with self.core.tx() as conn:
                self.core._auth(conn, self.guest, self.wedding, ("guest",))
                self.assertEqual(conn.execute("SELECT COUNT(*) FROM editor_draft").fetchone()[0], 0)
                self.assertEqual(conn.execute("SELECT COUNT(*) FROM editor_photo").fetchone()[0], 0)
                self.assertEqual(conn.execute("SELECT COUNT(*) FROM editor_publication").fetchone()[0], 1)
                self.assertEqual(conn.execute("DELETE FROM editor_published_photo").rowcount, 0)
        for token in (self.token, self.service, self.admin, self.other_guest):
            self.assertEqual(self.live(token=token)[0], 403)
        self.assertEqual(self.live(wedding=self.second["id"])[0], 403)
        self.assertEqual(self.call(action="editor-photo/" + self.image, token=self.guest)[0], 403)
        self.core.publish(self.token, self.wedding, False)
        self.assertEqual(self.live()[0], 403)
        self.assertEqual(self.publish(4)[0], 200)
        self.core.revoke(self.token, self.wedding, self.guest)
        self.assertEqual(self.live()[0], 403)
