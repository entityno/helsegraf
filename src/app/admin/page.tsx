"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Inbox, Network, GitBranch } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { UserMenu } from "@/components/user-menu";
import { SuggestionsTab } from "@/components/admin/suggestions-tab";
import { NodesTab } from "@/components/admin/nodes-tab";
import { EdgesTab } from "@/components/admin/edges-tab";

type Tab = "forslag" | "noder" | "relasjoner";

const TABS: { id: Tab; label: string; icon: React.ReactNode }[] = [
  { id: "forslag", label: "Forslag", icon: <Inbox className="h-4 w-4" /> },
  { id: "noder", label: "Noder", icon: <Network className="h-4 w-4" /> },
  { id: "relasjoner", label: "Relasjoner", icon: <GitBranch className="h-4 w-4" /> },
];

export default function AdminPage() {
  const { data: session, status: authStatus } = useSession();
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("forslag");

  const role = (session?.user as { role?: string } | undefined)?.role;

  useEffect(() => {
    if (authStatus === "loading") return;
    if (!session?.user || role !== "admin") {
      router.push("/");
    }
  }, [session, authStatus, role, router]);

  if (authStatus === "loading") {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-muted-foreground">Laster...</div>
      </div>
    );
  }

  if (role !== "admin") return null;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b">
        <div className="flex h-14 items-center justify-between px-6">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" onClick={() => router.push("/")}>
              <ArrowLeft className="h-4 w-4 mr-1" />
              Tilbake
            </Button>
            <h1 className="text-lg font-semibold">Administrasjon</h1>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <UserMenu />
          </div>
        </div>
        {/* Tab bar */}
        <div className="flex px-6 gap-1">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
                tab === t.id
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-foreground hover:text-foreground hover:border-muted-foreground/30"
              }`}
            >
              {t.icon}
              {t.label}
            </button>
          ))}
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-6">
        {tab === "forslag" && <SuggestionsTab />}
        {tab === "noder" && <NodesTab />}
        {tab === "relasjoner" && <EdgesTab />}
      </main>
    </div>
  );
}
