
from pathlib import Path
import pandas as pd

plan_file = Path(
    "data/interim/intent/generation_plan.csv"
)

scenario_file = Path(
    "data/interim/intent/scenario_bank.csv"
)

output_file = Path(
    "data/interim/intent/generation_worksheet.csv"
)

plan = pd.read_csv(plan_file)
scenarios = pd.read_csv(scenario_file)

rows = []
slot_number = 1


# Menyimpan posisi skenario terakhir untuk tiap intent
scenario_positions = {}

for _, plan_row in plan.iterrows():
    intent = plan_row["intent"]
    style = plan_row["gaya_bahasa"]
    count = int(plan_row["to_generate"])

    available = scenarios[
        scenarios["intent"] == intent
    ].reset_index(drop=True)

    assert len(available) == 10

    if intent not in scenario_positions:
        scenario_positions[intent] = 0

    for i in range(count):
        position = scenario_positions[intent] % len(available)
        scenario = available.iloc[position]

        rows.append({
            "slot_id": f"GEN-{slot_number:03d}",
            "intent": intent,
            "gaya_bahasa": style,
            "scenario_id": scenario["scenario_id"],
            "scenario": scenario["scenario"],
            "chat": "",
            "review_status": "not_generated"
        })

        scenario_positions[intent] += 1
        slot_number += 1

worksheet = pd.DataFrame(rows)

assert len(worksheet) == 216
assert worksheet["slot_id"].is_unique
assert worksheet["scenario_id"].nunique() == 60, (
    "Belum semua skenario digunakan"
)

# Pastikan distribusi sesuai rencana
actual = worksheet.groupby(
    ["intent", "gaya_bahasa"]
).size()

expected = plan.set_index(
    ["intent", "gaya_bahasa"]
)["to_generate"]

assert actual.sort_index().equals(
    expected.sort_index()
), "Distribusi worksheet tidak sesuai rencana"

output_file.parent.mkdir(
    parents=True,
    exist_ok=True
)

worksheet.to_csv(
    output_file,
    index=False,
    encoding="utf-8-sig"
)

print("=== KALEROSE GENERATION WORKSHEET ===")
print("Total generation slots:", len(worksheet))
print("Unique scenarios:", worksheet["scenario_id"].nunique())
print("Unique intents:", worksheet["intent"].nunique())

print("\nSlots per intent:")
print(worksheet["intent"].value_counts())

print("\nEmpty chat slots:", worksheet["chat"].eq("").sum())

print("\nSaved to:", output_file)
