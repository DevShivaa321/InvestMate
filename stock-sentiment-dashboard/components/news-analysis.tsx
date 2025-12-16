"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Search, ExternalLink, TrendingUp, TrendingDown, Minus } from "lucide-react"
import { useState } from "react"

export function NewsAnalysis() {
  const [searchQuery, setSearchQuery] = useState("")
  const [customText, setCustomText] = useState("")
  const [analyzedSentiment, setAnalyzedSentiment] = useState<{
    sentiment: string
    confidence: number
    keywords: string[]
  } | null>(null)

  const newsData = [
    {
      title: "Tech Giants Report Strong Q4 Earnings",
      source: "Financial Times",
      time: "2 hours ago",
      sentiment: "Bullish",
      confidence: 87,
      impact: "High",
      keywords: ["earnings", "growth", "revenue"],
      summary: "Major technology companies exceeded expectations with robust quarterly results.",
    },
    {
      title: "Federal Reserve Hints at Interest Rate Changes",
      source: "Reuters",
      time: "4 hours ago",
      sentiment: "Bearish",
      confidence: 72,
      impact: "High",
      keywords: ["fed", "rates", "policy"],
      summary: "Central bank signals potential monetary policy adjustments in upcoming meetings.",
    },
    {
      title: "Energy Sector Shows Mixed Performance",
      source: "Bloomberg",
      time: "6 hours ago",
      sentiment: "Neutral",
      confidence: 65,
      impact: "Medium",
      keywords: ["energy", "oil", "gas"],
      summary: "Oil and gas companies display varied results amid market volatility.",
    },
    {
      title: "Healthcare Innovation Drives Market Optimism",
      source: "Wall Street Journal",
      time: "8 hours ago",
      sentiment: "Bullish",
      confidence: 79,
      impact: "Medium",
      keywords: ["healthcare", "innovation", "biotech"],
      summary: "Breakthrough medical technologies boost investor confidence in healthcare sector.",
    },
    {
      title: "Supply Chain Disruptions Continue to Impact Manufacturing",
      source: "CNBC",
      time: "10 hours ago",
      sentiment: "Bearish",
      confidence: 68,
      impact: "Medium",
      keywords: ["supply chain", "manufacturing", "disruption"],
      summary: "Global supply chain issues persist, affecting manufacturing output and costs.",
    },
  ]

  const socialMediaData = [
    {
      platform: "Twitter",
      mentions: 15420,
      sentiment: "Bullish",
      trending: ["$AAPL", "$MSFT", "$TSLA"],
      engagement: 89,
    },
    {
      platform: "Reddit",
      mentions: 8930,
      sentiment: "Mixed",
      trending: ["$GME", "$AMC", "$NVDA"],
      engagement: 76,
    },
    {
      platform: "StockTwits",
      mentions: 12650,
      sentiment: "Bearish",
      trending: ["$SPY", "$QQQ", "$IWM"],
      engagement: 82,
    },
  ]

  const getSentimentIcon = (sentiment: string) => {
    switch (sentiment) {
      case "Bullish":
        return <TrendingUp className="h-4 w-4 text-green-500" />
      case "Bearish":
        return <TrendingDown className="h-4 w-4 text-red-500" />
      default:
        return <Minus className="h-4 w-4 text-yellow-500" />
    }
  }

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case "Bullish":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
      case "Bearish":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
      default:
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
    }
  }

  const analyzeCustomText = () => {
    if (!customText.trim()) return

    // Mock sentiment analysis
    const sentiments = ["Bullish", "Bearish", "Neutral"]
    const randomSentiment = sentiments[Math.floor(Math.random() * sentiments.length)]
    const confidence = Math.floor(Math.random() * 30) + 60
    const keywords = customText
      .toLowerCase()
      .split(" ")
      .filter((word) => word.length > 4)
      .slice(0, 3)

    setAnalyzedSentiment({
      sentiment: randomSentiment,
      confidence,
      keywords,
    })
  }

  return (
    <div className="space-y-6">
      {/* News Analysis */}
      <Card>
        <CardHeader>
          <CardTitle>Financial News Sentiment</CardTitle>
          <CardDescription>Real-time sentiment analysis of financial news using BERT and DistilBERT</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex gap-2">
              <Input
                placeholder="Search news articles..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1"
              />
              <Button variant="outline" size="icon">
                <Search className="h-4 w-4" />
              </Button>
            </div>

            <div className="space-y-3">
              {newsData
                .filter(
                  (news) =>
                    searchQuery === "" ||
                    news.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    news.keywords.some((keyword) => keyword.toLowerCase().includes(searchQuery.toLowerCase())),
                )
                .map((news, index) => (
                  <div key={index} className="border rounded-lg p-4 space-y-3">
                    <div className="flex justify-between items-start gap-3">
                      <div className="flex-1">
                        <h4 className="font-medium text-slate-900 dark:text-slate-100">{news.title}</h4>
                        <div className="flex items-center gap-2 text-sm text-slate-600 mt-1">
                          <span>{news.source}</span>
                          <span>•</span>
                          <span>{news.time}</span>
                        </div>
                      </div>
                      <Button variant="ghost" size="sm">
                        <ExternalLink className="h-4 w-4" />
                      </Button>
                    </div>

                    <p className="text-sm text-slate-700 dark:text-slate-300">{news.summary}</p>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-1">
                          {getSentimentIcon(news.sentiment)}
                          <Badge className={getSentimentColor(news.sentiment)}>{news.sentiment}</Badge>
                        </div>
                        <span className="text-sm text-slate-600">{news.confidence}% confidence</span>
                        <Badge variant="outline" className="text-xs">
                          {news.impact} Impact
                        </Badge>
                      </div>
                      <div className="flex gap-1">
                        {news.keywords.map((keyword, i) => (
                          <Badge key={i} variant="secondary" className="text-xs">
                            {keyword}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Social Media Analysis */}
      <Card>
        <CardHeader>
          <CardTitle>Social Media Sentiment</CardTitle>
          <CardDescription>Aggregated sentiment from social media platforms and forums</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {socialMediaData.map((platform, index) => (
              <Card key={index}>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg">{platform.platform}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm text-slate-600">Mentions</span>
                    <span className="font-medium">{platform.mentions.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-slate-600">Sentiment</span>
                    <Badge className={getSentimentColor(platform.sentiment)}>{platform.sentiment}</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-slate-600">Engagement</span>
                    <span className="font-medium">{platform.engagement}%</span>
                  </div>
                  <div className="space-y-2">
                    <span className="text-sm text-slate-600">Trending</span>
                    <div className="flex gap-1">
                      {platform.trending.map((ticker, i) => (
                        <Badge key={i} variant="outline" className="text-xs">
                          {ticker}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Custom Text Analysis */}
      <Card>
        <CardHeader>
          <CardTitle>Custom Text Analysis</CardTitle>
          <CardDescription>Analyze your own text for financial sentiment using our trained models</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Textarea
            placeholder="Enter financial text to analyze (news article, social media post, etc.)..."
            value={customText}
            onChange={(e) => setCustomText(e.target.value)}
            rows={4}
          />
          <Button onClick={analyzeCustomText} disabled={!customText.trim()}>
            Analyze Sentiment
          </Button>

          {analyzedSentiment && (
            <div className="border rounded-lg p-4 space-y-3">
              <h4 className="font-medium">Analysis Results</h4>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1">
                  {getSentimentIcon(analyzedSentiment.sentiment)}
                  <Badge className={getSentimentColor(analyzedSentiment.sentiment)}>
                    {analyzedSentiment.sentiment}
                  </Badge>
                </div>
                <span className="text-sm text-slate-600">{analyzedSentiment.confidence}% confidence</span>
              </div>
              <div className="space-y-2">
                <span className="text-sm text-slate-600">Key Terms</span>
                <div className="flex gap-1">
                  {analyzedSentiment.keywords.map((keyword, i) => (
                    <Badge key={i} variant="secondary" className="text-xs">
                      {keyword}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
