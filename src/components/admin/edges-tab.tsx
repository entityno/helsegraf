"use client";

import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Save, X, ArrowRight } from "lucide-react";
import { GraphNode, GraphEdge, RelationshipType, RELATION_LABELS } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const RELATION_TYPES: RelationshipType[] = [
  "har_underkategori",
  "inneholder",
  "har_steg",
  "påvirker",
  "behandler",
  "har_virkning",
  "har_bivirkning",
  "diagnostiseres_med",
  "relevant_i",
  "utføres_av",
  "utføres_ved",
  "fyller_rolle",
  "tilknyttet",
  "referanseperson",
  "ekstern_lenke",
  "relatert_til",
];

interface EdgeForm {
  fromNodeId: string;
  toNodeId: string;
  relationshipType: RelationshipType;
  label: string;
}

export function EdgesTab() {
  const [nodes, setNodes] = useState<GraphNode[]>([]);
  const [edges, setEdges] = useState<GraphEdge[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editForm, setEditForm] = useState<EdgeForm>({
    fromNodeId: "",
    toNodeId: "",
    relationshipType: "relatert_til",
    label: "",
  });

  useEffect(() => {
    fetch("/api/graph")
      .then((res) => res.json())
      .then((data) => {
        setNodes(data.nodes ?? []);
        setEdges(data.edges ?? []);
        setLoading(false);
      });
  }, []);

  const nodeMap = new Map(nodes.map((n) => [n.id, n]));

  const filtered = search.trim()
    ? edges.filter((e) => {
        const from = nodeMap.get(e.fromNodeId);
        const to = nodeMap.get(e.toNodeId);
        const q = search.toLowerCase();
        return (
          from?.navn.toLowerCase().includes(q) ||
          to?.navn.toLowerCase().includes(q) ||
          RELATION_LABELS[e.relationshipType]?.toLowerCase().includes(q)
        );
      })
    : edges;

  const startEdit = (edge: GraphEdge) => {
    setEditingId(edge.id);
    setCreating(false);
    setEditForm({
      fromNodeId: edge.fromNodeId,
      toNodeId: edge.toNodeId,
      relationshipType: edge.relationshipType,
      label: edge.label ?? "",
    });
  };

  const startCreate = () => {
    setCreating(true);
    setEditingId(null);
    setEditForm({
      fromNodeId: nodes[0]?.id ?? "",
      toNodeId: nodes[0]?.id ?? "",
      relationshipType: "relatert_til",
      label: "",
    });
  };

  const cancel = () => {
    setEditingId(null);
    setCreating(false);
  };

  const saveEdge = async () => {
    setSaving(true);
    const body = {
      fromNodeId: editForm.fromNodeId,
      toNodeId: editForm.toNodeId,
      relationshipType: editForm.relationshipType,
      label: editForm.label || null,
    };

    if (creating) {
      const res = await fetch("/api/admin/edges", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (res.ok) {
        const created = await res.json();
        setEdges((prev) => [...prev, created]);
        setCreating(false);
      }
    } else if (editingId) {
      const res = await fetch(`/api/admin/edges/${editingId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (res.ok) {
        const updated = await res.json();
        setEdges((prev) => prev.map((e) => (e.id === editingId ? updated : e)));
        setEditingId(null);
      }
    }
    setSaving(false);
  };

  const deleteEdge = async (id: string) => {
    if (!confirm("Er du sikker på at du vil slette denne relasjonen?")) return;

    const res = await fetch(`/api/admin/edges/${id}`, { method: "DELETE" });
    if (res.ok) {
      setEdges((prev) => prev.filter((e) => e.id !== id));
      if (editingId === id) setEditingId(null);
    }
  };

  // Sorted nodes for dropdowns
  const sortedNodes = [...nodes].sort((a, b) => a.navn.localeCompare(b.navn, "no"));

  if (loading) {
    return <div className="text-center text-muted-foreground py-8">Laster relasjoner...</div>;
  }

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex gap-2">
        <Input
          placeholder="Søk relasjoner..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1"
        />
        <Button onClick={startCreate} disabled={creating}>
          <Plus className="h-4 w-4 mr-1" />
          Ny relasjon
        </Button>
      </div>

      {/* Create / Edit form */}
      {(creating || editingId) && (
        <Card className="border-primary">
          <CardContent className="p-4 space-y-3">
            <h3 className="text-sm font-semibold">
              {creating ? "Opprett ny relasjon" : "Rediger relasjon"}
            </h3>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="text-xs text-muted-foreground">Fra node</label>
                <select
                  value={editForm.fromNodeId}
                  onChange={(e) =>
                    setEditForm((f) => ({ ...f, fromNodeId: e.target.value }))
                  }
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs"
                >
                  <option value="">Velg...</option>
                  {sortedNodes.map((n) => (
                    <option key={n.id} value={n.id}>
                      {n.navn}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs text-muted-foreground">Relasjonstype</label>
                <select
                  value={editForm.relationshipType}
                  onChange={(e) =>
                    setEditForm((f) => ({
                      ...f,
                      relationshipType: e.target.value as RelationshipType,
                    }))
                  }
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs"
                >
                  {RELATION_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {RELATION_LABELS[t]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs text-muted-foreground">Til node</label>
                <select
                  value={editForm.toNodeId}
                  onChange={(e) =>
                    setEditForm((f) => ({ ...f, toNodeId: e.target.value }))
                  }
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs"
                >
                  <option value="">Velg...</option>
                  {sortedNodes.map((n) => (
                    <option key={n.id} value={n.id}>
                      {n.navn}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="text-xs text-muted-foreground">Etikett (valgfritt)</label>
              <Input
                value={editForm.label}
                onChange={(e) => setEditForm((f) => ({ ...f, label: e.target.value }))}
                placeholder="Valgfri etikett"
              />
            </div>
            <div className="flex gap-2 justify-end">
              <Button variant="ghost" size="sm" onClick={cancel}>
                <X className="h-4 w-4 mr-1" />
                Avbryt
              </Button>
              <Button
                size="sm"
                onClick={saveEdge}
                disabled={saving || !editForm.fromNodeId || !editForm.toNodeId}
              >
                <Save className="h-4 w-4 mr-1" />
                {creating ? "Opprett" : "Lagre"}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Edge list */}
      <div className="text-sm text-muted-foreground">
        {filtered.length} av {edges.length} relasjoner
      </div>
      <div className="space-y-2">
        {filtered.map((edge) => {
          const from = nodeMap.get(edge.fromNodeId);
          const to = nodeMap.get(edge.toNodeId);
          return (
            <Card
              key={edge.id}
              className={`transition-colors ${editingId === edge.id ? "ring-2 ring-primary" : ""}`}
            >
              <CardContent className="p-3 flex items-center justify-between">
                <div className="flex items-center gap-2 min-w-0 text-sm">
                  <span className="font-medium truncate">{from?.navn ?? "?"}</span>
                  <ArrowRight className="h-3 w-3 shrink-0 text-muted-foreground" />
                  <Badge variant="outline" className="text-xs shrink-0">
                    {RELATION_LABELS[edge.relationshipType]}
                  </Badge>
                  <ArrowRight className="h-3 w-3 shrink-0 text-muted-foreground" />
                  <span className="font-medium truncate">{to?.navn ?? "?"}</span>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => startEdit(edge)}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-destructive hover:text-destructive"
                    onClick={() => deleteEdge(edge.id)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
