"use client"

import { useEffect, useState } from "react"
import { Card } from "@/components/ui/card"

interface CacheLine {
  index: number
  tag: number | null
  data: number | null
  valid: boolean
  lastUsed?: number
}

interface CacheTableViewProps {
  cache: CacheLine[]
  lastAccess?: { index: number; isHit: boolean }
}

export default function CacheTableView({ cache, lastAccess }: CacheTableViewProps) {
  const [highlightedLine, setHighlightedLine] = useState<number | null>(null)
  const [animationType, setAnimationType] = useState<"hit" | "miss" | null>(null)

  useEffect(() => {
    if (lastAccess) {
      setHighlightedLine(lastAccess.index)
      setAnimationType(lastAccess.isHit ? "hit" : "miss")

      const timer = setTimeout(() => {
        setHighlightedLine(null)
        setAnimationType(null)
      }, 600)

      return () => clearTimeout(timer)
    }
  }, [lastAccess])

  return (
    <Card className="bg-slate-800 border-slate-700 p-6">
      <h2 className="text-xl font-bold mb-4 text-blue-400">Cache Contents</h2>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-600">
              <th className="text-left py-3 px-4 text-slate-300">Line</th>
              <th className="text-left py-3 px-4 text-slate-300">Valid</th>
              <th className="text-left py-3 px-4 text-slate-300">Tag</th>
              <th className="text-left py-3 px-4 text-slate-300">Data</th>
              <th className="text-left py-3 px-4 text-slate-300">Status</th>
            </tr>
          </thead>
          <tbody>
            {cache.map((line) => {
              const isHighlighted = highlightedLine === line.index
              let rowClass = "bg-slate-700 bg-opacity-20 transition-all-smooth"

              if (isHighlighted && animationType === "hit") {
                rowClass = "bg-green-900 bg-opacity-30 border-l-4 border-l-green-400 animate-pulse-hit"
              } else if (isHighlighted && animationType === "miss") {
                rowClass = "bg-red-900 bg-opacity-30 border-l-4 border-l-red-400 animate-pulse-miss"
              } else if (line.valid) {
                rowClass = "bg-slate-700 bg-opacity-50 transition-all-smooth"
              }

              return (
                <tr key={line.index} className={`border-b border-slate-600 ${rowClass}`}>
                  <td className="py-3 px-4 font-mono text-slate-200">{line.index}</td>
                  <td className="py-3 px-4">
                    {line.valid ? (
                      <span className="text-green-400 font-bold">1</span>
                    ) : (
                      <span className="text-red-400">0</span>
                    )}
                  </td>
                  <td className="py-3 px-4 font-mono text-slate-300">
                    {line.tag !== null ? `0x${line.tag.toString(16)}` : "-"}
                  </td>
                  <td className="py-3 px-4 font-mono text-slate-300">
                    {line.data !== null ? `0x${line.data.toString(16)}` : "-"}
                  </td>
                  <td className="py-3 px-4">
                    {isHighlighted && animationType === "hit" && (
                      <span className="text-green-400 font-bold animate-scale-up">✓ HIT</span>
                    )}
                    {isHighlighted && animationType === "miss" && (
                      <span className="text-red-400 font-bold animate-scale-up">✗ MISS</span>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <div className="mt-6 pt-6 border-t border-slate-600 grid grid-cols-3 gap-4 text-xs">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded bg-green-500"></div>
          <span className="text-slate-400">Cache Hit</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded bg-red-500"></div>
          <span className="text-slate-400">Cache Miss</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded bg-slate-500"></div>
          <span className="text-slate-400">Empty Line</span>
        </div>
      </div>
    </Card>
  )
}
