"""Common run-event format for extraction, cleaning and validation."""
from datetime import datetime, timezone
import json

STAGES = {"extraction", "cleaning", "validation"}
OUTCOMES = {"passed", "failed", "skipped"}


def make_event(run_id, stage, outcome, *, inputs, outputs, counts, checks, reason=None):
    if not run_id or stage not in STAGES or outcome not in OUTCOMES:
        raise ValueError("Invalid run identity, stage or outcome")
    if outcome != "passed" and not reason:
        raise ValueError("Failed and skipped events require a reason")
    if any(type(value) is not int or value < 0 for value in counts.values()):
        raise ValueError("Record counts must be nonnegative integers")
    return {
        "schema_version": 1,
        "timestamp_utc": datetime.now(timezone.utc).isoformat(),
        "run_id": run_id,
        "stage": stage,
        "outcome": outcome,
        "inputs": inputs,
        "outputs": outputs,
        "counts": counts,
        "checks": checks,
        "reason": reason,
    }


def dump_event(event):
    """Serialize one event as a JSON Lines record."""
    return json.dumps(event, ensure_ascii=False, sort_keys=True, allow_nan=False)
