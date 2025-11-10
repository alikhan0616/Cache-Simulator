"use client"

import { useEffect, useState } from "react"
import { Card } from "@/components/ui/card"

interface StatisticsPanelProps {
  stats: {
    totalAccesses: number
    hits: number
    misses: number
    hitRatio: number
  }
}

export default function StatisticsPanel({ stats }: StatisticsPanelProps) {
  const [prevStats, setPrevStats] = useState(stats)
  const [animatingKeys, setAnimatingKeys] = useState<Set<string>>(new Set())

  useEffect(() => {
    const changedKeys = new Set<string>()
    if (prevStats.totalAccesses !== stats.totalAccesses) changedKeys.add("total")
    if (prevStats.hits !== stats.hits) changedKeys.add("hits")
    if (prevStats.misses !== stats.misses) changedKeys.add("misses")
    if (Math.abs(prevStats.hitRatio - stats.hitRatio) > 0.01) changedKeys.add("ratio")

    if (changedKeys.size > 0) {
      setAnimatingKeys(changedKeys)
      setTimeout(() => setAnimatingKeys(new Set()), 300)
    }

    setPrevStats(stats)
  }, [stats, prevStats])

  const getStatClass = (key: string) => {
    return animatingKeys.has(key) ? "animate-scale-up" : ""
  }

  return (
    <Card className="bg-slate-800 border-slate-700 p-6">
      <h2 className="text-xl font-bold mb-4 text-blue-400">Statistics</h2>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-slate-700 rounded p-4 transition-all-smooth">
          <p className="text-slate-400 text-sm font-medium">Total Accesses</p>
          <p className={`text-2xl font-bold text-white mt-1 ${getStatClass("total")}`}>{stats.totalAccesses}</p>
        </div>

        <div className="bg-green-900 bg-opacity-30 rounded p-4 border border-green-700 transition-all-smooth">
          <p className="text-green-400 text-sm font-medium">Hits</p>
          <p className={`text-2xl font-bold text-green-300 mt-1 ${getStatClass("hits")}`}>{stats.hits}</p>
        </div>

        <div className="bg-red-900 bg-opacity-30 rounded p-4 border border-red-700 transition-all-smooth">
          <p className="text-red-400 text-sm font-medium">Misses</p>
          <p className={`text-2xl font-bold text-red-300 mt-1 ${getStatClass("misses")}`}>{stats.misses}</p>
        </div>

        <div className="bg-blue-900 bg-opacity-30 rounded p-4 border border-blue-700 transition-all-smooth">
          <p className="text-blue-400 text-sm font-medium">Hit Ratio</p>
          <p className={`text-2xl font-bold text-blue-300 mt-1 ${getStatClass("ratio")}`}>
            {(stats.hitRatio * 100).toFixed(1)}%
          </p>
        </div>
      </div>

      <div className="mt-6 pt-6 border-t border-slate-600">
        <h3 className="text-sm font-medium text-slate-300 mb-3">Cache Performance</h3>
        <div className="bg-slate-700 rounded-full h-4 overflow-hidden">
          <div
            className="bg-gradient-to-r from-blue-500 to-cyan-500 h-full transition-all-smooth rounded-full"
            style={{ width: `${Math.min(stats.hitRatio * 100, 100)}%` }}
          ></div>
        </div>
        <p className="text-xs text-slate-400 mt-2">
          {stats.totalAccesses === 0
            ? "No accesses yet"
            : `${stats.hits} hits out of ${stats.totalAccesses} total accesses`}
        </p>
      </div>
    </Card>
  )
}
