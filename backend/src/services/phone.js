// Phone numbers are stored as digits in international form without "+", e.g. 923001234567 (the format WAHA uses).
// Pakistani users usually type 0300 1234567 or +92 300 1234567 — both become 923001234567.
function normalizePhone(input) {
  if (input === undefined || input === null || String(input).trim() === "") return null;
  const raw = String(input).trim();
  let d = raw.replace(/[\s\-().]/g, "");
  if (d.startsWith("+")) d = d.slice(1);
  else if (d.startsWith("00")) d = d.slice(2);
  else if (/^03\d{9}$/.test(d)) d = "92" + d.slice(1);       // 03001234567
  else if (/^3\d{9}$/.test(d)) d = "92" + d;                  // 3001234567
  if (!/^\d{10,15}$/.test(d)) return { error: "Please enter a valid mobile number, e.g. 0300 1234567." };
  if (d.startsWith("92") && !/^923\d{9}$/.test(d)) return { error: "Pakistani mobile numbers look like 0300 1234567." };
  return { phone: d };
}

const chatId = (phone) => `${phone}@c.us`;
const pretty = (phone) => (phone && phone.startsWith("92") ? `+92 ${phone.slice(2, 5)} ${phone.slice(5)}` : `+${phone}`);

module.exports = { normalizePhone, chatId, pretty };
