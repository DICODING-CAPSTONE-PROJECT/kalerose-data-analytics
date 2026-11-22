"""Local Kalerose Data Science dashboard."""
from pathlib import Path
import sys
import streamlit as st

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from src.inventory import load_inventory

st.set_page_config(page_title="Kalerose Data Science", page_icon="🌷", layout="wide")
st.title("Kalerose Data Science")

try:
    inventory = load_inventory()
except (OSError, ValueError, TypeError, KeyError) as exc:
    st.error(f"Inventaris tidak dapat dibaca: {exc}")
    st.stop()

sales, catalog, quality = st.tabs(["Analisis penjualan", "Baseline katalog", "Kualitas data"])

with sales:
    st.subheader("Analisis penjualan")
    st.info("Periode analisis belum tersedia. Menunggu rekap transaksi anonim yang tervalidasi.")
    for column, label in zip(
        st.columns(4),
        ("Total penjualan", "Jumlah transaksi", "Rata-rata pesanan", "Produk terlaris"),
    ):
        column.metric(label, "—", help="Belum tersedia")
        column.caption("Belum tersedia")

with catalog:
    st.subheader("Baseline katalog")
    st.caption("Ringkasan inventaris audit Fase 2.1 dan 2.3. Seluruh kandidat berstatus candidate.")
    datasets = [row for row in inventory["datasets"] if row["records"] is not None]
    st.table([
        {"Dataset": row["filename"], "Jumlah tercatat": row["records"], "Status": row["status"]}
        for row in datasets
    ])

with quality:
    st.subheader("Kesiapan data")
    st.table([
        {"Sumber": source["filename"] or "Rekap transaksi anonim",
         "Status": source["status"], "Halaman": str(source.get("pages", "—"))}
        for source in inventory["sources"]
    ])
    st.caption("Fondasi v0.1 membaca metadata baseline. Pipeline katalog akan dikemas pada tahap berikutnya.")
