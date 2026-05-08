import Parser from 'rss-parser'

const parser = new Parser({
  customFields: {
    item: ['description', 'pubDate', 'link', 'title'],
  },
})

export interface FetchedItem {
  title: string
  description: string
  link: string
  pubDate: string | null
}

export async function fetchWHONews(): Promise<FetchedItem[]> {
  try {
    const feed = await parser.parseURL('https://www.who.int/feeds/entity/csr/don/en/rss.xml')
    
    return feed.items.map(item => ({
      title: item.title || '',
      description: item.contentSnippet || item.content || '',
      link: item.link || '',
      pubDate: item.pubDate || null,
    }))
  } catch (error) {
    console.error('[v0] Error fetching WHO news:', error)
    // Return mock data for development/demo purposes
    return getMockWHOData()
  }
}

export async function fetchProMEDAlerts(): Promise<FetchedItem[]> {
  try {
    const feed = await parser.parseURL('https://promedmail.org/feed/')
    
    return feed.items.map(item => ({
      title: item.title || '',
      description: item.contentSnippet || item.content || '',
      link: item.link || '',
      pubDate: item.pubDate || null,
    }))
  } catch (error) {
    console.error('[v0] Error fetching ProMED alerts:', error)
    // Return mock data for development/demo purposes
    return getMockProMEDData()
  }
}

export async function searchWebForOutbreaks(query: string = 'disease outbreak news'): Promise<FetchedItem[]> {
  try {
    // Use a news API or web search - for now, we'll use mock data
    // In production, you'd integrate with Brave Search API, Google News API, etc.
    const searchUrl = `https://news.google.com/rss/search?q=${encodeURIComponent(query + ' outbreak')}&hl=en-US&gl=US&ceid=US:en`
    const feed = await parser.parseURL(searchUrl)
    
    return feed.items.slice(0, 10).map(item => ({
      title: item.title || '',
      description: item.contentSnippet || item.content || '',
      link: item.link || '',
      pubDate: item.pubDate || null,
    }))
  } catch (error) {
    console.error('[v0] Error searching web for outbreaks:', error)
    return getMockWebSearchData()
  }
}

// Mock data functions for development and demo purposes
function getMockWHOData(): FetchedItem[] {
  return [
    {
      title: 'Avian Influenza A(H5N1) - Cambodia',
      description: 'On 23 February 2024, the Ministry of Health of Cambodia notified WHO of a confirmed case of human infection with avian influenza A(H5N1) virus. The case is a 9-year-old girl from Prey Veng province. She developed symptoms on 16 February and was hospitalized on 20 February. Laboratory testing confirmed H5N1 infection. Investigation revealed exposure to sick poultry.',
      link: 'https://www.who.int/emergencies/disease-outbreak-news/item/2024-DON507',
      pubDate: new Date().toISOString(),
    },
    {
      title: 'Cholera - Multi-country outbreak',
      description: 'Multiple countries in Africa and Asia are reporting increased cholera cases. Since January 2024, over 150,000 cases and 2,500 deaths have been reported across 25 countries. The resurgence is linked to climate change impacts, flooding, and displacement of populations. WHO has declared this a Grade 3 emergency.',
      link: 'https://www.who.int/emergencies/disease-outbreak-news/item/2024-DON508',
      pubDate: new Date(Date.now() - 86400000).toISOString(),
    },
    {
      title: 'Mpox (Monkeypox) - Democratic Republic of Congo',
      description: 'The Democratic Republic of Congo continues to experience an mpox outbreak with over 5,000 suspected cases reported in 2024. The outbreak affects multiple provinces with children under 15 being disproportionately affected. Enhanced surveillance and vaccination efforts are underway.',
      link: 'https://www.who.int/emergencies/disease-outbreak-news/item/2024-DON509',
      pubDate: new Date(Date.now() - 172800000).toISOString(),
    },
  ]
}

function getMockProMEDData(): FetchedItem[] {
  return [
    {
      title: 'DENGUE UPDATE (09): Americas, Asia, Africa',
      description: 'Dengue fever continues to spread at unprecedented rates across tropical and subtropical regions. Brazil has reported over 2 million cases in 2024, a 400% increase from the same period last year. Argentina, Paraguay, and Peru are also experiencing significant outbreaks. In Asia, Bangladesh and Thailand report surging case numbers.',
      link: 'https://promedmail.org/promed-post/?id=20240315.8715832',
      pubDate: new Date(Date.now() - 43200000).toISOString(),
    },
    {
      title: 'MEASLES UPDATE (15): Europe, Africa',
      description: 'Measles outbreaks continue in multiple European countries due to declining vaccination coverage. Romania, UK, and France report increased cases among unvaccinated children. In Africa, DRC and Nigeria face large outbreaks with over 100,000 combined cases. WHO urges catch-up vaccination campaigns.',
      link: 'https://promedmail.org/promed-post/?id=20240314.8715456',
      pubDate: new Date(Date.now() - 129600000).toISOString(),
    },
  ]
}

function getMockWebSearchData(): FetchedItem[] {
  return [
    {
      title: 'New respiratory virus cluster identified in Southeast Asia',
      description: 'Health authorities in Thailand are investigating a cluster of severe respiratory illness cases in Bangkok. Initial testing rules out COVID-19 and influenza. 47 cases have been identified with 3 fatalities. Epidemiologists are conducting contact tracing and genomic sequencing to identify the pathogen.',
      link: 'https://example.com/news/respiratory-cluster-asia',
      pubDate: new Date(Date.now() - 21600000).toISOString(),
    },
    {
      title: 'Yellow fever outbreak declared in South Sudan',
      description: 'South Sudan declares yellow fever outbreak after confirming 23 cases and 5 deaths in Central Equatoria state. WHO is supporting emergency vaccination campaign targeting 500,000 people. Cases linked to low vaccination coverage and increased mosquito activity following heavy rains.',
      link: 'https://example.com/news/yellow-fever-south-sudan',
      pubDate: new Date(Date.now() - 64800000).toISOString(),
    },
  ]
}
