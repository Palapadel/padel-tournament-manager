# 🎾 PADEL TOURNAMENT MANAGER - STATO DEL PROGETTO

## 1. OBIETTIVO E ARCHITETTURA
Gestire tornei e rodei di padel tramite un'applicazione web moderna (SaaS). L'utente crea il torneo, inserisce i risultati, e il sistema calcola automaticamente accoppiamenti e classifiche.
- **Stack**: Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS.
- **Stile**: Tema "Dark Neon" ispirato a interfacce eSport (viola scuro, neon lilla/ciano/giallo).
- **Container**: Docker + Docker Compose.
- **Stato attuale**: Fase A (Sviluppo UI con dati temporanei/localStorage). Supabase (DB/Auth) è sospeso finché l'interfaccia non sarà completa.

## 2. STRUTTURA CARTELLE ATTUALE
```text
padel-tournament-manager/
├── app/
│   ├── (app)/               # Gruppo di rotte con layout condiviso
│   │   ├── layout.tsx       # Layout con Sidebar
│   │   ├── dashboard/page.tsx
│   │   ├── tournaments/page.tsx
│   │   ├── archive/page.tsx
│   │   └── users/page.tsx
│   ├── globals.css          # Variabili CSS per Dark Neon
│   ├── layout.tsx           # Root layout (font Inter)
│   └── page.tsx             # Redirect a /dashboard
├── components/
│   └── layout/
│       ├── sidebar.tsx      # Sidebar con tema scuro/neon
│       └── header.tsx       # Header con tema scuro/neon
├── lib/                     # (Vuota, pronta per utils)
├── public/
├── .npmrc                   # legacy-peer-deps=true
├── Dockerfile
├── docker-compose.yml
├── middleware.ts            # Vuoto (non blocca nulla)
├── tailwind.config.ts       # Configurazione colori neon
├── package.json
└── ...altri file config

"Ciao, questo è il file di stato del mio progetto. Leggilo tutto e riprendiamo dal punto 5 (Wizard), procedendo un file alla volta."