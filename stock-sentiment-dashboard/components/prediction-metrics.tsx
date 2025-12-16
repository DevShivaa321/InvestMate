"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Target, Brain } from "lucide-react"

interface PredictionMetricsProps {
  detailed?: boolean
}

export function PredictionMetrics({ detailed = false }: PredictionMetricsProps) {
  const modelPerformance = [
    {
      model: "BERT",
      accuracy: 78.2,
      precision: 76.8,
      recall: 79.1,
      f1Score: 77.9,
      processingTime: "2.3s",
    },
    {
      model: "DistilBERT",
      accuracy: 75.6,
      precision: 74.2,
      recall: 76.8,
      f1Score: 75.5,
      processingTime: "1.1s",
    },
    {
      model: "LSTM",
      accuracy: 72.4,
      precision: 71.8,
      recall: 73.2,
      f1Score: 72.5,
      processingTime: "0.8s",
    },
    {
      model: "Ensemble",
      accuracy: 81.3,
      precision: 80.1,
      recall: 82.4,
      f1Score: 81.2,
      processingTime: "4.2s",
    },
  ]

  const predictionHistory = [
    { date: "2024-01-15", predicted: "Bullish", actual: "Bullish", confidence: 78, correct: true },
    { date: "2024-01-14", predicted: "Bearish", actual: "Bearish", confidence: 82, correct: true },
    { date: "2024-01-13", predicted: "Bullish", actual: "Neutral", confidence: 65, correct: false },
    { date: "2024-01-12", predicted: "Neutral", actual: "Bullish", confidence: 58, correct: false },
    { date: "2024-01-11", predicted: "Bearish", actual: "Bearish", confidence: 74, correct: true },
    { date: "2024-01-10", predicted: "Bullish", actual: "Bullish", confidence: 86, correct: true },
  ]

  if (detailed) {
    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Brain className="h-5 w-5" />
              Model Performance Comparison
            </CardTitle>
            <CardDescription>Detailed metrics for each ML model in the ensemble</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-3">Model</th>
                    <th className="text-center p-3">Accuracy</th>
                    <th className="text-center p-3">Precision</th>
                    <th className="text-center p-3">Recall</th>
                    <th className="text-center p-3">F1-Score</th>
                    <th className="text-center p-3">Speed</th>
                  </tr>
                </thead>
                <tbody>
                  {modelPerformance.map((model, index) => (
                    <tr key={index} className="border-b">
                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          <Badge variant={model.model === "Ensemble" ? "default" : "outline"}>{model.model}</Badge>
                        </div>
                      </td>
                      <td className="text-center p-3">
                        <div className="space-y-1">
                          <div className="font-medium">{model.accuracy}%</div>
                          <Progress value={model.accuracy} className="h-1" />
                        </div>
                      </td>
                      <td className="text-center p-3">{model.precision}%</td>
                      <td className="text-center p-3">{model.recall}%</td>
                      <td className="text-center p-3">{model.f1Score}%</td>
                      <td className="text-center p-3 text-sm text-slate-600">{model.processingTime}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5" />
              Recent Predictions
            </CardTitle>
            <CardDescription>Historical prediction accuracy and confidence levels</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {predictionHistory.map((prediction, index) => (
                <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="text-sm text-slate-600">{prediction.date}</div>
                    <Badge variant={prediction.correct ? "default" : "destructive"} className="text-xs">
                      {prediction.correct ? "✓" : "✗"}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-sm">
                      <span className="text-slate-600">Predicted:</span>
                      <span className="ml-1 font-medium">{prediction.predicted}</span>
                    </div>
                    <div className="text-sm">
                      <span className="text-slate-600">Actual:</span>
                      <span className="ml-1 font-medium">{prediction.actual}</span>
                    </div>
                    <div className="text-sm text-slate-600">{prediction.confidence}% confidence</div>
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
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Target className="h-5 w-5" />
          Model Performance Summary
        </CardTitle>
        <CardDescription>Current ensemble model metrics and recent predictions</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">81.3%</div>
            <div className="text-sm text-slate-600">Ensemble Accuracy</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">80.1%</div>
            <div className="text-sm text-slate-600">Precision</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">82.4%</div>
            <div className="text-sm text-slate-600">Recall</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-orange-600">81.2%</div>
            <div className="text-sm text-slate-600">F1-Score</div>
          </div>
        </div>

        <div className="space-y-3">
          <h4 className="font-medium">Recent Predictions (Last 6 Days)</h4>
          <div className="flex gap-2">
            {predictionHistory.map((prediction, index) => (
              <div
                key={index}
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium ${
                  prediction.correct ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                }`}
                title={`${prediction.date}: ${prediction.predicted} (${prediction.confidence}% confidence)`}
              >
                {prediction.correct ? "✓" : "✗"}
              </div>
            ))}
          </div>
          <div className="text-sm text-slate-600">
            Accuracy: {Math.round((predictionHistory.filter((p) => p.correct).length / predictionHistory.length) * 100)}
            % over last 6 predictions
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
