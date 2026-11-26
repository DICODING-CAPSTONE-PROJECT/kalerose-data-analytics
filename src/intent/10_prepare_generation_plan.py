
from pathlib import Path
import pandas as pd

input_file = Path(
    "data/interim/intent/intent_dataset_hardneg_v1.csv"
)

output_file = Path(
    "data/interim/intent/generation_plan.csv"
)

df = pd.read_csv(input_file, dtype={"id": str})

intents = [
    "tanya_produk",
    "tanya_layanan",
    "pemesanan",
    "custom_order",
    "keluhan",
    "lainnya"
]

target_per_intent = 50

# Distribusi variasi bahasa yang direncanakan
styles = ["santai", "formal", "singkatan", "typo"]

rows = []

for intent in intents:
    existing = int((df["intent"] == intent).sum())
    needed = target_per_intent - existing

    if needed < 0:
        raise ValueError(
            f"{intent} sudah melebihi target."
        )

    base_count = needed // len(styles)
    remainder = needed % len(styles)

    for i, style in enumerate(styles):
        count = base_count + (1 if i < remainder else 0)

        rows.append({
            "intent": intent,
            "gaya_bahasa": style,
            "existing": existing,
            "to_generate": count,
            "target_total": target_per_intent
        })

plan = pd.DataFrame(rows)

assert plan["to_generate"].sum() == 216

output_file.parent.mkdir(parents=True, exist_ok=True)

plan.to_csv(
    output_file,
    index=False,
    encoding="utf-8-sig"
)

print("=== KALEROSE GENERATION PLAN ===")
print("Current rows:", len(df))
print("Rows to generate:", plan["to_generate"].sum())
print("Target rows:", len(df) + plan["to_generate"].sum())

print("\nGeneration by intent:")
print(
    plan.groupby("intent")["to_generate"]
    .sum()
    .to_string()
)

print("\nGeneration by language style:")
print(
    plan.groupby("gaya_bahasa")["to_generate"]
    .sum()
    .to_string()
)

print("\nSaved to:", output_file)
