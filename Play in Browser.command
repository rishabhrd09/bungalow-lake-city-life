#!/bin/zsh -f
# Terminal and Finder often have a different PATH from an interactive shell.
cd "${0:A:h}" || exit 1
setopt null_glob numeric_glob_sort
candidates=("$HOME"/.nvm/versions/node/*/bin/node(On) /opt/homebrew/bin/node /usr/local/bin/node "${commands[node]:-}" "$HOME"/.volta/bin/node)
for runtime in "${candidates[@]}"; do
  [[ -x "$runtime" && -f "$runtime" ]] || continue
  if "$runtime" -e 'process.exit(Number(process.versions.node.split(".")[0])<18)' >/dev/null 2>&1; then
    exec "$runtime" tools/launch.mjs
  fi
done
print "Node.js 18 or newer is needed for the browser launcher. Opening the standalone Mac game instead."
exec /usr/bin/open "release/mac-arm64/Bungalow Lake City Life.app"
