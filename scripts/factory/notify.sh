notify() {
  local text="$1"
  [ "${DRY:-0}" = 1 ] && { echo "[dry] would notify: $text"; return 0; }
  [ -f "$TG_DIR/.env" ] || { echo "no telegram config; message: $text"; return 0; }
  local token chat status
  token=$(grep '^TELEGRAM_BOT_TOKEN=' "$TG_DIR/.env" | cut -d= -f2- || true)
  chat=$(python3 -c "import json;print(json.load(open('$TG_DIR/access.json'))['allowFrom'][0])" || true)
  [ -n "$token" ] && [ -n "$chat" ] || { echo "telegram config incomplete; message: $text"; return 0; }
  status=$(printf 'url = "https://api.telegram.org/bot%s/sendMessage"\n' "$token" |
    curl -s -K - --data-urlencode "chat_id=$chat" --data-urlencode "text=$text" -o /dev/null -w '%{http_code}' || true)
  if [ "$status" = 200 ]; then echo "telegram sent"; else echo "telegram send failed (HTTP ${status:-none})"; fi
}
