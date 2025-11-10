"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"

interface ConfigurationPanelProps {
  config: {
    mainMemorySize: number
    cacheSize: number
    blockSize: number
    mappingType: "direct" | "fully-associative" | "set-associative"
    replacementPolicy: "FIFO" | "LRU" | "Random"
  }
  onChange: (config: any) => void
}

export default function ConfigurationPanel({ config, onChange }: ConfigurationPanelProps) {
  const [localConfig, setLocalConfig] = useState(config)

  const handleChange = (field: string, value: any) => {
    const newConfig = { ...localConfig, [field]: value }
    setLocalConfig(newConfig)
    onChange(newConfig)
  }

  const numCacheLines = Math.floor(localConfig.cacheSize / localConfig.blockSize)

  return (
    <Card className="bg-slate-800 border-slate-700 p-6 sticky top-6 max-h-[calc(100vh-80px)] overflow-y-auto">
      <h2 className="text-xl font-bold mb-6 text-blue-400">Configuration</h2>

      <div className="space-y-6">
        {/* Main Memory */}
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-2">
            Main Memory Size: {localConfig.mainMemorySize} bytes
          </label>
          <input
            type="range"
            min="64"
            max="1024"
            step="64"
            value={localConfig.mainMemorySize}
            onChange={(e) => handleChange("mainMemorySize", Number.parseInt(e.target.value))}
            className="w-full"
          />
          <p className="text-xs text-slate-500 mt-1">
            Blocks: {Math.floor(localConfig.mainMemorySize / localConfig.blockSize)}
          </p>
        </div>

        {/* Cache Size */}
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-2">
            Cache Size: {localConfig.cacheSize} bytes
          </label>
          <input
            type="range"
            min="8"
            max="256"
            step="8"
            value={localConfig.cacheSize}
            onChange={(e) => handleChange("cacheSize", Number.parseInt(e.target.value))}
            className="w-full"
          />
          <p className="text-xs text-slate-500 mt-1">Lines: {numCacheLines}</p>
        </div>

        {/* Block Size */}
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-2">
            Block Size: {localConfig.blockSize} bytes
          </label>
          <select
            value={localConfig.blockSize}
            onChange={(e) => handleChange("blockSize", Number.parseInt(e.target.value))}
            className="w-full bg-slate-700 border border-slate-600 rounded px-3 py-2 text-white"
          >
            <option value="1">1 byte</option>
            <option value="2">2 bytes</option>
            <option value="4">4 bytes</option>
            <option value="8">8 bytes</option>
            <option value="16">16 bytes</option>
          </select>
        </div>

        {/* Mapping Type */}
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-2">Mapping Type</label>
          <select
            value={localConfig.mappingType}
            onChange={(e) => handleChange("mappingType", e.target.value)}
            className="w-full bg-slate-700 border border-slate-600 rounded px-3 py-2 text-white"
          >
            <option value="direct">Direct Mapped</option>
            <option value="fully-associative">Fully Associative</option>
            <option value="set-associative">Set Associative (2-way)</option>
          </select>
        </div>

        {/* Replacement Policy */}
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-2">Replacement Policy</label>
          <select
            value={localConfig.replacementPolicy}
            onChange={(e) => handleChange("replacementPolicy", e.target.value)}
            className="w-full bg-slate-700 border border-slate-600 rounded px-3 py-2 text-white"
            disabled={localConfig.mappingType === "direct"}
          >
            <option value="FIFO">FIFO (First-In-First-Out)</option>
            <option value="LRU">LRU (Least Recently Used)</option>
            <option value="Random">Random</option>
          </select>
          {localConfig.mappingType === "direct" && (
            <p className="text-xs text-slate-500 mt-2">
              Direct mapping has no replacement policy (only one position per address)
            </p>
          )}
        </div>

        {/* Info Box */}
        <div className="bg-slate-700 border border-slate-600 rounded p-4 mt-6">
          <p className="text-xs text-slate-300">
            <strong>Cache Lines:</strong> {numCacheLines}
            <br />
            <strong>Address Bits:</strong> {Math.ceil(Math.log2(localConfig.mainMemorySize))}
          </p>
        </div>
      </div>
    </Card>
  )
}
