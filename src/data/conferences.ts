import type { Conference } from '@/types'

export const CONFERENCES: Conference[] = [
  { id: 'sec-bb', league: 'NCAAB', name: 'SEC', teamIds: ['ncaab-uky', 'ncaab-bama', 'ncaab-tenn'] },
  { id: 'b10-bb', league: 'NCAAB', name: 'Big Ten', teamIds: ['ncaab-pur', 'ncaab-msu', 'ncaab-ill'] },
  { id: 'sec-fb', league: 'NCAAF', name: 'SEC', teamIds: ['ncaaf-uga', 'ncaaf-lsu', 'ncaaf-tex'] },
  { id: 'b10-fb', league: 'NCAAF', name: 'Big Ten', teamIds: ['ncaaf-osu', 'ncaaf-mich', 'ncaaf-ore'] },
]
