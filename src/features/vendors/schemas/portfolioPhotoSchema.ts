import { z } from 'zod'
import { PORTFOLIO_CAPTION_MAX } from '../constants/portfolioLimits'

// Only the caption; the photo is kept outside the form because it is prepared first
export const portfolioPhotoSchema = z.object({
  caption: z
    .string()
    .trim()
    .max(PORTFOLIO_CAPTION_MAX, `Use ${PORTFOLIO_CAPTION_MAX} characters or fewer`),
})

export type PortfolioPhotoFormInput = z.input<typeof portfolioPhotoSchema>
export type PortfolioPhotoFormValues = z.output<typeof portfolioPhotoSchema>
