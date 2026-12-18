import fs from "node:fs";
import path from "node:path";

export interface SkillInputSpec {
  field: string;
  detail: string;
}

export interface WorkflowStepSpec {
  stepTitle: string;
  actions: string[];
}

export interface SkillSpecification {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  language: string;
  inputsRequired: SkillInputSpec[];
  workflowSteps: WorkflowStepSpec[];
  rules: string[];
  pitfalls: string[];
  checklist: string[];
}

export interface ValidationSummary {
  slug: string;
  ready: boolean;
  readinessPercent: number;
  presentFields: string[];
  missingFields: string[];
}

export const SKILL_SPEC: SkillSpecification = {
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

export function createInputTemplate(): Record<string, string> {
  const template: Record<string, string> = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    template[item.field] = "";
  }
  return template;
}

export function validateSkillInput(payload: Record<string, unknown>): ValidationSummary {
  const presentFields: string[] = [];
  const missingFields: string[] = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const raw = payload[item.field];
    const hasValue = raw !== undefined && raw !== null && String(raw).trim().length > 0;
    if (hasValue) presentFields.push(item.field);
    else missingFields.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const readinessPercent = total > 0 ? Math.round((presentFields.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missingFields.length === 0, readinessPercent, presentFields, missingFields };
}

function runCli(): void {
  const args = process.argv.slice(2);
  if (args.includes("--checklist")) {
    console.log(SKILL_SPEC.checklist.map((item, idx) => `${idx + 1}. [ ] ${item}`).join("\n"));
    return;
  }
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const outPath = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(outPath, JSON.stringify(createInputTemplate(), null, 2) + "\n", "utf8");
    console.log("Wrote template:", outPath);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const parsed = JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")) as Record<string, unknown>;
    const result = validateSkillInput(parsed);
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    inputs: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (process.argv[1] && process.argv[1].endsWith("skill_runner.ts")) {
  runCli();
}
