"""Generate a public demonstration snapshot without reading client data."""
import argparse
from collections import Counter
from hashlib import sha256
import json
from math import ceil, cos, pi, sin
from pathlib import Path
from random import Random
from statistics import mean, median
import struct
import zlib

SEED = 17039
OUTPUT = Path(__file__).resolve().parents[1] / "dashboard/react/portfolio"
SEGMENTS = ("Budget", "Standard", "Premium", "Luxury", "Exclusive")
DATES = ("original", "inferred", "not_recorded")
PRODUCTS = ("fresh", "artificial", "money bouquet", "special arrangement", "unknown")


def encode(data):
    return (json.dumps(data, ensure_ascii=False, indent=2) + "\n").encode()


def percent(numerator, denominator):
    return 100 * numerator / denominator if denominator else 0


def metrics(rows):
    product = sum(row[2] for row in rows)
    shipping = sum(row[3] for row in rows)
    totals = [row[2] + row[3] for row in rows]
    return dict(transactions=len(rows), recorded_product_amount=product, recorded_shipping_amount=shipping,
                recorded_order_amount=product + shipping, average_order_value=mean(totals) if totals else 0,
                median_order_value=median(totals) if totals else 0)


def shipping_stats(rows):
    values = [row[3] for row in rows]
    positive = [value for value in values if value]
    return dict(zero_shipping_records=values.count(0), positive_shipping_records=len(positive),
                zero_shipping_rate_pct=percent(values.count(0), len(rows)), mean_shipping=mean(values),
                median_shipping=median(values), mean_positive_shipping=mean(positive) if positive else None,
                median_positive_shipping=median(positive) if positive else None)


def make_bi():
    rng = Random(SEED)
    rows = []
    for year in (2023, 2024):
        for month in (1, 2, 3, 4, 6, 7):
            for _ in range(rng.randint(28, 68)):
                quality = rng.choices(DATES, (67, 22, 11))[0]
                product = rng.choices(PRODUCTS, (31, 29, 15, 21, 4))[0]
                segment = rng.choices(SEGMENTS, (26, 31, 24, 13, 6))[0]
                price_range = ((8, 23), (24, 39), (40, 66), (67, 99), (100, 158))
                value = rng.randint(*price_range[SEGMENTS.index(segment)]) * 10_000
                shipping = rng.choice((0, 0, 12_000, 18_000, 24_000, 33_000, 47_000))
                rows.append((f"{year}-{month:02}", quality, value, shipping, product, segment))

    totals = metrics(rows)
    total = totals["recorded_order_amount"]
    count = len(rows)
    quality_counts = Counter(row[1] for row in rows)
    dated = [row for row in rows if row[1] != "not_recorded"]
    missing_amount = metrics([row for row in rows if row[1] == "not_recorded"])["recorded_order_amount"]
    summary_shipping = shipping_stats(rows)
    groups = {key: [row for row in rows if row[5] == key] for key in SEGMENTS}

    def shares(group):
        result = metrics(group)
        result.update(
            transaction_share_pct=percent(result["transactions"], count),
            product_amount_share_pct=percent(result["recorded_product_amount"], totals["recorded_product_amount"]),
            order_amount_share_pct=percent(result["recorded_order_amount"], total),
        )
        return result

    periods = []
    previous = None
    previous_month = None
    for period in sorted({row[0] for row in dated}):
        group = [row for row in dated if row[0] == period]
        stats = metrics(group)
        amount = stats["recorded_order_amount"]
        year, month = map(int, period.split("-"))
        month_index = year * 12 + month
        periods.append(dict(month=period, **stats, original_dates=sum(row[1] == "original" for row in group),
                            inferred_dates=sum(row[1] == "inferred" for row in group),
                            mom_growth_pct=percent(amount - previous, previous) if previous_month == month_index - 1 else None,
                            reporting_completeness="synthetic"))
        previous, previous_month = amount, month_index

    shipping_breakdown = []
    for segment, group in groups.items():
        values = metrics(group)
        values.pop("median_order_value")
        shipping_breakdown.append(dict(business_segment=segment, **values, **shipping_stats(group),
                                       transaction_share_pct=percent(len(group), count),
                                       shipping_share_of_order_pct=percent(values["recorded_shipping_amount"], values["recorded_order_amount"])))
    totals.pop("transactions")
    observed = sorted((row[2] + row[3] for row in rows), reverse=True)
    shipping_share = percent(totals["recorded_shipping_amount"], total)
    missing_products = sum(row[4] == "unknown" for row in rows)
    financial = dict(total_transactions=count, **totals, minimum_order_value=observed[-1],
                     maximum_order_value=observed[0], shipping_share_pct=shipping_share,
                     **{k: summary_shipping[k] for k in ("zero_shipping_records", "zero_shipping_rate_pct", "positive_shipping_records", "median_positive_shipping")})
    distribution = [dict(date_quality=key, transactions=quality_counts[key],
                         recorded_order_amount=sum(row[2]+row[3] for row in rows if row[1] == key),
                         transaction_share_pct=percent(quality_counts[key], count)) for key in DATES]
    for item in distribution:
        item["amount_share_pct"] = percent(item["recorded_order_amount"], total)

    return dict(
        schema_version="1.0.0-draft",
        metadata=dict(project="Florist Analytics Demo", data_scope="Synthetic historical demonstration",
                      currency="IDR", source_sha256=sha256(encode(rows)).hexdigest(),
                      financial_status="synthetic_demo", data_classification="public_demo",
                      publication_status="synthetic_demo", database_status="Static snapshot",
                      api_contract_status="Static snapshot", forecasting_status="No forecasting",
                      product_semantic_review="Fictional product families", product_report_inventory="Synthetic records"),
        financial_summary=financial,
        temporal=dict(observed_months=len(periods), dated_transactions=len(dated), dated_amount=total-missing_amount,
                      unallocated_amount=missing_amount, monthly_performance=periods,
                      reporting_completeness="synthetic",
                      peak_months=[p["month"] for p in sorted(periods, key=lambda p: -p["recorded_order_amount"])[:3]]),
        product_performance=[dict(business_product_label=k, **shares([r for r in rows if r[4] == k])) for k in PRODUCTS],
        order_segments=[dict(business_segment=k, **shares(group)) for k, group in groups.items()],
        value_concentration=[dict(top_percentage=p, transactions=ceil(count*p/100),
                                  recorded_order_amount=sum(observed[:ceil(count*p/100)]),
                                  amount_share_pct=percent(sum(observed[:ceil(count*p/100)]), total)) for p in (10, 20, 50)],
        shipping=dict(recorded_shipping_amount=financial["recorded_shipping_amount"], shipping_share_pct=shipping_share,
                      mean_shipping_all=summary_shipping["mean_shipping"], median_shipping_all=summary_shipping["median_shipping"],
                      **{k: v for k, v in summary_shipping.items() if k not in ("mean_shipping", "median_shipping")},
                      review_candidates=0, outlier_review_status="No outlier study in synthetic demo", correlations=[],
                      hypothesis_tests=[], sensitivity=[], by_segment=shipping_breakdown, inference_status="Descriptive only",
                      shipping_price_estimator="Unavailable for synthetic data"),
        data_quality=dict(total_transactions=count, original_dates=quality_counts["original"],
                          inferred_dates=quality_counts["inferred"], missing_dates=quality_counts["not_recorded"],
                          dated_transactions=len(dated), dated_transaction_coverage_pct=percent(len(dated), count),
                          original_date_coverage_pct=percent(quality_counts["original"], count),
                          period_allocatable_amount=total-missing_amount, unallocated_amount=missing_amount,
                          unallocated_amount_share_pct=percent(missing_amount,total), missing_product_names=missing_products,
                          missing_product_name_pct=percent(missing_products,count), shipping_review_candidates=0,
                          product_semantic_review="Fictional product families", payment_verification="Synthetic data",
                          reporting_completeness="Synthetic demonstration", date_quality_breakdown=distribution),
        business_risks=[dict(risk_id="DEMO-R1", risk="Cakupan tanggal tidak merata",
                             evidence=f"{quality_counts['not_recorded']} transaksi sintetis tanpa tanggal.",
                             impact="Perbandingan antarbulan hanya memakai transaksi bertanggal.", proposed_priority="Medium")],
        recommendations=[dict(insight_id="DEMO-I1", dimension="Temporal", finding="Sebagian simulasi tidak memiliki tanggal.",
                              recommended_action="Tinjau kelengkapan tanggal sebelum membandingkan periode.",
                              proposed_priority="Medium", suggested_responsible_role="Analis", status="Synthetic example")],
        kpi_dictionary=[dict(kpi_id="DEMO-K1", display_name="Total nilai pesanan", formula="Produk + ongkir",
                             unit="IDR", population="Seluruh transaksi sintetis", interpretation_limit="Simulasi portofolio",
                             target=None, target_status="Not applicable")],
        unsupported_metrics=[dict(metric="Pendapatan terverifikasi", required_data="Pembayaran aktual")],
    )


def artwork(index, size=288):
    """Render an original, procedural botanical illustration as an RGB PNG."""
    palette = ((181, 94, 119), (222, 160, 118), (144, 117, 171), (206, 133, 146), (221, 177, 85))
    pixels = bytearray((247, 232, 225) * size * size)

    def oval(x, y, rx, ry, color, angle=0):
        scale = size / 288
        x, y, rx, ry = (value * scale for value in (x, y, rx, ry))
        bound = max(rx, ry)
        c, s = cos(angle), sin(angle)
        for yy in range(max(0,int(y-bound)), min(size, int(y+bound+2))):
            for xx in range(max(0,int(x-bound)), min(size, int(x+bound+2))):
                dx, dy = xx-x, yy-y
                if ((dx*c+dy*s)/rx)**2 + ((dy*c-dx*s)/ry)**2 <= 1:
                    pos = (yy*size+xx)*3
                    pixels[pos:pos+3] = bytes(color)

    oval(144,145,118,118,(255,247,236))
    for i, (x,y) in enumerate(((96,118),(144,82),(189,132),(137,148))):
        oval((x+146)/2,(y+222)/2,2,(222-y)/2+5,(93,120,94),(x-146)/135)
        oval((x+146)/2+13,177+i*8,7,16,(135,158,121),0.8)
    oval(145,224,28,29,(129,59,77))
    for i,(x,y) in enumerate(((96,118),(144,82),(189,132),(137,148))):
        color = palette[(index + i) % len(palette)]
        for petal in range(6):
            a = petal*pi/3 + index/9
            oval(x+16*cos(a),y+16*sin(a),16,9,color,a)
        oval(x,y,8,8,(115,64,68))

    def chunk(name, content):
        return struct.pack(">I",len(content)) + name + content + struct.pack(">I",zlib.crc32(name+content))
    raw = b"".join(b"\0"+pixels[i:i+size*3] for i in range(0,len(pixels),size*3))
    return b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR",struct.pack(">IIBBBBB",size,size,8,2,0,0,0)) + chunk(b"IDAT",zlib.compress(raw,9)) + chunk(b"IEND",b"")


def make_catalog(output):
    snapshot = sha256(f"florist-catalog-{SEED}".encode()).hexdigest()
    pictures = {}

    def picture(folder, name, index):
        relative = f"{snapshot}/{folder}/{name}.png"
        target = output / "images" / relative
        target.parent.mkdir(parents=True, exist_ok=True)
        content = artwork(index)
        target.write_bytes(content)
        pictures[relative] = sha256(content).hexdigest()
        return relative

    products = []
    categories = (("fresh_flower","FRE","fresh",("Apricot Dawn","Lilac Meadow","Petal Mist","Morning Orchard","Coral Skies","Blush Grove")),
                  ("artificial_flower","ART","artificial",("Paper Camellia","Velvet Fern","Woven Petals","Quiet Magnolia","Silk Aster","Rose Sculpture")),
                  ("special_arrangement","SPC","special",("Evening Posy","Garden Study","Amber Arch","Studio Wreath","Gentle Solstice","Sienna Table")))
    for category, prefix, folder, names in categories:
        for i, name in enumerate(names):
            key = f"DEMO-{prefix}-{i+1:04}"
            status = ("fixed_price","custom_price","by_request")[i % 3]
            primary = picture(folder, f"arrangement_{i+1}", i + len(products)//6)
            source = dict(source_catalog="Fictional demonstration catalog", source_file="Original generated artwork", source_page=i+1)
            photo = dict(**source, image_path=primary, source_product_id=key, source_image_file=primary.rsplit("/",1)[1])
            images, variants = [photo], []
            if i == 0:
                alternate = picture(folder,"arrangement_alt",len(products)+8)
                images.append(dict(photo,image_path=alternate,source_image_file="arrangement_alt.png"))
                variants = [dict(variant_id=f"{key}-{label}",product_id=key,source_product_id=key,variant_name=label,
                                 availability_status="Fictional sample",price_override_idr=None,
                                 variant_attributes={"Style":label},image_path=path)
                            for label,path in (("Studio",primary),("Celebration",alternate))]
            amount = 175_000+i*28_000+len(products)//6*55_000 if status=="fixed_price" else None
            attrs = dict.fromkeys("material material_status color_theme flower_type_collection arrangement_type product_line hint_color hint_flower hint_occasion hint_material hint_status".split(),"")
            attrs.update(material="Ilustrasi",color_theme="Pastel",arrangement_type="Rangkaian demo")
            products.append(dict(product_id=key,product_type=category,name=name,collection=None,
                                 description="Rangkaian fiktif untuk demonstrasi katalog.",price_idr=amount,
                                 price_status="ok" if amount is not None else "missing_in_source",
                                 source_price_idr=amount,business_pricing_status=status,
                                 pricing_note="Contoh status harga untuk demonstrasi.",requires_admin_contact=amount is None,
                                 explicitly_free=False,business_validation_status="confirmed",
                                 business_validation_reference=f"{key}-pricing",availability_note="Produk fiktif",
                                 image_path=primary,images=images,variants=variants,**source,approval_status="approved",
                                 validation_status="synthetic",attributes=attrs,
                                 knowledge=dict(knowledge_text="Katalog sintetis",collection_key="",rag_status="demo"),
                                 price_validation=dict(validation_result="synthetic",action_needed="")))
    rates = [dict(rate_id=f"DEMO-R{i}",min_units=lo,max_units=hi,tier_raw=label,price_type=kind,price_idr=price)
             for i,(lo,hi,label,kind,price) in enumerate(((1,12,"1–12","fixed",43000),(13,30,"13–30","fixed",79000),
                                                          (31,None,"31+","contact_us",None)),1)]
    gallery = [dict(image_path=picture("money",f"gallery_{i}",i),name_raw=f"Buket uang demo {i}",source_page=i) for i in (1,2,3)]
    return dict(metadata=dict(schema_version="1.1.0-draft",snapshot=snapshot,revision=None,source="Katalog florist fiktif",
                              synced_at="2025-01-01T00:00:00Z",manifest_sha256=sha256(encode(pictures)).hexdigest(),
                              classification="public_demo"),
                products=products,money_rates=rates,money_gallery=gallery,collections=[],exceptions=[],
                business_validations=[dict(validation_id=f"{p['product_id']}-pricing",implementation_status="implemented") for p in products],
                addons=[dict(addon_id="DEMO-A1",name_std="Kartu ucapan demo",price_idr=11000,price_type="fixed",
                             condition_note="Contoh sintetis",validation_status="synthetic")],
                rules=[dict(rule_id="BR11",rule_summary="Estimasi demo mencakup nominal uang dan tarif rangkaian.",
                            verified="True",status="Demo")],
                quality=dict(counts=dict(products=len(products),product_images=len(pictures)-len(gallery),gallery=len(gallery)),
                             checks=[dict(check_id="DEMO-Q1",description="Ilustrasi asli dengan referensi lokal",passed=True,rows_with_issue=0)])), pictures


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=OUTPUT)
    options = parser.parse_args()
    output = options.output.resolve()
    protected = OUTPUT.parents[2] / "data"
    if output.is_relative_to(protected.resolve()) or output == protected.parent:
        parser.error("Choose the portfolio folder or a dedicated temporary output")
    output.mkdir(parents=True, exist_ok=True)
    catalog, pictures = make_catalog(output)
    (output/"bi.json").write_bytes(encode(make_bi()))
    (output/"catalog.json").write_bytes(encode(catalog))
    (output/"images.json").write_bytes(encode(pictures))
    (output/"mark.png").write_bytes(artwork(3, 144))


if __name__ == "__main__":
    main()
