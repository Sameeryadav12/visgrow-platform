import fs from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";
import { getPayload } from "payload";
import config from "@payload-config";
import {
  getCurrentStudent,
  getStudentProgramSlugs,
  hasAcceleratorAccess,
  hasAcademyAccess,
} from "@/lib/lms-auth";

/**
 * Download a lesson/module document (worksheet, template, guide).
 *
 * The collection is admin-only, so this route is the only way in. It checks
 * the session, then that the file is attached to something this person
 * actually owns — a short course they bought, the Academy, or the
 * Accelerator — before streaming the bytes. Someone who bought one course
 * cannot fetch another course's documents by guessing ids.
 */
export const dynamic = "force-dynamic";

const notFound = () => NextResponse.json({ error: "Not found" }, { status: 404 });

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  const student = await getCurrentStudent();
  if (!student) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  if (student.status === "revoked") return notFound();

  try {
    const payload = await getPayload({ config });
    const doc = await payload.findByID({ collection: "course-files", id, depth: 0 });
    if (!doc?.filename) return notFound();

    // Which of the student's things use this file?
    let allowed = Boolean(student.unlockEverything);

    if (!allowed) {
      const courseIds = (student.courses ?? [])
        .map((c) => (typeof c === "object" ? c.id : c))
        .filter(Boolean);
      if (courseIds.length) {
        const r = await payload.find({
          collection: "short-courses",
          where: {
            and: [
              { id: { in: courseIds } },
              { published: { equals: true } },
              { "lessons.resources.file": { equals: doc.id } },
            ],
          },
          limit: 1,
          depth: 0,
        });
        allowed = r.docs.length > 0;
      }
    }

    if (!allowed) {
      const slugs = await getStudentProgramSlugs(student);
      if (hasAcademyAccess(student, slugs)) {
        const r = await payload.find({
          collection: "academy-modules",
          where: { and: [{ published: { equals: true } }, { "resources.file": { equals: doc.id } }] },
          limit: 1,
          depth: 0,
        });
        allowed = r.docs.length > 0;
      }
      if (!allowed && hasAcceleratorAccess(student, slugs)) {
        const r = await payload.find({
          collection: "lessons",
          where: { and: [{ published: { equals: true } }, { "resources.file": { equals: doc.id } }] },
          limit: 1,
          depth: 0,
        });
        allowed = r.docs.length > 0;
      }
    }

    if (!allowed) return notFound();

    const filename = path.basename(doc.filename);
    let body: ArrayBuffer;

    if (doc.url && /^https?:\/\//i.test(doc.url)) {
      const upstream = await fetch(doc.url, { cache: "no-store" });
      if (!upstream.ok) return notFound();
      body = await upstream.arrayBuffer();
    } else {
      const dir = path.join(process.cwd(), "private-uploads", "course-files");
      const full = path.join(dir, filename);
      if (!full.startsWith(dir)) return notFound();
      const file = await fs.readFile(full);
      body = file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength) as ArrayBuffer;
    }

    return new NextResponse(body, {
      headers: {
        "Content-Type": doc.mimeType || "application/octet-stream",
        "Content-Disposition": `inline; filename="${filename.replace(/"/g, "")}"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch {
    return notFound();
  }
}
