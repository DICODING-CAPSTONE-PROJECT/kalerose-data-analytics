"""Synthetic business handover covering pricing and canonical variants."""
import csv
import hashlib
import io
import json
import tempfile
import unittest
from contextlib import redirect_stdout
from pathlib import Path
from zipfile import ZipFile

from scripts.catalog_business import BUSINESS_COLUMNS, SCHEMA, VALIDATION_COLUMNS
from scripts.sync_catalog import COLUMNS, GALLERY, HANDOVER, synchronize

TRUE_PINK = "KR-SPC-9001"
BEAUTY_PEACH = "KR-ART-9001"
ROYAL_BASKET = "KR-SPC-9002"
BAG = "KR-SPC-9003"
LEGACY_BAG = "KR-SPC-9004"
UNRESOLVED = "KR-FRE-9001"
FREE = "KR-FRE-9002"


def fixture_tables():
    tables = {name: [] for name in COLUMNS | BUSINESS_COLUMNS}
    tables["business_validations"] = []
    originals = [
        (TRUE_PINK, "Fixture custom special", "", "missing_in_source"),
        (BEAUTY_PEACH, "Fixture custom artificial", "", "zero_in_source"),
        (ROYAL_BASKET, "Fixture on request", "", "zero_in_source"),
        (BAG, "Fixture two variants", "450000", "ok"),
        (LEGACY_BAG, "Fixture two variants", "450000", "ok"),
        (UNRESOLVED, "Fixture unresolved", "", "missing_in_source"),
        (FREE, "Fixture explicitly free", "", "zero_in_source"),
    ]
    categories = {
        "FRE": ("fresh_flower", "FRESH", "fresh"),
        "ART": ("artificial_flower", "ARTIFICIAL", "artificial"),
        "SPC": ("special_arrangement", "SPECIAL", "special"),
    }
    for position, (id_, name, price, status) in enumerate(originals, 1):
        kind, catalog, folder = categories[id_.split("-")[1]]
        page = str(position)
        file = f"data/interim/images/{folder}/fixture_{position}.jpg"
        master = dict(product_id=id_, name_std=name, name_raw=name, product_type=kind, collection=catalog,
                      price_idr=price, price_status=status, image_file=file, source_catalog=catalog,
                      source_file=f"{catalog}.pdf", source_page=page, position_on_page="1", raw_id=f"row-{page}",
                      validation_status="candidate", approval_status="pending")
        tables["product_master"].append(master)
        tables["product_attributes"].append(master.copy())
        result = "ok" if price else "needs_confirmation"
        tables["product_knowledge"].append(dict(product_id=id_, name_std=name, collection_key=catalog,
                                                 price_validation_result=result))
        tables["price_validation"].append(dict(product_id=id_, name_std=name, source_catalog=catalog,
                                               price_idr=price, validation_result=result))
        tables["product_id_registry"].append(dict(product_id=id_, source_key=f"{catalog}|{page}|1|{name}"))
        if not price:
            tables["exception_report"].append(dict(exception_id=f"price-{page}", category="price", item_ref=id_))
    tables["collection_knowledge"] = [
        dict(collection_key=catalog, source_catalog=catalog, collection=catalog)
        for _, catalog, _ in categories.values()
    ]
    tables["service_rates_money"] = [dict(rate_id="fixture-rate", min_units="1", price_type="contact_us",
                                           tier_raw="Hubungi admin", source_catalog="MONEY")]
    tables["business_rules"] = [dict(rule_id="BR11", verified="True")]
    tables["addons_clean"] = [dict(addon_id="fixture-card", name_std="Kartu ucapan", price_idr="0", price_type="free")]
    tables["qa_checks"] = [dict(check_id="fixture-qa", rows_with_issue="5", passed="False")]
    states = [
        (TRUE_PINK, "custom_price", "", "Harga mengikuti permintaan. Hubungi admin.", "True", "False"),
        (BEAUTY_PEACH, "custom_price", "", "Harga mengikuti permintaan. Hubungi admin.", "True", "False"),
        (ROYAL_BASKET, "by_request", "", "Hubungi admin untuk penawaran.", "True", "False"),
        (FREE, "fixed_price", "0", "", "False", "True"),
    ]
    for position, (id_, status, price, note, contact, free) in enumerate(states, 1):
        ref = f"FIX-VAL-{position}"
        tables["product_pricing"].append(dict(
            product_id=id_, business_pricing_status=status, price_idr=price, pricing_note=note,
            requires_admin_contact=contact, explicitly_free=free, business_validation_status="confirmed",
            business_validation_reference=ref,
            availability_note="Biasanya dipesan dalam jumlah lebih dari 5." if id_ == ROYAL_BASKET else "",
        ))
        tables["business_validations"].append(dict(validation_id=ref, implementation_status="implemented"))
    tables["product_pricing"].append(dict(
        product_id=BAG, business_pricing_status="fixed_price", price_idr="450000",
        requires_admin_contact="False", explicitly_free="False", business_validation_status="confirmed",
        business_validation_reference="FIX-IDENTITY",
    ))
    tables["business_validations"] += [
        dict(validation_id="FIX-IDENTITY", implementation_status="implemented"),
        dict(validation_id="FIX-PENDING", implementation_status="pending"),
        dict(validation_id="FIX-UNRESOLVED", implementation_status="unresolved"),
    ]
    for length, source in enumerate((BAG, LEGACY_BAG), 1):
        tables["product_variants"].append(dict(
            variant_id=f"FIX-VAR-{length}", product_id=BAG, source_product_id=source,
            variant_attributes='{"Pilihan":"Contoh khusus"}' if length == 2 else "",
            image_file=next(product["image_file"] for product in tables["product_master"] if product["product_id"] == source),
        ))
    tables["product_variants"].append(dict(variant_id="FIX-SINGLE", product_id=FREE, source_product_id=FREE))
    tables["product_id_mappings"].append(dict(
        legacy_product_id=LEGACY_BAG, canonical_product_id=BAG, variant_id="FIX-VAR-2",
        mapping_status="approved", mapping_reason="Fixture identity", business_validation_reference="FIX-IDENTITY",
    ))
    tables["product_images"].append(dict(
        product_id=FREE, source_product_id=FREE, image_file="data/interim/images/fresh/extra_fixture.jpg",
    ))
    return tables


def write_fixture(source, tables):
    def write_csv(relative, columns, records):
        path = source / relative
        path.parent.mkdir(parents=True, exist_ok=True)
        with path.open("w", newline="", encoding="utf-8") as stream:
            writer = csv.DictWriter(stream, fieldnames=columns.split(), extrasaction="ignore")
            writer.writeheader()
            writer.writerows(records)
        return path.read_bytes()

    columns = COLUMNS | BUSINESS_COLUMNS | {"business_validations": VALIDATION_COLUMNS}
    manifest = []
    for name, entries in tables.items():
        filename = f"{name}.csv"
        raw = write_csv(HANDOVER + filename, columns[name], entries)
        manifest.append(dict(file=filename, rows=len(entries), sha256=hashlib.sha256(raw).hexdigest()))
    write_csv(HANDOVER + "manifest.csv", "file rows sha256", manifest)
    write_csv(GALLERY, "catalog source_page position_on_page image_file name_raw price_raw", [])
    for row in tables["product_master"] + tables.get("product_images", []):
        path = source / row["image_file"]
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(b"\xff\xd8\xfffixture\xff\xd9")


def sync_fixture(source, output):
    with redirect_stdout(io.StringIO()):
        synchronize(source, output, accept_update=True)
    snapshot = (output / "active").read_text().strip()
    return output / "snapshots" / snapshot / "catalog_dashboard_v1.json"


class CatalogBusinessTests(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.source = Path(temp.name) / "source"
        self.output = Path(temp.name) / "output"

    def test_pricing_variants_provenance_and_idempotence(self):
        write_fixture(self.source, fixture_tables())
        path = sync_fixture(self.source, self.output)
        old_time = path.stat().st_mtime_ns
        self.assertEqual(sync_fixture(self.source, self.output).stat().st_mtime_ns, old_time)
        data = json.loads(path.read_text())
        self.assertEqual(data["metadata"]["schema_version"], SCHEMA)
        products = {product["product_id"]: product for product in data["products"]}
        for id_, source_status in [(TRUE_PINK, "missing_in_source"), (BEAUTY_PEACH, "zero_in_source")]:
            self.assertEqual(products[id_]["business_pricing_status"], "custom_price")
            self.assertEqual(products[id_]["price_status"], source_status)
            self.assertIsNone(products[id_]["price_idr"])
        self.assertEqual(products[ROYAL_BASKET]["business_pricing_status"], "by_request")
        self.assertIsNone(products[ROYAL_BASKET]["price_idr"])
        self.assertNotIn("minimum_order_quantity", products[ROYAL_BASKET])
        self.assertEqual(products[FREE]["price_idr"], 0)
        self.assertEqual(data["addons"][0]["price_idr"], 0)
        self.assertIsNone(products[UNRESOLVED]["price_idr"])
        self.assertNotIn(LEGACY_BAG, products)
        bag = products[BAG]
        self.assertEqual(bag["business_pricing_status"], "fixed_price")
        self.assertEqual(bag["price_idr"], 450000)
        self.assertEqual(bag["source_price_idr"], 450000)
        self.assertTrue(all(variant["price_override_idr"] is None for variant in bag["variants"]))
        self.assertEqual(products[TRUE_PINK]["product_type"], "special_arrangement")
        self.assertEqual(products[BEAUTY_PEACH]["product_type"], "artificial_flower")
        self.assertEqual(products[ROYAL_BASKET]["product_type"], "special_arrangement")
        self.assertEqual(bag["product_type"], "special_arrangement")
        self.assertEqual(len(bag["variants"]), 2)
        self.assertEqual([photo["source_page"] for photo in bag["images"]], [4, 5])
        self.assertEqual(bag["variants"][1]["image_path"], bag["images"][1]["image_path"])
        self.assertEqual(bag["legacy_id_mappings"][0]["legacy_product_id"], LEGACY_BAG)
        self.assertEqual(bag["legacy_id_mappings"][0]["source_key"], "SPECIAL|5|1|Fixture two variants")
        self.assertEqual(len(products[FREE]["variants"]), 1)
        self.assertEqual(len(products[FREE]["images"]), 2)
        self.assertEqual(data["quality"]["counts"]["source_candidates"], 7)
        self.assertEqual(data["quality"]["counts"]["products"], 6)
        self.assertEqual(data["quality"]["counts"]["product_images"], 8)

    def test_invalid_revisions_preserve_active_snapshot(self):
        write_fixture(self.source, fixture_tables())
        active = sync_fixture(self.source, self.output)
        mutations = [
            ("product_pricing", 0, "price_idr", "-1"),
            ("product_pricing", 0, "price_idr", "0"),
            ("product_pricing", 0, "business_pricing_status", "unknown"),
            ("product_pricing", 0, "requires_admin_contact", "False"),
            ("product_pricing", 2, "price_idr", "1"),
            ("product_pricing", 3, "explicitly_free", "False"),
            ("product_pricing", 4, "price_idr", ""),
            ("product_variants", 1, "variant_id", "FIX-VAR-1"),
            ("product_variants", 0, "product_id", "KR-SPC-9999"),
            ("product_variants", 0, "image_file", "outside.jpg"),
            ("product_id_mappings", 0, "canonical_product_id", LEGACY_BAG),
            ("product_id_mappings", 0, "mapping_status", "pending"),
            ("business_validations", 0, "implementation_status", "pending"),
        ]
        for table, index, key, invalid in mutations:
            with self.subTest(table=table, field=key, invalid=invalid):
                tables = fixture_tables()
                tables[table][index][key] = invalid
                write_fixture(self.source, tables)
                with self.assertRaises(ValueError):
                    sync_fixture(self.source, self.output)
                self.assertEqual((self.output / "active").read_text().strip(), active.parent.name)
                self.assertEqual(len(list(active.parent.parent.iterdir())), 1)

    def test_quotation_variant_cannot_supply_numeric_price(self):
        tables = fixture_tables()
        tables["product_variants"].append(dict(
            variant_id="FIX-QUOTE", product_id=ROYAL_BASKET, source_product_id=ROYAL_BASKET,
            price_override_idr="1000",
        ))
        write_fixture(self.source, tables)
        with self.assertRaisesRegex(ValueError, "Varian memiliki nominal tanpa harga tetap"):
            sync_fixture(self.source, self.output)

    def test_revised_zip_handover(self):
        write_fixture(self.source, fixture_tables())
        archive = self.source.parent / "handover.zip"
        with ZipFile(archive, "w") as package:
            for file in self.source.rglob("*"):
                if file.is_file():
                    package.write(file, "handover/" + file.relative_to(self.source).as_posix())
        payload = json.loads(sync_fixture(archive, self.output).read_text())
        self.assertEqual(payload["metadata"]["schema_version"], SCHEMA)
        self.assertEqual(payload["quality"]["counts"]["products"], 6)

    def test_draft_requires_acceptance(self):
        write_fixture(self.source, fixture_tables())
        with redirect_stdout(io.StringIO()), self.assertRaisesRegex(ValueError, "--accept-update"):
            synchronize(self.source, self.output)
        self.assertFalse((self.output / "active").exists())
