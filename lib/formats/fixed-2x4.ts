// lib/formats/fixed-2x4.ts
import type {
  FormatDefinition,
  FinalStage,
  Group,
  Match,
  StandingRow,
  TournamentConfig,
} from "@/lib/types";
import { computeSortedStandings, sortStandings } from "./helpers/scoring";

const FORMAT_ID = "fixed-2x4";
const GROUP_COUNT = 2;
const TEAMS_PER_GROUP = 4;
const TOTAL_TEAMS = GROUP_COUNT * TEAMS_PER_GROUP; // 8
const COURT_COUNT = 3;

export const fixed2x4: FormatDefinition = {
  id: FORMAT_ID,
  label: "Coppie fisse - 2 gironi da 4",
  description:
    "8 coppie fisse, 2 gironi da 4, 3 campi. Calendario sincronizzato in 4 gare.",
  category: "fixed-pairs",
  playerMode: "teams",

  requirements: {
    courtCount: COURT_COUNT,
    groupCount: GROUP_COUNT,
    unitsPerGroup: TEAMS_PER_GROUP,
    totalUnits: TOTAL_TEAMS,
  },

  defaults: {
    scoring: { winByThreeOrMore: 3, winByLessThanThree: 2, draw: 1, loss: 0 },
    tiebreakOrder: ["gamesDiff", "lessGamesAgainst"],
    matchDurationMinutes: 20,
    finalSetTo: 6,
    goldenPoint: true,
    tieBreakTo: 7,
  },

  buildGroups(unitIds: string[]): Group[] {
    if (unitIds.length !== TOTAL_TEAMS) throw new Error(`Il formato ${FORMAT_ID} richiede ${TOTAL_TEAMS} coppie.`);

    const groups: Group[] = Array.from({ length: GROUP_COUNT }, (_, i) => {
      const letter = String.fromCharCode(65 + i);
      return { id: `group-${letter}`, name: `Girone ${letter}`, unitIds: [], matches: [] };
    });

    // Distribuzione: Prime 4 nel Girone A, ultime 4 nel Girone B
    groups[0].unitIds = unitIds.slice(0, 4);
    groups[1].unitIds = unitIds.slice(4, 8);

    return groups;
  },

  buildGroupMatches(group: Group, config: TournamentConfig): Match[] {
    // Questa funzione non verrà usata per fixed-2x4 perché generiamo
    // tutto manualmente nel motore (engine) per rispettare l'Excel.
    return [];
  },

  computeStandings(group: Group, config: TournamentConfig): StandingRow[] {
    return computeSortedStandings(group, config.scoring, config.tiebreakOrder);
  },

  buildFinalStages(standings: Map<string, StandingRow[]>, config: TournamentConfig): FinalStage[] {
    const groupA = standings.get("group-A");
    const groupB = standings.get("group-B");

    if (!groupA || !groupB || groupA.length < 4 || groupB.length < 4) {
      throw new Error("Impossibile costruire le finali: classifiche incomplete.");
    }

    const [firstA, secondA, thirdA, fourthA] = groupA.map((r) => r.unitId);
    const [firstB, secondB, thirdB, fourthB] = groupB.map((r) => r.unitId);
    const courtId = (i: number) => config.courts[i % config.courts.length]?.id ?? `court-${i + 1}`;

    const stages: FinalStage[] = [];

    const semi1: FinalStage = {
      id: "semi-1", label: "Semifinale 1", courtId: courtId(0),
      pairing: { kind: "cross", aPos: 1, aGroup: "group-A", bPos: 2, bGroup: "group-B" }, setRule: "set-to-6",
    };
    semi1.match = makeFinalMatch(semi1.id, courtId(0), firstA, secondB, "team");

    const semi2: FinalStage = {
      id: "semi-2", label: "Semifinale 2", courtId: courtId(1),
      pairing: { kind: "cross", aPos: 1, aGroup: "group-B", bPos: 2, bGroup: "group-A" }, setRule: "set-to-6",
    };
    semi2.match = makeFinalMatch(semi2.id, courtId(1), firstB, secondA, "team");

    stages.push(semi1, semi2);

    const final12: FinalStage = {
      id: "final-1-2", label: "Finale 1°/2° posto", courtId: courtId(0),
      pairing: { kind: "winnersOf", stageIds: ["semi-1", "semi-2"] }, setRule: "set-to-6",
    };
    stages.push(final12);

    const final34: FinalStage = {
      id: "final-3-4", label: "Finale 3°/4° posto", courtId: courtId(1),
      pairing: { kind: "winnersOf", stageIds: ["semi-1", "semi-2"] }, setRule: "set-to-6",
    };
    stages.push(final34);

    const final56: FinalStage = {
      id: "final-5-6", label: "Finale 5°/6° posto", courtId: courtId(0),
      pairing: { kind: "cross", aPos: 3, aGroup: "group-A", bPos: 3, bGroup: "group-B" }, setRule: "set-to-6",
    };
    final56.match = makeFinalMatch(final56.id, courtId(0), thirdA, thirdB, "team");
    stages.push(final56);

    const final78: FinalStage = {
      id: "final-7-8", label: "Finale 7°/8° posto", courtId: courtId(1),
      pairing: { kind: "cross", aPos: 4, aGroup: "group-A", bPos: 4, bGroup: "group-B" }, setRule: "set-to-6",
    };
    final78.match = makeFinalMatch(final78.id, courtId(1), fourthA, fourthB, "team");
    stages.push(final78);

    return stages;
  },
};

function makeFinalMatch(stageId: string, courtId: string, sideA: string, sideB: string, unitType: "player" | "team"): Match {
  return { id: `${stageId}-match`, groupId: null, stageId, round: 1, courtId, unitType, sideA: [sideA], sideB: [sideB] };
}