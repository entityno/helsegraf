import { db } from "@/db";
import { nodes, edges } from "@/db/schema";
import { NextResponse } from "next/server";

export async function GET() {
  const [allNodes, allEdges] = await Promise.all([
    db.select().from(nodes),
    db.select().from(edges),
  ]);

  return NextResponse.json({ nodes: allNodes, edges: allEdges });
}
