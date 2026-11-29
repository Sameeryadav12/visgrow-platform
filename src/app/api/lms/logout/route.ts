import { NextResponse } from "next/server";
import { endSession } from "@/lib/lms-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST() {
  await endSession();
  return NextResponse.json({ ok: true });
}

export async function GET(request: Request) {
  await endSession();
  return NextResponse.redirect(`${new URL(request.url).origin}/sign-in?problem=signedout`);
}
