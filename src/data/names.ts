// Fictional name pools used to generate mock players. No real athlete names
// are used anywhere in this dataset — see README "Data Disclaimer".

export const FIRST_NAMES = [
  'Marcus', 'Jalen', 'Devon', 'Trey', 'Xavier', 'Caden', 'Malik', 'Tyrese', 'Bryce', 'Donovan',
  'Isaiah', 'Cameron', 'Elijah', 'Anthony', 'Jordan', 'Darius', 'Kobe', 'Amir', 'Tariq', 'Davion',
  'Wyatt', 'Cooper', 'Hunter', 'Mason', 'Ethan', 'Carter', 'Lucas', 'Owen', 'Grant', 'Beckett',
  'Demetrius', 'Quentin', 'Sterling', 'Maurice', 'Dominic', 'Reggie', 'Andre', 'Cedric', 'Terrell', 'Julian',
  'Kai', 'Zion', 'Amari', 'Brandon', 'Carlos', 'Diego', 'Easton', 'Felix', 'Gavin', 'Holden',
]

export const LAST_NAMES = [
  'Harrington', 'Boswell', 'Castellanos', 'Whitfield', 'Brackins', 'Donnelly', 'Okafor', 'Sterling', 'Vance', 'Holloway',
  'Marsh', 'Lattimore', 'Greer', 'Pruitt', 'Aldridge', 'Brantley', 'Kowalski', 'Devereaux', 'Mbeki', 'Castillo',
  'Hargrove', 'Ridley', 'Sumner', 'Pendleton', 'Quintero', 'Westbrook', 'Bellamy', 'Crockett', 'Du Bois', 'Eastman',
  'Falcone', 'Garrick', 'Hutchins', 'Ibarra', 'Jernigan', 'Kessler', 'Lindqvist', 'Monroe', 'Norwood', 'Onuoha',
  'Paquette', 'Quinlan', 'Rosales', 'Stallworth', 'Thackeray', 'Underhill', 'Vasquez', 'Winslow', 'Yarbrough', 'Zielinski',
]

export const US_STATES = [
  'CA', 'TX', 'FL', 'GA', 'OH', 'PA', 'NY', 'IL', 'MI', 'NC', 'AL', 'TN', 'LA', 'AZ', 'CO', 'OR', 'WA', 'IN',
]

export const AVATAR_COLORS = [
  '#1D9BF0', '#39FF6A', '#FF7A1A', '#FF2E92', '#A855F7', '#FFD60A', '#FF3B3B', '#2DD4BF',
]

export function generateName(rng: { pick: <T>(arr: T[]) => T }): string {
  return `${rng.pick(FIRST_NAMES)} ${rng.pick(LAST_NAMES)}`
}
