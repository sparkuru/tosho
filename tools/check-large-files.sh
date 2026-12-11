#!/usr/bin/env bash
# 列出会进入 Git（已跟踪或未忽略的未跟踪文件）且超过阈值的文件。
# 用法：tools/check-large-files.sh [阈值字节数]，默认 1 MiB。
set -euo pipefail

limit=${1:-1048576}

if ! git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
    echo 'not a git repository' >&2
    exit 1
fi

cd "$(git rev-parse --show-toplevel)"

{
    git ls-files -z
    git ls-files --others --exclude-standard -z
} | sort -zu | while IFS= read -r -d '' file; do
    [ -f "$file" ] || continue
    size=$(stat -c %s -- "$file")
    if (( size > limit )); then
        printf '%10d  %s\n' "$size" "$file"
    fi
done | sort -rn
