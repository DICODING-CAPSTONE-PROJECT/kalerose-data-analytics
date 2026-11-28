from pathlib import Path
import unittest

from streamlit.testing.v1 import AppTest


class DashboardTests(unittest.TestCase):
    def test_dashboard_shows_unavailable_sales_without_exceptions(self):
        app_path = Path(__file__).resolve().parents[1] / "dashboard/app.py"
        app = AppTest.from_file(str(app_path)).run(timeout=20)
        self.assertFalse(app.exception)
        self.assertEqual([metric.value for metric in app.metric], ["—"] * 4)
        self.assertEqual(len(app.table), 2)
