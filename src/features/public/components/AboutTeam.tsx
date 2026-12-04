const TEAM = [
  { name: 'Thamidu', role: 'Project manager, auth and messaging' },
  { name: 'Sadani', role: 'Vendors and packages' },
  { name: 'Navodya', role: 'Planning tasks, budget and public pages' },
  { name: 'Dewmini', role: 'Guests, invitations and RSVP' },
  { name: 'Kavindu', role: 'Forum, AI planner and notifications' },
]

// First letter of each word, at most 2
function getInitials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join('')
}

export default function AboutTeam() {
  return (
    <section aria-labelledby="about-team-title" className="flex flex-col gap-6">
      <h2 id="about-team-title" className="text-h2 text-fg">
        Meet the team
      </h2>

      {/* Each card spans 2 columns, so a lone last row can start one column in (centred) */}
      <ul className="grid gap-4 sm:grid-cols-4 lg:grid-cols-6">
        {TEAM.map(({ name, role }) => (
          <li
            key={name}
            className="flex items-center gap-4 rounded-card border border-line-default bg-surface p-6 sm:col-span-2 sm:last:col-start-2 lg:last:col-start-auto lg:nth-4:col-start-2"
          >
            <span
              aria-hidden="true"
              className="flex size-10 shrink-0 items-center justify-center rounded-pill bg-subtle text-h4 text-fg-secondary"
            >
              {getInitials(name)}
            </span>
            <div className="flex flex-col gap-1">
              <h3 className="text-h4 text-fg">{name}</h3>
              <p className="text-body text-fg-secondary">{role}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
