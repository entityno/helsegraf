"use client";

import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Save, X } from "lucide-react";
import { GraphNode, NodeType, NODE_TYPE_LABELS } from "@/lib/types";
import { NodeIcon } from "@/components/node-icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

const NODE_TYPES: NodeType[] = [
  "kategori",
  "entitet",
  "kroppsdel",
  "rolle",
  "person",
  "institusjon",
  "prosedyre",
  "steg",
  "stadium",
  "ekstern_ressurs",
];

interface EditForm {
  navn: string;
  type: NodeType;
  info: string;
  extra: string; // JSON string
}

export function NodesTab() {
  const [nodes, setNodes] = useState<GraphNode[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<EditForm>({ navn: "", type: "entitet", info: "", extra: "{}" });
  const [creating, setCreating] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/graph")
      .then((res) => res.json())
      .then((data) => {
        setNodes(data.nodes ?? []);
        setLoading(false);
      });
  }, []);

  const filtered = search.trim()
    ? nodes.filter((n) => n.navn.toLowerCase().includes(search.toLowerCase()))
    : nodes;

  const startEdit = (node: GraphNode) => {
    setEditingId(node.id);
    setCreating(false);
    setEditForm({
      navn: node.navn,
      type: node.type,
      info: node.info ?? "",
      extra: node.extra ? JSON.stringify(node.extra, null, 2) : "{}",
    });
  };

  const startCreate = () => {
    setCreating(true);
    setEditingId(null);
    setEditForm({ navn: "", type: "entitet", info: "", extra: "{}" });
  };

  const cancel = () => {
    setEditingId(null);
    setCreating(false);
  };

  const saveNode = async () => {
    setSaving(true);
    let parsedExtra: Record<string, unknown> | null = null;
    try {
      const parsed = JSON.parse(editForm.extra);
      if (parsed && typeof parsed === "object" && Object.keys(parsed).length > 0) {
        parsedExtra = parsed;
      }
    } catch {
      // ignore bad JSON — save as null
    }

    const body = {
      navn: editForm.navn,
      type: editForm.type,
      info: editForm.info || null,
      extra: parsedExtra,
    };

    if (creating) {
      const res = await fetch("/api/admin/nodes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (res.ok) {
        const created = await res.json();
        setNodes((prev) => [...prev, created]);
        setCreating(false);
      }
    } else if (editingId) {
      const res = await fetch(`/api/admin/nodes/${editingId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (res.ok) {
        const updated = await res.json();
        setNodes((prev) => prev.map((n) => (n.id === editingId ? updated : n)));
        setEditingId(null);
      }
    }
    setSaving(false);
  };

  const deleteNode = async (id: string) => {
    if (!confirm("Er du sikker på at du vil slette denne noden og alle dens relasjoner?")) return;

    const res = await fetch(`/api/admin/nodes/${id}`, { method: "DELETE" });
    if (res.ok) {
      setNodes((prev) => prev.filter((n) => n.id !== id));
      if (editingId === id) setEditingId(null);
    }
  };

  if (loading) {
    return <div className="text-center text-muted-foreground py-8">Laster noder...</div>;
  }

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex gap-2">
        <Input
          placeholder="Søk noder..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1"
        />
        <Button onClick={startCreate} disabled={creating}>
          <Plus className="h-4 w-4 mr-1" />
          Ny node
        </Button>
      </div>

      {/* Create / Edit form */}
      {(creating || editingId) && (
        <Card className="border-primary">
          <CardContent className="p-4 space-y-3">
            <h3 className="text-sm font-semibold">
              {creating ? "Opprett ny node" : "Rediger node"}
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-muted-foreground">Navn</label>
                <Input
                  value={editForm.navn}
                  onChange={(e) => setEditForm((f) => ({ ...f, navn: e.target.value }))}
                  placeholder="Nodenavn"
                />
              </div>
              <div>
                <label className="text-xs text-muted-foreground">Type</label>
                <select
                  value={editForm.type}
                  onChange={(e) =>
                    setEditForm((f) => ({ ...f, type: e.target.value as NodeType }))
                  }
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs"
                >
                  {NODE_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {NODE_TYPE_LABELS[t]}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="text-xs text-muted-foreground">Beskrivelse</label>
              <Textarea
                value={editForm.info}
                onChange={(e) => setEditForm((f) => ({ ...f, info: e.target.value }))}
                placeholder="Kort beskrivelse..."
                rows={2}
              />
            </div>
            <div>
              <label className="text-xs text-muted-foreground">Ekstra (JSON)</label>
              <Textarea
                value={editForm.extra}
                onChange={(e) => setEditForm((f) => ({ ...f, extra: e.target.value }))}
                placeholder="{}"
                rows={2}
                className="font-mono text-xs"
              />
            </div>
            <div className="flex gap-2 justify-end">
              <Button variant="ghost" size="sm" onClick={cancel}>
                <X className="h-4 w-4 mr-1" />
                Avbryt
              </Button>
              <Button size="sm" onClick={saveNode} disabled={saving || !editForm.navn.trim()}>
                <Save className="h-4 w-4 mr-1" />
                {creating ? "Opprett" : "Lagre"}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Node list */}
      <div className="text-sm text-muted-foreground">
        {filtered.length} av {nodes.length} noder
      </div>
      <div className="space-y-2">
        {filtered.map((node) => (
          <Card
            key={node.id}
            className={`transition-colors ${editingId === node.id ? "ring-2 ring-primary" : ""}`}
          >
            <CardContent className="p-3 flex items-center justify-between">
              <div className="flex items-center gap-3 min-w-0">
                <NodeIcon type={node.type} className="h-4 w-4 shrink-0" />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium truncate">{node.navn}</span>
                    <Badge variant="outline" className="text-xs shrink-0">
                      {NODE_TYPE_LABELS[node.type]}
                    </Badge>
                  </div>
                  {node.info && (
                    <p className="text-xs text-muted-foreground truncate">{node.info}</p>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => startEdit(node)}
                >
                  <Pencil className="h-3.5 w-3.5" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-destructive hover:text-destructive"
                  onClick={() => deleteNode(node.id)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
