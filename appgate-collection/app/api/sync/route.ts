import { NextResponse } from "next/server";

// TODO(sync): Wire NetSuite + Salesforce sync here (Build Order step 2).
// On success, write an Activity row { type: "sync" } so getLastSync() returns it.
export async function POST() {
  return NextResponse.json(
    { ok: false, message: "Sync not implemented yet." },
    { status: 501 },
  );
}

export async function GET() {
  return NextResponse.json({ ok: true, status: "stub" });
}
