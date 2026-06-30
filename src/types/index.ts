// ---------------------------------------------------------------------------
// Core domain types for The War Room. Mirrors the relational schema described
// in docs/DATABASE_SCHEMA.md so client-side shapes and the eventual API
// contract stay in lockstep.
// ---------------------------------------------------------------------------

export type LeagueCode = 'NBA' | 'NFL' | 'NCAAB' | 'NCAAF'
export type LeagueKind = 'PRO' | 'COLLEGE'

export interface League {
  code: LeagueCode
  kind: LeagueKind
  name: string
  accent: string // tailwind color token, e.g. 'neon-blue'
  rosterSize: number
  capLabel: string
}

export type HealthStatus = 'HEALTHY' | 'QUESTIONABLE' | 'INJURED_IR' | 'OUT' | 'SUSPENDED'

export interface ContractNBA {
  type: 'NBA'
  annualSalary: number // current season cap hit, USD
  yearsRemaining: number
  capHoldType?: 'BIRD' | 'NON_BIRD' | 'ROOKIE_SCALE' | null
  noTradeClause?: boolean
}

export interface ContractNFL {
  type: 'NFL'
  capHit: number // current season cap number, USD
  yearsRemaining: number
  guaranteedRemaining: number // total guaranteed money left on the deal
  signingBonusProration: number // annual proration that accelerates as dead money on trade/cut
}

export type ProContract = ContractNBA | ContractNFL

export type RecruitTier = 'ELITE' | 'BLUE_CHIP' | 'SOLID' | 'SLEEPER'
export type ClassYear = 'FR' | 'SO' | 'JR' | 'SR' | 'GR'

export interface Player {
  id: string
  name: string
  league: LeagueCode
  teamId: string | null
  position: string
  overall: number // 0-99 composite rating
  age?: number
  classYear?: ClassYear // college only
  isGraduating?: boolean // college only — flags seniors/grad-transfers rolling off
  health: HealthStatus
  injuryNote?: string
  contract?: ProContract // pro only
  recruitTier?: RecruitTier // college targets only
  nationalRank?: number // college targets only
  highSchoolOrPortal?: 'HIGH_SCHOOL' | 'TRANSFER_PORTAL'
  homeState?: string
  imageColor: string // deterministic placeholder avatar color
}

export interface DraftPick {
  id: string
  league: LeagueCode
  season: number // e.g. 2027
  round: 1 | 2
  originalTeamId: string // team the pick was "born" to (for protections / lineage display)
  currentOwnerTeamId: string // who currently controls it in this sandbox
  protections?: string // e.g. "Top-4 protected"
  isFuture: boolean
}

export interface Conference {
  id: string
  league: LeagueCode
  name: string
  teamIds: string[]
}

export interface Team {
  id: string
  league: LeagueCode
  city: string
  name: string
  abbreviation: string
  accent: string
  prestige?: number // 1-99, college only
  conferenceId?: string
  capSpace?: number // pro only, USD remaining under cap
  capTotal?: number // pro only
  luxuryTaxLine?: number // NBA only
  apron?: number // NBA only
  deadMoney?: number // NFL only, accumulated current-year dead cap
  rosterNeeds?: string[] // positions thin/empty, drives college match score boosts
  wins: number
  losses: number
  projectedWins: number
  rating: number // composite team strength 0-100
}

export interface RumorEvent {
  id: string
  source: string
  timestamp: string // ISO
  league: LeagueCode
  headline: string
  body: string
  affectedPlayerIds: string[]
  affectedTeamIds: string[]
  confidenceScore: number // 0-100
  simulated?: boolean
}

export interface TradeAssetMove {
  playerIds: string[]
  draftPickIds: string[]
}

export interface TradeProposal {
  id: string
  league: LeagueCode
  // map of teamId -> assets that team is SENDING
  sending: Record<string, TradeAssetMove>
  createdAt: string
}

export type TradeValidationLevel = 'OK' | 'WARN' | 'FAIL'

export interface TradeValidationMessage {
  level: TradeValidationLevel
  teamId?: string
  message: string
}

export interface TradeValidationResult {
  status: 'SUCCESSFUL' | 'FAILED' | 'INCOMPLETE'
  messages: TradeValidationMessage[]
}

export interface PortalOrRecruitEntry {
  playerId: string
  enteredAt: string
  interestedTeamIds: string[]
  committedTeamId?: string | null
}

// ---------------------------------------------------------------------------
// Sandbox (Module A) — isolated, user-owned simulation save files
// ---------------------------------------------------------------------------

export interface SandboxRosterState {
  // playerId -> overrides applied within this sandbox only (team move, health, etc.)
  playerOverrides: Record<string, Partial<Player>>
  // draft pick id -> overrides (currently just currentOwnerTeamId after a trade)
  draftPickOverrides: Record<string, Partial<DraftPick>>
  // team id -> overrides (recomputed rating/cap/projection live here per sandbox)
  teamOverrides: Record<string, Partial<Team>>
  portalCommits: Record<string, string> // playerId -> teamId
  appliedRumorIds: string[] // rumors toggled "live" (Simulate This) in this sandbox
}

export interface SandboxFile {
  id: string
  name: string
  description?: string
  createdAt: string
  updatedAt: string
  leagueFocus: LeagueCode[] // which leagues this save touches
  state: SandboxRosterState
  tradeLog: TradeProposal[]
}

// ---------------------------------------------------------------------------
// Social hub (Module D)
// ---------------------------------------------------------------------------

export interface ScenarioComment {
  id: string
  author: string
  body: string
  createdAt: string
  parentId?: string | null
}

export interface ScenarioPost {
  id: string
  sandboxId: string
  sandboxName: string
  title: string
  summary: string
  league: LeagueCode
  createdAt: string
  author: string
  upvotes: number
  downvotes: number
  comments: ScenarioComment[]
  snapshot: {
    tradeOrCommit: string
    teamsInvolved: string[]
  }
}

export interface UserPrefs {
  favoriteTeamIds: string[]
  favoriteLeagues: LeagueCode[]
}
