#!/usr/bin/env bash
# bash deploy.sh        -> preview link
# bash deploy.sh live   -> update the live site
set -e
[ -d node_modules ] || npm install
npx -y netlify-cli login
[ -f .netlify/state.json ] || npx -y netlify-cli link --name classy-puppy-8a08d8
if [ "$1" = "live" ]; then
  npx -y netlify-cli deploy --build --prod
else
  npx -y netlify-cli deploy --build
fi
