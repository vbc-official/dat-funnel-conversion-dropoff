#!/usr/bin/env bash
set -euo pipefail

SKILL_ID="206"
SKILL_SLUG="dat-funnel-conversion-dropoff"
REPO_URL="https://github.com/vbc-official/dat-funnel-conversion-dropoff.git"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

show_help() {
  cat <<EOF
Usage: bash scripts/quickstart.sh [--info | --inputs | --checklist | --template FILE | --validate FILE | --install DIR]
Skill: [${SKILL_ID}] ${SKILL_SLUG}
EOF
}

show_info() {
  printf 'Skill ID: %s\n' "${SKILL_ID}"
  printf 'Slug:     %s\n' "${SKILL_SLUG}"
  printf 'Repo:     %s\n' "${REPO_URL}"
}

show_inputs() {
  printf 'Required inputs for %s:\n' "${SKILL_SLUG}"
  printf '  - %s: %s\n' "Event Log" "Table with user_id/session_id, event_name, timestamp, and segment attributes (device, country, source)."
  printf '  - %s: %s\n' "Ordered Funnel Steps" "Exact sequence of 3-8 event names from entry to completion."
  printf '  - %s: %s\n' "Counting Mode & Window" "Unique users vs sessions, and max allowed time from Step 1 to final step."
  printf '  - %s: %s\n' "Comparison Segments" "Dimensions to slice by (e.g., iOS vs Android vs Web, new vs returning)."
}

show_checklist() {
  printf 'Verification checklist for %s:\n' "${SKILL_SLUG}"
  printf '%s\n' "1. [ ] Sequential funnel table with counts, step-to-step %, cumulative %, and median step transition time."
  printf '%s\n' "2. [ ] Segmented breakdown table highlighting worst-performing device/channel combinations."
  printf '%s\n' "3. [ ] Root-cause hypothesis list distinguishing UX friction from potential tracking/bug failures."
  printf '%s\n' "4. [ ] Quantified opportunity sizing for top 2-3 bottleneck steps."
}

MODE="${1:---info}"
case "${MODE}" in
  --help|-h) show_help ;;
  --info) show_info ;;
  --inputs) show_inputs ;;
  --checklist) show_checklist ;;
  --template)
    OUT_FILE="${2:-input-template.json}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --template "${OUT_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --template "${OUT_FILE}"; fi
    ;;
  --validate)
    IN_FILE="${2:?Missing input JSON file path}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --validate "${IN_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --validate "${IN_FILE}"; fi
    ;;
  --install)
    TARGET_DIR="${2:-.agents/skills/${SKILL_SLUG}}"
    git clone "${REPO_URL}" "${TARGET_DIR}"
    ;;
  *)
    show_help
    exit 1
    ;;
esac
