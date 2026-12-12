// All RSVP query keys in one place
export const rsvpKeys = {
  all: ['rsvp'] as const,
  detail: (token: string) => [...rsvpKeys.all, token] as const,
}
