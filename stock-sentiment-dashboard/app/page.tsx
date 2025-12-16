"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { TrendingUp, Activity, Brain, Target, BarChart3, RefreshCw } from "lucide-react"
import { SentimentChart } from "@/components/sentiment-chart"
import { StockPerformanceChart } from "@/components/stock-performance-chart"
import { SectorAnalysis } from "@/components/sector-analysis"
import { PredictionMetrics } from "@/components/prediction-metrics"
import { NewsAnalysis } from "@/components/news-analysis"

export default function StockSentimentDashboard() {
  const [selectedTimeframe, setSelectedTimeframe] = useState("1D")
  const [isRefreshing, setIsRefreshing] = useState(false)

  const handleRefresh = () => {
    setIsRefreshing(true)
    setTimeout(() => setIsRefreshing(false), 2000)
  }

  const overallMetrics = {
    accuracy: 76,
    totalAnalyzed: 15420,
    bullishSentiment: 58,
    bearishSentiment: 42,
    marketPrediction: "Bullish",
    confidence: 73,
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <div className="container mx-auto p-6 space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">Stock Market Sentiment Analysis</h1>
            <p className="text-slate-600 dark:text-slate-400 mt-1">
              AI-powered sentiment analysis with BERT, DistilBERT & LSTM models
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Select value={selectedTimeframe} onValueChange={setSelectedTimeframe}>
              <SelectTrigger className="w-24">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1D">1D</SelectItem>
                <SelectItem value="1W">1W</SelectItem>
                <SelectItem value="1M">1M</SelectItem>
                <SelectItem value="3M">3M</SelectItem>
              </SelectContent>
            </Select>
            <Button onClick={handleRefresh} disabled={isRefreshing} variant="outline" size="sm">
              <RefreshCw className={`h-4 w-4 mr-2 ${isRefreshing ? "animate-spin" : ""}`} />
              Refresh
            </Button>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="border-l-4 border-l-green-500">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400">
                Prediction Accuracy
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <span className="text-2xl font-bold text-green-600">{overallMetrics.accuracy}%</span>
                <Target className="h-5 w-5 text-green-500" />
              </div>
              <p className="text-xs text-slate-500 mt-1">Next-day movement</p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-blue-500">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400">
                Data Points Analyzed
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <span className="text-2xl font-bold text-blue-600">
                  {overallMetrics.totalAnalyzed.toLocaleString()}
                </span>
                <Brain className="h-5 w-5 text-blue-500" />
              </div>
              <p className="text-xs text-slate-500 mt-1">News & social media</p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-purple-500">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400">Market Sentiment</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-2xl font-bold text-purple-600">{overallMetrics.marketPrediction}</span>
                  <TrendingUp className="h-5 w-5 text-green-500" />
                </div>
                <Activity className="h-5 w-5 text-purple-500" />
              </div>
              <p className="text-xs text-slate-500 mt-1">{overallMetrics.confidence}% confidence</p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-orange-500">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400">Sentiment Split</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-green-600">Bullish</span>
                  <span className="font-medium">{overallMetrics.bullishSentiment}%</span>
                </div>
                <Progress value={overallMetrics.bullishSentiment} className="h-2" />
                <div className="flex justify-between text-sm">
                  <span className="text-red-600">Bearish</span>
                  <span className="font-medium">{overallMetrics.bearishSentiment}%</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Dashboard */}
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="sentiment">Sentiment</TabsTrigger>
            <TabsTrigger value="sectors">Sectors</TabsTrigger>
            <TabsTrigger value="predictions">Predictions</TabsTrigger>
            <TabsTrigger value="news">News Analysis</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="h-5 w-5" />
                    Stock Performance vs Sentiment
                  </CardTitle>
                  <CardDescription>Real-time correlation between sentiment and stock prices</CardDescription>
                </CardHeader>
                <CardContent>
                  <StockPerformanceChart timeframe={selectedTimeframe} />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="h-5 w-5" />
                    Sentiment Trends
                  </CardTitle>
                  <CardDescription>Sentiment analysis over time using BERT & DistilBERT</CardDescription>
                </CardHeader>
                <CardContent>
                  <SentimentChart timeframe={selectedTimeframe} />
                </CardContent>
              </Card>
            </div>

            <PredictionMetrics />
          </TabsContent>

          <TabsContent value="sentiment">
            <SentimentChart timeframe={selectedTimeframe} detailed />
          </TabsContent>

          <TabsContent value="sectors">
            <SectorAnalysis />
          </TabsContent>

          <TabsContent value="predictions">
            <PredictionMetrics detailed />
          </TabsContent>

          <TabsContent value="news">
            <NewsAnalysis />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
