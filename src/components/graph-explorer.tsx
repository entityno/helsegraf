"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { Search, Plus, ChevronDown } from "lucide-react";
import { useSession } from "next-auth/react";
import { GraphNode, GraphEdge, TreeNode } from "@/lib/types";
import { buildTree } from "@/lib/graph-utils";
import { TreeItem } from "./tree-item";
import { NodeDetail } from "./node-detail";
import { SuggestDialog } from "./suggest-dialog";
import { ThemeToggle } from "./theme-toggle";
import { UserMenu } from "./user-menu";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface UserState {
  nodeId: string;
  jaNei: boolean;
  kommentar: string | null;
}

export function GraphExplorer() {
  const { data: session, status: authStatus } = useSession();
  const [nodes, setNodes] = useState<GraphNode[]>([]);
  const [edges, setEdges] = useState<GraphEdge[]>([]);
  const [tree, setTree] = useState<TreeNode | null>(null);
  const [selected, setSelected] = useState<TreeNode | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [suggestOpen, setSuggestOpen] = useState(false);
  const [gjelderId, setGjelderId] = useState<Set<string>>(new Set());
  const [comments, setComments] = useState<Map<string, string>>(new Map());
  const [filterGjelder, setFilterGjelder] = useState(false);
  const [expandAll, setExpandAll] = useState(false);
  const isLoggedIn = !!session?.user;
  const stateLoaded = useRef(false);

  // Load graph data
  useEffect(() => {
    fetch("/api/graph")
      .then((res) => res.json())
      .then((data) => {
        setNodes(data.nodes);
        setEdges(data.edges);
        const root = buildTree(data.nodes, data.edges);
        setTree(root);
        setSelected(root);
        setLoading(false);
      });
  }, []);

  // Load user state from DB or localStorage
  useEffect(() => {
    if (authStatus === "loading") return;

    if (isLoggedIn) {
      fetch("/api/user-state")
        .then((res) => res.json())
        .then((states: UserState[]) => {
          if (Array.isArray(states)) {
            setGjelderId(
              new Set(states.filter((s) => s.jaNei).map((s) => s.nodeId))
            );
            const cm = new Map<string, string>();
            for (const s of states) {
              if (s.kommentar) cm.set(s.nodeId, s.kommentar);
            }
            setComments(cm);
          }
          stateLoaded.current = true;
        });
    } else {
      // Load from localStorage
      const savedGjelder = localStorage.getItem("helsegraf-gjelder");
      if (savedGjelder) setGjelderId(new Set(JSON.parse(savedGjelder)));

      // Load comments from localStorage
      const cm = new Map<string, string>();
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key?.startsWith("helsegraf-kommentar-")) {
          const nodeId = key.replace("helsegraf-kommentar-", "");
          cm.set(nodeId, localStorage.getItem(key)!);
        }
      }
      setComments(cm);
      stateLoaded.current = true;
    }
  }, [isLoggedIn, authStatus]);

  const toggleGjelder = useCallback(
    (nodeId: string) => {
      setGjelderId((prev) => {
        const next = new Set(prev);
        const newValue = !next.has(nodeId);
        if (newValue) {
          next.add(nodeId);
        } else {
          next.delete(nodeId);
        }

        // Persist
        if (isLoggedIn) {
          fetch("/api/user-state", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ nodeId, jaNei: newValue }),
          });
        } else {
          localStorage.setItem(
            "helsegraf-gjelder",
            JSON.stringify([...next])
          );
        }

        return next;
      });
    },
    [isLoggedIn]
  );

  const saveComment = useCallback(
    (nodeId: string, text: string) => {
      setComments((prev) => {
        const next = new Map(prev);
        if (text.trim()) {
          next.set(nodeId, text);
        } else {
          next.delete(nodeId);
        }
        return next;
      });

      if (isLoggedIn) {
        fetch("/api/user-state", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ nodeId, kommentar: text.trim() || null }),
        });
      } else {
        if (text.trim()) {
          localStorage.setItem(`helsegraf-kommentar-${nodeId}`, text);
        } else {
          localStorage.removeItem(`helsegraf-kommentar-${nodeId}`);
        }
      }
    },
    [isLoggedIn]
  );

  const handleNavigate = useCallback(
    (nodeId: string) => {
      const treeRoot = buildTree(nodes, edges);
      const found = findInTree(treeRoot, nodeId);
      if (found) setSelected(found);
    },
    [nodes, edges]
  );

  // Compute which nodes match search
  const searchMatches = search.trim()
    ? new Set(
        nodes
          .filter((n) =>
            n.navn.toLowerCase().includes(search.toLowerCase())
          )
          .map((n) => n.id)
      )
    : null;

  // Compute ancestor set
  const expandedBySearch =
    searchMatches && tree ? getAncestorsOf(tree, searchMatches) : null;

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-muted-foreground">Laster kunnskapsgraf...</div>
      </div>
    );
  }

  if (!tree) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-muted-foreground">Ingen data funnet</div>
      </div>
    );
  }

  return (
    <div className="flex h-screen">
      {/* Tree sidebar */}
      <div className="w-80 shrink-0 border-r flex flex-col">
        <div className="flex h-14 items-center justify-between border-b px-4">
          <h1 className="text-lg font-semibold">Kunnskapsgraf</h1>
          <div className="flex items-center gap-1">
            <ThemeToggle />
          </div>
        </div>
        <div className="p-2 border-b space-y-2">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Søk..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 h-9"
            />
          </div>
          <div className="flex items-center gap-3 px-1">
            <button
              onClick={() => setExpandAll((p) => !p)}
              className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              <ChevronDown
                className={cn(
                  "h-3.5 w-3.5 transition-transform",
                  expandAll && "rotate-180"
                )}
              />
              {expandAll ? "Skjul" : "Vis alt"}
            </button>
            <label className="flex items-center gap-2 text-sm text-muted-foreground cursor-pointer">
              <input
                type="checkbox"
                checked={filterGjelder}
                onChange={(e) => setFilterGjelder(e.target.checked)}
                className="rounded"
              />
              Vis bare mitt
            </label>
          </div>
        </div>
        <ScrollArea className="flex-1">
          <div className="p-2">
            <TreeItem
              node={tree}
              depth={0}
              selectedId={selected?.id ?? null}
              onSelect={setSelected}
              searchMatches={searchMatches}
              expandedBySearch={expandedBySearch}
              gjelderId={gjelderId}
              filterGjelder={filterGjelder}
              expandAll={expandAll}
            />
          </div>
        </ScrollArea>
      </div>

      {/* Detail panel */}
      <div className="flex-1 flex flex-col">
        <div className="flex h-14 items-center justify-between border-b px-6">
          <h2 className="text-sm text-muted-foreground">
            {selected ? selected.navn : "Velg en node"}
          </h2>
          <div className="flex items-center gap-2">
            {session?.user && selected && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSuggestOpen(true)}
              >
                <Plus className="h-4 w-4 mr-1" />
                Foreslå endring
              </Button>
            )}
            <UserMenu />
          </div>
        </div>
        <ScrollArea className="flex-1">
          <div className="p-6 max-w-2xl">
            {selected ? (
              <NodeDetail
                node={selected}
                allNodes={nodes}
                allEdges={edges}
                onNavigate={handleNavigate}
                gjelder={gjelderId.has(selected.id)}
                onToggleGjelder={() => toggleGjelder(selected.id)}
                comment={comments.get(selected.id) ?? ""}
                onSaveComment={(text) => saveComment(selected.id, text)}
              />
            ) : (
              <p className="text-muted-foreground">
                Velg en node i treet for å se detaljer.
              </p>
            )}
          </div>
        </ScrollArea>
      </div>

      {/* Suggest dialog */}
      {selected && (
        <SuggestDialog
          open={suggestOpen}
          onClose={() => setSuggestOpen(false)}
          node={selected}
          allNodes={nodes}
        />
      )}
    </div>
  );
}

/** Recursively find a TreeNode by ID */
function findInTree(node: TreeNode | null, id: string): TreeNode | null {
  if (!node) return null;
  if (node.id === id) return node;
  for (const child of node.children) {
    const found = findInTree(child, id);
    if (found) return found;
  }
  return null;
}

/** Get IDs of all ancestors of nodes in `targets` */
function getAncestorsOf(root: TreeNode, targets: Set<string>): Set<string> {
  const ancestors = new Set<string>();

  function walk(node: TreeNode): boolean {
    let hasMatch = targets.has(node.id);
    for (const child of node.children) {
      if (walk(child)) hasMatch = true;
    }
    if (hasMatch) ancestors.add(node.id);
    return hasMatch;
  }

  walk(root);
  return ancestors;
}
