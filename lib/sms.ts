export function normalizePhone(raw: string) {
  let p = String(raw ?? "").replace(/[\s\-()]/g, "");
  if (p.startsWith("00")) p = "+" + p.slice(2);
  else if (/^03\d{9}$/.test(p)) p = "+92" + p.slice(1);
  else if (/^92\d{10}$/.test(p)) p = "+" + p;
  return /^\+\d{10,15}$/.test(p) ? p : "";
}

export async function sendSms(recipients: string[], message: string) {
  const key = process.env.TEXTBEE_API_KEY;
  if (!key) throw new Error("SMS gateway is not set up (TEXTBEE_API_KEY is missing).");

  const device = process.env.TEXTBEE_DEVICE_ID;
  const url = device
    ? `https://api.textbee.dev/api/v1/gateway/devices/${device}/send-sms`
    : "https://api.textbee.dev/api/v1/gateway/send-sms";

  const res = await fetch(url, {
    method: "POST",
    headers: { "x-api-key": key, "Content-Type": "application/json" },
    body: JSON.stringify({ recipients, message }),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`SMS gateway error ${res.status}: ${text.slice(0, 120)}`);
  }
  return res.json().catch(() => ({}));
}
