import { generateText, Output } from 'ai'
import { z } from 'zod'

const outbreakSchema = z.object({
  disease: z.string().describe('The name of the disease or pathogen'),
  title: z.string().describe('A concise title for this outbreak report'),
  description: z.string().describe('A summary of the outbreak situation'),
  severity: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']).describe('Assessed severity based on spread, mortality, and public health impact'),
  caseCount: z.number().nullable().describe('Number of confirmed cases, or null if not specified'),
  deathCount: z.number().nullable().describe('Number of deaths, or null if not specified'),
  recoveredCount: z.number().nullable().describe('Number of recovered patients, or null if not specified'),
  country: z.string().describe('The primary country affected'),
  countryCode: z.string().nullable().describe('ISO 3166-1 alpha-2 country code, or null if unknown'),
  region: z.string().nullable().describe('Region, state, or province if specified'),
  city: z.string().nullable().describe('City or locality if specified'),
  startDate: z.string().nullable().describe('Estimated start date of the outbreak in ISO format, or null if unknown'),
})

export type ExtractedOutbreak = z.infer<typeof outbreakSchema>

export async function extractOutbreakData(rawText: string, sourceUrl?: string): Promise<ExtractedOutbreak | null> {
  try {
    const result = await generateText({
      model: 'openai/gpt-4o',
      output: Output.object({
        schema: outbreakSchema,
      }),
      prompt: `You are an epidemiological data analyst. Extract structured outbreak information from the following text.
      
Be precise and conservative in your assessments:
- Only report numbers explicitly mentioned
- Assess severity based on: case fatality rate, transmission rate, geographic spread, and healthcare system impact
- Use CRITICAL for highly lethal outbreaks with rapid spread
- Use HIGH for serious outbreaks with significant mortality or rapid spread  
- Use MEDIUM for moderate outbreaks that warrant monitoring
- Use LOW for localized outbreaks with limited impact

Source URL: ${sourceUrl || 'Unknown'}

Text to analyze:
${rawText}`,
    })

    return result.object
  } catch (error) {
    console.error('[v0] Error extracting outbreak data:', error)
    return null
  }
}

export async function extractMultipleOutbreaks(rawText: string, sourceUrl?: string): Promise<ExtractedOutbreak[]> {
  try {
    const result = await generateText({
      model: 'openai/gpt-4o',
      output: Output.object({
        schema: z.object({
          outbreaks: z.array(outbreakSchema).describe('Array of outbreak events found in the text'),
        }),
      }),
      prompt: `You are an epidemiological data analyst. Extract ALL outbreak events from the following text.
      
Each outbreak should be a separate entry. Be precise and conservative in your assessments:
- Only report numbers explicitly mentioned
- Assess severity based on: case fatality rate, transmission rate, geographic spread, and healthcare system impact
- If no outbreaks are found, return an empty array

Source URL: ${sourceUrl || 'Unknown'}

Text to analyze:
${rawText}`,
    })

    return result.object.outbreaks
  } catch (error) {
    console.error('[v0] Error extracting multiple outbreaks:', error)
    return []
  }
}
