import { auth } from "@/lib/auth";
import { db } from "@/db";
import { suggestions } from "@/db/schema";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Ikke innlogget" }, { status: 401 });
  }

  const body = await req.json();
  const { type, målId, dataFør, dataEtter, begrunnelse } = body;

  if (!type || !dataEtter || !begrunnelse) {
    return NextResponse.json(
      { error: "Mangler påkrevde felt" },
      { status: 400 }
    );
  }

  const [suggestion] = await db
    .insert(suggestions)
    .values({
      type,
      målId: målId ?? null,
      dataFør: dataFør ?? null,
      dataEtter,
      begrunnelse,
      forslagsstillerId: session.user.id,
    })
    .returning({ id: suggestions.id });

  return NextResponse.json({ id: suggestion.id }, { status: 201 });
}

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Ikke innlogget" }, { status: 401 });
  }

  const allSuggestions = await db.select().from(suggestions);
  return NextResponse.json(allSuggestions);
}
