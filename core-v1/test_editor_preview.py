import unittest
from editor_preview import inject_native_preview


class PreviewDerivative(unittest.TestCase):
    def test_injection_is_private_derived_and_preserves_original(self):
        blob = b'<html><body><script src="olive.js"></script></body></html>'
        transformed = inject_native_preview(blob, 8097)
        self.assertIn(b'data-parent-origin="http://127.0.0.1:8097"', transformed)
        self.assertIn(b"/__melte_private_preview/mediterranean-bridge.js", transformed)
        self.assertEqual(transformed.split(b'<script src="/__melte_private_preview/')[0], blob.split(b'</body>')[0])
        self.assertNotIn(b"melte_private_preview", blob)

    def test_unexpected_shape_fails_closed(self):
        for blob in (b"<body>", b"</body></body>"):
            with self.assertRaises(ValueError):
                inject_native_preview(blob, 8097)
