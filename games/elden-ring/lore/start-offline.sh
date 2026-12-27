#!/bin/sh
set -eu

main() {
    CDPATH='' cd "$(dirname "$0")" || exit 1
    if [ ! -r dist/index.html ]; then
        echo '缺少 dist/index.html，请先放入完整的生产构建。' >&2
        exit 1
    fi
    command -v python3 >/dev/null || { echo '需要 Python 3。' >&2; exit 1; }
    echo '本机打开 http://127.0.0.1:4173/，局域网设备使用主机的局域网 IP。按 Ctrl+C 停止。'
    exec python3 -m http.server 4173 --bind 0.0.0.0 --directory dist
}

main "$@"
