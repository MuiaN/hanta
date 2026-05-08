import prisma from '@/lib/prisma'
import { extractOutbreakData, ExtractedOutbreak } from '@/lib/ai/outbreak-extractor'
import { FetchedItem } from '@/lib/data-sources/fetchers'
import { SourceType } from '@/prisma/generated/client'

export interface IngestionResult {
  success: boolean
  itemsFetched: number
  itemsCreated: number
  itemsUpdated: number
  errors: string[]
  duration: number
}

export async function processAndStoreOutbreaks(
  items: FetchedItem[],
  sourceType: SourceType,
  dataSourceId: string
): Promise<IngestionResult> {
  const startTime = Date.now()
  const errors: string[] = []
  let itemsCreated = 0
  let itemsUpdated = 0

  for (const item of items) {
    try {
      // Combine title and description for AI analysis
      const rawText = `${item.title}\n\n${item.description}`
      
      // Extract structured data using AI
      const extracted = await extractOutbreakData(rawText, item.link)
      
      if (!extracted) {
        errors.push(`Failed to extract data from: ${item.title}`)
        continue
      }

      // Find or create location
      const location = await findOrCreateLocation(extracted)

      // Check if outbreak already exists (by source URL or similar title/disease/location)
      const existingOutbreak = await prisma.outbreak.findFirst({
        where: {
          OR: [
            { sourceUrl: item.link },
            {
              AND: [
                { disease: extracted.disease },
                { locationId: location?.id },
                {
                  createdAt: {
                    gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // Within last 7 days
                  },
                },
              ],
            },
          ],
        },
      })

      if (existingOutbreak) {
        // Update existing outbreak if new data is more recent
        await prisma.outbreak.update({
          where: { id: existingOutbreak.id },
          data: {
            caseCount: extracted.caseCount ?? existingOutbreak.caseCount,
            deathCount: extracted.deathCount ?? existingOutbreak.deathCount,
            recoveredCount: extracted.recoveredCount ?? existingOutbreak.recoveredCount,
            severity: extracted.severity,
            lastUpdated: new Date(),
            rawData: rawText,
          },
        })
        itemsUpdated++

        // Create update alert
        await prisma.alert.create({
          data: {
            type: 'UPDATE',
            title: `Updated: ${extracted.disease} in ${extracted.country}`,
            message: `Case count updated to ${extracted.caseCount ?? 'unknown'}`,
            outbreakId: existingOutbreak.id,
          },
        })
      } else {
        // Create new outbreak
        const newOutbreak = await prisma.outbreak.create({
          data: {
            title: extracted.title,
            disease: extracted.disease,
            description: extracted.description,
            severity: extracted.severity,
            status: 'ACTIVE',
            caseCount: extracted.caseCount ?? 0,
            deathCount: extracted.deathCount ?? 0,
            recoveredCount: extracted.recoveredCount ?? 0,
            startDate: extracted.startDate ? new Date(extracted.startDate) : null,
            locationId: location?.id,
            sourceUrl: item.link,
            sourceType: sourceType,
            rawData: rawText,
          },
        })
        itemsCreated++

        // Create new outbreak alert
        await prisma.alert.create({
          data: {
            type: 'NEW_OUTBREAK',
            title: `New Outbreak: ${extracted.disease}`,
            message: `${extracted.severity} severity outbreak reported in ${extracted.country}. ${extracted.caseCount ?? 0} cases reported.`,
            outbreakId: newOutbreak.id,
          },
        })
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error'
      errors.push(`Error processing "${item.title}": ${errorMessage}`)
    }
  }

  const duration = Date.now() - startTime

  // Log the sync operation
  await prisma.syncLog.create({
    data: {
      dataSourceId,
      status: errors.length === 0 ? 'success' : errors.length < items.length ? 'partial' : 'error',
      itemsFetched: items.length,
      itemsCreated,
      itemsUpdated,
      errorMessage: errors.length > 0 ? errors.join('\n') : null,
      duration,
    },
  })

  // Update data source last fetched time
  await prisma.dataSource.update({
    where: { id: dataSourceId },
    data: {
      lastFetched: new Date(),
      fetchCount: { increment: 1 },
      errorCount: errors.length > 0 ? { increment: 1 } : undefined,
      lastError: errors.length > 0 ? errors[0] : null,
    },
  })

  return {
    success: errors.length === 0,
    itemsFetched: items.length,
    itemsCreated,
    itemsUpdated,
    errors,
    duration,
  }
}

async function findOrCreateLocation(extracted: ExtractedOutbreak) {
  if (!extracted.country) return null

  // Try to find existing location
  const existing = await prisma.location.findFirst({
    where: {
      country: extracted.country,
      region: extracted.region,
      city: extracted.city,
    },
  })

  if (existing) return existing

  // Get coordinates for the location (simplified - in production use a geocoding API)
  const coords = getApproximateCoordinates(extracted.country, extracted.countryCode)

  // Create new location
  return prisma.location.create({
    data: {
      country: extracted.country,
      countryCode: extracted.countryCode,
      region: extracted.region,
      city: extracted.city,
      latitude: coords.lat,
      longitude: coords.lng,
    },
  })
}

// Simplified coordinate lookup - in production, use a proper geocoding service
function getApproximateCoordinates(country: string, countryCode: string | null): { lat: number; lng: number } {
  const countryCoordinates: Record<string, { lat: number; lng: number }> = {
    'Cambodia': { lat: 12.5657, lng: 104.9910 },
    'KH': { lat: 12.5657, lng: 104.9910 },
    'Democratic Republic of Congo': { lat: -4.0383, lng: 21.7587 },
    'DRC': { lat: -4.0383, lng: 21.7587 },
    'CD': { lat: -4.0383, lng: 21.7587 },
    'Brazil': { lat: -14.2350, lng: -51.9253 },
    'BR': { lat: -14.2350, lng: -51.9253 },
    'Thailand': { lat: 15.8700, lng: 100.9925 },
    'TH': { lat: 15.8700, lng: 100.9925 },
    'South Sudan': { lat: 6.8770, lng: 31.3070 },
    'SS': { lat: 6.8770, lng: 31.3070 },
    'Nigeria': { lat: 9.0820, lng: 8.6753 },
    'NG': { lat: 9.0820, lng: 8.6753 },
    'Argentina': { lat: -38.4161, lng: -63.6167 },
    'AR': { lat: -38.4161, lng: -63.6167 },
    'Bangladesh': { lat: 23.6850, lng: 90.3563 },
    'BD': { lat: 23.6850, lng: 90.3563 },
    'Romania': { lat: 45.9432, lng: 24.9668 },
    'RO': { lat: 45.9432, lng: 24.9668 },
    'France': { lat: 46.2276, lng: 2.2137 },
    'FR': { lat: 46.2276, lng: 2.2137 },
    'United Kingdom': { lat: 55.3781, lng: -3.4360 },
    'UK': { lat: 55.3781, lng: -3.4360 },
    'GB': { lat: 55.3781, lng: -3.4360 },
  }

  return countryCoordinates[country] || countryCoordinates[countryCode || ''] || { lat: 0, lng: 0 }
}
