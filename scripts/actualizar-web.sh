#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
project=estafazero-devfest-2026
region=us-central1
web=https://estafazero-web-273165384028.us-central1.run.app
api=https://estafazero-api-273165384028.us-central1.run.app
test -s src/assets/estafazero.png || { echo 'Falta el PNG del logo'; exit 1; }
VITE_API_URL="$api" npm run build
grep -q 'estafazero.*png' dist/index.html || { echo 'No se encontró el favicon en dist'; exit 1; }
grep -Fql "$api" dist/assets/*.js || { echo 'No se pudo verificar el destino de la API'; exit 1; }
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
if curl -fsS "$web/" -o "$tmp/current" && cmp -s "$tmp/current" dist/index.html; then
  echo 'El HTML público coincide con dist.'
else
  echo 'El HTML público difiere o no se pudo consultar.'
fi
if [[ "${1:-}" != "--publicar" ]]; then echo 'Solo diagnóstico. No se publicó nada.'; exit 0; fi
curl -fsS -X OPTIONS "$api/api/v1/analyze/image" -H "Origin: $web" -H 'Access-Control-Request-Method: POST' -D "$tmp/headers" -o /dev/null
grep -iFq "access-control-allow-origin: $web" "$tmp/headers" || grep -iFq 'access-control-allow-origin: *' "$tmp/headers" || { echo 'Revisar CORS en la API antes de publicar'; exit 1; }
port=$(gcloud run services describe estafazero-web --region "$region" --project "$project" --format='value(spec.template.spec.containers[0].ports[0].containerPort)')
port=${port:-8080}
[[ "$port" =~ ^[0-9]+$ ]]
mkdir "$tmp/site"
cp -r dist "$tmp/site/"
cat > "$tmp/site/Dockerfile" <<EOF
FROM nginx:alpine
COPY dist/ /usr/share/nginx/html/
RUN echo 'server { listen $port; root /usr/share/nginx/html; location / { try_files \$uri \$uri/ /index.html; } }' > /etc/nginx/conf.d/default.conf
EOF
gcloud run deploy estafazero-web --source "$tmp/site" --project "$project" --region "$region"
curl -fsS "$web/" -o "$tmp/live"
cmp dist/index.html "$tmp/live"
for f in dist/assets/estafazero*.png; do
  curl -fsS "$web/${f#dist/}" -o "$tmp/icon"
  cmp "$f" "$tmp/icon"
done
echo "HTML y logo verificados en $web"
