"""Run local release gates and save machine-readable results under ignored reports."""
import argparse
import csv
import hashlib
import json
import re
import statistics
import subprocess
import sys
from collections import Counter
from datetime import date, datetime, timezone
from pathlib import Path

from sync_catalog import OUTPUT, PROJECT, integer

FRONTEND = PROJECT / "dashboard/react"
TRANSACTIONS = PROJECT / "data/processed/handoff/transactions_handoff.csv"
BI = PROJECT / "data/processed/analytics/business_intelligence_v1.json"


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def read_json(path):
    return json.loads(path.read_text(encoding="utf-8"))


def equal(expected, actual):
    if actual != expected:
        raise ValueError(f"Diharapkan {expected!r}, diperoleh {actual!r}")
    return actual


def audit_transactions(expected):
    with TRANSACTIONS.open(newline="", encoding="utf-8-sig") as source:
        reader = csv.DictReader(source)
        fields = set(reader.fieldnames or [])
        if any(re.search(r"customer|phone|email|address", field, re.I) for field in fields):
            raise ValueError("Kolom informasi pelanggan ditemukan")
        rows = list(reader)
    order, product, shipping, totals = [], [], [], []
    original = Counter()
    for row in rows:
        amounts = tuple(integer(row[key]) for key in ("flower_price", "shipping_cost", "total_amount"))
        if amounts[0] + amounts[1] != amounts[2]:
            raise ValueError("Nilai negatif atau selisih rekonsiliasi per baris")
        quality = row["date_quality"]
        equal({"original": "False", "inferred": "True", "not_recorded": ""}[quality], row["date_inferred"])
        if quality != "not_recorded":
            equal(True, bool(row["order_date"]))
        if row["order_date"]:
            date.fromisoformat(row["order_date"])
        original[quality] += 1
        product.append(amounts[0])
        shipping.append(amounts[1])
        order.append(amounts[2])
        totals.append((quality, amounts[2]))
    equal(len(rows), len({row["transaction_id"] for row in rows if row["transaction_id"]}))
    equal(len(rows), len({tuple(row[key] for key in ("source_batch", "source_group", "source_page", "source_row")) for row in rows}))
    equal(sum(order), sum(product) + sum(shipping))
    actual = dict(
        total_transactions=len(rows), recorded_order_amount=sum(order), recorded_product_amount=sum(product),
        recorded_shipping_amount=sum(shipping), average_order_value=round(statistics.mean(order), 2),
        median_order_value=statistics.median(order), original_dates=original["original"],
        inferred_dates=original["inferred"], missing_dates=original["not_recorded"],
        dated_transactions=len(rows) - original["not_recorded"],
        missing_product_names=sum(not row["flower_type"].strip() for row in rows),
        period_allocatable_amount=sum(amount for quality, amount in totals if quality != "not_recorded"),
        unallocated_amount=sum(amount for quality, amount in totals if quality == "not_recorded"),
    )
    return equal(expected, actual)


def audit_bi(expected):
    data = read_json(BI)
    financial, quality, temporal = (data[key] for key in ("financial_summary", "data_quality", "temporal"))
    actual = {key: financial[key] for key in expected.keys() & financial.keys()}
    actual["average_order_value"] = round(actual["average_order_value"], 2)
    actual.update({key: quality[key] for key in expected.keys() & quality.keys()})
    actual["dated_transactions"] = temporal["dated_transactions"]
    equal(expected, actual)
    equal(9, len({month["month"] for month in temporal["monthly_performance"]}))
    return actual


def audit_catalog(path, expected):
    data = read_json(path)
    products = data["products"]
    photos = {row["image_path"] for row in products + data["money_gallery"]}
    equal(len(products), len({row["product_id"] for row in products}))
    equal(expected["missing_prices"], {
        row["product_id"]: row["price_status"] for row in products if row["price_idr"] is None
    })
    counts = {
        **Counter(p["product_type"] for p in products), "products": len(products),
        "product_images": len({p["image_path"] for p in products}), "gallery": len(data["money_gallery"]),
        "prices": sum(p["price_idr"] is not None for p in products),
        "missing_prices": sum(p["price_idr"] is None for p in products), "rates": len(data["money_rates"]),
        "addons": len(data["addons"]), "rules": len(data["rules"]), "exceptions": len(data["exceptions"]),
        "qa_passed": sum(check["passed"] for check in data["quality"]["checks"]),
        "qa_total": len(data["quality"]["checks"]),
        "pending": sum(p["approval_status"] == "pending" for p in products),
    }
    equal(expected["catalog_counts"], counts)
    equal(counts, data["quality"]["counts"])
    equal(expected["catalog_revision"], data["metadata"]["revision"])
    manifest = read_json(path.with_name("catalog_source_manifest.json"))
    equal(photos, {data["metadata"]["snapshot"] + "/" + image for image in manifest["images"]})
    for image, digest in manifest["images"].items():
        if not re.fullmatch(r"(?:fresh|artificial|special|money)/[a-z0-9_]+\.jpg", image):
            raise ValueError("Jalur manifest foto tidak valid")
        equal(digest, sha(path.parent / "images" / image))
    return counts


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--baseline", type=Path, required=True, help="JSON baseline dari tim melalui kanal privat")
    parser.add_argument("--report", type=Path, default=PROJECT / "reports/release/validation.json")
    parser.add_argument("--catalog-source", type=Path, action="append", default=[])
    args = parser.parse_args()
    expected = read_json(args.baseline)
    args.report.parent.mkdir(parents=True, exist_ok=True)
    logs = args.report.parent
    results = []

    def step(id_, category, description, target, run, evidence):
        record = dict(id=id_, category=category, description=description, expected=target,
                      evidence=str(evidence), limitation=None)
        try:
            record.update(actual=run(), status="PASS")
        except FileNotFoundError as error:
            record.update(actual=None, status="PENDING", limitation=str(error))
        except (ValueError, KeyError, TypeError, OSError, subprocess.SubprocessError) as error:
            record.update(actual=str(error), status="FAIL")
        results.append(record)

    def command(label, cmd, directory=PROJECT):
        log = logs / f"{label}.log"
        with log.open("w", encoding="utf-8") as output:
            completed = subprocess.run(cmd, cwd=directory, stdout=output, stderr=subprocess.STDOUT, check=False)
        equal(0, completed.returncode)
        return {"exit_code": completed.returncode}

    historical = [("HASH-TX", TRANSACTIONS, "transaction_sha256"), ("HASH-BI", BI, "bi_sha256")]
    for id_, path, key in historical:
        step(id_ + "-BEFORE", "hash", "SHA-256 sebelum tes", expected[key], lambda: equal(expected[key], sha(path)), path)
    step("TX-01", "sales", "Rekonsiliasi, duplikasi, tanggal dan produk kosong", expected["sales"],
         lambda: audit_transactions(expected["sales"]), TRANSACTIONS)
    def audit_staging_dates():
        staging = TRANSACTIONS.with_name("orders_staging_v1.csv")
        with staging.open(newline="", encoding="utf-8-sig") as source:
            rows = list(csv.DictReader(source))
        excluded = [row for row in rows if row["date_quality"] == "not_recorded"]
        equal(expected["sales"]["missing_dates"], len(excluded))
        equal(0, sum(bool(row["order_date"].strip()) for row in excluded))
        return {"excluded_dates_null_in_staging": len(excluded)}

    step("TX-02", "sales", "Tanggal yang tidak tercatat tetap kosong pada staging", "tanggal kosong",
         audit_staging_dates, TRANSACTIONS.with_name("orders_staging_v1.csv"))
    step("BI-01", "sales", "Metrik BI dan periode observasi", expected["sales"], lambda: audit_bi(expected["sales"]), BI)

    active = OUTPUT / "active"
    snapshot = active.read_text(encoding="ascii").strip() if active.exists() else ""
    if snapshot and not re.fullmatch(r"[a-f0-9]{64}", snapshot):
        parser.error("Penanda snapshot aktif tidak valid")
    catalog = OUTPUT / "snapshots" / snapshot / "catalog_dashboard_v1.json"
    step("CAT-01", "catalog", "Rekonsiliasi metadata dan hash seluruh gambar", expected["catalog_counts"],
         lambda: audit_catalog(catalog, expected), catalog)
    for index, source in enumerate(args.catalog_source, 1):
        step(f"SYNC-{index:02}", "catalog", "Audit handover sumber tanpa aktivasi", "valid",
             lambda: command(f"sync-{index}", [sys.executable, "scripts/sync_catalog.py", "--source", str(source.absolute()), "--audit-only"]),
             logs / f"sync-{index}.log")
    step("UNIT-01", "regression", "Suite unittest", "exit 0",
         lambda: command("unittest", [sys.executable, "-m", "unittest", "discover", "-s", "tests", "-v"]), logs / "unittest.log")
    script = FRONTEND / "scripts/validate-release.mjs"
    step("SCHEMA-01", "runtime schema", "Jalankan validasi BI dan katalog", "exit 0",
         lambda: command("runtime", ["node", str(script), str(BI), str(catalog)]), logs / "runtime.log")
    if results[-1]["status"] == "PASS":
        results.extend(read_json(logs / "runtime.log"))
    step("BUILD-01", "build", "TypeScript dan build Vite", "exit 0",
         lambda: command("build", ["npm", "run", "build"], FRONTEND), logs / "build.log")

    def privacy():
        public = FRONTEND / "dist"
        forbidden = {".csv", ".jpg", ".jpeg", ".pdf", ".xlsx", ".zip", ".sql"}
        files = [path.name for path in public.rglob("*") if path.is_file() and
                 (path.suffix.lower() in forbidden or "business_intelligence_v1" in path.name or "catalog_dashboard_v1" in path.name)]
        equal([], files)
        for path in (public / "assets").glob("*.js"):
            binary = path.read_bytes()
            for marker in (b"transactions_handoff.csv", b"catalog_dashboard_v1.json", expected["bi_sha256"].encode()):
                if marker in binary:
                    raise ValueError(f"Penanda data internal ditemukan pada {path.name}")
        return "tidak ada berkas atau penanda dataset privat pada dist"

    if results[-1]["status"] == "PASS":
        step("PRIVACY-01", "build", "Isolasi artefak produksi", "tanpa data privat", privacy, FRONTEND / "dist")
    else:
        results.append(dict(id="PRIVACY-01", category="build", description="Isolasi artefak produksi",
                            expected="tanpa data privat", actual=None, status="BLOCKED",
                            evidence=str(FRONTEND / "dist"), limitation="Build belum lulus"))
    for id_, path, key in historical:
        step(id_ + "-AFTER", "hash", "SHA-256 setelah tes", expected[key], lambda: equal(expected[key], sha(path)), path)
    totals = dict(Counter(record["status"] for record in results))
    args.report.write_text(json.dumps({
        "generated_at": datetime.now(timezone.utc).isoformat(), "counts": totals, "tests": results,
    }, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(totals, args.report)
    return int(totals.get("FAIL", 0) > 0)


if __name__ == "__main__":
    sys.exit(main())
