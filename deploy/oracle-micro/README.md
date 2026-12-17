# Light setup: n8n + WhatsApp on Oracle's small free VM

Use this folder when Oracle says **Out of capacity** for the Ampere A1 shape. It runs on the
**VM.Standard.E2.1.Micro** shape (AMD, 1 GB RAM), which is also Always Free and is rarely out of capacity.

What runs here: **n8n** (reminders, daily quiz, WhatsApp bot), **WAHA** (WhatsApp) and **Caddy** (free HTTPS).
Live chat runs on Chatwoot's free cloud (app.chatwoot.com) instead, so Chatwoot is not installed here.

## 1. Create the VM (Oracle console)

- **Compute → Instances → Create instance**, name `ustad-vm`
- **Image:** Canonical Ubuntu 24.04 (the normal one, not Minimal)
- **Shape:** Change shape → **Specialty and previous generation** → **VM.Standard.E2.1.Micro** (Always Free-eligible)
- **Networking:** create a new public subnet. If the public IPv4 switch is greyed out, add the IP after creation:
  instance → **Networking** → **Attached VNICs** → the VNIC → **IP administration** → ⋮ → **Edit** → **Ephemeral public IP**
- **SSH keys:** Generate a key pair for me → **Download private key**
- Open ports: subnet → **Security Lists** → Default Security List → **Add Ingress Rules**
  (source `0.0.0.0/0`, TCP, destination ports `80,443`)

## 2. Run the setup (on the VM)

```bash
sudo apt update && sudo apt install -y git
git clone https://github.com/YOUR-NAME/ustad-ai.git
cd ustad-ai/deploy/oracle-micro
sed -i 's/\r$//' setup.sh
ADMIN_KEY=… BOT_KEY=… N8N_SECRET=… USTAD_API_URL=https://YOUR-API.onrender.com bash setup.sh
```

Use the same `ADMIN_KEY`, `BOT_KEY` and `N8N_SECRET` that are on Render. The script adds 2 GB of swap,
installs Docker, opens the VM firewall, starts everything and prints your two addresses.

## 3. Finish

1. Open `https://n8n.<ip>.sslip.io` and create the n8n owner account.
2. Open `https://waha.<ip>.sslip.io/dashboard` (user `admin`, password printed by the script), start the
   session **default** and scan the QR code with the bot phone (WhatsApp → Linked devices → Link a device).
3. On Render add `N8N_WEBHOOK_URL=https://n8n.<ip>.sslip.io/webhook/ustad-events` and
   `WHATSAPP_NUMBER=92…`, then **Save, rebuild and deploy**.

## Notes

- 1 GB is tight. n8n and WAHA are given memory limits and the swap file absorbs spikes. If things feel slow,
  check with `free -h` and `sudo docker stats --no-stream`.
- Sign-up help messages reach you by email (`SUPPORT_EMAIL` on Render). They also go to Chatwoot only if you set
  `CHATWOOT_SIGNUP_INBOX_IDENTIFIER` in `.env` to a Chatwoot **API** inbox (not available on the free Chatwoot plan).
- Update later: `sudo docker compose pull && sudo docker compose up -d` in this folder.
- Got an Ampere A1 VM later? The full setup in `../oracle` also works; this one runs there too (it picks the ARM image).
