// lib/formats/rodeo-3x5.ts
import type {
  FormatDefinition,
  FinalStage,
  Group,
  Match,
  StandingRow,
  TournamentConfig,
} from "@/lib/types";
import { computeSortedStandings, sortStandings } from "./helpers/scoring";

const FORMAT_ID = "rodeo-3x5";
const GROUP_COUNT = 3;
const PLAYERS_PER_GROUP = 5;
const TOTAL_PLAYERS = GROUP_COUNT * PLAYERS_PER_GROUP; // 15
const COURT_COUNT = 3;

export const rodeo3x5: FormatDefinition = {
  id: FORMAT_ID,
  label: "Rodeo 3 gironi da 5",
  description:
    "15 giocatori singoli, 3 gironi da 5, coppie rotanti. Finale Gold, Silver e Bronze.",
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
      { round: 1, sideA: [a[0], a[1]], sideB: [a[2], a[3]], resting: a[4] },
      { round: 2, sideA: [a[2], a[4]], sideB: [a[1], a[3]], resting: a[0] },
      { round: 3, sideA: [a[0], a[4]], sideB: [a[1], a[2]], resting: a[3] },
      { round: 4, sideA: [a[0], a[3]], sideB: [a[4], a[1]], resting: a[2] },
      { round: 5, sideA: [a[0], a[2]], sideB: [a[4], a[3]], resting: a[1] },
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
        restingUnitId: m.resting,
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
    const gC = standings.get("group-C") || [];

    // Estraiamo i giocatori
    const firsts = [gA[0], gB[0], gC[0]].filter(Boolean);
    const seconds = [gA[1], gB[1], gC[1]].filter(Boolean);
    const thirds = [gA[2], gB[2], gC[2]].filter(Boolean);
    const fourths = [gA[3], gB[3], gC[3]].filter(Boolean);

    // Ordiniamo i gruppi di classificati
    const sortedFirsts = sortStandings(firsts, config.tiebreakOrder);
    const sortedSeconds = sortStandings(seconds, config.tiebreakOrder);
    const sortedThirds = sortStandings(thirds, config.tiebreakOrder);
    const sortedFourths = sortStandings(fourths, config.tiebreakOrder);

    if (sortedFirsts.length < 3 || sortedSeconds.length < 3 || sortedThirds.length < 3 || sortedFourths.length < 3) {
      return [];
    }

    const courtId = (i: number) => config.courts[i % config.courts.length]?.id ?? `court-${i + 1}`;
    const stages: FinalStage[] = [];

    // --- FINALE GOLD ---
    // 1°A + 1°B vs 1°C + Miglior 2°
    const gold: FinalStage = {
      id: "final-gold",
      label: "Finale Gold",
      courtId: courtId(0),
      pairing: { kind: "rank", fromRank: 1, toRank: 4 },
      setRule: "set-to-6",
    };
    gold.match = {
      id: "final-gold-match", groupId: null, stageId: "final-gold", round: 1,
      courtId: courtId(0), unitType: "player",
      sideA: [sortedFirsts[0].unitId, sortedFirsts[1].unitId], // 1°A e 1°B
      sideB: [sortedFirsts[2].unitId, sortedSeconds[0].unitId], // 1°C e Miglior 2°
    };
    stages.push(gold);

    // --- FINALE SILVER (3°/4° posto) ---
    // 2° Miglior 2° + 1° Miglior 3° vs 3° Miglior 2° + 2° Miglior 3°
    const silver: FinalStage = {
      id: "final-silver",
      label: "Finale Silver (3°/4° posto)",
      courtId: courtId(1),
      pairing: { kind: "rank", fromRank: 1, toRank: 4 },
      setRule: "set-to-6",
    };
    silver.match = {
      id: "final-silver-match", groupId: null, stageId: "final-silver", round: 1,
      courtId: courtId(1), unitType: "player",
      sideA: [sortedSeconds[1].unitId, sortedThirds[0].unitId], // 2° Miglior 2° + 1° Miglior 3°
      sideB: [sortedSeconds[2].unitId, sortedThirds[1].unitId], // 3° Miglior 2° + 2° Miglior 3°
    };
    stages.push(silver);

    // --- FINALE BRONZE (5°/6° posto) ---
    // 3° Miglior 3° + 1° Miglior 4° vs 2° Miglior 4° + 3° Miglior 4°
    const bronze: FinalStage = {
      id: "final-bronze",
      label: "Finale Bronze (5°/6° posto)",
      courtId: courtId(2),
      pairing: { kind: "rank", fromRank: 1, toRank: 4 },
      setRule: "set-to-6",
    };
    bronze.match = {
      id: "final-bronze-match", groupId: null, stageId: "final-bronze", round: 1,
      courtId: courtId(2), unitType: "player",
      sideA: [sortedThirds[2].unitId, sortedFourths[0].unitId], // 3° Miglior 3° + 1° Miglior 4°
      sideB: [sortedFourths[1].unitId, sortedFourths[2].unitId], // 2° Miglior 4° + 3° Miglior 4°
    };
    stages.push(bronze);

    return stages;
  },
};