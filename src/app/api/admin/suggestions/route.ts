import { auth } from "@/lib/auth";
import { db } from "@/db";
import { suggestions, users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";

// GET: fetch all suggestions with submitter info (admin only)
export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Ikke innlogget" }, { status: 401 });
  }

  const role = (session.user as { role?: string }).role;
  if (role !== "admin") {
    return NextResponse.json({ error: "Ikke administrator" }, { status: 403 });
  }

  const allSuggestions = await db
    .select({
      id: suggestions.id,
      type: suggestions.type,
      målId: suggestions.målId,
      dataFør: suggestions.dataFør,
      dataEtter: suggestions.dataEtter,
      status: suggestions.status,
      begrunnelse: suggestions.begrunnelse,
      adminKommentar: suggestions.adminKommentar,
      opprettet: suggestions.opprettet,
      behandlet: suggestions.behandlet,
      forslagsstillerNavn: users.name,
      forslagsstillerEpost: users.email,
    })
    .from(suggestions)
    .leftJoin(users, eq(suggestions.forslagsstillerId, users.id))
    .orderBy(suggestions.opprettet);

  return NextResponse.json(allSuggestions);
}
