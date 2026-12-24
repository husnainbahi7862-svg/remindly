
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";

export async function GET() {
  try {
    await connectDB();
    return NextResponse.json({ ok: true, message: "Database se connection ho gaya" });
  } catch (error) {
    return NextResponse.json(
      { ok: false, message: "Connection fail", error: String(error) },
      { status: 500 }
    );
  }
}