
from pathlib import Path
import pandas as pd

input_file = Path(
    "data/interim/intent/manual_review_sheet.csv"
)

output_file = Path(
    "data/interim/intent/review_recommendations.csv"
)

df = pd.read_csv(
    input_file,
    dtype={
        "id": str,
        "final_intent": "string",
        "review_decision": "string",
        "reviewer_note": "string"
    }
)

# Rekomendasi label awal untuk membantu review
# Tidak otomatis berarti label sudah disetujui.
df["suggested_intent"] = df["intent"]

# Isi final_intent hanya jika masih kosong
empty = df["final_intent"].isna() | (
    df["final_intent"].fillna("").str.strip() == ""
)

df.loc[empty, "final_intent"] = df.loc[
    empty, "suggested_intent"
]

# Jika belum ada keputusan, tetap pending
df["review_decision"] = (
    df["review_decision"]
    .fillna("")
    .replace("", "pending_review")
)

df.to_csv(
    output_file,
    index=False,
    encoding="utf-8-sig"
)

print("=== REVIEW RECOMMENDATIONS ===")
print("Total rows:", len(df))
print("Suggested labels:", df["suggested_intent"].notna().sum())
print("Pending decisions:",
      (df["review_decision"] == "pending_review").sum())
print("Saved to:", output_file)
