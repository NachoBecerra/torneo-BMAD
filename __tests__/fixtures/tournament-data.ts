// __tests__/fixtures/tournament-data.ts
// Test data scenarios for all tournament modes
// Use these fixtures in all tests to ensure consistency and speed

import { TournamentModeType, Tournament, Team, Match, Standing } from '@/types';

// ============================================================================
// LEAGUE MODE (Liga Round-Robin)
// ============================================================================

export const LEAGUE_4_TEAMS_COMPLETE = {
  tournament: {
    id: 'tour-league-1',
    name: 'Test League - 4 Teams',
    type: 'LEAGUE' as TournamentModeType,
    createdBy: 'creator-1',
    state: 'IN_PLAY',
    tiebreaker_config: ['points', 'goalsFor', 'goalDifference', 'headToHead'],
    tiebreaker_locked: true,
    modeConfig: {
      type: 'LEAGUE',
      teamsCount: 4,
      roundCount: 1  // Single round-robin
    }
  } as Tournament,

  teams: [
    { id: 'team-1', name: 'Team Alpha', createdBy: 'creator-1' },
    { id: 'team-2', name: 'Team Bravo', createdBy: 'creator-1' },
    { id: 'team-3', name: 'Team Charlie', createdBy: 'creator-1' },
    { id: 'team-4', name: 'Team Delta', createdBy: 'creator-1' }
  ] as Team[],

  // CRITICAL FIX (Edge Case #6): 4 teams, 1 round = 6 matches
  // Each team plays 3 opponents once = 6 unique matches
  matches: [
    // Round 1
    { id: 'match-1', tournamentId: 'tour-league-1', homeTeamId: 'team-1', awayTeamId: 'team-2', homeGoals: 3, awayGoals: 1, state: 'COMPLETED' },
    { id: 'match-2', tournamentId: 'tour-league-1', homeTeamId: 'team-3', awayTeamId: 'team-4', homeGoals: 2, awayGoals: 2, state: 'COMPLETED' },
    { id: 'match-3', tournamentId: 'tour-league-1', homeTeamId: 'team-1', awayTeamId: 'team-3', homeGoals: 1, awayGoals: 0, state: 'COMPLETED' },
    { id: 'match-4', tournamentId: 'tour-league-1', homeTeamId: 'team-2', awayTeamId: 'team-4', homeGoals: 1, awayGoals: 1, state: 'COMPLETED' },
    { id: 'match-5', tournamentId: 'tour-league-1', homeTeamId: 'team-1', awayTeamId: 'team-4', homeGoals: 2, awayGoals: 0, state: 'COMPLETED' },
    { id: 'match-6', tournamentId: 'tour-league-1', homeTeamId: 'team-2', awayTeamId: 'team-3', homeGoals: 0, awayGoals: 3, state: 'COMPLETED' }
  ] as Match[],

  expectedStandings: [
    {
      tournamentId: 'tour-league-1',
      teamId: 'team-1',
      position: 1,
      points: 9,
      matchesPlayed: 3,
      wins: 3,
      draws: 0,
      losses: 0,
      goalsFor: 6,
      goalsAgainst: 1,
      goalDifference: 5
    },
    {
      tournamentId: 'tour-league-1',
      teamId: 'team-3',
      position: 2,
      points: 4,
      matchesPlayed: 3,
      wins: 1,
      draws: 1,
      losses: 1,
      goalsFor: 5,
      goalsAgainst: 4,
      goalDifference: 1
    },
    {
      tournamentId: 'tour-league-1',
      teamId: 'team-2',
      position: 3,
      points: 2,
      matchesPlayed: 3,
      wins: 0,
      draws: 2,
      losses: 1,
      goalsFor: 2,
      goalsAgainst: 7,
      goalDifference: -5
    },
    {
      tournamentId: 'tour-league-1',
      teamId: 'team-4',
      position: 4,
      points: 1,
      matchesPlayed: 3,
      wins: 0,
      draws: 1,
      losses: 2,
      goalsFor: 3,
      goalsAgainst: 4,
      goalDifference: -1
    }
  ] as Standing[]
};

// ============================================================================
// SINGLE ELIMINATION MODE (Eliminatoria)
// ============================================================================

export const SINGLE_ELIMINATION_4_TEAMS_COMPLETE = {
  tournament: {
    id: 'tour-elim-1',
    name: 'Test Elimination - 4 Teams',
    type: 'SINGLE_ELIM' as TournamentModeType,
    createdBy: 'creator-1',
    state: 'IN_PLAY',
    tiebreaker_config: ['goalsFor'],  // Goals determine advancement if tied
    tiebreaker_locked: true,
    modeConfig: {
      type: 'SINGLE_ELIM',
      teamsCount: 4,
      bracketStructure: 'standard'
    }
  } as Tournament,

  teams: [
    { id: 'team-5', name: 'Team Echo', createdBy: 'creator-1' },
    { id: 'team-6', name: 'Team Foxtrot', createdBy: 'creator-1' },
    { id: 'team-7', name: 'Team Golf', createdBy: 'creator-1' },
    { id: 'team-8', name: 'Team Hotel', createdBy: 'creator-1' }
  ] as Team[],

  matches: [
    // Semifinals
    { id: 'match-elim-1', tournamentId: 'tour-elim-1', homeTeamId: 'team-5', awayTeamId: 'team-6', homeGoals: 2, awayGoals: 1, state: 'COMPLETED' },
    { id: 'match-elim-2', tournamentId: 'tour-elim-1', homeTeamId: 'team-7', awayTeamId: 'team-8', homeGoals: 3, awayGoals: 2, state: 'COMPLETED' },
    // Final
    { id: 'match-elim-3', tournamentId: 'tour-elim-1', homeTeamId: 'team-5', awayTeamId: 'team-7', homeGoals: 1, awayGoals: 0, state: 'COMPLETED' }
  ] as Match[],

  expectedStandings: [
    {
      tournamentId: 'tour-elim-1',
      teamId: 'team-5',
      position: 1,
      points: 6,
      matchesPlayed: 2,
      wins: 2,
      draws: 0,
      losses: 0,
      goalsFor: 3,
      goalsAgainst: 1,
      goalDifference: 2
    },
    {
      tournamentId: 'tour-elim-1',
      teamId: 'team-7',
      position: 2,
      points: 3,
      matchesPlayed: 2,
      wins: 1,
      draws: 0,
      losses: 1,
      goalsFor: 3,
      goalsAgainst: 1,
      goalDifference: 2
    },
    {
      tournamentId: 'tour-elim-1',
      teamId: 'team-6',
      position: 3,
      points: 0,
      matchesPlayed: 1,
      wins: 0,
      draws: 0,
      losses: 1,
      goalsFor: 1,
      goalsAgainst: 2,
      goalDifference: -1
    },
    {
      tournamentId: 'tour-elim-1',
      teamId: 'team-8',
      position: 4,
      points: 0,
      matchesPlayed: 1,
      wins: 0,
      draws: 0,
      losses: 1,
      goalsFor: 2,
      goalsAgainst: 3,
      goalDifference: -1
    }
  ] as Standing[]
};

// ============================================================================
// HYBRID BASIC MODE (Grupos + Brackets)
// ============================================================================

export const HYBRID_BASIC_8_TEAMS_COMPLETE = {
  tournament: {
    id: 'tour-hybrid-basic-1',
    name: 'Test Hybrid Basic - 8 Teams (2 Groups)',
    type: 'HYBRID_BASIC' as TournamentModeType,
    createdBy: 'creator-1',
    state: 'IN_PLAY',
    phase: 'bracketsActive',
    tiebreaker_config: ['points', 'goalsFor', 'goalDifference'],
    tiebreaker_locked: true,
    modeConfig: {
      type: 'HYBRID_BASIC',
      phases: [
        {
          phase: 'groups',
          groupCount: 2,
          teamsPerGroup: 4,
          advancementRule: 'TOP_2_PER_GROUP'
        },
        {
          phase: 'bracket',
          bracketType: 'single_elimination',
          teamsCount: 4
        }
      ]
    }
  } as Tournament,

  teams: [
    // Group A
    { id: 'team-9', name: 'GroupA-T1', createdBy: 'creator-1' },
    { id: 'team-10', name: 'GroupA-T2', createdBy: 'creator-1' },
    { id: 'team-11', name: 'GroupA-T3', createdBy: 'creator-1' },
    { id: 'team-12', name: 'GroupA-T4', createdBy: 'creator-1' },
    // Group B
    { id: 'team-13', name: 'GroupB-T1', createdBy: 'creator-1' },
    { id: 'team-14', name: 'GroupB-T2', createdBy: 'creator-1' },
    { id: 'team-15', name: 'GroupB-T3', createdBy: 'creator-1' },
    { id: 'team-16', name: 'GroupB-T4', createdBy: 'creator-1' }
  ] as Team[],

  matches: [
    // Group A matches
    { id: 'match-ga-1', tournamentId: 'tour-hybrid-basic-1', homeTeamId: 'team-9', awayTeamId: 'team-10', homeGoals: 2, awayGoals: 1, state: 'COMPLETED' },
    { id: 'match-ga-2', tournamentId: 'tour-hybrid-basic-1', homeTeamId: 'team-11', awayTeamId: 'team-12', homeGoals: 1, awayGoals: 1, state: 'COMPLETED' },
    { id: 'match-ga-3', tournamentId: 'tour-hybrid-basic-1', homeTeamId: 'team-9', awayTeamId: 'team-11', homeGoals: 3, awayGoals: 0, state: 'COMPLETED' },
    { id: 'match-ga-4', tournamentId: 'tour-hybrid-basic-1', homeTeamId: 'team-10', awayTeamId: 'team-12', homeGoals: 2, awayGoals: 0, state: 'COMPLETED' },
    { id: 'match-ga-5', tournamentId: 'tour-hybrid-basic-1', homeTeamId: 'team-9', awayTeamId: 'team-12', homeGoals: 1, awayGoals: 0, state: 'COMPLETED' },
    { id: 'match-ga-6', tournamentId: 'tour-hybrid-basic-1', homeTeamId: 'team-10', awayTeamId: 'team-11', homeGoals: 2, awayGoals: 2, state: 'COMPLETED' },

    // Group B matches
    { id: 'match-gb-1', tournamentId: 'tour-hybrid-basic-1', homeTeamId: 'team-13', awayTeamId: 'team-14', homeGoals: 2, awayGoals: 0, state: 'COMPLETED' },
    { id: 'match-gb-2', tournamentId: 'tour-hybrid-basic-1', homeTeamId: 'team-15', awayTeamId: 'team-16', homeGoals: 1, awayGoals: 3, state: 'COMPLETED' },
    { id: 'match-gb-3', tournamentId: 'tour-hybrid-basic-1', homeTeamId: 'team-13', awayTeamId: 'team-15', homeGoals: 2, awayGoals: 1, state: 'COMPLETED' },
    { id: 'match-gb-4', tournamentId: 'tour-hybrid-basic-1', homeTeamId: 'team-14', awayTeamId: 'team-16', homeGoals: 0, awayGoals: 1, state: 'COMPLETED' },
    { id: 'match-gb-5', tournamentId: 'tour-hybrid-basic-1', homeTeamId: 'team-13', awayTeamId: 'team-16', homeGoals: 1, awayGoals: 0, state: 'COMPLETED' },
    { id: 'match-gb-6', tournamentId: 'tour-hybrid-basic-1', homeTeamId: 'team-14', awayTeamId: 'team-15', homeGoals: 2, awayGoals: 1, state: 'COMPLETED' },

    // Bracket semifinals (winners of each group)
    { id: 'match-bracket-1', tournamentId: 'tour-hybrid-basic-1', homeTeamId: 'team-9', awayTeamId: 'team-14', homeGoals: 1, awayGoals: 0, state: 'COMPLETED' },
    { id: 'match-bracket-2', tournamentId: 'tour-hybrid-basic-1', homeTeamId: 'team-10', awayTeamId: 'team-13', homeGoals: 2, awayGoals: 1, state: 'COMPLETED' },
    // Bracket final
    { id: 'match-bracket-final', tournamentId: 'tour-hybrid-basic-1', homeTeamId: 'team-9', awayTeamId: 'team-10', homeGoals: 3, awayGoals: 2, state: 'COMPLETED' }
  ] as Match[],

  expectedStandings: [
    {
      tournamentId: 'tour-hybrid-basic-1',
      teamId: 'team-9',
      position: 1,
      points: 15,
      matchesPlayed: 5,
      wins: 5,
      draws: 0,
      losses: 0,
      goalsFor: 10,
      goalsAgainst: 1,
      goalDifference: 9
    },
    {
      tournamentId: 'tour-hybrid-basic-1',
      teamId: 'team-10',
      position: 2,
      points: 12,
      matchesPlayed: 5,
      wins: 4,
      draws: 0,
      losses: 1,
      goalsFor: 9,
      goalsAgainst: 3,
      goalDifference: 6
    },
    {
      tournamentId: 'tour-hybrid-basic-1',
      teamId: 'team-13',
      position: 3,
      points: 9,
      matchesPlayed: 4,
      wins: 3,
      draws: 0,
      losses: 1,
      goalsFor: 7,
      goalsAgainst: 3,
      goalDifference: 4
    },
    {
      tournamentId: 'tour-hybrid-basic-1',
      teamId: 'team-14',
      position: 4,
      points: 6,
      matchesPlayed: 4,
      wins: 2,
      draws: 0,
      losses: 2,
      goalsFor: 4,
      goalsAgainst: 5,
      goalDifference: -1
    },
    {
      tournamentId: 'tour-hybrid-basic-1',
      teamId: 'team-11',
      position: 5,
      matchesPlayed: 3,
      wins: 0,
      draws: 2,
      losses: 1,
      goalsFor: 2,
      goalsAgainst: 5,
      goalDifference: -3
    },
    {
      tournamentId: 'tour-hybrid-basic-1',
      teamId: 'team-16',
      position: 6,
      matchesPlayed: 3,
      wins: 1,
      draws: 0,
      losses: 2,
      goalsFor: 4,
      goalsAgainst: 5,
      goalDifference: -1
    },
    {
      tournamentId: 'tour-hybrid-basic-1',
      teamId: 'team-12',
      position: 7,
      matchesPlayed: 3,
      wins: 0,
      draws: 1,
      losses: 2,
      goalsFor: 1,
      goalsAgainst: 5,
      goalDifference: -4
    },
    {
      tournamentId: 'tour-hybrid-basic-1',
      teamId: 'team-15',
      position: 8,
      matchesPlayed: 3,
      wins: 0,
      draws: 0,
      losses: 3,
      goalsFor: 3,
      goalsAgainst: 7,
      goalDifference: -4
    }
  ] as Standing[]
};

// ============================================================================
// HYBRID ADVANCED MODE (Grupos + Top-N Brackets)
// ============================================================================

export const HYBRID_ADVANCED_8_TEAMS_COMPLETE = {
  // Similar structure to HYBRID_BASIC but with advanced bracket rules
  // (e.g., winners bracket + losers bracket, more complex advancement)
  // For MVP, use same data as HYBRID_BASIC
  // Post-MVP: expand with 3rd-place match, etc.
  ...HYBRID_BASIC_8_TEAMS_COMPLETE,
  tournament: {
    ...HYBRID_BASIC_8_TEAMS_COMPLETE.tournament,
    id: 'tour-hybrid-advanced-1',
    name: 'Test Hybrid Advanced - 8 Teams (2 Groups)',
    type: 'HYBRID_ADVANCED' as TournamentModeType,
    modeConfig: {
      type: 'HYBRID_ADVANCED',
      phases: [
        {
          phase: 'groups',
          groupCount: 2,
          teamsPerGroup: 4,
          advancementRule: 'TOP_2_PER_GROUP'
        },
        {
          phase: 'bracket',
          bracketType: 'winners_bracket',
          teamsCount: 4
        }
      ]
    }
  } as Tournament
};

// ============================================================================
// PARTIAL TOURNAMENT (for testing in-progress scenarios)
// ============================================================================

export const LEAGUE_4_TEAMS_PARTIAL = {
  ...LEAGUE_4_TEAMS_COMPLETE,
  tournament: {
    ...LEAGUE_4_TEAMS_COMPLETE.tournament,
    id: 'tour-league-partial',
    state: 'IN_PLAY'
  },
  // Only first 3 matches played
  matches: LEAGUE_4_TEAMS_COMPLETE.matches.slice(0, 3).map(m => ({
    ...m,
    tournamentId: 'tour-league-partial'
  }))
};

// ============================================================================
// TIEBREAKER TEST CASE (Teams with identical points, test tiebreaker logic)
// ============================================================================

export const LEAGUE_4_TEAMS_WITH_TIES = {
  ...LEAGUE_4_TEAMS_COMPLETE,
  tournament: {
    ...LEAGUE_4_TEAMS_COMPLETE.tournament,
    id: 'tour-league-ties'
  },
  matches: [
    { id: 'match-tie-1', tournamentId: 'tour-league-ties', homeTeamId: 'team-1', awayTeamId: 'team-2', homeGoals: 2, awayGoals: 2, state: 'COMPLETED' },
    { id: 'match-tie-2', tournamentId: 'tour-league-ties', homeTeamId: 'team-3', awayTeamId: 'team-4', homeGoals: 2, awayGoals: 2, state: 'COMPLETED' },
    { id: 'match-tie-3', tournamentId: 'tour-league-ties', homeTeamId: 'team-1', awayTeamId: 'team-3', homeGoals: 1, awayGoals: 1, state: 'COMPLETED' },
    { id: 'match-tie-4', tournamentId: 'tour-league-ties', homeTeamId: 'team-2', awayTeamId: 'team-4', homeGoals: 1, awayGoals: 1, state: 'COMPLETED' }
  ],
  expectedStandings: [
    {
      tournamentId: 'tour-league-ties',
      teamId: 'team-1',
      position: 1,
      points: 3,
      matchesPlayed: 2,
      wins: 0,
      draws: 2,
      losses: 0,
      goalsFor: 3,
      goalsAgainst: 3,
      goalDifference: 0
    },
    {
      tournamentId: 'tour-league-ties',
      teamId: 'team-2',
      position: 2,
      points: 3,
      matchesPlayed: 2,
      wins: 0,
      draws: 2,
      losses: 0,
      goalsFor: 3,
      goalsAgainst: 3,
      goalDifference: 0
    },
    {
      tournamentId: 'tour-league-ties',
      teamId: 'team-3',
      position: 3,
      points: 3,
      matchesPlayed: 2,
      wins: 0,
      draws: 2,
      losses: 0,
      goalsFor: 3,
      goalsAgainst: 3,
      goalDifference: 0
    },
    {
      tournamentId: 'tour-league-ties',
      teamId: 'team-4',
      position: 4,
      points: 3,
      matchesPlayed: 2,
      wins: 0,
      draws: 2,
      losses: 0,
      goalsFor: 3,
      goalsAgainst: 3,
      goalDifference: 0
    }
  ]
};

// ============================================================================
// Export all scenarios for use in tests
// ============================================================================

export const TOURNAMENT_SCENARIOS = {
  LEAGUE_4_TEAMS_COMPLETE,
  SINGLE_ELIMINATION_4_TEAMS_COMPLETE,
  HYBRID_BASIC_8_TEAMS_COMPLETE,
  HYBRID_ADVANCED_8_TEAMS_COMPLETE,
  LEAGUE_4_TEAMS_PARTIAL,
  LEAGUE_4_TEAMS_WITH_TIES
};
