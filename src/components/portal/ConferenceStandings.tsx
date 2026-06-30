import type { Team } from '@/types'

export function ConferenceStandings({ name, teams }: { name: string; teams: Team[] }) {
  const sorted = [...teams].sort((a, b) => b.rating - a.rating)
  return (
    <div className="panel p-4">
      <h3 className="mb-2 font-display text-sm font-semibold text-white">{name}</h3>
      <table className="w-full text-xs">
        <thead>
          <tr className="text-left text-slate-500">
            <th className="pb-1.5 font-normal">Team</th>
            <th className="pb-1.5 font-normal">Prestige</th>
            <th className="pb-1.5 text-right font-normal">Rating</th>
            <th className="pb-1.5 text-right font-normal">Proj.</th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((t, i) => (
            <tr key={t.id} className="border-t border-base-border/60">
              <td className="py-1.5 text-slate-200">
                <span className="mr-1.5 text-slate-600">{i + 1}.</span>
                {t.abbreviation}
              </td>
              <td className="py-1.5 text-slate-400">{t.prestige}</td>
              <td className="py-1.5 text-right font-semibold text-neon-blue">{t.rating}</td>
              <td className="py-1.5 text-right text-slate-400">{t.projectedWins}-{t.losses}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
