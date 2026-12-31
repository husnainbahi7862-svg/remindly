import { NextResponse } from "next/server";
import { createHash } from "crypto";
import { readSession } from "@/lib/auth";

export async function POST() {
  const uid = await readSession();
  if (!uid) return NextResponse.json({ ok: false, message: "Please log in first." }, { status: 401 });

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (!cloudName || !apiKey || !apiSecret) {
    return NextResponse.json({ ok: false, message: "Photo upload is not set up yet." }, { status: 500 });
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const folder = "remindly";
  const signature = createHash("sha1")
    .update(`folder=${folder}&timestamp=${timestamp}${apiSecret}`)
    .digest("hex");

  return NextResponse.json({ ok: true, cloudName, apiKey, timestamp, folder, signature });
}
