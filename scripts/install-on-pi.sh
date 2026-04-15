#!/usr/bin/env bash
# Auf dem Raspberry Pi ausführen (Bash). Projektroot = Repo-Wurzel (enthält package.json).
set -euo pipefail

WEB_ROOT="${WEB_ROOT:-$HOME/web}"
SERVICE_NAME="nh-consult-web"

if [[ "$WEB_ROOT" != "/home/pi/web" ]]; then
  echo "Hinweis: In scripts/pi-nh-consult-web.service sind User=pi und WorkingDirectory=/home/pi/web/.next/standalone gesetzt."
  echo "         Bei abweichendem Pfad die Unit-Datei vor 'sudo cp' anpassen."
fi

echo "==> Build in $WEB_ROOT"
cd "$WEB_ROOT"
command -v node >/dev/null || { echo "Node.js fehlt — z. B. nvm oder NodeSource installieren."; exit 1; }
npm ci
npm run build

echo "==> systemd-Dienst installieren (sudo)"
sudo cp "$WEB_ROOT/scripts/pi-nh-consult-web.service" "/etc/systemd/system/${SERVICE_NAME}.service"

if [[ ! -f /etc/nh-consult-web.env ]]; then
  echo "==> /etc/nh-consult-web.env anlegen (Port 8080, alle Interfaces)"
  sudo cp "$WEB_ROOT/scripts/pi-nh-consult-web.env.example" /etc/nh-consult-web.env
  sudo chmod 640 /etc/nh-consult-web.env
else
  echo "==> /etc/nh-consult-web.env existiert bereits — nicht überschrieben"
fi

sudo systemctl daemon-reload
sudo systemctl enable --now "${SERVICE_NAME}.service"
sudo systemctl status "${SERVICE_NAME}.service" --no-pager || true

PORT_LINE="$(grep -E '^PORT=' /etc/nh-consult-web.env 2>/dev/null || true)"
PORT_VAL="${PORT_LINE#PORT=}"
PORT_VAL="${PORT_VAL:-3000}"
IP="$(hostname -I 2>/dev/null | awk '{print $1}')"
echo ""
echo "Fertig. Test: http://${IP:-<PI-IP>}:${PORT_VAL}/"
echo "Firewall (falls aktiv): sudo ufw allow ${PORT_VAL}/tcp && sudo ufw reload"
