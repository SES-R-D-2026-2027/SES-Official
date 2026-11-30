#!/usr/bin/env bash
set -Eeuo pipefail

source_dir="public/images/teams"
target_dir="public/images/members"

mkdir -p "$target_dir"
if [[ ! -d "$source_dir" ]]; then
  echo "No legacy team image directory found at $source_dir; nothing to move."
  exit 0
fi

moved=0
skipped=0
while IFS= read -r -d '' source_file; do
  filename="${source_file##*/}"
  target_file="$target_dir/$filename"
  if [[ -e "$target_file" ]]; then
    echo "SKIP (already exists): $target_file"
    ((skipped+=1))
    continue
  fi
  mv -- "$source_file" "$target_file"
  echo "MOVED: $filename"
  ((moved+=1))
done < <(find "$source_dir" -maxdepth 1 -type f \( -iname '*.jpg' -o -iname '*.jpeg' -o -iname '*.png' -o -iname '*.webp' -o -iname '*.avif' \) -print0)

[[ -f "$source_dir/.gitkeep" ]] && rm -f "$source_dir/.gitkeep"
rmdir "$source_dir" 2>/dev/null || true
echo "Migration complete: $moved moved, $skipped skipped."
