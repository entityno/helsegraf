"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import {
  TreeNode,
  GraphNode,
  NODE_TYPE_LABELS,
  NodeType,
} from "@/lib/types";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface SuggestDialogProps {
  open: boolean;
  onClose: () => void;
  node: TreeNode;
  allNodes: GraphNode[];
}

type SuggestionKind = "endre_node" | "opprett_node";

export function SuggestDialog({
  open,
  onClose,
  node,
  allNodes,
}: SuggestDialogProps) {
  const { data: session } = useSession();
  const [kind, setKind] = useState<SuggestionKind>("endre_node");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  // Edit existing node fields
  const [editNavn, setEditNavn] = useState(node.navn);
  const [editInfo, setEditInfo] = useState(node.info ?? "");

  // New child node fields
  const [newNavn, setNewNavn] = useState("");
  const [newType, setNewType] = useState<NodeType>("entitet");
  const [newInfo, setNewInfo] = useState("");

  // Shared
  const [begrunnelse, setBegrunnelse] = useState("");
  const [error, setError] = useState("");

  const resetForm = () => {
    setEditNavn(node.navn);
    setEditInfo(node.info ?? "");
    setNewNavn("");
    setNewType("entitet");
    setNewInfo("");
    setBegrunnelse("");
    setError("");
    setSuccess(false);
  };

  const handleSubmit = async () => {
    if (!begrunnelse.trim()) {
      setError("Begrunnelse er påkrevd");
      return;
    }

    setLoading(true);
    setError("");

    const body =
      kind === "endre_node"
        ? {
            type: "endre_node",
            målId: node.id,
            dataFør: { navn: node.navn, info: node.info },
            dataEtter: { navn: editNavn, info: editInfo || null },
            begrunnelse,
          }
        : {
            type: "opprett_node",
            målId: node.id, // parent
            dataEtter: {
              navn: newNavn,
              type: newType,
              info: newInfo || null,
              parentId: node.id,
            },
            begrunnelse,
          };

    const res = await fetch("/api/suggestions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    setLoading(false);

    if (res.ok) {
      setSuccess(true);
    } else {
      const data = await res.json();
      setError(data.error || "Noe gikk galt");
    }
  };

  if (!session?.user) return null;

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        if (!o) {
          resetForm();
          onClose();
        }
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Foreslå endring</DialogTitle>
        </DialogHeader>

        {success ? (
          <div className="py-6 text-center space-y-2">
            <p className="text-lg font-medium">Forslaget er sendt!</p>
            <p className="text-sm text-muted-foreground">
              En admin vil vurdere forslaget ditt.
            </p>
            <Button
              onClick={() => {
                resetForm();
                onClose();
              }}
            >
              Lukk
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Type forslag</Label>
              <Select
                value={kind}
                onValueChange={(v) => setKind(v as SuggestionKind)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="endre_node">
                    Endre &quot;{node.navn}&quot;
                  </SelectItem>
                  <SelectItem value="opprett_node">
                    Legg til barn under &quot;{node.navn}&quot;
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {kind === "endre_node" ? (
              <>
                <div className="space-y-2">
                  <Label>Navn</Label>
                  <Input
                    value={editNavn}
                    onChange={(e) => setEditNavn(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Beskrivelse</Label>
                  <Textarea
                    value={editInfo}
                    onChange={(e) => setEditInfo(e.target.value)}
                    rows={3}
                  />
                </div>
              </>
            ) : (
              <>
                <div className="space-y-2">
                  <Label>Navn på ny node</Label>
                  <Input
                    value={newNavn}
                    onChange={(e) => setNewNavn(e.target.value)}
                    placeholder="Navn..."
                  />
                </div>
                <div className="space-y-2">
                  <Label>Type</Label>
                  <Select
                    value={newType}
                    onValueChange={(v) => setNewType(v as NodeType)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(NODE_TYPE_LABELS).map(([val, label]) => (
                        <SelectItem key={val} value={val}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Beskrivelse</Label>
                  <Textarea
                    value={newInfo}
                    onChange={(e) => setNewInfo(e.target.value)}
                    rows={2}
                    placeholder="Valgfri..."
                  />
                </div>
              </>
            )}

            <div className="space-y-2">
              <Label>Begrunnelse *</Label>
              <Textarea
                value={begrunnelse}
                onChange={(e) => setBegrunnelse(e.target.value)}
                rows={2}
                placeholder="Hvorfor foreslår du denne endringen?"
              />
            </div>

            {error && <p className="text-sm text-destructive">{error}</p>}

            <DialogFooter>
              <Button variant="outline" onClick={onClose}>
                Avbryt
              </Button>
              <Button onClick={handleSubmit} disabled={loading}>
                {loading ? "Sender..." : "Send forslag"}
              </Button>
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
