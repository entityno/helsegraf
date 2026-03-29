import { auth } from "@/lib/auth";
import { db } from "@/db";
import { userNodeState } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { NextResponse } from "next/server";

// GET: fetch all user_node_state for the logged-in user
export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Ikke innlogget" }, { status: 401 });
  }

  const states = await db
    .select()
    .from(userNodeState)
    .where(eq(userNodeState.userId, session.user.id));

  return NextResponse.json(states);
}

// POST: upsert a single user_node_state
export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Ikke innlogget" }, { status: 401 });
  }

  const { nodeId, jaNei, kommentar } = await req.json();

  if (!nodeId) {
    return NextResponse.json({ error: "nodeId er påkrevd" }, { status: 400 });
  }

  // Check if state exists
  const [existing] = await db
    .select()
    .from(userNodeState)
    .where(
      and(
        eq(userNodeState.userId, session.user.id),
        eq(userNodeState.nodeId, nodeId)
      )
    )
    .limit(1);

  if (existing) {
    // Update
    const updates: Record<string, unknown> = {};
    if (jaNei !== undefined) updates.jaNei = jaNei;
    if (kommentar !== undefined) updates.kommentar = kommentar;

    await db
      .update(userNodeState)
      .set(updates)
      .where(eq(userNodeState.id, existing.id));

    return NextResponse.json({ id: existing.id });
  } else {
    // Insert
    const [created] = await db
      .insert(userNodeState)
      .values({
        userId: session.user.id,
        nodeId,
        jaNei: jaNei ?? false,
        kommentar: kommentar ?? null,
      })
      .returning({ id: userNodeState.id });

    return NextResponse.json({ id: created.id }, { status: 201 });
  }
}
