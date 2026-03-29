import { auth } from "@/lib/auth";
import { db } from "@/db";
import { edges, auditLog } from "@/db/schema";
import { NextResponse } from "next/server";

function checkAdmin(session: { user?: { id?: string; role?: string } } | null) {
  if (!session?.user?.id) return { error: "Ikke innlogget", status: 401 };
  const role = (session.user as { role?: string }).role;
  if (role !== "admin") return { error: "Ikke administrator", status: 403 };
  return null;
}

// POST: create a new edge
export async function POST(req: Request) {
  const session = await auth();
  const err = checkAdmin(session);
  if (err) return NextResponse.json({ error: err.error }, { status: err.status });

  const body = await req.json();
  const { fromNodeId, toNodeId, relationshipType, label } = body;

  if (!fromNodeId || !toNodeId || !relationshipType) {
    return NextResponse.json(
      { error: "fromNodeId, toNodeId og relationshipType er påkrevd" },
      { status: 400 }
    );
  }

  const [created] = await db
    .insert(edges)
    .values({
      fromNodeId,
      toNodeId,
      relationshipType,
      label: label ?? null,
    })
    .returning();

  await db.insert(auditLog).values({
    brukerId: session!.user!.id!,
    hendelse: "opprettet",
    dataEtter: { fromNodeId, toNodeId, relationshipType, label },
  });

  return NextResponse.json(created, { status: 201 });
}
