#!/bin/sh
set -eu

output_dir=${1:-releases}
mkdir -p releases "$output_dir"
output_dir=$(cd "$output_dir" && pwd)
lock_dir=releases/.itch-build-lock
if ! mkdir "$lock_dir" 2>/dev/null; then
  echo 'An itch.io release is already running.' >&2
  exit 1
fi
trap 'rmdir "$lock_dir"' EXIT

version=$(npm version patch --no-git-tag-version)
npm run build -- --base ./
archive="christmas-beach-bash-itch-$version.zip"
staging=$(mktemp -d "$output_dir/.itch-build.XXXXXXXX")
trap 'rm -f "$staging/$archive"; rmdir "$staging"; rmdir "$lock_dir"' EXIT

(cd dist && zip -q -r "$staging/$archive" index.html assets licenses)
unzip -tq "$staging/$archive"
if ! ln "$staging/$archive" "$output_dir/$archive"; then
  echo "Could not create a new archive at $output_dir/$archive." >&2
  exit 1
fi
printf '%s\n' "$output_dir/$archive"
