# Multi-Step Product and Checkout Funnel Drop-Off Diagnosis (Chẩn đoán điểm rơi phễu chuyển đổi sản phẩm và thanh toán nhiều bước)

> **Category / Danh mục:** Data Analytics & Spreadsheets | **Repository:** `vbc-official/dat-funnel-conversion-dropoff` | **License:** MIT

- **EN:** Analyzes sequential user conversion funnels across product onboarding or e-commerce checkout to pinpoint exact drop-off steps, segment disparities, and highest-leverage conversion opportunities.
- **VI:** **Chẩn đoán điểm rơi phễu chuyển đổi sản phẩm và thanh toán nhiều bước** - Phân tích phễu chuyển đổi tuần tự từ lúc onboarding đến thanh toán thương mại điện tử để xác định chính xác bước rơi rụng, chênh lệch phân khúc và cơ hội tối ưu tỷ lệ chuyển đổi.

---

## 1. Overview & Core Capabilities / Tổng quan & Chức năng

This bilingual SEO skill equips AI agents and practitioners with a complete, repeatable execution workflow for **Multi-Step Product and Checkout Funnel Drop-Off Diagnosis** (**Chẩn đoán điểm rơi phễu chuyển đổi sản phẩm và thanh toán nhiều bước**):
1. **Input Schema Enforcement / Kiểm tra đầu vào:** Validates 4 required input fields before execution begins.
2. **Structured 5-Step Workflow / Quy trình 5 bước chuẩn:** Guides execution from discovery and standards checks through final deliverable generation.
3. **Guardrails & Quality Gate / Kiểm soát chất lượng:** Enforces domain rules, highlights common failure modes, and provides a 4-item verification checklist.

## 2. When to Use & Sample Prompts / Khi nào sử dụng & Câu lệnh mẫu

- Diagnosing why overall signup, activation, or checkout conversion declined.
- Comparing funnel step-through rates across device types (mobile vs desktop), traffic channels, or user segments.
- Quantifying expected conversion impact of fixing a specific bottleneck step.

**Sample Prompts (EN / VI):**
- *"Use `dat-funnel-conversion-dropoff` to execute Multi-Step Product and Checkout Funnel Drop-Off Diagnosis for my current project."*
- *"Áp dụng skill `dat-funnel-conversion-dropoff` (Chẩn đoán điểm rơi phễu chuyển đổi sản phẩm và thanh toán nhiều bước) cho dự án hiện tại và xuất checklist nghiệm thu."*
- *"Generate the required input template and verification checklist for Multi-Step Product and Checkout Funnel Drop-Off Diagnosis."*

## 3. Core Principles & Standards / Nguyên tắc & Tiêu chuẩn

- Define strict step ordering and a bounded conversion window (e.g., within 24 hours or same session) to avoid counting unrelated later visits.
- Always report both step-to-step conversion (conditional) and top-of-funnel cumulative conversion.
- Deduplicate repeated step events per user/session so refreshes or retries do not inflate step counts above 100%.

## 4. Required Inputs / Dữ liệu đầu vào

| Input Field | Requirement & Format |
| :--- | :--- |
| **Event Log** | Table with user_id/session_id, event_name, timestamp, and segment attributes (device, country, source). |
| **Ordered Funnel Steps** | Exact sequence of 3-8 event names from entry to completion. |
| **Counting Mode & Window** | Unique users vs sessions, and max allowed time from Step 1 to final step. |
| **Comparison Segments** | Dimensions to slice by (e.g., iOS vs Android vs Web, new vs returning). |

**Sample JSON Payload (`input.json`):**
```json
{
  "Event Log": "<Table with user_id/session_id, event_name, times>",
  "Ordered Funnel Steps": "<Exact sequence of 3-8 event names from entry to >",
  "Counting Mode & Window": "<Unique users vs sessions, and max allowed time f>",
  "Comparison Segments": "<Dimensions to slice by (e.g., iOS vs Android vs >"
}
```

## 5. Step-by-Step Workflow / Quy trình thực hiện từng bước

### Step 1: Standardize Funnel Events and Window
  - Filter event logs to the target date range and deduplicate multiple fires of the same step within one session/window.
  - Enforce strict monotonic timestamps: Step k must occur at or after Step k-1 within the conversion window.

### Step 2: Compute Overall Funnel Metrics
  - Calculate user/session counts at each step, step-to-step conversion %, drop-off count, and cumulative conversion %.
  - Verify no step count exceeds the prior step (if using strict sequential funnel).

### Step 3: Measure Time-to-Convert Between Steps
  - Compute median and p90 elapsed time between consecutive steps.
  - Flag steps with abnormally long delays, which often indicate form friction, OTP delays, or external redirects.

### Step 4: Segment and Isolate Bottlenecks
  - Break down step-to-step conversion by device, browser, payment method, or acquisition channel.
  - Check for zero-conversion pockets (e.g., Safari mobile failing on Step 3) that point to UI or tracking bugs.

### Step 5: Prioritize Opportunity Sizing
  - Estimate incremental completions if the worst-performing step improves to the benchmark or top segment rate.
  - Deliver a ranked list of funnel fixes with estimated impact.

## 6. Rules, Formulas & Guardrails / Quy tắc & Định mức kiểm soát

- Step Conversion(k) = users_reaching_step(k) / users_reaching_step(k-1).
- Drop-off Volume(k) = users_reaching_step(k-1) - users_reaching_step(k).
- Opportunity Sizing: Incremental Conversions = DropOff(k) * TargetLift * Downstream_Completion_Rate(k -> end).

## 7. Common Pitfalls & Verification Checklist / Lỗi thường gặp & Checklist nghiệm thu

### Common Pitfalls to Avoid
- [!] Counting users who skipped Step 2 via a deep link in an unordered funnel, creating >100% step conversion.
- [!] Aggregating mobile and desktop together and missing a broken mobile-only payment button.
- [!] Confusing a missing tracking event (client-side ad-blocker drop) with an actual user drop-off.

### Verification Checklist
- [ ] Sequential funnel table with counts, step-to-step %, cumulative %, and median step transition time.
- [ ] Segmented breakdown table highlighting worst-performing device/channel combinations.
- [ ] Root-cause hypothesis list distinguishing UX friction from potential tracking/bug failures.
- [ ] Quantified opportunity sizing for top 2-3 bottleneck steps.

## 8. Installation & Repository Layout / Hướng dẫn Cài đặt & Cấu trúc Kho

### Quick Install / Cài đặt nhanh
```bash
git clone https://github.com/vbc-official/dat-funnel-conversion-dropoff.git
```

- **Antigravity Plugin:** Copy this repository into `%USERPROFILE%\.gemini\config\plugins\dat-funnel-conversion-dropoff` (Windows) or `~/.gemini/config/plugins/dat-funnel-conversion-dropoff` (macOS/Linux).
- **Standalone Skill (Antigravity / Claude Code / Codex / Cursor / Gemini CLI):** Copy `skills/dat-funnel-conversion-dropoff/` into `.agents/skills/dat-funnel-conversion-dropoff` or `.claude/skills/dat-funnel-conversion-dropoff`.

### Repository Layout / Cấu trúc tệp
```text
dat-funnel-conversion-dropoff/
├── SKILL.md                              # Bilingual EN/VI agent instruction specification
├── skills/dat-funnel-conversion-dropoff/SKILL.md         # Plugin-compatible skill path
├── plugin.json                           # Antigravity plugin manifest
├── README.md                             # Bilingual EN/VI user & SEO guide
└── assets/icon.svg
```

## License / Giấy phép

MIT License - Copyright (c) 2026 Vietnam Enterprise Community Development Co., Ltd. (VBC).
