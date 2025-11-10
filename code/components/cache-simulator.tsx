"use client"

import { useState, useCallback } from "react"
import ConfigurationPanel from "./configuration-panel"
import CacheTableView from "./cache-table-view"
import StatisticsPanel from "./statistics-panel"
import MemoryAccessPanel from "./memory-access-panel"
import { useSimulation } from "@/hooks/use-simulation"

export default function CacheSimulator() {
  const [config, setConfig] = useState({
    mainMemorySize: 256,
    cacheSize: 64,
    blockSize: 4,
    mappingType: "direct" as const,
    replacementPolicy: "LRU" as const,
  })

  const simulation = useSimulation(config)

  const handleConfigChange = useCallback(
    (newConfig: typeof config) => {
      setConfig(newConfig)
      simulation.reset()
    },
    [simulation],
  )

  return (
    <div className="min-h-screen bg-slate-900 text-white p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <header className="mb-8">
          <h1 className="text-4xl font-bold mb-2">CPU Cache Simulator</h1>
          <p className="text-slate-400">
            Visualize how CPU caches work with different mapping and replacement strategies
          </p>
        </header>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          {/* Configuration */}
          <div className="lg:col-span-1">
            <ConfigurationPanel config={config} onChange={handleConfigChange} />
          </div>

          {/* Cache Table and Statistics */}
          <div className="lg:col-span-2 space-y-6">
            <CacheTableView cache={simulation.cache} lastAccess={simulation.lastAccess} />
            <StatisticsPanel stats={simulation.stats} />
          </div>
        </div>

        {/* Memory Access Panel */}
        <div>
          <MemoryAccessPanel simulation={simulation} memorySize={config.mainMemorySize} blockSize={config.blockSize} />
        </div>
      </div>
    </div>
  )
}
