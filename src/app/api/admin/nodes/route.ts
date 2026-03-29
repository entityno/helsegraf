import { auth } from "@/lib/auth";
import { db } from "@/db";
import { nodes, auditLog } from "@/db/schema";
import { NextResponse } from "next/server";

function checkAdmin(session: { user?: { id?: string; role?: string } } | null) {
  if (!session?.user?.id) return { error: "Ikke innlogget", status: 401 };
  const role = (session.user as { role?: string }).role;
  if (role !== "admin") return { error: "Ikke administrator", status: 403 };
  return null;
}

// POST: create a new node
export async function POST(req: Request) {
  const session = await auth();
  const err = checkAdmin(session);
  if (err) return NextResponse.json({ error: err.error }, { status: err.status });

  const body = await req.json();
  const { type, navn, info, synlighet, extra } = body;

  if (!type || !navn) {
    return NextResponse.json({ error: "type og navn er påkrevd" }, { status: 400 });
  }

  const [created] = await db
    .insert(nodes)
    .values({
      type,
      navn,
      info: info ?? null,
      synlighet: synlighet ?? "offentlig",
      extra: extra ?? null,
    })
    .returning();

  await db.insert(auditLog).values({
    nodeId: created.id,
    brukerId: session!.user!.id!,
    hendelse: "opprettet",
    dataEtter: { type, navn, info, synlighet, extra },
  });

  return NextResponse.json(created, { status: 201 });
}
