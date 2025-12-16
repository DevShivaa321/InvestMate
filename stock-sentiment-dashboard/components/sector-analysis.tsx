"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { TrendingUp, TrendingDown, Minus } from "lucide-react"

export function SectorAnalysis() {
  const sectorData = [
    {
      name: "Technology",
      sentiment: 72,
      change: 2.4,
      volume: 2500000,
      topStocks: ["AAPL", "MSFT", "GOOGL"],
      prediction: "Bullish",
      confidence: 78,
    },
    {
      name: "Healthcare",
      sentiment: 58,
      change: -0.8,
      volume: 1800000,
      topStocks: ["JNJ", "PFE", "UNH"],
      prediction: "Neutral",
      confidence: 65,
    },
    {
      name: "Financial",
      sentiment: 45,
      change: -1.2,
      volume: 2100000,
      topStocks: ["JPM", "BAC", "WFC"],
      prediction: "Bearish",
      confidence: 71,
    },
    {
      name: "Energy",
      sentiment: 68,
      change: 3.1,
      volume: 1600000,
      topStocks: ["XOM", "CVX", "COP"],
      prediction: "Bullish",
      confidence: 69,
    },
    {
      name: "Consumer Goods",
      sentiment: 52,
      change: 0.3,
      volume: 1400000,
      topStocks: ["PG", "KO", "PEP"],
      prediction: "Neutral",
      confidence: 58,
    },
    {
      name: "Real Estate",
      sentiment: 41,
      change: -2.1,
      volume: 900000,
      topStocks: ["AMT", "PLD", "CCI"],
      prediction: "Bearish",
      confidence: 73,
    },
  ]

  const getSentimentColor = (sentiment: number) => {
    if (sentiment >= 60) return "text-green-600"
    if (sentiment >= 40) return "text-yellow-600"
    return "text-red-600"
  }

  const getSentimentIcon = (prediction: string) => {
    switch (prediction) {
      case "Bullish":
        return <TrendingUp className="h-4 w-4 text-green-500" />
      case "Bearish":
        return <TrendingDown className="h-4 w-4 text-red-500" />
      default:
        return <Minus className="h-4 w-4 text-yellow-500" />
    }
  }

  const getPredictionColor = (prediction: string) => {
    switch (prediction) {
      case "Bullish":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
      case "Bearish":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
      default:
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Sector Sentiment Overview</CardTitle>
          <CardDescription>Real-time sentiment analysis across major market sectors</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {sectorData.map((sector, index) => (
              <Card key={index} className="border-l-4 border-l-blue-500">
                <CardHeader className="pb-3">
                  <div className="flex justify-between items-start">
                    <CardTitle className="text-lg">{sector.name}</CardTitle>
                    {getSentimentIcon(sector.prediction)}
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm text-slate-600">Sentiment Score</span>
                      <span className={`font-bold ${getSentimentColor(sector.sentiment)}`}>{sector.sentiment}%</span>
                    </div>
                    <Progress value={sector.sentiment} className="h-2" />
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-sm text-slate-600">Price Change</span>
                    <span className={`font-medium ${sector.change >= 0 ? "text-green-600" : "text-red-600"}`}>
                      {sector.change >= 0 ? "+" : ""}
                      {sector.change}%
                    </span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-sm text-slate-600">Volume</span>
                    <span className="font-medium text-slate-900 dark:text-slate-100">
                      {(sector.volume / 1000000).toFixed(1)}M
                    </span>
                  </div>

                  <div className="space-y-2">
                    <span className="text-sm text-slate-600">Top Stocks</span>
                    <div className="flex gap-1">
                      {sector.topStocks.map((stock, i) => (
                        <Badge key={i} variant="outline" className="text-xs">
                          {stock}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div className="flex justify-between items-center pt-2 border-t">
                    <Badge className={getPredictionColor(sector.prediction)}>{sector.prediction}</Badge>
                    <span className="text-xs text-slate-500">{sector.confidence}% confidence</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Sector Correlation Matrix</CardTitle>
          <CardDescription>Sentiment correlation between different market sectors</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr>
                  <th className="text-left p-2"></th>
                  {sectorData.slice(0, 4).map((sector, i) => (
                    <th key={i} className="text-center p-2 font-medium">
                      {sector.name.slice(0, 4)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {sectorData.slice(0, 4).map((sector, i) => (
                  <tr key={i}>
                    <td className="p-2 font-medium">{sector.name.slice(0, 4)}</td>
                    {sectorData.slice(0, 4).map((_, j) => {
                      const correlation = i === j ? 1.0 : (0.3 + Math.random() * 0.4).toFixed(2)
                      const intensity = Number.parseFloat(correlation)
                      return (
                        <td key={j} className="text-center p-2">
                          <div
                            className="w-12 h-8 mx-auto rounded flex items-center justify-center text-xs font-medium"
                            style={{
                              backgroundColor: `rgba(59, 130, 246, ${intensity})`,
                              color: intensity > 0.6 ? "white" : "black",
                            }}
                          >
                            {correlation}
                          </div>
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
