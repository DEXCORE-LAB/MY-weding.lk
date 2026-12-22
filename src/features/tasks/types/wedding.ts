import type { District } from '../../../constants/districts'

// GET and PUT /couple/wedding (SMW-119). null = not set
export type WeddingDetails = {
  // yyyy-mm-dd
  weddingDate: string | null
  venueName: string | null
  district: District | null
}
