"""Prepare a new private deployment directory from the approved release baseline."""
import argparse
import re
import shutil
import tempfile
from pathlib import Path

from sync_catalog import OUTPUT, PROJECT
from validate_release import BI, TRANSACTIONS, audit_bi, audit_catalog, audit_transactions, equal, read_json, sha


def provision(destination, baseline, approved_catalog_sha):
    destination = destination.resolve()
    if destination.is_relative_to(PROJECT.resolve()) or destination.exists():
        raise ValueError("Choose a new directory outside the project")
    expected = read_json(baseline)
    equal(expected["transaction_sha256"], sha(TRANSACTIONS))
    equal(expected["bi_sha256"], sha(BI))
    audit_transactions(expected["sales"])
    audit_bi(expected["sales"])
    pointer = OUTPUT / "active"
    snapshot = pointer.read_text(encoding="ascii").strip()
    if not re.fullmatch(r"[a-f0-9]{64}", snapshot):
        raise ValueError("Invalid active catalog pointer")
    catalog = OUTPUT / "snapshots" / snapshot / "catalog_dashboard_v1.json"
    equal(approved_catalog_sha, sha(catalog))
    audit_catalog(catalog, expected)

    with tempfile.TemporaryDirectory(dir=destination.parent, prefix=".kalerose-") as temporary:
        package = Path(temporary) / "snapshot"
        package.mkdir(mode=0o700)
        catalog_dir = package / "catalog"
        output = catalog_dir / "snapshots" / snapshot
        output.mkdir(parents=True)
        shutil.copyfile(BI, package / BI.name)
        (catalog_dir / "active").write_text(snapshot + "\n", encoding="ascii")
        shutil.copyfile(catalog, output / catalog.name)
        manifest = catalog.with_name("catalog_source_manifest.json")
        shutil.copyfile(manifest, output / manifest.name)
        for image in read_json(output / manifest.name)["images"]:
            path = output / "images" / image
            path.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(catalog.parent / "images" / image, path)
        equal(expected["bi_sha256"], sha(package / BI.name))
        equal(approved_catalog_sha, sha(output / catalog.name))
        audit_catalog(output / catalog.name, expected)
        package.rename(destination)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--destination", type=Path, required=True)
    parser.add_argument("--baseline", type=Path, required=True)
    parser.add_argument("--catalog-sha256", required=True)
    args = parser.parse_args()
    provision(args.destination, args.baseline, args.catalog_sha256)
