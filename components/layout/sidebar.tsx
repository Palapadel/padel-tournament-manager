// components/layout/sidebar.tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Trophy, Archive, Users, CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/tournaments", label: "Tornei", icon: Trophy },
  { href: "/archive", label: "Archivio", icon: Archive },
  { href: "/users", label: "Utenti", icon: Users },
];

export function Sidebar() {
  const pathname = usePathname();
  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <aside
      className={`bg-card border-r border-border flex flex-col h-screen sticky top-0 transition-all duration-300 ${
        isCollapsed ? "w-20" : "w-64"
      }`}
    >
      {/* Logo e Pulsante Toggle */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-border">
        <Link href="/dashboard" className={`flex items-center gap-2 overflow-hidden ${isCollapsed ? "justify-center w-full" : ""}`}>
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white text-lg shadow-neon flex-shrink-0">
            🎾
          </div>
          {!isCollapsed && (
            <span className="font-bold text-lg tracking-tight text-foreground whitespace-nowrap">
              Padel<span className="text-primary">TM</span>
            </span>
          )}
        </Link>
        {!isCollapsed && (
          <button
            onClick={() => setIsCollapsed(true)}
            className="p-1.5 rounded-md text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
            title="Comprimi menu"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Pulsante per riaprire (visibile solo se chiusa) */}
      {isCollapsed && (
        <div className="pt-4 flex justify-center">
          <button
            onClick={() => setIsCollapsed(false)}
            className="p-1.5 rounded-md text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
            title="Espandi menu"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Navigazione */}
      <nav className={`flex-1 py-4 space-y-1 ${isCollapsed ? "px-2" : "px-3"}`}>
        {navItems.map((item) => {
          const isActive = pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              title={isCollapsed ? item.label : undefined}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? "bg-primary/20 text-primary border border-primary/30 shadow-[0_0_10px_rgba(157,78,221,0.2)]"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              } ${isCollapsed ? "justify-center" : ""}`}
            >
              <Icon className="w-5 h-5 flex-shrink-0" />
              {!isCollapsed && <span>{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* Footer (Versione) */}
      <div className={`p-4 border-t border-border ${isCollapsed ? "flex justify-center" : ""}`}>
        {!isCollapsed ? (
          <div className="bg-secondary rounded-lg p-3 border border-border">
            <div className="flex items-center gap-2 text-xs font-semibold text-primary">
              <CalendarDays className="w-4 h-4" />
              Versione 0.1
            </div>
            <p className="text-xs text-muted-foreground mt-1">In sviluppo</p>
          </div>
        ) : (
          <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-primary" title="Versione 0.1 in sviluppo">
            <CalendarDays className="w-4 h-4" />
          </div>
        )}
      </div>
    </aside>
  );
}