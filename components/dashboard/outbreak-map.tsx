'use client'

import { useState } from 'react'
import { ComposableMap, Geographies, Geography, Marker, ZoomableGroup } from 'react-simple-maps'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Outbreak, Severity } from '@/lib/types/dashboard'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'

const geoUrl = 'https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json'

interface OutbreakMapProps {
  outbreaks: Outbreak[]
  isLoading: boolean
}

const severityColors: Record<Severity, string> = {
  CRITICAL: '#dc2626',
  HIGH: '#ea580c',
  MEDIUM: '#ca8a04',
  LOW: '#0d9488',
}

const severitySizes: Record<Severity, number> = {
  CRITICAL: 12,
  HIGH: 10,
  MEDIUM: 8,
  LOW: 6,
}

export function OutbreakMap({ outbreaks, isLoading }: OutbreakMapProps) {
  const [tooltipContent, setTooltipContent] = useState<string>('')

  // Filter outbreaks with valid coordinates
  const mappableOutbreaks = outbreaks.filter(
    (o) => o.location?.latitude && o.location?.longitude
  )

  if (isLoading) {
    return (
      <Card className="col-span-2">
        <CardHeader>
          <CardTitle>Global Outbreak Map</CardTitle>
          <CardDescription>Geographic distribution of active outbreaks</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[400px] w-full animate-pulse rounded-lg bg-muted flex items-center justify-center">
            <span className="text-muted-foreground">Loading map...</span>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="col-span-2">
      <CardHeader>
        <CardTitle>Global Outbreak Map</CardTitle>
        <CardDescription>
          Geographic distribution of {mappableOutbreaks.length} tracked outbreaks
        </CardDescription>
      </CardHeader>
      <CardContent>
        <TooltipProvider>
          <div className="h-[400px] w-full overflow-hidden rounded-lg border bg-secondary/20">
            <ComposableMap
              projection="geoMercator"
              projectionConfig={{
                scale: 130,
                center: [0, 30],
              }}
              className="w-full h-full"
            >
              <ZoomableGroup zoom={1}>
                <Geographies geography={geoUrl}>
                  {({ geographies }) =>
                    geographies.map((geo) => (
                      <Geography
                        key={geo.rsmKey}
                        geography={geo}
                        fill="var(--color-muted)"
                        stroke="var(--color-border)"
                        strokeWidth={0.5}
                        style={{
                          default: { outline: 'none' },
                          hover: { fill: 'var(--color-secondary)', outline: 'none' },
                          pressed: { outline: 'none' },
                        }}
                      />
                    ))
                  }
                </Geographies>

                {mappableOutbreaks.map((outbreak) => (
                  <Tooltip key={outbreak.id}>
                    <TooltipTrigger asChild>
                      <Marker
                        coordinates={[
                          outbreak.location!.longitude!,
                          outbreak.location!.latitude!,
                        ]}
                        onMouseEnter={() =>
                          setTooltipContent(
                            `${outbreak.disease} - ${outbreak.location?.country}`
                          )
                        }
                        onMouseLeave={() => setTooltipContent('')}
                      >
                        <circle
                          r={severitySizes[outbreak.severity]}
                          fill={severityColors[outbreak.severity]}
                          fillOpacity={0.8}
                          stroke={severityColors[outbreak.severity]}
                          strokeWidth={2}
                          strokeOpacity={0.3}
                          className="cursor-pointer transition-all hover:fill-opacity-100"
                        />
                      </Marker>
                    </TooltipTrigger>
                    <TooltipContent side="top" className="max-w-xs">
                      <div className="space-y-1">
                        <p className="font-semibold">{outbreak.disease}</p>
                        <p className="text-sm text-muted-foreground">
                          {outbreak.location?.country}
                          {outbreak.location?.region && `, ${outbreak.location.region}`}
                        </p>
                        <div className="flex gap-4 text-xs">
                          <span>Cases: {outbreak.caseCount.toLocaleString()}</span>
                          <span>Deaths: {outbreak.deathCount.toLocaleString()}</span>
                        </div>
                        <span
                          className={`inline-block px-2 py-0.5 rounded text-xs font-medium ${
                            outbreak.severity === 'CRITICAL'
                              ? 'bg-severity-critical text-white'
                              : outbreak.severity === 'HIGH'
                              ? 'bg-severity-high text-white'
                              : outbreak.severity === 'MEDIUM'
                              ? 'bg-severity-medium text-foreground'
                              : 'bg-severity-low text-white'
                          }`}
                        >
                          {outbreak.severity}
                        </span>
                      </div>
                    </TooltipContent>
                  </Tooltip>
                ))}
              </ZoomableGroup>
            </ComposableMap>
          </div>
        </TooltipProvider>

        {/* Legend */}
        <div className="mt-4 flex flex-wrap gap-4 justify-center">
          {(['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'] as Severity[]).map((severity) => (
            <div key={severity} className="flex items-center gap-2">
              <div
                className="h-3 w-3 rounded-full"
                style={{ backgroundColor: severityColors[severity] }}
              />
              <span className="text-sm text-muted-foreground capitalize">
                {severity.toLowerCase()}
              </span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
