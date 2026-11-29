"""Validate Naura's handover and publish a local catalog snapshot atomically."""
import argparse
import csv
import hashlib
import io
import json
import os
import re
import stat
import tempfile
from collections import Counter
from contextlib import contextmanager
from datetime import datetime, timezone
from decimal import Decimal, InvalidOperation
from pathlib import Path, PurePosixPath
from zipfile import BadZipFile, ZipFile

if __package__:
    from .catalog_business import BUSINESS_COLUMNS, SCHEMA, VALIDATION_COLUMNS, apply_business, validation_register
else:
    from catalog_business import BUSINESS_COLUMNS, SCHEMA, VALIDATION_COLUMNS, apply_business, validation_register

PROJECT = Path(__file__).resolve().parents[1]
OUTPUT = PROJECT / "data/processed/catalog"
HANDOVER = "outputs/handover/"
GALLERY = "data/interim/money_gallery_raw.csv"
BASELINE_REVISION = "2e620eb46507d9f7891dc424383f393c25a56bbb"
CATEGORY = {
    "fresh_flower": ("FRE", "FRESH", "fresh"),
    "artificial_flower": ("ART", "ARTIFICIAL", "artificial"),
    "special_arrangement": ("SPC", "SPECIAL", "special"),
}
BASELINE = {
    "products": 342, "fresh_flower": 164, "artificial_flower": 100,
    "special_arrangement": 78, "product_images": 342, "gallery": 12,
    "prices": 339, "missing_prices": 3, "rates": 7, "addons": 10,
    "rules": 26, "exceptions": 33, "qa_passed": 32, "qa_total": 38,
    "pending": 342,
}
COLUMNS = {
    "product_master": "product_id name_std name_raw product_type collection price_idr price_status image_file source_catalog source_file source_page position_on_page raw_id validation_status approval_status review_reasons",
    "product_attributes": "product_id name_std product_type collection price_idr price_status image_file source_catalog source_page position_on_page material material_status color_theme flower_type_collection arrangement_type product_line hint_color hint_flower hint_occasion hint_material hint_status",
    "product_knowledge": "product_id name_std knowledge_text collection_key rag_status price_validation_result",
    "price_validation": "product_id name_std source_catalog price_idr validation_result action_needed",
    "product_id_registry": "product_id source_key assigned_on",
    "collection_knowledge": "collection_key source_catalog collection intro_text persona_text source_pages",
    "service_rates_money": "rate_id min_units max_units price_idr price_type tier_raw source_page source_catalog validation_status",
    "addons_clean": "addon_id name_std price_idr price_type condition_note validation_status",
    "business_rules": "rule_id rule_summary verified status",
    "exception_report": "exception_id category item_ref description evidence question status",
    "qa_checks": "check_id area description rows_with_issue passed",
}


def require(condition, message):
    if not condition:
        raise ValueError(message)


def digest(data):
    return hashlib.sha256(data).hexdigest()


def safe_path(value):
    require(value and all(part not in {"", ".", ".."} for part in value.split("/"))
            and not any(char in value for char in "\\:\0"), f"Jalur tidak aman: {value!r}")
    return PurePosixPath(value)


@contextmanager
def source_reader(source):
    require(not source.is_symlink(), "Sumber tidak boleh berupa symlink")
    if source.is_dir():
        def read(name):
            path = source
            for part in safe_path(name).parts:
                path = path / part
                require(not path.is_symlink(), f"Symlink tidak diizinkan: {name}")
            require(path.is_file() and path.stat().st_size <= 25_000_000, f"Berkas tidak tersedia atau terlalu besar: {name}")
            return path.read_bytes()

        yield read, None
        return

    with ZipFile(source) as archive:
        files = {}
        entries = set()
        for entry in archive.infolist():
            name = entry.filename.rstrip("/")
            safe_path(name)
            mode = stat.S_IFMT(entry.external_attr >> 16)
            require(name not in entries and mode in {0, stat.S_IFREG, stat.S_IFDIR},
                    f"Entri ZIP tidak aman atau ganda: {name}")
            entries.add(name)
            if not entry.is_dir():
                files[name] = entry
        require(len(files) <= 5000 and sum(entry.file_size for entry in files.values()) <= 500_000_000,
                "Arsip melampaui batas ukuran")
        manifests = [name for name in files if name == HANDOVER + "manifest.csv"
                     or name.endswith("/" + HANDOVER + "manifest.csv")]
        require(len(manifests) == 1, "Manifest handover harus tunggal")
        prefix = manifests[0][:-len(HANDOVER + "manifest.csv")]

        def read(name):
            safe_path(name)
            entry = files.get(prefix + name)
            require(entry is not None and entry.file_size <= 25_000_000,
                    f"Berkas ZIP tidak tersedia atau terlalu besar: {name}")
            return archive.read(entry)

        revision = archive.comment.decode("ascii", errors="replace")
        yield read, revision if re.fullmatch(r"[a-f0-9]{40}", revision) else None


def rows(data, fields, label):
    reader = csv.DictReader(io.StringIO(data.decode("utf-8-sig"), newline=""), strict=True)
    headers = reader.fieldnames or []
    require(len(headers) == len(set(headers)) and set(fields.split()) <= set(headers),
            f"Kolom CSV tidak sesuai: {label}")
    result = list(reader)
    require(all(None not in row and None not in row.values() for row in result),
            f"Baris CSV tidak sesuai jumlah kolom: {label}")
    return result


def index(data, key):
    result = {row[key]: row for row in data}
    require(len(result) == len(data) and "" not in result, f"{key} kosong atau ganda")
    return result


def integer(value, minimum=0, optional=False):
    if optional and value == "":
        return None
    require(re.fullmatch(r"[0-9]+(?:\.0+)?", value), f"Bilangan tidak valid: {value!r}")
    try:
        number = int(Decimal(value))
    except InvalidOperation as error:
        raise ValueError(f"Bilangan tidak valid: {value!r}") from error
    require(minimum <= number <= 2**53 - 1, f"Bilangan di luar rentang: {value!r}")
    return number


def verify_manifest(read):
    raw = read(HANDOVER + "manifest.csv")
    manifest = index(rows(raw, "file rows sha256", "manifest"), "file")
    require({name + ".csv" for name in COLUMNS} <= manifest.keys(), "Berkas wajib belum terdaftar di manifest")
    tables, hashes = {}, {}
    for name, row in manifest.items():
        require(re.fullmatch(r"[a-z_]+\.csv", name), f"Nama berkas manifest tidak valid: {name}")
        data = read(HANDOVER + name)
        lf = data.replace(b"\r\n", b"\n")
        actual = {"raw": digest(data), "lf": digest(lf), "crlf": digest(lf.replace(b"\n", b"\r\n"))}
        match = next((key for key, value in actual.items() if value == row["sha256"]), None)
        require(match, f"Isi berkas berbeda dari manifest: {name}")
        label = name.removesuffix(".csv")
        table = rows(data, COLUMNS.get(label, BUSINESS_COLUMNS.get(label, VALIDATION_COLUMNS if label == "business_validations" else "")), name)
        require(len(table) == integer(row["rows"]), f"Jumlah baris berbeda dari manifest: {name}")
        hashes[name] = {**actual, "expected": row["sha256"], "match": match}
        tables[label] = table
    return tables, hashes, digest(raw)


def build_snapshot(read, revision, stage):
    tables, hashes, manifest_hash = verify_manifest(read)
    master = index(tables["product_master"], "product_id")
    attributes, knowledge, price_checks, registry = (
        index(tables[name], "product_id")
        for name in ("product_attributes", "product_knowledge", "price_validation", "product_id_registry")
    )
    require(master and all(other.keys() == master.keys() for other in
                           (attributes, knowledge, price_checks, registry)), "Relasi product_id tidak lengkap")
    index(tables["product_master"], "raw_id")
    index(tables["product_id_registry"], "source_key")
    collections = index(tables["collection_knowledge"], "collection_key")
    images = {}

    def image(source_path, category):
        path = safe_path(source_path)
        require(path.parts[:-1] == ("data", "interim", "images", category)
                and re.fullmatch(r"[a-z0-9_]+\.jpg", path.name), f"Jalur foto tidak valid: {source_path}")
        relative = f"{category}/{path.name}"
        if relative not in images:
            data = read(source_path)
            require(data.startswith(b"\xff\xd8\xff") and data.endswith(b"\xff\xd9"),
                    f"Berkas bukan JPEG utuh: {source_path}")
            images[relative] = digest(data)
            destination = stage / "images" / relative
            destination.parent.mkdir(parents=True, exist_ok=True)
            destination.write_bytes(data)
        return relative

    products = []
    for id_, row in master.items():
        kind = row["product_type"]
        require(kind in CATEGORY, f"Kategori tidak dikenal: {kind}")
        prefix, source_catalog, folder = CATEGORY[kind]
        require(re.fullmatch(rf"KR-{prefix}-[0-9]{{4,}}", id_), f"ID tidak valid: {id_}")
        source_page = integer(row["source_page"], 1)
        position = integer(row["position_on_page"], 1)
        source_key = f"{source_catalog}|{source_page}|{position}|{row['name_raw']}"
        require(row["source_catalog"] == source_catalog and row["source_file"].lower().endswith(".pdf")
                and row["name_std"] and row["name_raw"] and row["approval_status"]
                and registry[id_]["source_key"] == source_key, f"Provenance berbeda: {id_}")
        attr, note, check = attributes[id_], knowledge[id_], price_checks[id_]
        for field in ("name_std", "product_type", "collection", "price_status", "image_file",
                      "source_catalog", "source_page", "position_on_page"):
            require(attr[field] == row[field], f"Atribut {field} berbeda: {id_}")
        require(note["name_std"] == check["name_std"] == row["name_std"]
                and check["source_catalog"] == source_catalog
                and note["price_validation_result"] == check["validation_result"],
                f"Data pendukung berbeda: {id_}")
        collection = collections.get(note["collection_key"])
        require(collection and collection["collection"] == row["collection"]
                and collection["source_catalog"] == source_catalog, f"Relasi koleksi berbeda: {id_}")
        price = integer(row["price_idr"], 1, optional=True)
        require(price == integer(attr["price_idr"], 1, optional=True)
                == integer(check["price_idr"], 1, optional=True)
                and ((price is None and row["price_status"] in {"missing_in_source", "zero_in_source"})
                     or (price is not None and row["price_status"] == "ok")), f"Harga berbeda: {id_}")
        products.append({
            **row, "name": row["name_std"], "price_idr": price, "source_page": source_page,
            "collection": row["collection"] or None, "image_path": image(row["image_file"], folder),
            "description": None, "knowledge": note, "attributes": attr, "price_validation": check,
            "registry": registry[id_],
        })

    revised = bool((BUSINESS_COLUMNS.keys() | {"business_validations"}) & tables.keys())
    # Source exceptions apply to the extraction, including rows consolidated below.
    source_missing = {p["product_id"] for p in products if p["price_idr"] is None}
    source_count = len(products)
    if revised:
        require(BUSINESS_COLUMNS.keys() <= tables.keys(), "Tabel skema bisnis tidak lengkap")
        products = apply_business(tables, products, lambda file, kind: image(file, CATEGORY[kind][2]),
                                  require, index, integer)

    gallery_raw = read(GALLERY)
    gallery = rows(gallery_raw, "catalog source_page position_on_page image_file name_raw price_raw", GALLERY)
    for item in gallery:
        require(item["catalog"] == "MONEY", "Provenance galeri berbeda")
        item["source_page"] = integer(item["source_page"], 1)
        item["position_on_page"] = integer(item["position_on_page"], 1)
        item["image_path"] = image(item["image_file"], "money")
    index(gallery, "image_path")
    rates = tables["service_rates_money"]
    index(rates, "rate_id")
    next_unit = 1
    for rate in sorted(rates, key=lambda row: integer(row["min_units"], 1)):
        rate["min_units"] = integer(rate["min_units"], 1)
        rate["max_units"] = integer(rate["max_units"], rate["min_units"], optional=True)
        rate["price_idr"] = integer(rate["price_idr"], optional=True)
        require(rate["min_units"] == next_unit and rate["source_catalog"] == "MONEY"
                and ((rate["max_units"] is None and rate["price_type"] == "contact_us" and rate["price_idr"] is None)
                     or (rate["max_units"] is not None and rate["price_type"] == "fixed" and rate["price_idr"] is not None)),
                f"Tarif Buket Uang tidak konsisten: {rate['rate_id']}")
        next_unit = None if rate["max_units"] is None else rate["max_units"] + 1
    require(next_unit is None, "Tarif Buket Uang belum mencakup kelompok terakhir")
    rates.sort(key=lambda row: row["min_units"])

    addons, rules, exceptions, checks = (tables[name] for name in
        ("addons_clean", "business_rules", "exception_report", "qa_checks"))
    for addon in index(addons, "addon_id").values():
        addon["price_idr"] = integer(addon["price_idr"], optional=True)
        require(addon["price_type"] != "free" or addon["price_idr"] == 0, "Harga layanan gratis tidak sesuai")
    rule = index(rules, "rule_id").get("BR11")
    require(rule and rule["verified"] == "True", "Aturan nominal Buket Uang BR11 belum terverifikasi")
    index(exceptions, "exception_id")
    missing_ids = {p["product_id"] for p in products if p["price_idr"] is None}
    require(source_missing <= {row["item_ref"] for row in exceptions if row["category"] == "price"},
            "Harga kosong belum tercatat dalam laporan pengecualian")
    for check in index(checks, "check_id").values():
        require(check["passed"] in {"True", "False"}, "Status QA tidak valid")
        check["rows_with_issue"] = integer(check["rows_with_issue"])
        check["passed"] = check["passed"] == "True"

    product_paths = {photo["image_path"] for p in products for photo in p.get("images", [p])}
    counts = {
        **dict.fromkeys(CATEGORY, 0), **Counter(p["product_type"] for p in products),
        "products": len(products), "product_images": len(product_paths), "gallery": len(gallery),
        "prices": len(products) - len(missing_ids), "missing_prices": len(missing_ids),
        "rates": len(rates), "addons": len(addons), "rules": len(rules), "exceptions": len(exceptions),
        "qa_passed": sum(row["passed"] for row in checks), "qa_total": len(checks),
        "pending": sum(p["approval_status"] == "pending" for p in products),
    }
    if revised:
        counts.update(source_candidates=source_count, variants=sum(len(p.get("variants", [])) for p in products),
                      **{status: sum(p.get("business_pricing_status", "unavailable" if p["price_idr"] is None
                                          else "fixed_price") == status for p in products)
                         for status in ("fixed_price", "custom_price", "by_request", "unavailable")})
    differences = {key: {"expected": expected, "actual": counts[key]}
                   for key, expected in BASELINE.items() if counts[key] != expected}
    source = {"manifest_sha256": manifest_hash, "files": hashes, "gallery_sha256": digest(gallery_raw), "images": images}
    payload = {"products": products, "collections": list(collections.values()), "money_rates": rates,
               "money_gallery": gallery, "addons": addons, "rules": rules, "exceptions": exceptions,
               "quality": {"counts": counts, "checks": checks}}
    if "business_validations" in tables:
        payload["business_validations"] = validation_register(tables["business_validations"], products, require, index)
    snapshot = digest(json.dumps([revision, source, payload], sort_keys=True).encode())
    for item in products + gallery:
        item["image_path"] = f"{snapshot}/{item['image_path']}"
    for product in products:
        for entry in product.get("images", []) + product.get("variants", []):
            if entry["image_path"] is not None:
                entry["image_path"] = f"{snapshot}/{entry['image_path']}"
    payload["metadata"] = {"schema_version": SCHEMA if revised else 1, "snapshot": snapshot, "revision": revision,
                           "source": "Katalog Kalerose 2026 · Naura",
                           "synced_at": datetime.now(timezone.utc).isoformat(),
                           "manifest_sha256": manifest_hash}
    report = {"revision": revision, "snapshot": snapshot, "counts": counts,
              "baseline_differences": differences, "structural_validation": "pass"}
    if revised:
        report["schema_version"] = SCHEMA
    return payload, report, source


def write_json(path, value):
    path.write_text(json.dumps(value, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")


def synchronize(source, output, *, audit_only=False, accept_update=False):
    output.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix=".staging-", dir=output) as temporary:
        stage = Path(temporary) / "snapshot"
        stage.mkdir()
        with source_reader(source) as (read, revision):
            payload, report, manifest = build_snapshot(read, revision, stage)
        print(json.dumps(report, ensure_ascii=False, indent=2))
        if audit_only:
            return
        require((not report["baseline_differences"] and "schema_version" not in report) or accept_update,
                "Metrik berubah. Tinjau hasil audit sebelum mengaktifkan dengan --accept-update.")
        require(revision in {None, BASELINE_REVISION} or accept_update,
                "Revisi sumber berbeda. Tinjau hasil audit sebelum mengaktifkan dengan --accept-update.")
        snapshot = report["snapshot"]
        snapshots = output / "snapshots"
        snapshots.mkdir(exist_ok=True)
        destination = snapshots / snapshot
        write_json(stage / "catalog_dashboard_v1.json", payload)
        write_json(stage / "catalog_sync_report.json", report)
        write_json(stage / "catalog_source_manifest.json", manifest)
        try:
            stage.rename(destination)
        except OSError:
            if not (destination / "catalog_dashboard_v1.json").is_file():
                raise
        pointer = output / "active"
        if not pointer.exists() or pointer.read_text(encoding="ascii").strip() != snapshot:
            pending = Path(temporary) / "active"
            pending.write_text(snapshot + "\n", encoding="ascii")
            os.replace(pending, pointer)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source", type=Path, required=True)
    parser.add_argument("--audit-only", action="store_true")
    parser.add_argument("--accept-update", action="store_true",
                        help="Aktifkan revisi atau metrik yang berbeda setelah ditinjau.")
    args = parser.parse_args()
    try:
        synchronize(args.source.absolute(), OUTPUT, audit_only=args.audit_only, accept_update=args.accept_update)
    except (OSError, ValueError, BadZipFile, csv.Error) as error:
        parser.exit(1, f"Sinkronisasi katalog gagal: {error}\n")


if __name__ == "__main__":
    main()
