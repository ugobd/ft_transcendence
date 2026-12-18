set -eu

cd "$(dirname "$0")/.."

if [ -z "${LAN_HOST:-}" ] && [ -f .env ]; then
    LAN_HOST=$(sed -n 's/^[[:space:]]*LAN_HOST[[:space:]]*=[[:space:]]*//p' .env | tail -n 1 | tr -d '\r')
    case "$LAN_HOST" in
        \"*\") LAN_HOST=${LAN_HOST#\"}; LAN_HOST=${LAN_HOST%\"} ;;
        \'*\') LAN_HOST=${LAN_HOST#\'}; LAN_HOST=${LAN_HOST%\'} ;;
    esac
fi

if [ -z "${LAN_HOST:-}" ]; then
    LAN_HOST=$(ip -4 route get 1.1.1.1 2>/dev/null | awk '{for (i=1; i<=NF; i++) if ($i == "src") {print $(i+1); exit}}')
fi

if [ -z "${LAN_HOST:-}" ]; then
    printf '%s\n' 'IP LAN introuvable. Relancer avec LAN_HOST=adresse sh docker/compose.sh up -d.' >&2
    exit 1
fi

export LAN_HOST
USER=${USER:-$(id -un)}
export USER

printf 'Site HTTP : http://%s:5173\nSite HTTPS : https://%s:8443\nAPI HTTPS : https://%s:9443\n' "$LAN_HOST" "$LAN_HOST" "$LAN_HOST"

if [ "$#" -eq 0 ]; then
    set -- up -d --build --force-recreate
fi

docker compose "$@"
