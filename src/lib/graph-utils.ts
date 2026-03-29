import {
  GraphNode,
  GraphEdge,
  TreeNode,
  STRUCTURAL_RELATIONS,
  CROSS_REF_RELATIONS,
  RelationshipType,
} from "./types";

/**
 * Build a tree from flat nodes and edges.
 * Structural relations (har_underkategori, inneholder, har_steg) form the tree.
 * The root is the Parkinson node (the one not targeted by any structural edge).
 */
export function buildTree(
  nodes: GraphNode[],
  edges: GraphEdge[]
): TreeNode | null {
  const nodeMap = new Map<string, TreeNode>();

  // Create TreeNode wrappers
  for (const node of nodes) {
    nodeMap.set(node.id, { ...node, children: [] });
  }

  // Track which nodes are children (have a structural parent)
  const childIds = new Set<string>();

  // Build parent → children from structural edges
  for (const edge of edges) {
    if (STRUCTURAL_RELATIONS.includes(edge.relationshipType)) {
      const parent = nodeMap.get(edge.fromNodeId);
      const child = nodeMap.get(edge.toNodeId);
      if (parent && child) {
        parent.children.push(child);
        childIds.add(edge.toNodeId);
      }
    }
  }

  // Sort children: steg by rekkefølge, others alphabetically
  for (const node of nodeMap.values()) {
    node.children.sort((a, b) => {
      if (a.type === "steg" && b.type === "steg") {
        const aOrder =
          (a.extra as Record<string, number> | null)?.rekkefølge ?? 0;
        const bOrder =
          (b.extra as Record<string, number> | null)?.rekkefølge ?? 0;
        return aOrder - bOrder;
      }
      return a.navn.localeCompare(b.navn, "no");
    });
  }

  // Find root: the node with id ending in 001 (Parkinson)
  const root = nodeMap.get("00000000-0000-0000-0000-000000000001");
  return root ?? null;
}

/**
 * Get cross-reference edges for a given node (non-structural relations).
 * Returns both outgoing and incoming edges with resolved node names.
 */
export function getCrossRefs(
  nodeId: string,
  edges: GraphEdge[],
  nodes: GraphNode[]
): {
  outgoing: { edge: GraphEdge; target: GraphNode }[];
  incoming: { edge: GraphEdge; source: GraphNode }[];
} {
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));

  const outgoing: { edge: GraphEdge; target: GraphNode }[] = [];
  const incoming: { edge: GraphEdge; source: GraphNode }[] = [];

  for (const edge of edges) {
    if (!CROSS_REF_RELATIONS.includes(edge.relationshipType)) continue;

    if (edge.fromNodeId === nodeId) {
      const target = nodeMap.get(edge.toNodeId);
      if (target) outgoing.push({ edge, target });
    } else if (edge.toNodeId === nodeId) {
      const source = nodeMap.get(edge.fromNodeId);
      if (source) incoming.push({ edge, source });
    }
  }

  return { outgoing, incoming };
}
