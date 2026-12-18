#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");

const SKILL_SPEC = {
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
};

function buildTemplate() {
  const tpl = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    tpl[item.field] = "";
  }
  return tpl;
}

function validateInput(payload) {
  const present = [];
  const missing = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const val = payload[item.field];
    if (val === undefined || val === null || String(val).trim() === "") missing.push(item.field);
    else present.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const score = total > 0 ? Math.round((present.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missing.length === 0, readinessPercent: score, presentFields: present, missingFields: missing };
}

function main() {
  const args = process.argv.slice(2);
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const target = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(target, JSON.stringify(buildTemplate(), null, 2) + "\n", "utf8");
    console.log("Created template:", target);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const result = validateInput(JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")));
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  if (args.includes("--checklist")) {
    SKILL_SPEC.checklist.forEach((item, i) => console.log(`${i + 1}. [ ] ${item}`));
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    requiredFields: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (require.main === module) {
  main();
}

module.exports = { SKILL_SPEC, buildTemplate, validateInput };
