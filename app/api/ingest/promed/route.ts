import { NextResponse } from 'next/server'
import { fetchProMEDAlerts } from '@/lib/data-sources/fetchers'
import { processAndStoreOutbreaks } from '@/lib/services/ingestion-service'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

export async function POST(request: Request) {
  try {
    // Verify cron secret for automated calls
    const authHeader = request.headers.get('authorization')
    const cronSecret = process.env.CRON_SECRET

    // Allow calls without auth in development, require in production
    if (process.env.NODE_ENV === 'production' && cronSecret && authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Fetch ProMED alerts
    const items = await fetchProMEDAlerts()

    if (items.length === 0) {
      return NextResponse.json({
        success: true,
        message: 'No items to process',
        itemsFetched: 0,
      })
    }

    // Process and store outbreaks
    const result = await processAndStoreOutbreaks(items, 'PROMED', 'ds_promed')

    return NextResponse.json({
      success: result.success,
      message: `Processed ${result.itemsFetched} items from ProMED`,
      ...result,
    })
  } catch (error) {
    console.error('[v0] ProMED ingestion error:', error)
    return NextResponse.json(
      { error: 'Failed to ingest ProMED data', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}

// GET endpoint for manual testing
export async function GET() {
  return POST(new Request('http://localhost', { method: 'POST' }))
}
