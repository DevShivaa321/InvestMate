"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { TrendingUp, TrendingDown } from "lucide-react"

interface SentimentChartProps {
  timeframe: string
  detailed?: boolean
}

export function SentimentChart({ timeframe, detailed = false }: SentimentChartProps) {
  // Mock sentiment data
  const sentimentData = [
    { time: "09:00", bullish: 65, bearish: 35, neutral: 20, volume: 1200 },
    { time: "10:00", bullish: 58, bearish: 42, neutral: 25, volume: 1450 },
    { time: "11:00", bullish: 72, bearish: 28, neutral: 18, volume: 1680 },
    { time: "12:00", bullish: 55, bearish: 45, neutral: 30, volume: 1320 },
    { time: "13:00", bullish: 68, bearish: 32, neutral: 22, volume: 1590 },
    { time: "14:00", bullish: 61, bearish: 39, neutral: 28, volume: 1420 },
    { time: "15:00", bullish: 74, bearish: 26, neutral: 15, volume: 1750 },
    { time: "16:00", bullish: 69, bearish: 31, neutral: 20, volume: 1650 },
  ]

  const maxVolume = Math.max(...sentimentData.map((d) => d.volume))

  if (detailed) {
    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Detailed Sentiment Analysis</CardTitle>
            <CardDescription>Hourly sentiment breakdown with volume indicators</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {sentimentData.map((data, index) => (
                <div key={index} className="border rounded-lg p-4">
                  <div className="flex justify-between items-center mb-3">
                    <span className="font-medium">{data.time}</span>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-xs">
                        Vol: {data.volume}
                      </Badge>
                      {data.bullish > data.bearish ? (
                        <TrendingUp className="h-4 w-4 text-green-500" />
                      ) : (
                        <TrendingDown className="h-4 w-4 text-red-500" />
                      )}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-green-600">Bullish</span>
                      <span>{data.bullish}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div className="bg-green-500 h-2 rounded-full" style={{ width: `${data.bullish}%` }} />
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-red-600">Bearish</span>
                      <span>{data.bearish}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div className="bg-red-500 h-2 rounded-full" style={{ width: `${data.bearish}%` }} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="h-64 relative">
        <svg className="w-full h-full" viewBox="0 0 400 200">
          {/* Grid lines */}
          {[0, 25, 50, 75, 100].map((y) => (
            <line key={y} x1="40" y1={160 - y * 1.2} x2="380" y2={160 - y * 1.2} stroke="#e2e8f0" strokeWidth="1" />
          ))}

          {/* Bullish line */}
          <polyline
            fill="none"
            stroke="#10b981"
            strokeWidth="2"
            points={sentimentData.map((d, i) => `${40 + i * 45},${160 - d.bullish * 1.2}`).join(" ")}
          />

          {/* Bearish line */}
          <polyline
            fill="none"
            stroke="#ef4444"
            strokeWidth="2"
            points={sentimentData.map((d, i) => `${40 + i * 45},${160 - d.bearish * 1.2}`).join(" ")}
          />

          {/* Data points */}
          {sentimentData.map((d, i) => (
            <g key={i}>
              <circle cx={40 + i * 45} cy={160 - d.bullish * 1.2} r="3" fill="#10b981" />
              <circle cx={40 + i * 45} cy={160 - d.bearish * 1.2} r="3" fill="#ef4444" />
            </g>
          ))}

          {/* Y-axis labels */}
          {[0, 25, 50, 75, 100].map((y) => (
            <text key={y} x="35" y={165 - y * 1.2} textAnchor="end" fontSize="10" fill="#64748b">
              {y}%
            </text>
          ))}

          {/* X-axis labels */}
          {sentimentData.map((d, i) => (
            <text key={i} x={40 + i * 45} y="180" textAnchor="middle" fontSize="10" fill="#64748b">
              {d.time}
            </text>
          ))}
        </svg>
      </div>

      <div className="flex justify-center gap-6">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-green-500 rounded-full" />
          <span className="text-sm text-slate-600">Bullish Sentiment</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-red-500 rounded-full" />
          <span className="text-sm text-slate-600">Bearish Sentiment</span>
        </div>
      </div>
    </div>
  )
}
