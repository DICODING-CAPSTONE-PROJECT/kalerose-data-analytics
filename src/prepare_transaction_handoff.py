
from pathlib import Path
import json
import pandas as pd

SOURCE = Path("data/processed/transactions_clean.csv")
OUTPUT = Path("data/processed/handoff")
OUTPUT.mkdir(parents=True, exist_ok=True)

df = pd.read_csv(SOURCE, low_memory=False)

# Only include fields needed for analytics and integration.
columns = [
    "transaction_id",
    "source_batch",
    "source_group",
    "source_page",
    "source_row",
    "order_date",
    "flower_type",
    "flower_price",
    "shipping_cost",
    "total_amount",
    "date_inferred",
    "date_quality",
    "record_status",
]

handoff = df[columns].copy()

# Validate essential conditions before exporting.
assert handoff["transaction_id"].notna().all()
assert handoff["transaction_id"].is_unique
assert handoff["total_amount"].notna().all()

amount_difference = (
    handoff["flower_price"]
    + handoff["shipping_cost"]
    - handoff["total_amount"]
)

assert (amount_difference.abs() <= 0.01).all()

assert set(handoff["record_status"]) == {
    "provisionally_validated"
}

# Export a provisional dataset, not a final verified dataset.
handoff.to_csv(
    OUTPUT / "transactions_handoff.csv",
    index=False
)

report = {
    "dataset": "KALEROSE Transaction Dataset",
    "version": "provisional_v1",
    "verification_status": "provisionally_validated",
    "row_count": int(len(handoff)),
    "unique_transaction_ids": int(
        handoff["transaction_id"].nunique()
    ),
    "exact_duplicate_rows": int(
        handoff.duplicated().sum()
    ),
    "amount_mismatches": int(
        (amount_difference.abs() > 0.01).sum()
    ),
    "total_amount": float(
        handoff["total_amount"].sum()
    ),
    "date_quality_distribution": {
        str(k): int(v)
        for k, v in handoff["date_quality"]
        .value_counts(dropna=False).items()
    },
    "missing_flower_type": int(
        handoff["flower_type"].isna().sum()
    ),
    "limitations": [
        "Transaction records remain provisionally validated.",
        "Some dates are inferred from source context.",
        "Some dates are not recorded in the original source.",
        "Source PDF reconciliation is not fully complete.",
        "G04 exclusion requires documented confirmation."
    ]
}

with open(
    OUTPUT / "validation_report.json",
    "w",
    encoding="utf-8"
) as file:
    json.dump(report, file, indent=2)

dictionary = """# KALEROSE Transaction Data Dictionary

Dataset version: provisional_v1

| Column | Description |
|---|---|
| transaction_id | Unique identifier generated for each transaction |
| source_batch | Source extraction batch |
| source_group | Source document group |
| source_page | Page reference in the source |
| source_row | Row reference in the source |
| order_date | Recorded or reconstructed order date |
| flower_type | Flower/product type when available |
| flower_price | Flower sale amount in IDR |
| shipping_cost | Shipping amount in IDR |
| total_amount | Flower price plus shipping cost in IDR |
| date_inferred | Whether the date was inferred |
| date_quality | Original, inferred, or not recorded |
| record_status | Current validation status |

## Important limitations

This is a provisional integration dataset, not a fully
source-verified accounting record.

Do not interpret inferred dates as exact transaction dates.

Records with date_quality = not_recorded require further
investigation before date-based reporting.

Missing flower_type values must not be replaced with
invented product categories.
"""

(OUTPUT / "data_dictionary.md").write_text(
    dictionary,
    encoding="utf-8"
)

print("=== HANDOFF CREATED ===")
print("Rows:", len(handoff))
print("Columns:", len(handoff.columns))
print("Customer names included:", "customer_name" in handoff.columns)
print("Output folder:", OUTPUT)
print("Files:")
for file in sorted(OUTPUT.iterdir()):
    print("-", file.name)
