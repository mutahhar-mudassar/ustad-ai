#!/usr/bin/env bash
# Ustad AI — one-command setup of n8n + WAHA (WhatsApp) + Chatwoot + HTTPS on a free Oracle Cloud ARM VM.
# Run it ON the VM (Ubuntu 22.04 / 24.04, Ampere A1), from this folder:
#
#     cd ustad-ai/deploy/oracle && ./setup.sh
#
# What it does: installs Docker, opens ports 80/443 in the VM's firewall, picks free HTTPS hostnames
# (<name>.<your-ip>.sslip.io — or your own domain), generates every secret into .env, writes the Caddyfile,
# creates Chatwoot's database and starts everything. Safe to run again: existing secrets are kept.
#
# Optional settings (environment variables or .env):
#   USTAD_API_URL   your Render API, e.g. https://ustad-api.onrender.com   (asked for if missing)
#   BASE_DOMAIN     e.g. ustad.duckdns.org — hosts become n8n.<BASE_DOMAIN>, waha.…, chat.…  (default: <ip>.sslip.io)
#   ACME_EMAIL      email for Let's Encrypt expiry notices (optional)
#   ADMIN_KEY BOT_KEY N8N_SECRET   — set these to the values already on Render, or let the script create them
set -euo pipefail
cd "$(dirname "$0")"

say() { printf '\n\033[1;36m▸ %s\033[0m\n' "$*"; }
warn() { printf '\033[1;33m! %s\033[0m\n' "$*"; }
secret() { openssl rand -hex "${1:-24}"; }

# ---- 0. sanity checks
if [[ "$(uname -s)" != "Linux" ]]; then echo "Run this on the server (Linux)."; exit 1; fi
ARCH="$(uname -m)"
# ARM (Oracle A1, AWS t4g) or Intel/AMD (AWS m7i-flex, t3 …): the WhatsApp image is picked to match below.
MEM_GB=$(awk '/MemTotal/ {printf "%d", $2/1024/1024}' /proc/meminfo)
if (( MEM_GB < 4 )); then warn "Only ${MEM_GB} GB RAM. Chatwoot + n8n + WAHA want about 4 GB; the Always Free A1 shape allows up to 12 GB."; fi

# ---- 0b. Swap when memory is under 8 GB (e.g. a 4 GB AWS t4g.medium), so Chatwoot, n8n and WhatsApp aren't killed
MEM_MB="$(awk '/MemTotal/ {print int($2/1024)}' /proc/meminfo)"
if (( MEM_MB < 7500 )) && ! swapon --show | grep -q '/swapfile'; then
  say "Adding 4 GB of swap (this machine has ${MEM_MB} MB of memory)"
  sudo fallocate -l 4G /swapfile 2>/dev/null || sudo dd if=/dev/zero of=/swapfile bs=1M count=4096 status=none
  sudo chmod 600 /swapfile
  sudo mkswap /swapfile >/dev/null
  sudo swapon /swapfile
  grep -q '^/swapfile ' /etc/fstab || echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab >/dev/null
  echo 'vm.swappiness=20' | sudo tee /etc/sysctl.d/99-ustad-swap.conf >/dev/null
  sudo sysctl -q -p /etc/sysctl.d/99-ustad-swap.conf || true
fi

# ---- 1. Docker
if ! command -v docker >/dev/null 2>&1; then
  say "Installing Docker"
  curl -fsSL https://get.docker.com | sudo sh
  sudo usermod -aG docker "$USER" || true
fi
sudo systemctl enable --now docker >/dev/null 2>&1 || true
DC="sudo docker compose"

# ---- 2. Firewall inside the VM (Oracle's Ubuntu images reject everything except SSH by default)
say "Opening ports 80 and 443 in the VM firewall"
for port in 80 443; do
  if ! sudo iptables -C INPUT -p tcp --dport "$port" -m conntrack --ctstate NEW -j ACCEPT 2>/dev/null; then
    sudo iptables -I INPUT 1 -p tcp --dport "$port" -m conntrack --ctstate NEW -j ACCEPT
  fi
done
if ! sudo iptables -C INPUT -p udp --dport 443 -j ACCEPT 2>/dev/null; then sudo iptables -I INPUT 1 -p udp --dport 443 -j ACCEPT; fi
if command -v netfilter-persistent >/dev/null 2>&1; then sudo netfilter-persistent save >/dev/null 2>&1 || true
else sudo DEBIAN_FRONTEND=noninteractive apt-get install -y -qq iptables-persistent >/dev/null 2>&1 && sudo netfilter-persistent save >/dev/null 2>&1 || warn "Couldn't save the firewall rules — re-run this script after a reboot."; fi
warn "Also open ports 80 and 443 in the Oracle console: Networking → Virtual cloud networks → your VCN → Security Lists → Add Ingress Rules (source 0.0.0.0/0, TCP, ports 80 and 443)."

# ---- 3. Settings and secrets → .env (existing values are kept)
touch .env
get() { grep -E "^$1=" .env | tail -1 | cut -d= -f2- || true; }
put() { # put KEY VALUE — add or replace a line in .env
  if grep -qE "^$1=" .env; then sed -i "s|^$1=.*|$1=$2|" .env; else echo "$1=$2" >> .env; fi
}
keep_or() { local v; v="$(get "$1")"; [[ -n "$v" ]] && echo "$v" || echo "${!1:-$2}"; }

PUBLIC_IP="$(curl -fsS --max-time 8 https://api.ipify.org || curl -fsS --max-time 8 https://ifconfig.me || true)"
[[ -z "$PUBLIC_IP" ]] && { echo "Couldn't find this VM's public IP. Set BASE_DOMAIN and run again."; exit 1; }
BASE_DOMAIN="$(keep_or BASE_DOMAIN "${PUBLIC_IP//./-}.sslip.io")"
USTAD_API_URL="$(keep_or USTAD_API_URL "")"
if [[ -z "$USTAD_API_URL" ]]; then
  if [[ -t 0 ]]; then read -rp "Your Ustad AI API address on Render (e.g. https://ustad-api.onrender.com): " USTAD_API_URL; fi
  [[ -z "$USTAD_API_URL" ]] && { echo "USTAD_API_URL is required. Run: USTAD_API_URL=https://… ./setup.sh"; exit 1; }
fi
USTAD_API_URL="${USTAD_API_URL%/}"

put BASE_DOMAIN "$BASE_DOMAIN"
put N8N_HOST "n8n.$BASE_DOMAIN"
put WAHA_HOST "waha.$BASE_DOMAIN"
put CHAT_HOST "chat.$BASE_DOMAIN"
put USTAD_API_URL "$USTAD_API_URL"
put ACME_EMAIL "$(keep_or ACME_EMAIL "")"
case "$ARCH" in
  aarch64|arm64) put WAHA_IMAGE "$(keep_or WAHA_IMAGE devlikeapro/waha:gows-arm)" ;;
  *)             put WAHA_IMAGE "$(keep_or WAHA_IMAGE devlikeapro/waha:gows)" ;;
esac
for k in ADMIN_KEY BOT_KEY N8N_SECRET WAHA_API_KEY POSTGRES_PASSWORD REDIS_PASSWORD N8N_ENCRYPTION_KEY; do put "$k" "$(keep_or "$k" "$(secret 24)")"; done
put WAHA_DASHBOARD_PASSWORD "$(keep_or WAHA_DASHBOARD_PASSWORD "$(secret 12)")"
put SECRET_KEY_BASE "$(keep_or SECRET_KEY_BASE "$(secret 64)")"
chmod 600 .env
set -a; # shellcheck disable=SC1091
. ./.env; set +a

# ---- 4. Caddyfile: free automatic HTTPS for the three hostnames
say "Writing the Caddyfile for $BASE_DOMAIN"
{
  if [[ -n "${ACME_EMAIL:-}" ]]; then printf '{\n\temail %s\n}\n\n' "$ACME_EMAIL"; fi
  printf '%s {\n\tencode gzip\n\treverse_proxy n8n:5678\n}\n\n' "$N8N_HOST"
  printf '%s {\n\treverse_proxy waha:3000\n}\n\n' "$WAHA_HOST"
  printf '%s {\n\tencode gzip\n\treverse_proxy chatwoot:3000\n}\n' "$CHAT_HOST"
  if [[ -n "${API_HOST:-}" ]]; then printf '\n%s {\n\tencode gzip\n\treverse_proxy app:4000\n}\n' "$API_HOST"; fi
} > Caddyfile

# ---- 5. Start
say "Pulling images (the first time takes a few minutes)"
$DC pull --quiet
if [[ ! -f .chatwoot-prepared ]]; then
  say "Creating Chatwoot's database (first run only)"
  $DC up -d postgres redis
  sleep 8
  $DC run --rm chatwoot-prepare && touch .chatwoot-prepared
fi
say "Starting n8n, WAHA, Chatwoot and Caddy"
$DC up -d

# ---- 6. What to do next
cat <<EOF

$(printf '\033[1;32m✔ Done.\033[0m') Give HTTPS a minute to switch on, then open:

  n8n        https://$N8N_HOST          (create the owner account; the 4 Ustad AI workflows are already active)
  WhatsApp   https://$WAHA_HOST/dashboard   (user admin / password $WAHA_DASHBOARD_PASSWORD → start session "default" → scan the QR
                                           with the WhatsApp of your bot number: Linked devices → Link a device)
  Chatwoot   https://$CHAT_HOST          (create your admin account, then the inboxes — see automation/SETUP.md)

Add these to your API on Render (Dashboard → your service → Environment), then redeploy:

  N8N_WEBHOOK_URL=https://$N8N_HOST/webhook/ustad-events
  N8N_SECRET=$N8N_SECRET
  ADMIN_KEY=$ADMIN_KEY
  BOT_KEY=$BOT_KEY
  CHATWOOT_BASE_URL=https://$CHAT_HOST

(All secrets are in $(pwd)/.env — keep that file private.)
EOF
