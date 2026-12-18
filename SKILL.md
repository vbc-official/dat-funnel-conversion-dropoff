---
name: dat-funnel-conversion-dropoff
description: >-
  Use when: Diagnosing why overall signup, activation, or checkout conversion declined. Analyzes sequential user conversion funnels across product onboarding or e-commerce checkout to pinpoint exact drop-off steps, segment disparities, and highest-leverage conversion opportunities. Produces: Sequential funnel table with counts, step-to-step %, cumulative %, and median step transition time. | Kích hoạt khi cần: Chẩn đoán điểm rơi phễu chuyển đổi sản phẩm và thanh toán nhiều bước - Phân tích phễu chuyển đổi tuần tự từ lúc onboarding đến thanh toán thương mại điện tử để xác định chính xác bước rơi rụng, chênh lệch phân khúc và cơ hội tối ưu tỷ lệ chuyển đổi..
---

# Multi-Step Product and Checkout Funnel Drop-Off Diagnosis (Chẩn đoán điểm rơi phễu chuyển đổi sản phẩm và thanh toán nhiều bước)

> **Language Rule / Quy tắc ngôn ngữ:** Respond in the user's language (English or Vietnamese) or bilingually when requested.
> **Category / Danh mục:** Data Analytics & Spreadsheets | **Repository:** `vbc-official/dat-funnel-conversion-dropoff`
> **VI Summary:** Phân tích phễu chuyển đổi tuần tự từ lúc onboarding đến thanh toán thương mại điện tử để xác định chính xác bước rơi rụng, chênh lệch phân khúc và cơ hội tối ưu tỷ lệ chuyển đổi.

## 1. When to Use / Khi nào kích hoạt
- Diagnosing why overall signup, activation, or checkout conversion declined.
- Comparing funnel step-through rates across device types (mobile vs desktop), traffic channels, or user segments.
- Quantifying expected conversion impact of fixing a specific bottleneck step.

## 2. Core Principles & Standards / Nguyên tắc & Tiêu chuẩn
- Define strict step ordering and a bounded conversion window (e.g., within 24 hours or same session) to avoid counting unrelated later visits.
- Always report both step-to-step conversion (conditional) and top-of-funnel cumulative conversion.
- Deduplicate repeated step events per user/session so refreshes or retries do not inflate step counts above 100%.

## 3. Required Inputs / Dữ liệu đầu vào
| Input Field | Requirement & Format |
| :--- | :--- |
| **Event Log** | Table with user_id/session_id, event_name, timestamp, and segment attributes (device, country, source). |
| **Ordered Funnel Steps** | Exact sequence of 3-8 event names from entry to completion. |
| **Counting Mode & Window** | Unique users vs sessions, and max allowed time from Step 1 to final step. |
| **Comparison Segments** | Dimensions to slice by (e.g., iOS vs Android vs Web, new vs returning). |

## 4. Step-by-Step Workflow / Quy trình thực hiện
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

## 5. Rules, Formulas & Guardrails / Quy tắc kiểm soát
- Step Conversion(k) = users_reaching_step(k) / users_reaching_step(k-1).
- Drop-off Volume(k) = users_reaching_step(k-1) - users_reaching_step(k).
- Opportunity Sizing: Incremental Conversions = DropOff(k) * TargetLift * Downstream_Completion_Rate(k -> end).

## 6. Common Pitfalls & Verification Checklist / Lỗi thường gặp & Checklist nghiệm thu
### Common Pitfalls to Avoid
- [!] Counting users who skipped Step 2 via a deep link in an unordered funnel, creating >100% step conversion.
- [!] Aggregating mobile and desktop together and missing a broken mobile-only payment button.
- [!] Confusing a missing tracking event (client-side ad-blocker drop) with an actual user drop-off.

### Verification Checklist
- [ ] Sequential funnel table with counts, step-to-step %, cumulative %, and median step transition time.
- [ ] Segmented breakdown table highlighting worst-performing device/channel combinations.
- [ ] Root-cause hypothesis list distinguishing UX friction from potential tracking/bug failures.
- [ ] Quantified opportunity sizing for top 2-3 bottleneck steps.
