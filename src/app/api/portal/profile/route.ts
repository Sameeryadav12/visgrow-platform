import { NextResponse } from "next/server";
import { getPayload } from "payload";
import config from "@payload-config";
import { getCurrentStudent } from "@/lib/lms-auth";
import { callerKey, rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Lets a customer correct their own name and phone number. The name is what
 * prints on their certificates, so it matters that they can fix it themselves.
 * Email is deliberately not editable here: it is how they sign in.
 */
export async function POST(request: Request) {
  const student = await getCurrentStudent();
  if (!student) return NextResponse.json({ error: "Please sign in again." }, { status: 401 });

  const limit = rateLimit(callerKey(request, "profile"), { max: 20, windowMs: 10 * 60_000 });
  if (!limit.ok) return NextResponse.json({ error: "Too many changes. Try again shortly." }, { status: 429 });

  let name = "";
  let phone = "";
  try {
    const body = await request.json();
    name = String(body.name ?? "").replace(/\s+/g, " ").trim();
    phone = String(body.phone ?? "").trim();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  if (name.length < 2 || name.length > 80) {
    return NextResponse.json({ error: "Please enter your full name." }, { status: 422 });
  }
  if (phone.length > 30 || /[^0-9+()\-\s]/.test(phone)) {
    return NextResponse.json({ error: "That phone number doesn't look right." }, { status: 422 });
  }

  const payload = await getPayload({ config });
  await payload.update({
    collection: "students",
    id: student.id,
    data: { name, phone: phone || undefined },
  });
  return NextResponse.json({ ok: true });
}
