"""Validate manifest-backed business additions to Naura's extraction."""
import json
import re

VALIDATION_COLUMNS = "validation_id implementation_status"
SCHEMA = "1.1.0-draft"
BUSINESS_COLUMNS = {
    "product_pricing": "product_id business_pricing_status price_idr pricing_note requires_admin_contact explicitly_free business_validation_status business_validation_reference availability_note",
    "product_variants": "variant_id product_id source_product_id variant_name variant_attributes image_file price_override_idr availability_status",
    "product_images": "product_id image_file source_product_id",
    "product_id_mappings": "legacy_product_id canonical_product_id variant_id mapping_reason mapping_status business_validation_reference",
}


def apply_business(tables, products, load_image, require, index, integer):
    by_id = index(products, "product_id")
    aliases = index(tables["product_id_mappings"], "legacy_product_id")
    variants = index(tables["product_variants"], "variant_id")
    pricing = index(tables["product_pricing"], "product_id")
    canonical = by_id.keys() - aliases.keys()
    require(aliases.keys() <= by_id.keys() and pricing.keys() <= canonical, "ID bisnis tidak dikenal")
    for legacy, mapping in aliases.items():
        target = mapping["canonical_product_id"]
        variant = variants.get(mapping["variant_id"])
        require(target in canonical and variant and variant["product_id"] == target
                and variant["source_product_id"] == legacy and mapping["mapping_status"] == "approved"
                and mapping["mapping_reason"].strip() and mapping["business_validation_reference"].strip(),
                f"Pemetaan ID tidak valid: {legacy}")
        source = by_id[legacy]
        by_id[target].setdefault("legacy_id_mappings", []).append({
            **mapping, "source_key": source["registry"]["source_key"], "raw_id": source["raw_id"],
        })

    def add_image(target, source, file):
        path = load_image(file, source["product_type"])
        entries = target.setdefault("images", [])
        existing = next((entry for entry in entries if entry["image_path"] == path), None)
        if existing:
            require(existing["source_product_id"] == source["product_id"], f"Provenance foto ambigu: {path}")
        else:
            entries.append({"image_path": path, "source_product_id": source["product_id"],
                            "source_file": source["source_file"], "source_catalog": source["source_catalog"],
                            "source_page": source["source_page"], "source_image_file": file})
        return path

    for product in products:
        id_ = product["product_id"]
        if id_ in canonical:
            add_image(product, product, product["image_file"])
        else:
            add_image(by_id[aliases[id_]["canonical_product_id"]], product, product["image_file"])

    def linked_source(target, source):
        return target in canonical and (source == target or
                (source in aliases and aliases[source]["canonical_product_id"] == target))

    for entry in tables["product_images"]:
        target, source = entry["product_id"], entry["source_product_id"]
        require(linked_source(target, source), "Relasi sumber foto tidak valid")
        add_image(by_id[target], by_id[source], entry["image_file"])

    for id_, variant in variants.items():
        target, source = variant["product_id"], variant["source_product_id"]
        require(re.fullmatch(r"[A-Za-z0-9_-]+", id_) and linked_source(target, source)
                and (source == target or aliases[source]["variant_id"] == id_), f"Relasi varian tidak valid: {id_}")
        attributes = json.loads(variant["variant_attributes"] or "{}")
        require(isinstance(attributes, dict) and all(key.strip() and isinstance(value, str) and value.strip()
                for key, value in attributes.items()), f"Atribut varian tidak valid: {id_}")
        product = by_id[target]
        file = variant["image_file"]
        photo = next((entry["image_path"] for entry in product["images"]
                      if entry["source_product_id"] == source and entry["source_image_file"] == file), None)
        require(not file or photo, f"Referensi foto varian tidak valid: {id_}")
        if source != target:
            require(file == by_id[source]["image_file"], f"Foto asli varian belum dipetakan: {id_}")
        options = product.setdefault("variants", [])
        options.append({**variant, "variant_name": variant["variant_name"].strip() or f"Varian {len(options) + 1}",
                        "variant_attributes": attributes, "image_path": photo,
                        "price_override_idr": integer(variant["price_override_idr"], 1, optional=True),
                        "availability_status": variant["availability_status"].strip() or None})

    for id_, entry in pricing.items():
        product = by_id[id_]
        status = entry["business_pricing_status"]
        price = integer(entry["price_idr"], optional=True)
        require(all(entry[key] in {"True", "False"} for key in ("explicitly_free", "requires_admin_contact")),
                f"Penanda harga tidak valid: {id_}")
        contact = entry["requires_admin_contact"] == "True"
        free = entry["explicitly_free"] == "True"
        note = entry["pricing_note"].strip()
        require(entry["business_validation_status"] == "confirmed" and entry["business_validation_reference"].strip()
                and free == (price == 0) and (
                    (status == "fixed_price" and price is not None and not contact)
                    or (status == "custom_price" and price is None and contact and note)
                    or (status == "by_request" and price is None and contact and note)
                    or (status == "unavailable" and price is None and not contact)
                ), f"Harga bisnis tidak konsisten: {id_}")
        product.update({**entry, "source_price_idr": product["price_idr"], "price_idr": price, "explicitly_free": free,
                        "requires_admin_contact": contact, "pricing_note": note})

    result = [product for product in products if product["product_id"] in canonical]
    for product in result:
        require(product["price_idr"] is not None or
                all(variant["price_override_idr"] is None for variant in product.get("variants", [])),
                f"Varian memiliki nominal tanpa harga tetap: {product['product_id']}")
    return result


def validation_register(entries, products, require, index):
    register = index(entries, "validation_id")
    references = {p["business_validation_reference"] for p in products if "business_validation_reference" in p}
    references.update(mapping["business_validation_reference"] for product in products
                      for mapping in product.get("legacy_id_mappings", []))
    require(all(key.strip() and entry["implementation_status"] in {"implemented", "pending", "unresolved"}
                for key, entry in register.items()), "Status register bisnis tidak valid")
    require(references == {key for key, entry in register.items()
                           if entry["implementation_status"] == "implemented"},
            "Referensi register bisnis berbeda dari produk")
    return [{"validation_id": key, "implementation_status": entry["implementation_status"]}
            for key, entry in register.items()]
