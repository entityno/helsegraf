"use client";

import { useState } from "react";
import { ExternalLink, Check } from "lucide-react";
import {
  GraphNode,
  GraphEdge,
  TreeNode,
  NODE_TYPE_LABELS,
  RELATION_LABELS,
} from "@/lib/types";
import { getCrossRefs } from "@/lib/graph-utils";
import { NodeIcon } from "./node-icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";

interface NodeDetailProps {
  node: TreeNode;
  allNodes: GraphNode[];
  allEdges: GraphEdge[];
  onNavigate: (nodeId: string) => void;
  gjelder: boolean;
  onToggleGjelder: () => void;
  comment: string;
  onSaveComment: (text: string) => void;
}

export function NodeDetail({
  node,
  allNodes,
  allEdges,
  onNavigate,
  gjelder,
  onToggleGjelder,
  comment: savedComment,
  onSaveComment,
}: NodeDetailProps) {
  const { outgoing, incoming } = getCrossRefs(node.id, allEdges, allNodes);
  const extraEntries = node.extra
    ? Object.entries(node.extra as Record<string, unknown>)
    : [];

  // Local draft state for the comment textarea
  const [draft, setDraft] = useState(savedComment);

  // Sync draft when switching nodes or when parent updates
  const [prevNodeId, setPrevNodeId] = useState(node.id);
  if (node.id !== prevNodeId) {
    setPrevNodeId(node.id);
    setDraft(savedComment);
  }

  const handleSave = () => {
    onSaveComment(draft);
  };

  const hasUnsavedComment = draft !== savedComment;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <NodeIcon type={node.type} className="h-5 w-5" />
            <h2 className="text-xl font-semibold">{node.navn}</h2>
          </div>
          <Badge variant="secondary">{NODE_TYPE_LABELS[node.type]}</Badge>
        </div>
        <div className="flex items-center gap-2">
          <label className="text-sm text-muted-foreground">Gjelder meg</label>
          <Switch checked={gjelder} onCheckedChange={onToggleGjelder} />
        </div>
      </div>

      {/* Info */}
      {node.info && (
        <>
          <Separator />
          <p className="text-sm text-muted-foreground">{node.info}</p>
        </>
      )}

      {/* Extra properties */}
      {extraEntries.length > 0 && (
        <>
          <Separator />
          <div className="space-y-1">
            <h3 className="text-sm font-medium">Detaljer</h3>
            {extraEntries.map(([key, value]) => (
              <div key={key} className="flex justify-between text-sm">
                <span className="text-muted-foreground">{key}</span>
                {key === "url" ? (
                  <a
                    href={String(value)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline flex items-center gap-1"
                  >
                    {String(value)}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                ) : (
                  <span>{String(value)}</span>
                )}
              </div>
            ))}
          </div>
        </>
      )}

      {/* Outgoing relations */}
      {outgoing.length > 0 && (
        <>
          <Separator />
          <div className="space-y-2">
            <h3 className="text-sm font-medium">Relasjoner (utgående)</h3>
            {outgoing.map(({ edge, target }) => (
              <Card
                key={edge.id}
                className="cursor-pointer hover:bg-accent/50 transition-colors py-2"
                onClick={() => onNavigate(target.id)}
              >
                <CardContent className="px-3 py-0">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <NodeIcon type={target.type} />
                      <span className="text-sm">{target.navn}</span>
                    </div>
                    <Badge variant="outline" className="text-xs">
                      {RELATION_LABELS[edge.relationshipType]}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </>
      )}

      {/* Incoming relations */}
      {incoming.length > 0 && (
        <>
          <Separator />
          <div className="space-y-2">
            <h3 className="text-sm font-medium">Relasjoner (innkommende)</h3>
            {incoming.map(({ edge, source }) => (
              <Card
                key={edge.id}
                className="cursor-pointer hover:bg-accent/50 transition-colors py-2"
                onClick={() => onNavigate(source.id)}
              >
                <CardContent className="px-3 py-0">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <NodeIcon type={source.type} />
                      <span className="text-sm">{source.navn}</span>
                    </div>
                    <Badge variant="outline" className="text-xs">
                      {RELATION_LABELS[edge.relationshipType]}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </>
      )}

      {/* Personal comment */}
      <Separator />
      <div className="space-y-2">
        <h3 className="text-sm font-medium">Min kommentar</h3>
        <Textarea
          placeholder="Skriv en personlig kommentar om dette emnet..."
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          rows={3}
        />
        {hasUnsavedComment && (
          <div className="flex justify-end">
            <Button size="sm" onClick={handleSave}>
              <Check className="h-4 w-4 mr-1" />
              Lagre
            </Button>
          </div>
        )}
        {!hasUnsavedComment && savedComment && (
          <p className="text-xs text-muted-foreground">Lagret</p>
        )}
      </div>
    </div>
  );
}
