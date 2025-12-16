"use client"

interface StockPerformanceChartProps {
  timeframe: string
}

export function StockPerformanceChart({ timeframe }: StockPerformanceChartProps) {
  // Mock stock performance data
  const stockData = [
    { time: "09:00", price: 150.25, sentiment: 65, volume: 1200000 },
    { time: "10:00", price: 148.9, sentiment: 58, volume: 1450000 },
    { time: "11:00", price: 152.1, sentiment: 72, volume: 1680000 },
    { time: "12:00", price: 149.75, sentiment: 55, volume: 1320000 },
    { time: "13:00", price: 151.8, sentiment: 68, volume: 1590000 },
    { time: "14:00", price: 150.45, sentiment: 61, volume: 1420000 },
    { time: "15:00", price: 153.2, sentiment: 74, volume: 1750000 },
    { time: "16:00", price: 152.65, sentiment: 69, volume: 1650000 },
  ]

  const minPrice = Math.min(...stockData.map((d) => d.price))
  const maxPrice = Math.max(...stockData.map((d) => d.price))
  const priceRange = maxPrice - minPrice

  return (
    <div className="space-y-4">
      <div className="h-64 relative">
        <svg className="w-full h-full" viewBox="0 0 400 200">
          {/* Grid lines */}
          {[0, 1, 2, 3, 4].map((y) => (
            <line key={y} x1="40" y1={40 + y * 30} x2="380" y2={40 + y * 30} stroke="#e2e8f0" strokeWidth="1" />
          ))}

          {/* Price line */}
          <polyline
            fill="none"
            stroke="#3b82f6"
            strokeWidth="3"
            points={stockData
              .map((d, i) => {
                const normalizedPrice = ((d.price - minPrice) / priceRange) * 120
                return `${40 + i * 45},${160 - normalizedPrice}`
              })
              .join(" ")}
          />

          {/* Sentiment correlation bars */}
          {stockData.map((d, i) => {
            const barHeight = (d.sentiment / 100) * 20
            return (
              <rect
                key={i}
                x={35 + i * 45}
                y={170}
                width="10"
                height={barHeight}
                fill={d.sentiment > 60 ? "#10b981" : d.sentiment > 40 ? "#f59e0b" : "#ef4444"}
                opacity="0.6"
              />
            )
          })}

          {/* Data points */}
          {stockData.map((d, i) => {
            const normalizedPrice = ((d.price - minPrice) / priceRange) * 120
            return (
              <circle
                key={i}
                cx={40 + i * 45}
                cy={160 - normalizedPrice}
                r="4"
                fill="#3b82f6"
                stroke="white"
                strokeWidth="2"
              />
            )
          })}

          {/* Y-axis labels (prices) */}
          {[
            minPrice,
            minPrice + priceRange * 0.25,
            minPrice + priceRange * 0.5,
            minPrice + priceRange * 0.75,
            maxPrice,
          ].map((price, i) => (
            <text key={i} x="35" y={165 - i * 30} textAnchor="end" fontSize="10" fill="#64748b">
              ${price.toFixed(2)}
            </text>
          ))}

          {/* X-axis labels */}
          {stockData.map((d, i) => (
            <text key={i} x={40 + i * 45} y="200" textAnchor="middle" fontSize="10" fill="#64748b">
              {d.time}
            </text>
          ))}
        </svg>
      </div>

      <div className="grid grid-cols-3 gap-4 text-center">
        <div>
          <p className="text-sm text-slate-600">Current Price</p>
          <p className="text-lg font-bold text-blue-600">${stockData[stockData.length - 1].price.toFixed(2)}</p>
        </div>
        <div>
          <p className="text-sm text-slate-600">Day Change</p>
          <p className="text-lg font-bold text-green-600">
            +${(stockData[stockData.length - 1].price - stockData[0].price).toFixed(2)}
          </p>
        </div>
        <div>
          <p className="text-sm text-slate-600">Correlation</p>
          <p className="text-lg font-bold text-purple-600">0.73</p>
        </div>
      </div>
    </div>
  )
}
