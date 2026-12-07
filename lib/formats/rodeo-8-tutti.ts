// lib/formats/rodeo-8-tutti.ts
import type {
  FormatDefinition,
  FinalStage,
  Group,
  Match,
  StandingRow,
  TournamentConfig,
} from "@/lib/types";
import { computeSortedStandings } from "./helpers/scoring";

const FORMAT_ID = "rodeo-8-tutti";
const TOTAL_PLAYERS = 8;
const COURT_COUNT = 2;

export const rodeo8Tutti: FormatDefinition = {
  id: FORMAT_ID,
  label: "Rodeo 8 - Tutti vs Tutti",
  description:
    "8 giocatori singoli su 2 campi, 7 turni tutti contro tutti. Un'unica classifica finale.",
  category: "rodeo",
  playerMode: "individual",

  requirements: {
    courtCount: COURT_COUNT,
    groupCount: 1,
    unitsPerGroup: TOTAL_PLAYERS,
    totalUnits: TOTAL_PLAYERS,
  },

  defaults: {
    scoring: {
      winByThreeOrMore: 3,
      winByLessThanThree: 3,
      draw: 1,
      loss: 0,
    },
    tiebreakOrder: ["gamesDiff", "gamesFor"],
    matchDurationMinutes: 15,
    finalSetTo: 6,
    goldenPoint: true,
    tieBreakTo: 7,
  },

  buildGroups(unitIds: string[]): Group[] {
    if (unitIds.length !== TOTAL_PLAYERS) {
      throw new Error(`Il formato ${FORMAT_ID} richiede esattamente ${TOTAL_PLAYERS} giocatori.`);
    }
    return [{
      id: "group-unique",
      name: "Classifica Generale",
      unitIds: [...unitIds],
      matches: [],
    }];
  },

  buildGroupMatches(group: Group, config: TournamentConfig): Match[] {
    const matches: Match[] = [];
    const players = group.unitIds;
    let matchCounter = 1;

    const manualSchedule = [
      { round: 1, court: config.courts[0], sideA: [players[0], players[1]], sideB: [players[2], players[3]] },
      { round: 1, court: config.courts[1], sideA: [players[4], players[5]], sideB: [players[6], players[7]] },
      { round: 2, court: config.courts[0], sideA: [players[0], players[2]], sideB: [players[4], players[6]] },
      { round: 2, court: config.courts[1], sideA: [players[1], players[3]], sideB: [players[5], players[7]] },
      { round: 3, court: config.courts[0], sideA: [players[0], players[3]], sideB: [players[5], players[6]] },
      { round: 3, court: config.courts[1], sideA: [players[1], players[2]], sideB: [players[4], players[7]] },
      { round: 4, court: config.courts[0], sideA: [players[0], players[4]], sideB: [players[1], players[6]] },
      { round: 4, court: config.courts[1], sideA: [players[2], players[5]], sideB: [players[3], players[7]] },
      { round: 5, court: config.courts[0], sideA: [players[0], players[5]], sideB: [players[3], players[4]] },
      { round: 5, court: config.courts[1], sideA: [players[1], players[7]], sideB: [players[2], players[6]] },
      { round: 6, court: config.courts[0], sideA: [players[0], players[6]], sideB: [players[2], players[7]] },
      { round: 6, court: config.courts[1], sideA: [players[1], players[5]], sideB: [players[3], players[4]] },
      { round: 7, court: config.courts[0], sideA: [players[0], players[7]], sideB: [players[1], players[4]] },
      { round: 7, court: config.courts[1], sideA: [players[2], players[3]], sideB: [players[5], players[6]] },
    ];

    for (const m of manualSchedule) {
      matches.push({
        id: `match-${group.id}-${matchCounter++}`,
        groupId: group.id,
        stageId: null,
        round: m.round,
        courtId: m.court.id,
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
    return [];
  },
};