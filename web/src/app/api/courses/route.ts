import { asc, eq } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";

export async function GET() {
  const db = await getDb();
  const courses = await db
    .select({
      id: schema.courses.id,
      slug: schema.courses.slug,
      title: schema.courses.title,
      summary: schema.courses.summary,
      certificationSlug: schema.certifications.slug,
      certificationName: schema.certifications.name,
    })
    .from(schema.courses)
    .leftJoin(
      schema.certifications,
      eq(schema.courses.certificationId, schema.certifications.id),
    )
    .orderBy(asc(schema.courses.sortOrder));

  return Response.json({ courses });
}
