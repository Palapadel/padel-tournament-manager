// lib/formats/registry.ts
import type { FormatDefinition } from "@/lib/types";
import { rodeo3x5 } from "./rodeo-3x5";
import { rodeo3x4 } from "./rodeo-3x4";
import { rodeo2x4 } from "./rodeo-2x4";
import { rodeo8Tutti } from "./rodeo-8-tutti";
import { fixed2x4 } from "./fixed-2x4";

const FORMATS: FormatDefinition[] = [
  rodeo3x5,
  rodeo3x4,
  rodeo2x4,
  rodeo8Tutti,
  fixed2x4,
];

export function getFormat(id: string): FormatDefinition | undefined {
  return FORMATS.find((f) => f.id === id);
}

export function listFormats(): FormatDefinition[] {
  return FORMATS;
}

export function validateFormat(
  formatId: string,
  participants: number
): { ok: true } | { ok: false; message: string } {
  const format = getFormat(formatId);
  if (!format) return { ok: false, message: `Formato sconosciuto: "${formatId}".` };
  
  const expected = format.requirements.totalUnits;
  if (participants !== expected) {
    const unitLabel = format.playerMode === "teams" ? "coppie" : "giocatori";
    return {
      ok: false,
      message: `Il formato "${format.label}" richiede esattamente ${expected} ${unitLabel}, ma ne sono stati inseriti ${participants}.`,
    };
  }
  return { ok: true };
}

export function listFormatsByCategory(): {
  rodeo: FormatDefinition[];
  "fixed-pairs": FormatDefinition[];
} {
  return {
    rodeo: FORMATS.filter((f) => f.category === "rodeo"),
    "fixed-pairs": FORMATS.filter((f) => f.category === "fixed-pairs"),
  };
}