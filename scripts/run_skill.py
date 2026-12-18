#!/usr/bin/env python3
"""Python runner and input validator for dat-funnel-conversion-dropoff."""

import argparse
import json
import sys
from pathlib import Path
from typing import Any, Dict, List

SKILL_SPEC: Dict[str, Any] = json.loads(r"""{
  "id": "206",
  "slug": "dat-funnel-conversion-dropoff",
  "title": "Multi-Step Product and Checkout Funnel Drop-Off Diagnosis",
  "description": "Analyzes sequential user conversion funnels across product onboarding or e-commerce checkout to pinpoint exact drop-off steps, segment disparities, and highest-leverage conversion opportunities.",
  "category": "Data Analytics & Spreadsheets",
  "language": "en",
  "nd30Compliant": false,
  "inputsRequired": [
    {
      "field": "Event Log",
      "detail": "Table with user_id/session_id, event_name, timestamp, and segment attributes (device, country, source)."
    },
    {
      "field": "Ordered Funnel Steps",
      "detail": "Exact sequence of 3-8 event names from entry to completion."
    },
    {
      "field": "Counting Mode & Window",
      "detail": "Unique users vs sessions, and max allowed time from Step 1 to final step."
    },
    {
      "field": "Comparison Segments",
      "detail": "Dimensions to slice by (e.g., iOS vs Android vs Web, new vs returning)."
    }
  ],
  "workflowSteps": [
    {
      "stepTitle": "Standardize Funnel Events and Window",
      "actions": [
        "Filter event logs to the target date range and deduplicate multiple fires of the same step within one session/window.",
        "Enforce strict monotonic timestamps: Step k must occur at or after Step k-1 within the conversion window."
      ]
    },
    {
      "stepTitle": "Compute Overall Funnel Metrics",
      "actions": [
        "Calculate user/session counts at each step, step-to-step conversion %, drop-off count, and cumulative conversion %.",
        "Verify no step count exceeds the prior step (if using strict sequential funnel)."
      ]
    },
    {
      "stepTitle": "Measure Time-to-Convert Between Steps",
      "actions": [
        "Compute median and p90 elapsed time between consecutive steps.",
        "Flag steps with abnormally long delays, which often indicate form friction, OTP delays, or external redirects."
      ]
    },
    {
      "stepTitle": "Segment and Isolate Bottlenecks",
      "actions": [
        "Break down step-to-step conversion by device, browser, payment method, or acquisition channel.",
        "Check for zero-conversion pockets (e.g., Safari mobile failing on Step 3) that point to UI or tracking bugs."
      ]
    },
    {
      "stepTitle": "Prioritize Opportunity Sizing",
      "actions": [
        "Estimate incremental completions if the worst-performing step improves to the benchmark or top segment rate.",
        "Deliver a ranked list of funnel fixes with estimated impact."
      ]
    }
  ],
  "rules": [
    "Step Conversion(k) = users_reaching_step(k) / users_reaching_step(k-1).",
    "Drop-off Volume(k) = users_reaching_step(k-1) - users_reaching_step(k).",
    "Opportunity Sizing: Incremental Conversions = DropOff(k) * TargetLift * Downstream_Completion_Rate(k -> end)."
  ],
  "pitfalls": [
    "Counting users who skipped Step 2 via a deep link in an unordered funnel, creating >100% step conversion.",
    "Aggregating mobile and desktop together and missing a broken mobile-only payment button.",
    "Confusing a missing tracking event (client-side ad-blocker drop) with an actual user drop-off."
  ],
  "checklist": [
    "Sequential funnel table with counts, step-to-step %, cumulative %, and median step transition time.",
    "Segmented breakdown table highlighting worst-performing device/channel combinations.",
    "Root-cause hypothesis list distinguishing UX friction from potential tracking/bug failures.",
    "Quantified opportunity sizing for top 2-3 bottleneck steps."
  ]
}""")


def build_template() -> Dict[str, str]:
    """Create starter JSON keyed by every required field."""
    return {item["field"]: "" for item in SKILL_SPEC["inputsRequired"]}


def validate_payload(payload: Dict[str, Any]) -> Dict[str, Any]:
    """Validate input JSON against required fields."""
    missing: List[str] = []
    present: List[str] = []
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        val = payload.get(field)
        if val is None or (isinstance(val, str) and not val.strip()):
            missing.append(field)
        else:
            present.append(field)
    total = len(SKILL_SPEC["inputsRequired"])
    score = round((len(present) / total) * 100, 1) if total else 100.0
    return {
        "skill": SKILL_SPEC["slug"],
        "ready": len(missing) == 0,
        "readinessPercent": score,
        "presentFields": present,
        "missingFields": missing,
    }


def render_runbook(payload: Dict[str, Any]) -> str:
    """Render structured Markdown runbook from supplied inputs."""
    lines = [
        f"# Runbook: [{SKILL_SPEC['id']}] {SKILL_SPEC['title']}",
        f"- Category: {SKILL_SPEC['category']}",
        "",
        "## Provided Inputs",
    ]
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        lines.append(f"- **{field}**: {payload.get(field, '<missing>')}")
    lines.append("")
    lines.append("## Workflow Steps")
    for idx, step in enumerate(SKILL_SPEC["workflowSteps"], start=1):
        lines.append(f"{idx}. **{step['stepTitle']}**")
        for act in step["actions"]:
            lines.append(f"   - {act}")
    lines.append("")
    lines.append("## Checklist")
    for chk in SKILL_SPEC["checklist"]:
        lines.append(f"- [ ] {chk}")
    return "\n".join(lines)


def export_markdown_report(payload: Dict[str, Any], out_path: Path) -> None:
    """Write a complete Markdown audit and checklist report to disk."""
    validation = validate_payload(payload)
    sections = [
        render_runbook(payload),
        "",
        "## Readiness Assessment",
        f"- Ready: {validation['ready']}",
        f"- Readiness Score: {validation['readinessPercent']}%",
        f"- Missing Fields: {', '.join(validation['missingFields']) or 'None'}",
        "",
        "## Key Rules & Guardrails",
    ]
    for rule in SKILL_SPEC["rules"]:
        sections.append(f"- {rule}")
    sections.append("")
    sections.append("## Common Pitfalls")
    for pitfall in SKILL_SPEC["pitfalls"]:
        sections.append(f"- {pitfall}")
    out_path.write_text("\n".join(sections) + "\n", encoding="utf-8")


def main() -> int:
    parser = argparse.ArgumentParser(description=f"Runner for {SKILL_SPEC['slug']}")
    parser.add_argument("--info", action="store_true")
    parser.add_argument("--checklist", action="store_true")
    parser.add_argument("--template", metavar="FILE")
    parser.add_argument("--validate", metavar="FILE")
    parser.add_argument("--runbook", metavar="FILE")
    args = parser.parse_args()

    if args.template:
        out_path = Path(args.template)
        out_path.write_text(json.dumps(build_template(), indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        print(f"Wrote starter input template to {out_path}")
        return 0
    if args.validate:
        data = json.loads(Path(args.validate).read_text(encoding="utf-8"))
        report = validate_payload(data)
        print(json.dumps(report, indent=2, ensure_ascii=False))
        return 0 if report["ready"] else 2
    if args.runbook:
        data = json.loads(Path(args.runbook).read_text(encoding="utf-8"))
        print(render_runbook(data))
        return 0
    if args.checklist:
        for idx, chk in enumerate(SKILL_SPEC["checklist"], start=1):
            print(f"{idx}. [ ] {chk}")
        return 0

    print(json.dumps({
        "id": SKILL_SPEC["id"],
        "slug": SKILL_SPEC["slug"],
        "title": SKILL_SPEC["title"],
        "category": SKILL_SPEC["category"],
        "requiredInputCount": len(SKILL_SPEC["inputsRequired"]),
        "workflowStepCount": len(SKILL_SPEC["workflowSteps"]),
    }, indent=2, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
