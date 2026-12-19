#!/bin/bash
set -euo pipefail

export PATH="$HOME/.local/bin:/opt/homebrew/bin:$HOME/.nvm/versions/node/v24.22.2/bin:/usr/bin:/bin"
DRY=0; [ "${1:-}" = "--dry" ] && DRY=1
HOME_REPO="${HOME_REPO:-$HOME/Dev/timurisa.com}"
FACTORY_SCRIPTS="$(cd "$(dirname "$0")" && pwd)"
SKILLS="$HOME/.claude/skills"
DOCTOR="$SKILLS/skill-doctor/scripts"
WORK="$HOME/.factory-work/skill-improve"
OUT="$HOME/.factory/reports"; LOG_DIR="$HOME/.factory/logs"
STAMP=$(date +%Y-%m-%d)
BACKUP="$HOME/.factory/skill-improve/$STAMP"
mkdir -p "$WORK" "$OUT" "$LOG_DIR"
LOG="$LOG_DIR/skill-improve-$(date +%Y%m%d-%H%M%S).log"
exec > >(tee -a "$LOG") 2>&1
TG_DIR="$HOME/.claude/channels/telegram"

notify() {
  local text="$1"
  [ "$DRY" = 1 ] && { echo "[dry] would notify: $text"; return 0; }
  [ -f "$TG_DIR/.env" ] || { echo "no telegram config"; return 0; }
  local token chat status
  token=$(grep '^TELEGRAM_BOT_TOKEN=' "$TG_DIR/.env" | cut -d= -f2- || true)
  chat=$(python3 -c "import json;print(json.load(open('$TG_DIR/access.json'))['allowFrom'][0])" || true)
  [ -n "$token" ] && [ -n "$chat" ] || { echo "telegram config incomplete"; return 0; }
  status=$(printf 'url = "https://api.telegram.org/bot%s/sendMessage"\n' "$token" |
    curl -s -K - --data-urlencode "chat_id=$chat" --data-urlencode "text=$text" -o /dev/null -w '%{http_code}' || true)
  if [ "$status" = 200 ]; then echo "telegram sent"; else echo "telegram send failed (HTTP ${status:-none})"; fi
}
trap 'notify "Skill improve ($STAMP) failed at line $LINENO. Skills may be partly changed; undo: cp -R $BACKUP/. $SKILLS/ (log: $LOG)"' ERR

find "$WORK" -mindepth 1 -delete; cd "$WORK"
python3 "$DOCTOR/collect_sessions.py" --harness claude --all-conversations --include-global-skills \
  --days 7 --max-sessions 10 --out "$WORK/run" | tail -3
SAMPLED=$(python3 -c "import json;print(json.load(open('run/inventory.json'))['stats']['sessions_sampled'])")
[ "$SAMPLED" -gt 0 ] || { notify "Skill improve ($STAMP): no sessions in the last 7 days."; exit 0; }

git -C "$HOME_REPO" fetch -q origin main || echo "fetch failed; using the last fetched prompt"
PROMPT=$(git -C "$HOME_REPO" show origin/main:factory/prompts/skill-improve.md 2>/dev/null || cat "$HOME_REPO/factory/prompts/skill-improve.md")
H="${HOME#/}"
claude -p "$PROMPT" \
  --model sonnet \
  --no-session-persistence \
  --permission-mode dontAsk \
  --allowedTools "Read(./**),Read(//$H/.claude/skills/**),Read(//$H/.agents/skills/**),Read(//$H/.claude/skills-sources/**),Edit(./proposals/**),Edit(./report.json)" \
  --disallowedTools "Bash,Read(//$H/.ssh/**),Read(//$H/.config/**),Read(**/.env*)" \
  --max-turns 80 --max-budget-usd 4 | tail -2 || echo "claude stopped early; checking what it wrote"

[ -s report.json ] || { notify "Skill improve ($STAMP) produced no report (log: $LOG)"; exit 1; }
python3 -c "import json;json.load(open('report.json'))" || { notify "Skill improve ($STAMP): report.json unreadable (log: $LOG)"; exit 1; }

APPLY_FLAGS=(--skills "$SKILLS" --work "$WORK")
[ "$DRY" = 1 ] || APPLY_FLAGS+=(--backup "$BACKUP")
python3 "$FACTORY_SCRIPTS/apply_skill_edits.py" "${APPLY_FLAGS[@]}" > result.json
cat result.json

python3 "$DOCTOR/render_report.py" report.json > /dev/null
REPORT="$OUT/$STAMP-skill-improve.html"
cp report.html "$REPORT"

SUMMARY=$(python3 - "$BACKUP" "$SKILLS" "$DRY" <<'PY'
import json, sys
backup, skills, dry = sys.argv[1], sys.argv[2], sys.argv[3] == "1"
verb = "Would apply" if dry else "Applied"
report = json.load(open("report.json"))
result = json.load(open("result.json"))
overall = report.get("scores", {}).get("overall", 0)
lines = [f"Grade {overall:.0%} over {report.get('stats', {}).get('sessions_analyzed', 0)} sessions."]
for item in result["applied"]:
    lines.append(f"{verb} {item['skill']}: {item['change']}")
for item in result["skipped"]:
    lines.append(f"Skipped {item['skill']}: {item['reason']}")
ideas = [s["skill"] for s in report.get("suggestions", []) if not s.get("proposed_path")]
if ideas:
    lines.append("Ideas only: " + ", ".join(ideas))
if result["applied"] and not dry:
    lines.append(f"Undo: cp -R {backup}/. {skills}/")
print("\n".join(lines))
PY
)
notify "Skill improve ($STAMP)
$SUMMARY
Report: $REPORT"
echo "report: $REPORT"
