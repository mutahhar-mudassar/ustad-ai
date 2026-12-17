#!/usr/bin/env bash
# Ustad AI — LIGHT setup: n8n + WAHA (WhatsApp) + HTTPS on ONE small free Oracle VM
# (VM.Standard.E2.1.Micro, 1 GB RAM — the AMD Always Free shape that is rarely "out of capacity").
# Live chat runs on Chatwoot's free cloud instead, so it is not installed here.
#
# Run it ON the VM (Ubuntu 22.04 / 24.04), from this folder:
#
#     ADMIN_KEY=… BOT_KEY=… N8N_SECRET=… USTAD_API_URL=https://….onrender.com bash setup.sh
#
# What it does: adds 2 GB of swap, installs Docker, opens ports 80/443 in the VM's firewall, picks free HTTPS
# hostnames (n8n.<ip>.sslip.io and waha.<ip>.sslip.io), creates the remaining secrets in .env, writes the
# Caddyfile and starts everything. Safe to run again: existing secrets are kept.
#
# Optional settings (environment variables or .env):
#   USTAD_API_URL   your Render API, e.g. https://ustad-api.onrender.com   (asked for if missing)
#   ADMIN_KEY BOT_KEY N8N_SECRET   the values already on Render (so both sides match)
#   BASE_DOMAIN     e.g. ustad.duckdns.org — hosts become n8n.<BASE_DOMAIN> and waha.<BASE_DOMAIN>
#   ACME_EMAIL      email for Let's Encrypt expiry notices (optional)
#   CHATWOOT_SIGNUP_INBOX_IDENTIFIER   only if you have a Chatwoot API inbox for sign-up help (paid Chatwoot plans)
set -euo pipefail
cd "$(dirname "$0")"

say() { printf '\n\033[1;36m▸ %s\033[0m\n' "$*"; }
warn() { printf '\033[1;33m! %s\033[0m\n' "$*"; }
secret() { openssl rand -hex "${1:-24}"; }

# ---- 0. sanity checks
if [[ "$(uname -s)" != "Linux" ]]; then echo "Run this on the Oracle VM (Linux)."; exit 1; fi

# ---- 1. Swap: a 1 GB machine needs it, or n8n and WhatsApp get killed when memory runs out
if ! swapon --show | grep -q '/swapfile'; then
  say "Adding 2 GB of swap (extra memory on disk)"
  sudo fallocate -l 2G /swapfile 2>/dev/null || sudo dd if=/dev/zero of=/swapfile bs=1M count=2048 status=none
  sudo chmod 600 /swapfile
  sudo mkswap /swapfile >/dev/null
  sudo swapon /swapfile
  grep -q '^/swapfile ' /etc/fstab || echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab >/dev/null
  echo 'vm.swappiness=20' | sudo tee /etc/sysctl.d/99-ustad-swap.conf >/dev/null
  sudo sysctl -q -p /etc/sysctl.d/99-ustad-swap.conf || true
fi

# ---- 2. Docker
if ! command -v docker >/dev/null 2>&1; then
  say "Installing Docker (takes a few minutes on a small machine)"
  curl -fsSL https://get.docker.com | sudo sh
  sudo usermod -aG docker "$USER" || true
fi
sudo systemctl enable --now docker >/dev/null 2>&1 || true
DC="sudo docker compose"

# ---- 3. Firewall inside the VM (Oracle's Ubuntu images reject everything except SSH by default)
say "Opening ports 80 and 443 in the VM firewall"
for port in 80 443; do
  if ! sudo iptables -C INPUT -p tcp --dport "$port" -m conntrack --ctstate NEW -j ACCEPT 2>/dev/null; then
    sudo iptables -I INPUT 1 -p tcp --dport "$port" -m conntrack --ctstate NEW -j ACCEPT
  fi
done
if ! sudo iptables -C INPUT -p udp --dport 443 -j ACCEPT 2>/dev/null; then sudo iptables -I INPUT 1 -p udp --dport 443 -j ACCEPT; fi
if command -v netfilter-persistent >/dev/null 2>&1; then sudo netfilter-persistent save >/dev/null 2>&1 || true
else sudo DEBIAN_FRONTEND=noninteractive apt-get install -y -qq iptables-persistent >/dev/null 2>&1 && sudo netfilter-persistent save >/dev/null 2>&1 || warn "Couldn't save the firewall rules — re-run this script after a reboot."; fi
warn "Also open ports 80 and 443 in the Oracle console: your subnet → Security Lists → Default Security List → Add Ingress Rules (source 0.0.0.0/0, TCP, ports 80,443)."

# ---- 4. Settings and secrets → .env (existing values are kept)
touch .env
get() { grep -E "^$1=" .env | tail -1 | cut -d= -f2- || true; }
put() { # put KEY VALUE — add or replace a line in .env
  if grep -qE "^$1=" .env; then sed -i "s|^$1=.*|$1=$2|" .env; else echo "$1=$2" >> .env; fi
}
keep_or() { local v; v="$(get "$1")"; [[ -n "$v" ]] && echo "$v" || echo "${!1:-$2}"; }

PUBLIC_IP="$(curl -fsS --max-time 8 https://api.ipify.org || curl -fsS --max-time 8 https://ifconfig.me || true)"
[[ -z "$PUBLIC_IP" ]] && { echo "Couldn't find this VM's public IP. Give the VM a public IP in the Oracle console (or set BASE_DOMAIN) and run again."; exit 1; }
BASE_DOMAIN="$(keep_or BASE_DOMAIN "${PUBLIC_IP//./-}.sslip.io")"
USTAD_API_URL="$(keep_or USTAD_API_URL "")"
if [[ -z "$USTAD_API_URL" ]]; then
  if [[ -t 0 ]]; then read -rp "Your Ustad AI API address on Render (e.g. https://ustad-api.onrender.com): " USTAD_API_URL; fi
  [[ -z "$USTAD_API_URL" ]] && { echo "USTAD_API_URL is required. Run: USTAD_API_URL=https://… bash setup.sh"; exit 1; }
fi
USTAD_API_URL="${USTAD_API_URL%/}"

case "$(uname -m)" in
  aarch64|arm64) put WAHA_IMAGE "$(keep_or WAHA_IMAGE devlikeapro/waha:gows-arm)" ;;
  *)             put WAHA_IMAGE "$(keep_or WAHA_IMAGE devlikeapro/waha:gows)" ;;
esac
put BASE_DOMAIN "$BASE_DOMAIN"
put N8N_HOST "n8n.$BASE_DOMAIN"
put WAHA_HOST "waha.$BASE_DOMAIN"
put USTAD_API_URL "$USTAD_API_URL"
put ACME_EMAIL "$(keep_or ACME_EMAIL "")"
put CHATWOOT_URL "$(keep_or CHATWOOT_URL https://app.chatwoot.com)"
put CHATWOOT_SIGNUP_INBOX_IDENTIFIER "$(keep_or CHATWOOT_SIGNUP_INBOX_IDENTIFIER "")"
for k in ADMIN_KEY BOT_KEY N8N_SECRET WAHA_API_KEY N8N_ENCRYPTION_KEY; do put "$k" "$(keep_or "$k" "$(secret 24)")"; done
put WAHA_DASHBOARD_PASSWORD "$(keep_or WAHA_DASHBOARD_PASSWORD "$(secret 12)")"
chmod 600 .env
set -a; # shellcheck disable=SC1091
. ./.env; set +a

# ---- 5. Caddyfile: free automatic HTTPS for the two hostnames
say "Writing the Caddyfile for $BASE_DOMAIN"
{
  if [[ -n "${ACME_EMAIL:-}" ]]; then printf '{\n\temail %s\n}\n\n' "$ACME_EMAIL"; fi
  printf '%s {\n\tencode gzip\n\treverse_proxy n8n:5678\n}\n\n' "$N8N_HOST"
  printf '%s {\n\treverse_proxy waha:3000\n}\n' "$WAHA_HOST"
} > Caddyfile

# ---- 6. Start (pulled one at a time so the small machine isn't overwhelmed)
say "Downloading n8n, WhatsApp and Caddy (the first time takes 5–10 minutes on a small machine)"
for svc in caddy waha n8n; do $DC pull --quiet "$svc"; done
say "Loading the 4 Ustad AI workflows into n8n"
$DC up -d
say "Started. Checking memory:"
free -h | sed -n '1,3p'

# ---- 7. What to do next
cat <<EOF

$(printf '\033[1;32m✔ Done.\033[0m') Give HTTPS a minute to switch on, then open:

  n8n        https://$N8N_HOST          (create the owner account; the 4 Ustad AI workflows are already active)
  WhatsApp   https://$WAHA_HOST/dashboard   (user admin / password $WAHA_DASHBOARD_PASSWORD → start session "default" → scan the QR
                                           with the bot number's WhatsApp: Linked devices → Link a device)

Add this to your API on Render (Dashboard → ustad-api → Environment), then redeploy:

  N8N_WEBHOOK_URL=https://$N8N_HOST/webhook/ustad-events

ADMIN_KEY, BOT_KEY and N8N_SECRET must be the same on Render and here (all secrets are in $(pwd)/.env — keep that file private).
EOF
