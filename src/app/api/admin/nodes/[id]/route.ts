import { auth } from "@/lib/auth";
import { db } from "@/db";
import { nodes, edges, auditLog } from "@/db/schema";
import { eq, or } from "drizzle-orm";
import { NextResponse } from "next/server";

function checkAdmin(session: { user?: { id?: string; role?: string } } | null) {
  if (!session?.user?.id) return { error: "Ikke innlogget", status: 401 };
  const role = (session.user as { role?: string }).role;
  if (role !== "admin") return { error: "Ikke administrator", status: 403 };
  return null;
}

// PATCH: update a node
export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  const err = checkAdmin(session);
  if (err) return NextResponse.json({ error: err.error }, { status: err.status });

  const { id } = await params;
  const body = await req.json();

  // Get current state for audit
  const [existing] = await db.select().from(nodes).where(eq(nodes.id, id)).limit(1);
  if (!existing) {
    return NextResponse.json({ error: "Node ikke funnet" }, { status: 404 });
  }

  const updates: Record<string, unknown> = {};
  if (body.type !== undefined) updates.type = body.type;
  if (body.navn !== undefined) updates.navn = body.navn;
  if (body.info !== undefined) updates.info = body.info;
  if (body.synlighet !== undefined) updates.synlighet = body.synlighet;
  if (body.extra !== undefined) updates.extra = body.extra;
  updates.updatedAt = new Date();

  const [updated] = await db
    .update(nodes)
    .set(updates)
    .where(eq(nodes.id, id))
    .returning();

  await db.insert(auditLog).values({
    nodeId: id,
    brukerId: session!.user!.id!,
    hendelse: "endret",
    dataFør: { type: existing.type, navn: existing.navn, info: existing.info, extra: existing.extra },
    dataEtter: { type: updated.type, navn: updated.navn, info: updated.info, extra: updated.extra },
  });

  return NextResponse.json(updated);
}

// DELETE: delete a node and its edges
export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  const err = checkAdmin(session);
  if (err) return NextResponse.json({ error: err.error }, { status: err.status });

  const { id } = await params;

  const [existing] = await db.select().from(nodes).where(eq(nodes.id, id)).limit(1);
  if (!existing) {
    return NextResponse.json({ error: "Node ikke funnet" }, { status: 404 });
  }

  // Delete edges first (cascade should handle this, but be explicit)
  await db.delete(edges).where(or(eq(edges.fromNodeId, id), eq(edges.toNodeId, id)));
  await db.delete(nodes).where(eq(nodes.id, id));

  await db.insert(auditLog).values({
    nodeId: id,
    brukerId: session!.user!.id!,
    hendelse: "slettet",
    dataFør: { type: existing.type, navn: existing.navn, info: existing.info },
  });

  return NextResponse.json({ success: true });
}
