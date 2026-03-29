import { auth } from "@/lib/auth";
import { db } from "@/db";
import { suggestions, nodes, edges, auditLog } from "@/db/schema";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import type { NodeType, RelationshipType } from "@/lib/types";

/** Apply an approved suggestion to the graph */
async function applySuggestion(
  suggestion: {
    type: string;
    målId: string | null;
    dataEtter: unknown;
  },
  adminUserId: string
) {
  const data = suggestion.dataEtter as Record<string, unknown>;

  switch (suggestion.type) {
    case "opprett_node": {
      // Create new node + edge to parent
      const nodeType = ((data.type as string) ?? "entitet") as NodeType;
      const [created] = await db
        .insert(nodes)
        .values({
          type: nodeType,
          navn: data.navn as string,
          info: (data.info as string) ?? null,
          synlighet: "offentlig",
          extra: (data.extra as Record<string, unknown>) ?? null,
        })
        .returning();

      // Create structural edge from parent to new node
      const parentId = data.parentId as string | undefined;
      if (parentId) {
        const relType: RelationshipType = "inneholder";
        await db.insert(edges).values({
          fromNodeId: parentId,
          toNodeId: created.id,
          relationshipType: relType,
        });
      }

      await db.insert(auditLog).values({
        nodeId: created.id,
        brukerId: adminUserId,
        hendelse: "opprettet",
        dataEtter: { navn: created.navn, type: created.type, info: created.info },
      });

      return created;
    }

    case "endre_node": {
      if (!suggestion.målId) break;

      const updates: Record<string, unknown> = {};
      if (data.navn !== undefined) updates.navn = data.navn;
      if (data.info !== undefined) updates.info = data.info;
      if (data.type !== undefined) updates.type = data.type;
      if (data.extra !== undefined) updates.extra = data.extra;
      updates.updatedAt = new Date();

      // Get current state for audit
      const [before] = await db
        .select()
        .from(nodes)
        .where(eq(nodes.id, suggestion.målId))
        .limit(1);

      const [updated] = await db
        .update(nodes)
        .set(updates)
        .where(eq(nodes.id, suggestion.målId))
        .returning();

      await db.insert(auditLog).values({
        nodeId: suggestion.målId,
        brukerId: adminUserId,
        hendelse: "endret",
        dataFør: before
          ? { navn: before.navn, info: before.info, type: before.type }
          : null,
        dataEtter: { navn: updated.navn, info: updated.info, type: updated.type },
      });

      return updated;
    }

    case "slett_node": {
      if (!suggestion.målId) break;

      const [existing] = await db
        .select()
        .from(nodes)
        .where(eq(nodes.id, suggestion.målId))
        .limit(1);

      if (existing) {
        await db.delete(nodes).where(eq(nodes.id, suggestion.målId));

        await db.insert(auditLog).values({
          nodeId: suggestion.målId,
          brukerId: adminUserId,
          hendelse: "slettet",
          dataFør: { navn: existing.navn, type: existing.type },
        });
      }
      return existing;
    }
  }
}

/** Revert a previously approved suggestion */
async function revertSuggestion(
  suggestion: {
    type: string;
    målId: string | null;
    dataFør: unknown;
    dataEtter: unknown;
  },
  adminUserId: string
) {
  const dataFør = suggestion.dataFør as Record<string, unknown> | null;
  const dataEtter = suggestion.dataEtter as Record<string, unknown>;

  switch (suggestion.type) {
    case "opprett_node": {
      // Find and delete the node that was created
      // Match by navn + type from dataEtter
      const allMatches = await db.select().from(nodes);
      const match = allMatches.find(
        (n) => n.navn === (dataEtter.navn as string) && n.type === (dataEtter.type as string)
      );
      if (match) {
        await db.delete(nodes).where(eq(nodes.id, match.id));
        await db.insert(auditLog).values({
          nodeId: match.id,
          brukerId: adminUserId,
          hendelse: "slettet",
          dataFør: { navn: match.navn, type: match.type, info: match.info },
        });
      }
      break;
    }

    case "endre_node": {
      if (!suggestion.målId || !dataFør) break;

      // Restore original values
      const restores: Record<string, unknown> = {};
      if (dataFør.navn !== undefined) restores.navn = dataFør.navn;
      if (dataFør.info !== undefined) restores.info = dataFør.info;
      if (dataFør.type !== undefined) restores.type = dataFør.type;
      if (dataFør.extra !== undefined) restores.extra = dataFør.extra;
      restores.updatedAt = new Date();

      const [reverted] = await db
        .update(nodes)
        .set(restores)
        .where(eq(nodes.id, suggestion.målId))
        .returning();

      await db.insert(auditLog).values({
        nodeId: suggestion.målId,
        brukerId: adminUserId,
        hendelse: "endret",
        dataFør: { navn: dataEtter.navn, info: dataEtter.info },
        dataEtter: { navn: reverted.navn, info: reverted.info },
      });
      break;
    }

    case "slett_node": {
      // Re-create the deleted node from dataFør/dataEtter
      if (!dataFør) break;
      const nodeType = ((dataFør.type as string) ?? "entitet") as NodeType;
      const [recreated] = await db
        .insert(nodes)
        .values({
          type: nodeType,
          navn: (dataFør.navn as string) ?? "Ukjent",
          info: (dataFør.info as string) ?? null,
          synlighet: "offentlig",
        })
        .returning();

      await db.insert(auditLog).values({
        nodeId: recreated.id,
        brukerId: adminUserId,
        hendelse: "opprettet",
        dataEtter: { navn: recreated.navn, type: recreated.type, reverted: true },
      });
      break;
    }
  }
}

// PATCH: approve, reject, or revert a suggestion (admin only)
export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Ikke innlogget" }, { status: 401 });
  }

  const role = (session.user as { role?: string }).role;
  if (role !== "admin") {
    return NextResponse.json({ error: "Ikke administrator" }, { status: 403 });
  }

  const { id } = await params;
  const body = await req.json();
  const { status, adminKommentar } = body;

  if (!status || !["godkjent", "avvist"].includes(status)) {
    return NextResponse.json(
      { error: "Ugyldig status. Bruk 'godkjent' eller 'avvist'" },
      { status: 400 }
    );
  }

  // Find the suggestion
  const [suggestion] = await db
    .select()
    .from(suggestions)
    .where(eq(suggestions.id, id))
    .limit(1);

  if (!suggestion) {
    return NextResponse.json(
      { error: "Forslag ikke funnet" },
      { status: 404 }
    );
  }

  // Reject a previously approved suggestion → revert the graph change
  if (suggestion.status === "godkjent" && status === "avvist") {
    try {
      await revertSuggestion(suggestion, session.user.id);
    } catch (err) {
      console.error("Feil ved tilbakestilling av forslag:", err);
      return NextResponse.json(
        { error: "Kunne ikke tilbakestille endringen" },
        { status: 500 }
      );
    }

    await db
      .update(suggestions)
      .set({
        status: "avvist",
        adminId: session.user.id,
        adminKommentar: adminKommentar ?? null,
        behandlet: new Date(),
      })
      .where(eq(suggestions.id, id));

    return NextResponse.json({ success: true, reverted: true });
  }

  // Re-approve a previously rejected suggestion → apply the change
  if (suggestion.status === "avvist" && status === "godkjent") {
    try {
      await applySuggestion(suggestion, session.user.id);
    } catch (err) {
      console.error("Feil ved godkjenning av avvist forslag:", err);
      return NextResponse.json(
        { error: "Kunne ikke anvende forslaget på grafen" },
        { status: 500 }
      );
    }

    await db
      .update(suggestions)
      .set({
        status: "godkjent",
        adminId: session.user.id,
        adminKommentar: adminKommentar ?? null,
        behandlet: new Date(),
      })
      .where(eq(suggestions.id, id));

    return NextResponse.json({ success: true, reapproved: true });
  }

  // Normal flow: only process pending suggestions
  if (suggestion.status !== "foreslått") {
    return NextResponse.json(
      { error: "Forslaget er allerede behandlet" },
      { status: 400 }
    );
  }

  // If approved, apply the change to the graph
  if (status === "godkjent") {
    try {
      await applySuggestion(suggestion, session.user.id);
    } catch (err) {
      console.error("Feil ved godkjenning av forslag:", err);
      return NextResponse.json(
        { error: "Kunne ikke anvende forslaget på grafen" },
        { status: 500 }
      );
    }
  }

  // Update the suggestion status
  await db
    .update(suggestions)
    .set({
      status,
      adminId: session.user.id,
      adminKommentar: adminKommentar ?? null,
      behandlet: new Date(),
    })
    .where(eq(suggestions.id, id));

  return NextResponse.json({ success: true });
}
