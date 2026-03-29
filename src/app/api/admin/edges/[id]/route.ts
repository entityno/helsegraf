import { auth } from "@/lib/auth";
import { db } from "@/db";
import { edges, auditLog } from "@/db/schema";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";

function checkAdmin(session: { user?: { id?: string; role?: string } } | null) {
  if (!session?.user?.id) return { error: "Ikke innlogget", status: 401 };
  const role = (session.user as { role?: string }).role;
  if (role !== "admin") return { error: "Ikke administrator", status: 403 };
  return null;
}

// PATCH: update an edge
export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  const err = checkAdmin(session);
  if (err) return NextResponse.json({ error: err.error }, { status: err.status });

  const { id } = await params;
  const body = await req.json();

  const [existing] = await db.select().from(edges).where(eq(edges.id, id)).limit(1);
  if (!existing) {
    return NextResponse.json({ error: "Relasjon ikke funnet" }, { status: 404 });
  }

  const updates: Record<string, unknown> = {};
  if (body.fromNodeId !== undefined) updates.fromNodeId = body.fromNodeId;
  if (body.toNodeId !== undefined) updates.toNodeId = body.toNodeId;
  if (body.relationshipType !== undefined) updates.relationshipType = body.relationshipType;
  if (body.label !== undefined) updates.label = body.label;

  const [updated] = await db
    .update(edges)
    .set(updates)
    .where(eq(edges.id, id))
    .returning();

  await db.insert(auditLog).values({
    brukerId: session!.user!.id!,
    hendelse: "endret",
    dataFør: {
      fromNodeId: existing.fromNodeId,
      toNodeId: existing.toNodeId,
      relationshipType: existing.relationshipType,
    },
    dataEtter: {
      fromNodeId: updated.fromNodeId,
      toNodeId: updated.toNodeId,
      relationshipType: updated.relationshipType,
    },
  });

  return NextResponse.json(updated);
}

// DELETE: delete an edge
export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  const err = checkAdmin(session);
  if (err) return NextResponse.json({ error: err.error }, { status: err.status });

  const { id } = await params;

  const [existing] = await db.select().from(edges).where(eq(edges.id, id)).limit(1);
  if (!existing) {
    return NextResponse.json({ error: "Relasjon ikke funnet" }, { status: 404 });
  }

  await db.delete(edges).where(eq(edges.id, id));

  await db.insert(auditLog).values({
    brukerId: session!.user!.id!,
    hendelse: "slettet",
    dataFør: {
      fromNodeId: existing.fromNodeId,
      toNodeId: existing.toNodeId,
      relationshipType: existing.relationshipType,
    },
  });

  return NextResponse.json({ success: true });
}
