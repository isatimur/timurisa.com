sync_deps() {
  local want have
  want=$(shasum package-lock.json | cut -d' ' -f1)
  have=$(cat node_modules/.factory-lock-sha 2>/dev/null || true)
  if [ "$want" = "$have" ]; then echo "deps current"; return 0; fi
  echo "package-lock.json changed; running npm ci"
  npm ci --no-audit --no-fund --loglevel=error
  echo "$want" > node_modules/.factory-lock-sha
}
