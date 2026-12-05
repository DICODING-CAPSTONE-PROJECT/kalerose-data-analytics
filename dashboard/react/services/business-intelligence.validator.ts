import type {
  BusinessIntelligenceData,
  ContributionMetrics
} from "../types/business-intelligence";

type Schema =
  | { kind: "string" | "number" | "boolean" }
  | { kind: "literal"; value: string | null }
  | { kind: "array"; item: Schema }
  | { kind: "union"; options: Schema[] }
  | { kind: "reference"; name: string }
  | {
      kind: "object";
      fields: Record<
        string,
        { optional: boolean; schema: Schema }
      >;
      parents: string[];
    };

const schemas: Record<string, Schema> =
{
  "BIDateQuality": {
    "kind": "union",
    "options": [
      {
        "kind": "literal",
        "value": "original"
      },
      {
        "kind": "literal",
        "value": "inferred"
      },
      {
        "kind": "literal",
        "value": "not_recorded"
      }
    ]
  },
  "BusinessSegment": {
    "kind": "union",
    "options": [
      {
        "kind": "literal",
        "value": "Budget"
      },
      {
        "kind": "literal",
        "value": "Standard"
      },
      {
        "kind": "literal",
        "value": "Premium"
      },
      {
        "kind": "literal",
        "value": "Luxury"
      },
      {
        "kind": "literal",
        "value": "Exclusive"
      }
    ]
  },
  "BusinessPriority": {
    "kind": "union",
    "options": [
      {
        "kind": "literal",
        "value": "High"
      },
      {
        "kind": "literal",
        "value": "Medium"
      },
      {
        "kind": "literal",
        "value": "Low"
      }
    ]
  },
  "BIMetadata": {
    "kind": "object",
    "fields": {
      "project": {
        "optional": false,
        "schema": {
          "kind": "string"
        }
      },
      "data_scope": {
        "optional": false,
        "schema": {
          "kind": "string"
        }
      },
      "currency": {
        "optional": false,
        "schema": {
          "kind": "string"
        }
      },
      "source_sha256": {
        "optional": false,
        "schema": {
          "kind": "string"
        }
      },
      "financial_status": {
        "optional": false,
        "schema": {
          "kind": "string"
        }
      },
      "data_classification": {
        "optional": false,
        "schema": {
          "kind": "string"
        }
      },
      "publication_status": {
        "optional": false,
        "schema": {
          "kind": "string"
        }
      },
      "database_status": {
        "optional": false,
        "schema": {
          "kind": "string"
        }
      },
      "api_contract_status": {
        "optional": false,
        "schema": {
          "kind": "string"
        }
      },
      "forecasting_status": {
        "optional": false,
        "schema": {
          "kind": "string"
        }
      },
      "product_semantic_review": {
        "optional": false,
        "schema": {
          "kind": "string"
        }
      },
      "product_report_inventory": {
        "optional": false,
        "schema": {
          "kind": "string"
        }
      }
    },
    "parents": []
  },
  "FinancialSummary": {
    "kind": "object",
    "fields": {
      "total_transactions": {
        "optional": false,
        "schema": {
          "kind": "number"
        }
      },
      "recorded_product_amount": {
        "optional": false,
        "schema": {
          "kind": "number"
        }
      },
      "recorded_shipping_amount": {
        "optional": false,
        "schema": {
          "kind": "number"
        }
      },
      "recorded_order_amount": {
        "optional": false,
        "schema": {
          "kind": "number"
        }
      },
      "average_order_value": {
        "optional": false,
        "schema": {
          "kind": "number"
        }
      },
      "median_order_value": {
        "optional": false,
        "schema": {
          "kind": "number"
        }
      },
      "minimum_order_value": {
        "optional": false,
        "schema": {
          "kind": "number"
        }
      },
      "maximum_order_value": {
        "optional": false,
        "schema": {
          "kind": "number"
        }
      },
      "shipping_share_pct": {
        "optional": false,
        "schema": {
          "kind": "number"
        }
      },
      "zero_shipping_records": {
        "optional": false,
        "schema": {
          "kind": "number"
        }
      },
      "zero_shipping_rate_pct": {
        "optional": false,
        "schema": {
          "kind": "number"
        }
      },
      "positive_shipping_records": {
        "optional": false,
        "schema": {
          "kind": "number"
        }
      },
      "median_positive_shipping": {
        "optional": false,
        "schema": {
          "kind": "union",
          "options": [
            {
              "kind": "number"
            },
            {
              "kind": "literal",
              "value": null
            }
          ]
        }
      }
    },
    "parents": []
  },
  "FinancialMetrics": {
    "kind": "object",
    "fields": {
      "transactions": {
        "optional": false,
        "schema": {
          "kind": "number"
        }
      },
      "recorded_product_amount": {
        "optional": false,
        "schema": {
          "kind": "number"
        }
      },
      "recorded_shipping_amount": {
        "optional": false,
        "schema": {
          "kind": "number"
        }
      },
      "recorded_order_amount": {
        "optional": false,
        "schema": {
          "kind": "number"
        }
      },
      "average_order_value": {
        "optional": false,
        "schema": {
          "kind": "number"
        }
      },
      "median_order_value": {
        "optional": false,
        "schema": {
          "kind": "number"
        }
      }
    },
    "parents": []
  },
  "ContributionMetrics": {
    "kind": "object",
    "fields": {
      "transaction_share_pct": {
        "optional": false,
        "schema": {
          "kind": "number"
        }
      },
      "product_amount_share_pct": {
        "optional": false,
        "schema": {
          "kind": "number"
        }
      },
      "order_amount_share_pct": {
        "optional": false,
        "schema": {
          "kind": "number"
        }
      }
    },
    "parents": [
      "FinancialMetrics"
    ]
  },
  "MonthlyPerformance": {
    "kind": "object",
    "fields": {
      "month": {
        "optional": false,
        "schema": {
          "kind": "string"
        }
      },
      "original_dates": {
        "optional": false,
        "schema": {
          "kind": "number"
        }
      },
      "inferred_dates": {
        "optional": false,
        "schema": {
          "kind": "number"
        }
      },
      "mom_growth_pct": {
        "optional": false,
        "schema": {
          "kind": "union",
          "options": [
            {
              "kind": "number"
            },
            {
              "kind": "literal",
              "value": null
            }
          ]
        }
      },
      "reporting_completeness": {
        "optional": false,
        "schema": {
          "kind": "string"
        }
      }
    },
    "parents": [
      "FinancialMetrics"
    ]
  },
  "TemporalIntelligence": {
    "kind": "object",
    "fields": {
      "observed_months": {
        "optional": false,
        "schema": {
          "kind": "number"
        }
      },
      "dated_transactions": {
        "optional": false,
        "schema": {
          "kind": "number"
        }
      },
      "dated_amount": {
        "optional": false,
        "schema": {
          "kind": "number"
        }
      },
      "unallocated_amount": {
        "optional": false,
        "schema": {
          "kind": "number"
        }
      },
      "peak_months": {
        "optional": false,
        "schema": {
          "kind": "array",
          "item": {
            "kind": "string"
          }
        }
      },
      "reporting_completeness": {
        "optional": false,
        "schema": {
          "kind": "string"
        }
      },
      "monthly_performance": {
        "optional": false,
        "schema": {
          "kind": "array",
          "item": {
            "kind": "reference",
            "name": "MonthlyPerformance"
          }
        }
      }
    },
    "parents": []
  },
  "ProductPerformance": {
    "kind": "object",
    "fields": {
      "business_product_label": {
        "optional": false,
        "schema": {
          "kind": "string"
        }
      }
    },
    "parents": [
      "ContributionMetrics"
    ]
  },
  "OrderSegmentPerformance": {
    "kind": "object",
    "fields": {
      "business_segment": {
        "optional": false,
        "schema": {
          "kind": "reference",
          "name": "BusinessSegment"
        }
      }
    },
    "parents": [
      "ContributionMetrics"
    ]
  },
  "ValueConcentration": {
    "kind": "object",
    "fields": {
      "top_percentage": {
        "optional": false,
        "schema": {
          "kind": "number"
        }
      },
      "transactions": {
        "optional": false,
        "schema": {
          "kind": "number"
        }
      },
      "recorded_order_amount": {
        "optional": false,
        "schema": {
          "kind": "number"
        }
      },
      "amount_share_pct": {
        "optional": false,
        "schema": {
          "kind": "number"
        }
      }
    },
    "parents": []
  },
  "ShippingCorrelation": {
    "kind": "object",
    "fields": {
      "index": {
        "optional": false,
        "schema": {
          "kind": "number"
        }
      },
      "population": {
        "optional": false,
        "schema": {
          "kind": "string"
        }
      },
      "method": {
        "optional": false,
        "schema": {
          "kind": "string"
        }
      },
      "transactions": {
        "optional": false,
        "schema": {
          "kind": "number"
        }
      },
      "coefficient": {
        "optional": false,
        "schema": {
          "kind": "union",
          "options": [
            {
              "kind": "number"
            },
            {
              "kind": "literal",
              "value": null
            }
          ]
        }
      },
      "p_value": {
        "optional": false,
        "schema": {
          "kind": "union",
          "options": [
            {
              "kind": "number"
            },
            {
              "kind": "literal",
              "value": null
            }
          ]
        }
      },
      "status": {
        "optional": false,
        "schema": {
          "kind": "string"
        }
      },
      "p_value_holm": {
        "optional": false,
        "schema": {
          "kind": "union",
          "options": [
            {
              "kind": "number"
            },
            {
              "kind": "literal",
              "value": null
            }
          ]
        }
      },
      "decision": {
        "optional": false,
        "schema": {
          "kind": "string"
        }
      }
    },
    "parents": []
  },
  "ShippingHypothesisTest": {
    "kind": "object",
    "fields": {
      "index": {
        "optional": false,
        "schema": {
          "kind": "number"
        }
      },
      "population": {
        "optional": false,
        "schema": {
          "kind": "string"
        }
      },
      "test": {
        "optional": false,
        "schema": {
          "kind": "string"
        }
      },
      "comparison": {
        "optional": false,
        "schema": {
          "kind": "string"
        }
      },
      "group_sizes": {
        "optional": false,
        "schema": {
          "kind": "string"
        }
      },
      "statistic": {
        "optional": false,
        "schema": {
          "kind": "union",
          "options": [
            {
              "kind": "number"
            },
            {
              "kind": "literal",
              "value": null
            }
          ]
        }
      },
      "p_value": {
        "optional": false,
        "schema": {
          "kind": "union",
          "options": [
            {
              "kind": "number"
            },
            {
              "kind": "literal",
              "value": null
            }
          ]
        }
      },
      "effect_size": {
        "optional": false,
        "schema": {
          "kind": "union",
          "options": [
            {
              "kind": "number"
            },
            {
              "kind": "literal",
              "value": null
            }
          ]
        }
      },
      "effect_size_method": {
        "optional": false,
        "schema": {
          "kind": "string"
        }
      },
      "status": {
        "optional": false,
        "schema": {
          "kind": "string"
        }
      },
      "p_value_holm": {
        "optional": false,
        "schema": {
          "kind": "union",
          "options": [
            {
              "kind": "number"
            },
            {
              "kind": "literal",
              "value": null
            }
          ]
        }
      },
      "decision": {
        "optional": false,
        "schema": {
          "kind": "string"
        }
      }
    },
    "parents": []
  },
  "ShippingSensitivity": {
    "kind": "object",
    "fields": {
      "index": {
        "optional": false,
        "schema": {
          "kind": "number"
        }
      },
      "population": {
        "optional": false,
        "schema": {
          "kind": "string"
        }
      },
      "transactions": {
        "optional": false,
        "schema": {
          "kind": "number"
        }
      },
      "recorded_shipping_amount": {
        "optional": false,
        "schema": {
          "kind": "number"
        }
      },
      "mean_shipping": {
        "optional": false,
        "schema": {
          "kind": "number"
        }
      },
      "median_shipping": {
        "optional": false,
        "schema": {
          "kind": "number"
        }
      },
      "spearman_coefficient": {
        "optional": false,
        "schema": {
          "kind": "union",
          "options": [
            {
              "kind": "number"
            },
            {
              "kind": "literal",
              "value": null
            }
          ]
        }
      }
    },
    "parents": []
  },
  "ShippingBySegment": {
    "kind": "object",
    "fields": {
      "business_segment": {
        "optional": false,
        "schema": {
          "kind": "reference",
          "name": "BusinessSegment"
        }
      },
      "transactions": {
        "optional": false,
        "schema": {
          "kind": "number"
        }
      },
      "recorded_product_amount": {
        "optional": false,
        "schema": {
          "kind": "number"
        }
      },
      "recorded_shipping_amount": {
        "optional": false,
        "schema": {
          "kind": "number"
        }
      },
      "recorded_order_amount": {
        "optional": false,
        "schema": {
          "kind": "number"
        }
      },
      "mean_shipping": {
        "optional": false,
        "schema": {
          "kind": "number"
        }
      },
      "median_shipping": {
        "optional": false,
        "schema": {
          "kind": "number"
        }
      },
      "average_order_value": {
        "optional": false,
        "schema": {
          "kind": "number"
        }
      },
      "zero_shipping_records": {
        "optional": false,
        "schema": {
          "kind": "number"
        }
      },
      "positive_shipping_records": {
        "optional": false,
        "schema": {
          "kind": "number"
        }
      },
      "mean_positive_shipping": {
        "optional": false,
        "schema": {
          "kind": "union",
          "options": [
            {
              "kind": "number"
            },
            {
              "kind": "literal",
              "value": null
            }
          ]
        }
      },
      "median_positive_shipping": {
        "optional": false,
        "schema": {
          "kind": "union",
          "options": [
            {
              "kind": "number"
            },
            {
              "kind": "literal",
              "value": null
            }
          ]
        }
      },
      "transaction_share_pct": {
        "optional": false,
        "schema": {
          "kind": "number"
        }
      },
      "zero_shipping_rate_pct": {
        "optional": false,
        "schema": {
          "kind": "number"
        }
      },
      "shipping_share_of_order_pct": {
        "optional": false,
        "schema": {
          "kind": "number"
        }
      }
    },
    "parents": []
  },
  "ShippingIntelligence": {
    "kind": "object",
    "fields": {
      "recorded_shipping_amount": {
        "optional": false,
        "schema": {
          "kind": "number"
        }
      },
      "mean_shipping_all": {
        "optional": false,
        "schema": {
          "kind": "number"
        }
      },
      "median_shipping_all": {
        "optional": false,
        "schema": {
          "kind": "number"
        }
      },
      "mean_positive_shipping": {
        "optional": false,
        "schema": {
          "kind": "union",
          "options": [
            {
              "kind": "number"
            },
            {
              "kind": "literal",
              "value": null
            }
          ]
        }
      },
      "median_positive_shipping": {
        "optional": false,
        "schema": {
          "kind": "union",
          "options": [
            {
              "kind": "number"
            },
            {
              "kind": "literal",
              "value": null
            }
          ]
        }
      },
      "zero_shipping_records": {
        "optional": false,
        "schema": {
          "kind": "number"
        }
      },
      "zero_shipping_rate_pct": {
        "optional": false,
        "schema": {
          "kind": "number"
        }
      },
      "positive_shipping_records": {
        "optional": false,
        "schema": {
          "kind": "number"
        }
      },
      "shipping_share_pct": {
        "optional": false,
        "schema": {
          "kind": "number"
        }
      },
      "review_candidates": {
        "optional": false,
        "schema": {
          "kind": "number"
        }
      },
      "outlier_review_status": {
        "optional": false,
        "schema": {
          "kind": "string"
        }
      },
      "correlations": {
        "optional": false,
        "schema": {
          "kind": "array",
          "item": {
            "kind": "reference",
            "name": "ShippingCorrelation"
          }
        }
      },
      "hypothesis_tests": {
        "optional": false,
        "schema": {
          "kind": "array",
          "item": {
            "kind": "reference",
            "name": "ShippingHypothesisTest"
          }
        }
      },
      "sensitivity": {
        "optional": false,
        "schema": {
          "kind": "array",
          "item": {
            "kind": "reference",
            "name": "ShippingSensitivity"
          }
        }
      },
      "by_segment": {
        "optional": false,
        "schema": {
          "kind": "array",
          "item": {
            "kind": "reference",
            "name": "ShippingBySegment"
          }
        }
      },
      "inference_status": {
        "optional": false,
        "schema": {
          "kind": "string"
        }
      },
      "shipping_price_estimator": {
        "optional": false,
        "schema": {
          "kind": "string"
        }
      }
    },
    "parents": []
  },
  "DateQualityBreakdown": {
    "kind": "object",
    "fields": {
      "date_quality": {
        "optional": false,
        "schema": {
          "kind": "reference",
          "name": "BIDateQuality"
        }
      },
      "transactions": {
        "optional": false,
        "schema": {
          "kind": "number"
        }
      },
      "recorded_order_amount": {
        "optional": false,
        "schema": {
          "kind": "number"
        }
      },
      "transaction_share_pct": {
        "optional": false,
        "schema": {
          "kind": "number"
        }
      },
      "amount_share_pct": {
        "optional": false,
        "schema": {
          "kind": "number"
        }
      }
    },
    "parents": []
  },
  "DataQualityIntelligence": {
    "kind": "object",
    "fields": {
      "total_transactions": {
        "optional": false,
        "schema": {
          "kind": "number"
        }
      },
      "original_dates": {
        "optional": false,
        "schema": {
          "kind": "number"
        }
      },
      "inferred_dates": {
        "optional": false,
        "schema": {
          "kind": "number"
        }
      },
      "missing_dates": {
        "optional": false,
        "schema": {
          "kind": "number"
        }
      },
      "dated_transactions": {
        "optional": false,
        "schema": {
          "kind": "number"
        }
      },
      "dated_transaction_coverage_pct": {
        "optional": false,
        "schema": {
          "kind": "number"
        }
      },
      "original_date_coverage_pct": {
        "optional": false,
        "schema": {
          "kind": "number"
        }
      },
      "period_allocatable_amount": {
        "optional": false,
        "schema": {
          "kind": "number"
        }
      },
      "unallocated_amount": {
        "optional": false,
        "schema": {
          "kind": "number"
        }
      },
      "unallocated_amount_share_pct": {
        "optional": false,
        "schema": {
          "kind": "number"
        }
      },
      "missing_product_names": {
        "optional": false,
        "schema": {
          "kind": "number"
        }
      },
      "missing_product_name_pct": {
        "optional": false,
        "schema": {
          "kind": "number"
        }
      },
      "shipping_review_candidates": {
        "optional": false,
        "schema": {
          "kind": "number"
        }
      },
      "product_semantic_review": {
        "optional": false,
        "schema": {
          "kind": "string"
        }
      },
      "payment_verification": {
        "optional": false,
        "schema": {
          "kind": "string"
        }
      },
      "reporting_completeness": {
        "optional": false,
        "schema": {
          "kind": "string"
        }
      },
      "date_quality_breakdown": {
        "optional": false,
        "schema": {
          "kind": "array",
          "item": {
            "kind": "reference",
            "name": "DateQualityBreakdown"
          }
        }
      }
    },
    "parents": []
  },
  "BusinessRisk": {
    "kind": "object",
    "fields": {
      "risk_id": {
        "optional": false,
        "schema": {
          "kind": "string"
        }
      },
      "risk": {
        "optional": false,
        "schema": {
          "kind": "string"
        }
      },
      "evidence": {
        "optional": false,
        "schema": {
          "kind": "string"
        }
      },
      "impact": {
        "optional": false,
        "schema": {
          "kind": "string"
        }
      },
      "proposed_priority": {
        "optional": false,
        "schema": {
          "kind": "reference",
          "name": "BusinessPriority"
        }
      }
    },
    "parents": []
  },
  "BusinessRecommendation": {
    "kind": "object",
    "fields": {
      "insight_id": {
        "optional": false,
        "schema": {
          "kind": "string"
        }
      },
      "dimension": {
        "optional": false,
        "schema": {
          "kind": "string"
        }
      },
      "finding": {
        "optional": false,
        "schema": {
          "kind": "string"
        }
      },
      "recommended_action": {
        "optional": false,
        "schema": {
          "kind": "string"
        }
      },
      "proposed_priority": {
        "optional": false,
        "schema": {
          "kind": "reference",
          "name": "BusinessPriority"
        }
      },
      "suggested_responsible_role": {
        "optional": false,
        "schema": {
          "kind": "string"
        }
      },
      "status": {
        "optional": false,
        "schema": {
          "kind": "string"
        }
      }
    },
    "parents": []
  },
  "KPIDefinition": {
    "kind": "object",
    "fields": {
      "kpi_id": {
        "optional": false,
        "schema": {
          "kind": "string"
        }
      },
      "display_name": {
        "optional": false,
        "schema": {
          "kind": "string"
        }
      },
      "formula": {
        "optional": false,
        "schema": {
          "kind": "string"
        }
      },
      "unit": {
        "optional": false,
        "schema": {
          "kind": "string"
        }
      },
      "population": {
        "optional": false,
        "schema": {
          "kind": "string"
        }
      },
      "interpretation_limit": {
        "optional": false,
        "schema": {
          "kind": "string"
        }
      },
      "target": {
        "optional": false,
        "schema": {
          "kind": "union",
          "options": [
            {
              "kind": "number"
            },
            {
              "kind": "literal",
              "value": null
            }
          ]
        }
      },
      "target_status": {
        "optional": false,
        "schema": {
          "kind": "string"
        }
      }
    },
    "parents": []
  },
  "UnsupportedMetric": {
    "kind": "object",
    "fields": {
      "metric": {
        "optional": false,
        "schema": {
          "kind": "string"
        }
      },
      "required_data": {
        "optional": false,
        "schema": {
          "kind": "string"
        }
      }
    },
    "parents": []
  },
  "BusinessIntelligenceData": {
    "kind": "object",
    "fields": {
      "schema_version": {
        "optional": false,
        "schema": {
          "kind": "string"
        }
      },
      "metadata": {
        "optional": false,
        "schema": {
          "kind": "reference",
          "name": "BIMetadata"
        }
      },
      "financial_summary": {
        "optional": false,
        "schema": {
          "kind": "reference",
          "name": "FinancialSummary"
        }
      },
      "temporal": {
        "optional": false,
        "schema": {
          "kind": "reference",
          "name": "TemporalIntelligence"
        }
      },
      "product_performance": {
        "optional": false,
        "schema": {
          "kind": "array",
          "item": {
            "kind": "reference",
            "name": "ProductPerformance"
          }
        }
      },
      "order_segments": {
        "optional": false,
        "schema": {
          "kind": "array",
          "item": {
            "kind": "reference",
            "name": "OrderSegmentPerformance"
          }
        }
      },
      "value_concentration": {
        "optional": false,
        "schema": {
          "kind": "array",
          "item": {
            "kind": "reference",
            "name": "ValueConcentration"
          }
        }
      },
      "shipping": {
        "optional": false,
        "schema": {
          "kind": "reference",
          "name": "ShippingIntelligence"
        }
      },
      "data_quality": {
        "optional": false,
        "schema": {
          "kind": "reference",
          "name": "DataQualityIntelligence"
        }
      },
      "business_risks": {
        "optional": false,
        "schema": {
          "kind": "array",
          "item": {
            "kind": "reference",
            "name": "BusinessRisk"
          }
        }
      },
      "recommendations": {
        "optional": false,
        "schema": {
          "kind": "array",
          "item": {
            "kind": "reference",
            "name": "BusinessRecommendation"
          }
        }
      },
      "kpi_dictionary": {
        "optional": false,
        "schema": {
          "kind": "array",
          "item": {
            "kind": "reference",
            "name": "KPIDefinition"
          }
        }
      },
      "unsupported_metrics": {
        "optional": false,
        "schema": {
          "kind": "array",
          "item": {
            "kind": "reference",
            "name": "UnsupportedMetric"
          }
        }
      }
    },
    "parents": []
  }
};


export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

function inspect(
  value: unknown,
  schema: Schema,
  location: string,
  errors: string[]
): void {

  switch (schema.kind) {

    case "reference": {
      const resolved = schemas[schema.name];

      if (!resolved) {
        errors.push(
          location + ": unknown schema " + schema.name
        );
        return;
      }

      inspect(value, resolved, location, errors);
      return;
    }

    case "literal":
      if (value !== schema.value) {
        errors.push(
          location + ": expected " +
          JSON.stringify(schema.value)
        );
      }
      return;

    case "string":
    case "boolean":
      if (typeof value !== schema.kind) {
        errors.push(
          location + ": expected " + schema.kind
        );
      }
      return;

    case "number":
      if (
        typeof value !== "number" ||
        !Number.isFinite(value)
      ) {
        errors.push(
          location + ": expected finite number"
        );
      }
      return;

    case "union": {
      const matches = schema.options.some(option => {
        const localErrors: string[] = [];

        inspect(
          value, option, location, localErrors
        );

        return localErrors.length === 0;
      });

      if (!matches) {
        errors.push(
          location + ": invalid union value"
        );
      }

      return;
    }

    case "array":
      if (!Array.isArray(value)) {
        errors.push(
          location + ": expected array"
        );
        return;
      }

      value.forEach((item, index) => {
        inspect(
          item,
          schema.item,
          location + "[" + index + "]",
          errors
        );
      });

      return;

    case "object": {
      if (
        typeof value !== "object" ||
        value === null ||
        Array.isArray(value)
      ) {
        errors.push(
          location + ": expected object"
        );
        return;
      }

      const object = value as Record<string, unknown>;

      for (const parent of schema.parents) {
        inspect(
          value,
          { kind: "reference", name: parent },
          location,
          errors
        );
      }

      for (const [key, field] of Object.entries(
        schema.fields
      )) {
        const fieldPath = location + "." + key;

        if (
          !Object.prototype.hasOwnProperty.call(
            object, key
          )
        ) {
          if (!field.optional) {
            errors.push(
              fieldPath + ": missing required field"
            );
          }
          continue;
        }

        inspect(
          object[key],
          field.schema,
          fieldPath,
          errors
        );
      }

      return;
    }
  }
}

export function validateBusinessIntelligence(
  input: unknown,
  portfolio = false
): ValidationResult {

  const errors: string[] = [];

  inspect(
    input,
    schemas.BusinessIntelligenceData,
    "business_intelligence",
    errors
  );

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  const data = input as BusinessIntelligenceData;

  const f = data.financial_summary;
  const t = data.temporal;
  const q = data.data_quality;
  const s = data.shipping;

  function check(
    condition: boolean,
    message: string
  ) {
    if (!condition) errors.push(message);
  }

  function equal(a: number, b: number) {
    return Math.abs(a - b) < 0.0001;
  }

  function count(value: number) {
    return Number.isSafeInteger(value) && value >= 0;
  }

  function sum<T>(
    rows: T[],
    getValue: (row: T) => number
  ) {
    return rows.reduce(
      (total, row) => total + getValue(row), 0
    );
  }

  check(
    data.schema_version === "1.0.0-draft",
    "Unsupported schema version"
  );

  check(
    data.metadata.currency === "IDR",
    "Unexpected currency"
  );

  check(
    data.metadata.data_classification === (portfolio ? "public_demo" : "internal"),
    "Unexpected data classification"
  );

  check(
    data.metadata.financial_status ===
      (portfolio ? "synthetic_demo" : "recorded_not_payment_verified"),
    "Unexpected financial status"
  );

  check(
    count(f.total_transactions) &&
      f.total_transactions > 0,
    "Invalid transaction count"
  );

  check(
    [
      f.recorded_product_amount,
      f.recorded_shipping_amount,
      f.recorded_order_amount
    ].every(count),
    "Invalid financial amounts"
  );

  check(
    f.recorded_product_amount +
      f.recorded_shipping_amount ===
      f.recorded_order_amount,
    "Financial composition mismatch"
  );

  check(
    equal(
      f.average_order_value,
      f.recorded_order_amount /
        f.total_transactions
    ),
    "Average order value mismatch"
  );

  check(
    t.dated_amount + t.unallocated_amount ===
      f.recorded_order_amount,
    "Temporal amount mismatch"
  );

  check(
    t.monthly_performance.length ===
      t.observed_months,
    "Observed month count mismatch"
  );

  check(
    new Set(
      t.monthly_performance.map(row => row.month)
    ).size === t.monthly_performance.length,
    "Duplicate monthly periods"
  );

  check(
    sum(
      t.monthly_performance,
      row => row.transactions
    ) === t.dated_transactions,
    "Monthly transaction mismatch"
  );

  check(
    sum(
      t.monthly_performance,
      row => row.recorded_order_amount
    ) === t.dated_amount,
    "Monthly amount mismatch"
  );

  const groups: {
    name: string;
    rows: ContributionMetrics[];
  }[] = [
    {
      name: "Product",
      rows: data.product_performance
    },
    {
      name: "Segment",
      rows: data.order_segments
    }
  ];

  for (const group of groups) {

    check(
      group.rows.every(row =>
        [
          row.transactions,
          row.recorded_product_amount,
          row.recorded_shipping_amount,
          row.recorded_order_amount
        ].every(count)
      ),
      group.name + ": invalid amounts or counts"
    );

    check(
      group.rows.every(row =>
        row.recorded_product_amount +
          row.recorded_shipping_amount ===
          row.recorded_order_amount
      ),
      group.name + ": row amount mismatch"
    );

    check(
      sum(group.rows, row => row.transactions) ===
        f.total_transactions,
      group.name + ": transaction mismatch"
    );

    check(
      sum(
        group.rows,
        row => row.recorded_product_amount
      ) === f.recorded_product_amount,
      group.name + ": product amount mismatch"
    );

    check(
      sum(
        group.rows,
        row => row.recorded_shipping_amount
      ) === f.recorded_shipping_amount,
      group.name + ": shipping amount mismatch"
    );

    check(
      sum(
        group.rows,
        row => row.recorded_order_amount
      ) === f.recorded_order_amount,
      group.name + ": order amount mismatch"
    );
  }

  check(
    q.original_dates +
      q.inferred_dates +
      q.missing_dates === f.total_transactions,
    "Date quality count mismatch"
  );

  check(
    q.original_dates + q.inferred_dates ===
      t.dated_transactions,
    "Dated population mismatch"
  );

  check(
    q.unallocated_amount === t.unallocated_amount,
    "Unallocated amount mismatch"
  );

  check(
    q.total_transactions === f.total_transactions,
    "Data quality population mismatch"
  );

  check(
    q.period_allocatable_amount === t.dated_amount,
    "Allocatable amount mismatch"
  );

  check(
    equal(
      q.dated_transaction_coverage_pct,
      t.dated_transactions /
        f.total_transactions * 100
    ),
    "Temporal coverage mismatch"
  );

  check(
    s.zero_shipping_records +
      s.positive_shipping_records ===
      f.total_transactions,
    "Shipping population mismatch"
  );

  check(
    s.zero_shipping_records ===
      f.zero_shipping_records &&
    s.positive_shipping_records ===
      f.positive_shipping_records,
    "Shipping summary count mismatch"
  );

  check(
    s.recorded_shipping_amount ===
      f.recorded_shipping_amount,
    "Shipping amount mismatch"
  );

  check(
    s.review_candidates ===
      q.shipping_review_candidates,
    "Shipping review count mismatch"
  );

  check(
    new Set(data.order_segments.map(row => row.business_segment)).size ===
      data.order_segments.length,
    "Duplicate order segments"
  );

  check(
    new Set(data.product_performance.map(row => row.business_product_label)).size ===
      data.product_performance.length,
    "Duplicate product labels"
  );

  check(
    [...s.correlations, ...s.hypothesis_tests].every(row =>
      [row.p_value, row.p_value_holm].every(value =>
        value === null || (value >= 0 && value <= 1)
      )
    ),
    "Shipping p-values must be between 0 and 1"
  );

  check(
    data.kpi_dictionary.every(
      kpi => kpi.target === null
    ),
    "Unexpected historical KPI target"
  );

  // Recursively reject transaction-level identifiers
  // and obvious personal-data fields.

  const forbidden = new Set([
    "transaction_id",
    "order_id",
    "customer_name",
    "customer_id",
    "whatsapp",
    "phone",
    "email",
    "password",
    "address",
    "access_token"
  ]);

  function inspectPrivacy(
    value: unknown,
    location: string
  ): void {

    if (Array.isArray(value)) {
      value.forEach((item, index) =>
        inspectPrivacy(
          item,
          location + "[" + index + "]"
        )
      );
      return;
    }

    if (
      typeof value !== "object" ||
      value === null
    ) return;

    for (const [key, item] of Object.entries(value)) {
      if (forbidden.has(key.toLowerCase())) {
        errors.push(
          "Restricted field: " + location + "." + key
        );
      }

      inspectPrivacy(
        item,
        location + "." + key
      );
    }
  }

  inspectPrivacy(data, "business_intelligence");

  return {
    valid: errors.length === 0,
    errors
  };
}

export function parseBusinessIntelligence(
  input: unknown,
  portfolio = false
): BusinessIntelligenceData {

  const result = validateBusinessIntelligence(input, portfolio);

  if (!result.valid) {
    throw new Error(
      "Business Intelligence validation failed:\n" +
      result.errors.join("\n")
    );
  }

  return input as BusinessIntelligenceData;
}
