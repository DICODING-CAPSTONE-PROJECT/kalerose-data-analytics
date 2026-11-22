import json
from pathlib import Path
import tempfile
import unittest

from src.inventory import load_inventory
from src.runlog import dump_event, make_event


class InventoryTests(unittest.TestCase):
    def test_baseline_counts_and_states(self):
        datasets = {row["id"]: row for row in load_inventory()["datasets"]}
        self.assertEqual([datasets[key]["records"] for key in (
            "product_master", "product_price_reference", "product_mapping", "product_descriptions"
        )], [342, 389, 46, 46])
        self.assertEqual(datasets["product_master"]["status"], "candidate")
        self.assertIsNone(datasets["sales_cleaned"]["records"])

    def test_rejects_broken_provenance(self):
        inventory = load_inventory()
        inventory["datasets"][0]["provenance"] = ["missing"]
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder) / "inventory.json"
            path.write_text(json.dumps(inventory), encoding="utf-8")
            with self.assertRaisesRegex(ValueError, "Broken provenance"):
                load_inventory(path)


class RunLogTests(unittest.TestCase):
    def test_round_trip(self):
        event = make_event(
            "unit-test", "validation", "passed",
            inputs=[], outputs=[], counts={"records": 0}, checks=[],
        )
        self.assertEqual(json.loads(dump_event(event)), event)

    def test_skipped_requires_reason(self):
        with self.assertRaisesRegex(ValueError, "require a reason"):
            make_event("unit-test", "extraction", "skipped",
                       inputs=[], outputs=[], counts={}, checks=[])
