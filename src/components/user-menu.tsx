"use client";

import { useSession, signOut } from "next-auth/react";
import Link from "next/link";
import { LogIn, LogOut, User, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";

export function UserMenu() {
  const { data: session, status } = useSession();

  if (status === "loading") {
    return <div className="h-8 w-8 animate-pulse rounded-full bg-muted" />;
  }

  if (!session?.user) {
    return (
      <Link href="/login">
        <Button variant="ghost" size="sm">
          <LogIn className="h-4 w-4 mr-1" />
          Logg inn
        </Button>
      </Link>
    );
  }

  const role = (session.user as { role?: string }).role;

  return (
    <div className="flex items-center gap-2">
      <div className="flex items-center gap-1.5 text-sm">
        <User className="h-4 w-4 text-muted-foreground" />
        <span className="text-muted-foreground">{session.user.name || session.user.email}</span>
      </div>
      {role === "admin" && (
        <Link href="/admin">
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <Shield className="h-4 w-4" />
            <span className="sr-only">Admin</span>
          </Button>
        </Link>
      )}
      <Button
        variant="ghost"
        size="icon"
        className="h-8 w-8"
        onClick={() => signOut({ callbackUrl: "/" })}
      >
        <LogOut className="h-4 w-4" />
        <span className="sr-only">Logg ut</span>
      </Button>
    </div>
  );
}
