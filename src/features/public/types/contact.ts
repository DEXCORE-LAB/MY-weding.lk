// Matches the backend contact DTOs (POST /contact)

export type ContactMessageRequest = {
  name: string
  email: string
  subject: string
  message: string
}

// The backend never echoes the visitor's text back; createdAt is an ISO date string
export type ContactMessageResponse = {
  id: number
  createdAt: string
}
