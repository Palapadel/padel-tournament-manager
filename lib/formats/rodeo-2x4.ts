// lib/formats/rodeo-2x4.ts
import type {
  FormatDefinition,
  FinalStage,
  Group,
  Match,
  StandingRow,
  TournamentConfig,
} from "@/lib/types";
import { computeSortedStandings } from "./helpers/scoring";

const FORMAT_ID = "rodeo-2x4";
const GROUP_COUNT = 2;
const PLAYERS_PER_GROUP = 4;
const TOTAL_PLAYERS = GROUP_COUNT * PLAYERS_PER_GROUP; // 8
const COURT_COUNT = 2;

export const rodeo2x4: FormatDefinition = {
  id: FORMAT_ID,
  label: "Rodeo 2 gironi da 4",
  description:
    "8 giocatori singoli, 2 gironi da 4, 2 campi. Finali 1/2 e 3/4 con coppie incrociate.",
  category: "rodeo",
  playerMode: "individual",

  requirements: {
    courtCount: COURT_COUNT,
    groupCount: GROUP_COUNT,
    unitsPerGroup: PLAYERS_PER_GROUP,
    totalUnits: TOTAL_PLAYERS,
  },

  defaults: {
    scoring: {
      winByThreeOrMore: 3,
      winByLessThanThree: 2,
      draw: 1,
      loss: 0,
    },
    tiebreakOrder: ["headToHead", "gamesDiff", "lessGamesAgainst"],
    matchDurationMinutes: 20,
    finalSetTo: 6,
    goldenPoint: true,
    tieBreakTo: 7,
  },

  buildGroups(unitIds: string[]): Group[] {
    if (unitIds.length !== TOTAL_PLAYERS) {
      throw new Error(`Il formato ${FORMAT_ID} richiede esattamente ${TOTAL_PLAYERS} giocatori.`);
    }
    const groups: Group[] = Array.from({ length: GROUP_COUNT }, (_, i) => {
      const letter = String.fromCharCode(65 + i);
      return { id: `group-${letter}`, name: `Girone ${letter}`, unitIds: [], matches: [] };
    });

    let idx = 0;
    let direction = 1;
    for (let round = 0; round < PLAYERS_PER_GROUP; round++) {
      for (let g = 0; g < GROUP_COUNT; g++) {
        const target = direction === 1 ? g : GROUP_COUNT - 1 - g;
        groups[target].unitIds.push(unitIds[idx]);
        idx++;
      }
      direction *= -1;
    }
    return groups;
  },

  buildGroupMatches(group: Group, config: TournamentConfig): Match[] {
    const matches: Match[] = [];
    const a = group.unitIds;

    const manualSchedule = [
      { round: 1, sideA: [a[0], a[1]], sideB: [a[2], a[3]] },
      { round: 2, sideA: [a[0], a[2]], sideB: [a[1], a[3]] },
      { round: 3, sideA: [a[0], a[3]], sideB: [a[1], a[2]] },
    ];

    for (const m of manualSchedule) {
      matches.push({
        id: `match-${group.id}-${m.round}`,
        groupId: group.id,
        stageId: null,
        round: m.round,
        courtId: config.courts[0].id,
        unitType: "player",
        sideA: m.sideA,
        sideB: m.sideB,
      });
    }
    return matches;
  },

  computeStandings(group: Group, config: TournamentConfig): StandingRow[] {
    return computeSortedStandings(group, config.scoring, config.tiebreakOrder);
  },

  buildFinalStages(standings: Map<string, StandingRow[]>, config: TournamentConfig): FinalStage[] {
    const gA = standings.get("group-A") || [];
    const gB = standings.get("group-B") || [];

    if (gA.length < 4 || gB.length < 4) return [];

    const [firstA, secondA, thirdA, fourthA] = gA.map(r => r.unitId);
    const [firstB, secondB, thirdB, fourthB] = gB.map(r => r.unitId);

    const courtId = (i: number) => config.courts[i % config.courts.length]?.id ?? `court-${i + 1}`;
    const stages: FinalStage[] = [];

    // --- FINALE 1°/2° POSTO ---
    // (1°A + 2°B) vs (1°B + 2°A)
    const final12: FinalStage = {
      id: "final-1-2", label: "Finale 1°/2° Posto", courtId: courtId(0),
      pairing: { kind: "cross", aPos: 1, aGroup: "group-A", bPos: 2, bGroup: "group-B" }, setRule: "set-to-6",
    };
    final12.match = { id: "final-1-2-match", groupId: null, stageId: "final-1-2", round: 1, courtId: courtId(0), unitType: "player", sideA: [firstA, secondB], sideB: [firstB, secondA] };
    stages.push(final12);

    // --- FINALE 3°/4° POSTO ---
    // (3°A + 4°B) vs (3°B + 4°A)
    const final34: FinalStage = {
      id: "final-3-4", label: "Finale 3°/4° Posto", courtId: courtId(1),
      pairing: { kind: "cross", aPos: 3, aGroup: "group-A", bPos: 4, bGroup: "group-B" }, setRule: "set-to-6",
    };
    final34.match = { id: "final-3-4-match", groupId: null, stageId: "final-3-4", round: 1, courtId: courtId(1), unitType: "player", sideA: [thirdA, fourthB], sideB: [thirdB, fourthA] };
    stages.push(final34);

    // NIENTE FINALE 5/6: gli altri giocatori hanno terminato il torneo.

    return stages;
  },
};