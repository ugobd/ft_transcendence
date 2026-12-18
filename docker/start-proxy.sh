set -eu

attempt=0
until [ -s /trust/frontend/server.crt ] && [ -s /trust/backend/server.crt ]; do
    attempt=$((attempt + 1))
    if [ "$attempt" -ge 60 ]; then
        printf '%s\n' 'Certificats des services indisponibles.' >&2
        exit 1
    fi
    sleep 1
done

exec caddy run --config /etc/caddy/Caddyfile --adapter caddyfile
