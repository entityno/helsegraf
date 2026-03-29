"use client";

import { useEffect, useState } from "react";
import { Check, X, Clock, MessageSquare, Undo2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";

interface Suggestion {
  id: string;
  type: string;
  målId: string | null;
  dataFør: Record<string, unknown> | null;
  dataEtter: Record<string, unknown>;
  status: string;
  begrunnelse: string;
  adminKommentar: string | null;
  opprettet: string;
  behandlet: string | null;
  forslagsstillerNavn: string | null;
  forslagsstillerEpost: string | null;
}

const TYPE_LABELS: Record<string, string> = {
  opprett_node: "Ny node",
  endre_node: "Endre node",
  slett_node: "Slett node",
  opprett_relasjon: "Ny relasjon",
  endre_relasjon: "Endre relasjon",
  slett_relasjon: "Slett relasjon",
};

const STATUS_CONFIG: Record<
  string,
  { label: string; variant: "default" | "secondary" | "destructive" | "outline" }
> = {
  foreslått: { label: "Venter", variant: "secondary" },
  godkjent: { label: "Godkjent", variant: "default" },
  avvist: { label: "Avvist", variant: "destructive" },
};

export function SuggestionsTab() {
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});
  const [filter, setFilter] = useState<"alle" | "foreslått" | "godkjent" | "avvist">("foreslått");

  // Load on mount
  useEffect(() => {
    fetch("/api/admin/suggestions")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setSuggestions(data);
        setLoading(false);
      });
  }, []);

  const handleAction = async (id: string, status: "godkjent" | "avvist") => {
    setActionLoading(id);
    const adminKommentar = commentDrafts[id]?.trim() || null;

    const res = await fetch(`/api/admin/suggestions/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, adminKommentar }),
    });

    if (res.ok) {
      setSuggestions((prev) =>
        prev.map((s) =>
          s.id === id
            ? { ...s, status, adminKommentar, behandlet: new Date().toISOString() }
            : s
        )
      );
    }
    setActionLoading(null);
  };

  const filtered =
    filter === "alle" ? suggestions : suggestions.filter((s) => s.status === filter);

  const counts = {
    alle: suggestions.length,
    foreslått: suggestions.filter((s) => s.status === "foreslått").length,
    godkjent: suggestions.filter((s) => s.status === "godkjent").length,
    avvist: suggestions.filter((s) => s.status === "avvist").length,
  };

  if (loading) {
    return <div className="text-center text-muted-foreground py-8">Laster forslag...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Filter cards */}
      <div className="grid grid-cols-4 gap-4">
        {(["alle", "foreslått", "godkjent", "avvist"] as const).map((key) => (
          <Card
            key={key}
            className={`cursor-pointer transition-colors ${
              filter === key ? "ring-2 ring-primary" : "hover:bg-accent/50"
            }`}
            onClick={() => setFilter(key)}
          >
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold">{counts[key]}</div>
              <div className="text-sm text-muted-foreground">
                {key === "alle" ? "Totalt" : STATUS_CONFIG[key]?.label ?? key}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* List */}
      <div className="space-y-4">
        {filtered.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center text-muted-foreground">
              Ingen forslag å vise.
            </CardContent>
          </Card>
        ) : (
          filtered.map((s) => (
            <Card key={s.id}>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <CardTitle className="text-base">
                        {TYPE_LABELS[s.type] ?? s.type}
                      </CardTitle>
                      <Badge variant={STATUS_CONFIG[s.status]?.variant ?? "outline"}>
                        {STATUS_CONFIG[s.status]?.label ?? s.status}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Fra {s.forslagsstillerNavn ?? s.forslagsstillerEpost ?? "ukjent"}{" "}
                      &middot;{" "}
                      {new Date(s.opprettet).toLocaleDateString("no-NO", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                  {s.status === "foreslått" && (
                    <Clock className="h-5 w-5 text-muted-foreground" />
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <p className="text-sm font-medium mb-1">Begrunnelse</p>
                  <p className="text-sm text-muted-foreground bg-muted p-3 rounded-md">
                    {s.begrunnelse}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {s.dataFør && (
                    <div>
                      <p className="text-sm font-medium mb-1">Før</p>
                      <pre className="text-xs bg-muted p-2 rounded-md overflow-auto max-h-40">
                        {JSON.stringify(s.dataFør, null, 2)}
                      </pre>
                    </div>
                  )}
                  <div className={s.dataFør ? "" : "col-span-2"}>
                    <p className="text-sm font-medium mb-1">
                      {s.dataFør ? "Etter" : "Foreslåtte data"}
                    </p>
                    <pre className="text-xs bg-muted p-2 rounded-md overflow-auto max-h-40">
                      {JSON.stringify(s.dataEtter, null, 2)}
                    </pre>
                  </div>
                </div>

                {s.adminKommentar && s.status !== "foreslått" && (
                  <div className="flex items-start gap-2">
                    <MessageSquare className="h-4 w-4 mt-0.5 text-muted-foreground" />
                    <p className="text-sm text-muted-foreground">{s.adminKommentar}</p>
                  </div>
                )}

                {s.status === "foreslått" && (
                  <div className="space-y-3 pt-2 border-t">
                    <Textarea
                      placeholder="Admin-kommentar (valgfritt)..."
                      value={commentDrafts[s.id] ?? ""}
                      onChange={(e) =>
                        setCommentDrafts((prev) => ({ ...prev, [s.id]: e.target.value }))
                      }
                      rows={2}
                    />
                    <div className="flex gap-2 justify-end">
                      <Button
                        variant="destructive"
                        size="sm"
                        disabled={actionLoading === s.id}
                        onClick={() => handleAction(s.id, "avvist")}
                      >
                        <X className="h-4 w-4 mr-1" />
                        Avvis
                      </Button>
                      <Button
                        size="sm"
                        disabled={actionLoading === s.id}
                        onClick={() => handleAction(s.id, "godkjent")}
                      >
                        <Check className="h-4 w-4 mr-1" />
                        Godkjenn
                      </Button>
                    </div>
                  </div>
                )}

                {s.status === "godkjent" && (
                  <div className="pt-2 border-t flex justify-end">
                    <Button
                      variant="destructive"
                      size="sm"
                      disabled={actionLoading === s.id}
                      onClick={() => {
                        if (confirm("Er du sikker? Dette tilbakestiller endringen i grafen.")) {
                          handleAction(s.id, "avvist");
                        }
                      }}
                    >
                      <Undo2 className="h-4 w-4 mr-1" />
                      Angre og avvis
                    </Button>
                  </div>
                )}

                {s.status === "avvist" && (
                  <div className="pt-2 border-t flex justify-end">
                    <Button
                      size="sm"
                      disabled={actionLoading === s.id}
                      onClick={() => {
                        if (confirm("Er du sikker? Dette anvender endringen i grafen.")) {
                          handleAction(s.id, "godkjent");
                        }
                      }}
                    >
                      <Check className="h-4 w-4 mr-1" />
                      Godkjenn likevel
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
