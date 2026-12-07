"use client";

import { User } from "lucide-react";

interface HeaderProps {
  title: string;
  subtitle?: string;
}

export function Header({ title, subtitle }: HeaderProps) {
  return (
    <header className="h-16 bg-card border-b border-border flex items-center justify-between px-8">
      <div>
        <h1 className="text-lg font-semibold text-foreground">{title}</h1>
        {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-3">
        <div className="text-right hidden sm:block">
          <div className="text-sm font-medium text-foreground">Amministratore</div>
          <div className="text-xs text-muted-foreground">admin@padel.it</div>
        </div>
        <div className="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center shadow-neon">
          <User className="w-5 h-5" />
        </div>
      </div>
    </header>
  );
}