// app/(app)/tournaments/new/components/step-info.tsx
"use client";

interface StepInfoProps {
  name: string;
  description: string;
  location: string;
  startDate: string;
  endDate: string;
  onChange: (field: "name" | "description" | "location" | "startDate" | "endDate", value: string) => void;
}

export function StepInfo({
  name,
  description,
  location,
  startDate,
  endDate,
  onChange,
}: StepInfoProps) {
  return (
    <div className="space-y-6">
      <p className="text-sm text-muted-foreground">
        Inserisci le informazioni principali del torneo.
      </p>
      <div className="space-y-2">
        <label htmlFor="name" className="text-sm font-medium text-foreground">
          Nome del torneo <span className="text-destructive">*</span>
        </label>
        <input
          id="name"
          type="text"
          value={name}
          onChange={(e) => onChange("name", e.target.value)}
          placeholder="Es. Torneo di Primavera 2025"
          className="w-full px-3 py-2 rounded-lg bg-background border border-border text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary"
        />
      </div>
      <div className="space-y-2">
        <label htmlFor="location" className="text-sm font-medium text-foreground">
          Luogo
        </label>
        <input
          id="location"
          type="text"
          value={location}
          onChange={(e) => onChange("location", e.target.value)}
          placeholder="Es. Circolo Padel Roma"
          className="w-full px-3 py-2 rounded-lg bg-background border border-border text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary"
        />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <label htmlFor="startDate" className="text-sm font-medium text-foreground">Data di inizio</label>
          <input
            id="startDate"
            type="date"
            value={startDate}
            onChange={(e) => onChange("startDate", e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-background border border-border text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
        <div className="space-y-2">
          <label htmlFor="endDate" className="text-sm font-medium text-foreground">Data di fine</label>
          <input
            id="endDate"
            type="date"
            value={endDate}
            onChange={(e) => onChange("endDate", e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-background border border-border text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
      </div>
      <div className="space-y-2">
        <label htmlFor="description" className="text-sm font-medium text-foreground">Descrizione</label>
        <textarea
          id="description"
          value={description}
          onChange={(e) => onChange("description", e.target.value)}
          placeholder="Es. Torneo amatoriale..."
          rows={3}
          className="w-full px-3 py-2 rounded-lg bg-background border border-border text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary resize-none"
        />
      </div>
    </div>
  );
}