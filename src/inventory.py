"""Read and validate the project inventory without opening source datasets."""
import argparse
import json
import os
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
DEFAULT_INVENTORY = ROOT / "reports/inventory/baseline.json"


def load_inventory(path=None):
    configured = path or os.getenv("KALEROSE_INVENTORY") or DEFAULT_INVENTORY
    inventory_path = ROOT / Path(configured)
    inventory = json.loads(inventory_path.read_text(encoding="utf-8"))
    if inventory["schema_version"] != 1:
        raise ValueError("Unsupported inventory schema version")

    sources = inventory["sources"]
    source_ids = {source["id"] for source in sources}
    if len(source_ids) != len(sources):
        raise ValueError("Duplicate source IDs")
    for source in sources:
        digest = source["sha256"]
        if source["status"] == "awaiting_input":
            if digest is not None or source["filename"] is not None:
                raise ValueError(f"Unavailable source has file metadata: {source['id']}")
        elif not source["filename"] or not re.fullmatch("[0-9a-f]{64}", digest or ""):
            raise ValueError(f"Invalid source identity: {source['id']}")
        if source["kind"] == "catalog_pdf" and (
            type(source["pages"]) is not int or source["pages"] < 1
        ):
            raise ValueError(f"Invalid PDF page count: {source['id']}")

    datasets = inventory["datasets"]
    if len({dataset["id"] for dataset in datasets}) != len(datasets):
        raise ValueError("Duplicate dataset IDs")
    for dataset in datasets:
        count = dataset["records"]
        artifact = dataset["artifact_source_id"]
        if not dataset["provenance"] or not set(dataset["provenance"]) <= source_ids:
            raise ValueError(f"Broken provenance: {dataset['id']}")
        if dataset["status"] == "awaiting_input":
            if count is not None or artifact is not None:
                raise ValueError(f"Unavailable dataset has output metadata: {dataset['id']}")
        elif type(count) is not int or count < 0 or artifact not in source_ids:
            raise ValueError(f"Invalid dataset identity or count: {dataset['id']}")
    return inventory


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("path", nargs="?")
    args = parser.parse_args()
    inventory = load_inventory(args.path)
    print(f"Inventory valid: {len(inventory['sources'])} sources, {len(inventory['datasets'])} datasets")
