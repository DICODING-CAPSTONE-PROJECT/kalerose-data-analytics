import csv
import hashlib
import io
import json
import os
import tempfile
import unittest
from contextlib import redirect_stdout
from pathlib import Path
from zipfile import ZipFile

from scripts.sync_catalog import HANDOVER, safe_path, source_reader, synchronize


class CatalogValidationTests(unittest.TestCase):
    def test_unsafe_paths_are_rejected(self):
        for value in ("/tmp/image.jpg", "../image.jpg", "images//image.jpg", "C:/image.jpg", "images\\image.jpg"):
            with self.subTest(value=value), self.assertRaises(ValueError):
                safe_path(value)

    def test_unsafe_zip_entry_is_rejected(self):
        with tempfile.TemporaryDirectory() as temporary:
            source = Path(temporary) / "source.zip"
            with ZipFile(source, "w") as archive:
                archive.writestr("../outside.csv", "")
            with self.assertRaisesRegex(ValueError, "Jalur tidak aman"), source_reader(source):
                self.fail("Unsafe archive was opened")

    def test_source_directory_rejects_symlink(self):
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            private = root / "outside.csv"
            private.write_text("private", encoding="utf-8")
            source = root / "source"
            source.mkdir()
            (source / "untrusted.csv").symlink_to(private)
            with source_reader(source) as (read, _), self.assertRaisesRegex(ValueError, "Symlink"):
                read("untrusted.csv")


class CatalogSnapshotTests(unittest.TestCase):
    source = Path(os.environ.get(
        "KALEROSE_CATALOG_TEST_SOURCE",
        Path.home() / "Downloads/kalerose-catalog-extraction-main.zip",
    ))

    def setUp(self):
        if not self.source.is_file():
            self.skipTest("Snapshot asli tersedia melalui distribusi privat")

    def test_valid_snapshot_and_idempotent_replay(self):
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            with redirect_stdout(io.StringIO()):
                synchronize(self.source, root)
            pointer = root / "active"
            snapshot = pointer.read_text().strip()
            payload = root / "snapshots" / snapshot / "catalog_dashboard_v1.json"
            first = payload.stat().st_mtime_ns
            with redirect_stdout(io.StringIO()):
                synchronize(self.source, root)
            self.assertEqual(payload.stat().st_mtime_ns, first)
            self.assertEqual(pointer.read_text().strip(), snapshot)
            self.assertEqual(len(list((root / "snapshots").iterdir())), 1)

    def test_directory_source_preserves_business_content(self):
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            repo = root / "repository"
            repo.mkdir()
            with ZipFile(self.source) as archive:
                prefix = archive.namelist()[0].split("/")[0] + "/"
                for name in archive.namelist():
                    if name.endswith("/") or not (HANDOVER in name or "/images/" in name or name.endswith("money_gallery_raw.csv")):
                        continue
                    path = repo / safe_path(name.removeprefix(prefix))
                    path.parent.mkdir(parents=True, exist_ok=True)
                    path.write_bytes(archive.read(name))
            with redirect_stdout(io.StringIO()):
                zip_output, directory_output = root / "zip-output", root / "directory-output"
                synchronize(self.source, zip_output)
                synchronize(repo, directory_output)

            def payload(output):
                snapshot = (output / "active").read_text().strip()
                document = json.loads((output / "snapshots" / snapshot / "catalog_dashboard_v1.json").read_text())
                document.pop("metadata")
                for entry in document["products"] + document["money_gallery"]:
                    entry["image_path"] = entry["image_path"].split("/", 1)[1]
                return document
            self.assertEqual(payload(zip_output), payload(directory_output))

    def test_failed_sources_preserve_active_snapshot(self):
        def change_csv(files, table, field, value):
            name = HANDOVER + table + ".csv"
            parsed = csv.DictReader(io.StringIO(files[name].decode("utf-8-sig"), newline=""))
            records = list(parsed)
            records[0][field] = records[1][field] if value is None else value
            output = io.StringIO(newline="")
            writer = csv.DictWriter(output, fieldnames=parsed.fieldnames)
            writer.writeheader()
            writer.writerows(records)
            files[name] = output.getvalue().encode("utf-8-sig")
            manifest = HANDOVER + "manifest.csv"
            records = list(csv.reader(io.StringIO(files[manifest].decode("utf-8-sig"), newline="")))
            for row in records[1:]:
                if row[0] == table + ".csv":
                    row[4] = hashlib.sha256(files[name]).hexdigest()
            output = io.StringIO(newline="")
            csv.writer(output).writerows(records)
            files[manifest] = output.getvalue().encode("utf-8-sig")

        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            with redirect_stdout(io.StringIO()):
                synchronize(self.source, root)
            pointer = root / "active"
            active = pointer.read_bytes()
            with ZipFile(self.source) as archive:
                prefix = archive.namelist()[0].split("/")[0] + "/"
                original = {name.removeprefix(prefix): archive.read(name)
                            for name in archive.namelist()
                            if not name.endswith("/") and (HANDOVER in name or "/images/" in name or name.endswith("money_gallery_raw.csv"))}

            def change_image(files):
                bad_path = "/outside.jpg"
                change_csv(files, "product_master", "image_file", bad_path)
                change_csv(files, "product_attributes", "image_file", bad_path)

            def change_price(files):
                for table in ("product_master", "product_attributes", "price_validation"):
                    change_csv(files, table, "price_idr", "-123")

            mutations = [
                ("missing CSV", "Berkas ZIP tidak tersedia", lambda files: files.pop(HANDOVER + "product_master.csv")),
                ("invalid ID", "Relasi product_id", lambda files: change_csv(files, "product_master", "product_id", "invalid")),
                ("duplicate ID", "product_id kosong atau ganda", lambda files: change_csv(files, "product_master", "product_id", None)),
                ("missing image", "Berkas ZIP tidak tersedia", lambda files: files.pop("data/interim/images/artificial/artificial_p008_1.jpg")),
                ("unsafe image path", "Jalur tidak aman", change_image),
                ("invalid price", "Bilangan tidak valid", change_price),
                ("manifest mismatch", "Isi berkas berbeda", lambda files: files.__setitem__(HANDOVER + "product_master.csv", b"changed")),
            ]
            altered = root / "altered.zip"
            for label, error, mutate in mutations:
                with self.subTest(case=label):
                    files = original.copy()
                    mutate(files)
                    with ZipFile(altered, "w") as archive:
                        for name, data in files.items():
                            archive.writestr(name, data)
                    with self.assertRaisesRegex(ValueError, error):
                        synchronize(altered, root)
                    self.assertEqual(pointer.read_bytes(), active)
                    self.assertEqual(len(list((root / "snapshots").iterdir())), 1)
