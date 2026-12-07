// lib/types.ts

/* ------------------------------------------------------------------ */
/* 1. GIOCATORI E COPPIE                                              */
/* ------------------------------------------------------------------ */

export interface Player {
  id: string;
  name: string;
}

export interface Team {
  id: string;
  name: string;
  playerIds: [string, string];
}

export type Unit = Player | Team;

export function isTeam(u: Unit): u is Team {
  return (u as Team).playerIds !== undefined;
}

/* ------------------------------------------------------------------ */
/* 2. CAMPI E PARTITE                                                 */
/* ------------------------------------------------------------------ */

export interface Court {
  id: string;
  name: string;
}

export interface MatchScore {
  gamesA: number;
  gamesB: number;
  tieBreakA?: number;
  tieBreakB?: number;
}

export interface Match {
  id: string;
  groupId: string | null;
  stageId: string | null;
  round: number;
  courtId: string;
  unitType: "player" | "team";
  sideA: string[];
  sideB: string[];
  restingUnitId?: string;
  score?: MatchScore;
}

/* ------------------------------------------------------------------ */
/* 3. GIRONI E CLASSIFICA                                             */
/* ------------------------------------------------------------------ */

export interface Group {
  id: string;
  name: string;
  unitIds: string[];
  matches: Match[];
}

export interface StandingRow {
  unitId: string;
  points: number;
  gamesFor: number;
  gamesAgainst: number;
  gamesDiff: number;
  matchesPlayed: number;
  matchesWon: number;
  matchesDrawn: number;
  matchesLost: number;
}

export type TiebreakCriterion =
  | "headToHead"
  | "gamesDiff"
  | "lessGamesAgainst"
  | "gamesFor"
  | "coinFlip"
  | "extraSet";

/* ------------------------------------------------------------------ */
/* 4. REGOLE DI PUNTEGGIO                                             */
/* ------------------------------------------------------------------ */

export interface ScoringRules {
  winByThreeOrMore: number;
  winByLessThanThree: number;
  draw: number;
  loss: number;
}

export interface FormatDefaults {
  scoring: ScoringRules;
  tiebreakOrder: TiebreakCriterion[];
  matchDurationMinutes: number;
  finalSetTo: number;
  goldenPoint: boolean;
  tieBreakTo: number;
}

/* ------------------------------------------------------------------ */
/* 5. FASI FINALI                                                     */
/* ------------------------------------------------------------------ */

export type PairingRule =
  | { kind: "cross"; aPos: number; aGroup: string; bPos: number; bGroup: string }
  | { kind: "rank"; fromRank: number; toRank: number }
  | { kind: "winnersOf"; stageIds: [string, string] };

export interface FinalStage {
  id: string;
  label: string;
  courtId?: string;
  pairing: PairingRule;
  setRule: "set-to-6";
  match?: Match;
}

/* ------------------------------------------------------------------ */
/* 6. FORMATO (LA "RICETTA")                                          */
/* ------------------------------------------------------------------ */

export type FormatCategory = "rodeo" | "fixed-pairs";

export interface FormatRequirements {
  courtCount: number;
  groupCount: number;
  unitsPerGroup: number;
  totalUnits: number;
}

export interface FormatDefinition {
  id: string;
  label: string;
  description: string;
  category: FormatCategory;
  playerMode: "individual" | "teams";
  requirements: FormatRequirements;
  defaults: FormatDefaults;

  buildGroups(unitIds: string[]): Group[];
  buildGroupMatches(group: Group, config: TournamentConfig): Match[];
  buildFinalStages(
    standings: Map<string, StandingRow[]>,
    config: TournamentConfig
  ): FinalStage[];
  computeStandings(group: Group, config: TournamentConfig): StandingRow[];
}

/* ------------------------------------------------------------------ */
/* 7. CONFIGURAZIONE DEL TORNEO                                      */
/* ------------------------------------------------------------------ */

export interface TournamentConfig {
  formatId: string;
  courts: Court[];
  scoring: ScoringRules;
  tiebreakOrder: TiebreakCriterion[];
  matchDurationMinutes: number;
  finalSetTo: number;
  goldenPoint: boolean;
  tieBreakTo: number;
  requirements?: Partial<FormatRequirements>;
}

/* ------------------------------------------------------------------ */
/* 8. TORNEO                                                          */
/* ------------------------------------------------------------------ */

export type TournamentStatus = "draft" | "active" | "completed";

export interface Tournament {
  id: string;
  name: string;
  description?: string;
  location?: string;
  startDate?: string;
  endDate?: string;
  status: TournamentStatus;
  formatId: string;
  players: Player[];
  teams: Team[];
  groups: Group[];
  finalStages: FinalStage[];
  config: TournamentConfig;
  createdAt: string;
  updatedAt: string;
}

/* ------------------------------------------------------------------ */
/* 9. WIZARD (CREAZIONE GUIDATA DEL TORNEO)                          */
/* ------------------------------------------------------------------ */

export type WizardStepId =
  | "format"
  | "info"
  | "participants"
  | "courts"
  | "review";

export interface WizardDraft {
  formatId: string | null;
  name: string;
  description: string;
  location: string;
  startDate: string;
  endDate: string;
  playerNames: string[];
  teamNames: string[];
  courtNames: string[];
  configOverrides: Partial<TournamentConfig>;
}