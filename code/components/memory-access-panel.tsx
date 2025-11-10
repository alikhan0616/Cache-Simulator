"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"

interface MemoryAccessPanelProps {
  simulation: any
  memorySize: number
  blockSize: number
}

export default function MemoryAccessPanel({ simulation, memorySize, blockSize }: MemoryAccessPanelProps) {
  const [inputAddress, setInputAddress] = useState("")
  const [autoGenSequence, setAutoGenSequence] = useState(false)
  const [feedbackMessage, setFeedbackMessage] = useState("")
  const [feedbackType, setFeedbackType] = useState<"success" | "error" | null>(null)

  const handleAccessAddress = () => {
    const addr = Number.parseInt(inputAddress, 16)
    if (!isNaN(addr) && addr >= 0 && addr < memorySize) {
      simulation.accessMemory(addr)
      setInputAddress("")
      setFeedbackMessage(`Accessed 0x${addr.toString(16).toUpperCase()}`)
      setFeedbackType("success")

      setTimeout(() => setFeedbackMessage(""), 1500)
    } else {
      setFeedbackMessage("Invalid address range")
      setFeedbackType("error")
      setTimeout(() => setFeedbackMessage(""), 1500)
    }
  }

  const generateRandomSequence = () => {
    const addresses: number[] = []
    for (let i = 0; i < 10; i++) {
      addresses.push(Math.floor(Math.random() * (memorySize / blockSize)) * blockSize)
    }
    simulation.accessSequence(addresses)
    setFeedbackMessage("Generated 10 random accesses")
    setFeedbackType("success")
    setTimeout(() => setFeedbackMessage(""), 2000)
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleAccessAddress()
    }
  }

  return (
    <Card className="bg-slate-800 border-slate-700 p-6">
      <h2 className="text-xl font-bold mb-4 text-blue-400">Memory Access</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Manual Access */}
        <div>
          <h3 className="text-sm font-medium text-slate-300 mb-3">Manual Address Access</h3>
          <div className="flex gap-2 mb-3">
            <input
              type="text"
              placeholder="Enter hex address (e.g., 0x10)"
              value={inputAddress}
              onChange={(e) => setInputAddress(e.target.value)}
              onKeyPress={handleKeyPress}
              className="flex-1 bg-slate-700 border border-slate-600 rounded px-3 py-2 text-white placeholder-slate-500 transition-all-smooth focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
            <Button
              onClick={handleAccessAddress}
              className="bg-blue-600 hover:bg-blue-700 text-white transition-all-smooth"
            >
              Access
            </Button>
          </div>
          {feedbackMessage && (
            <div
              className={`mb-3 p-2 rounded text-sm animate-slide-in ${
                feedbackType === "success"
                  ? "bg-green-900 bg-opacity-30 text-green-300 border border-green-600"
                  : "bg-red-900 bg-opacity-30 text-red-300 border border-red-600"
              }`}
            >
              {feedbackMessage}
            </div>
          )}
          <Button
            onClick={() => simulation.reset()}
            variant="outline"
            className="w-full text-slate-300 border-slate-600 hover:bg-slate-700 transition-all-smooth"
          >
            Reset
          </Button>
        </div>

        {/* Auto Generate */}
        <div>
          <h3 className="text-sm font-medium text-slate-300 mb-3">Auto Generate Sequence</h3>
          <Button
            onClick={generateRandomSequence}
            className="w-full bg-green-600 hover:bg-green-700 text-white transition-all-smooth"
          >
            Generate 10 Random Accesses
          </Button>
          <p className="text-xs text-slate-500 mt-3">
            Generates random memory addresses within your configured memory size.
          </p>
        </div>
      </div>

      {/* Recent Accesses */}
      {simulation.accessHistory.length > 0 && (
        <div className="mt-6 border-t border-slate-600 pt-6">
          <h3 className="text-sm font-medium text-slate-300 mb-3">Access History</h3>
          <div className="bg-slate-700 rounded p-4 max-h-48 overflow-y-auto">
            <div className="space-y-2 text-sm font-mono">
              {simulation.accessHistory
                .slice()
                .reverse()
                .map(
                  (
                    entry: {
                      address: number
                      isHit: boolean
                      timestamp: number
                    },
                    idx: number,
                  ) => (
                    <div key={idx} className={`animate-slide-in ${entry.isHit ? "text-green-400" : "text-red-400"}`}>
                      <span>0x{entry.address.toString(16).toUpperCase()}</span>
                      <span className="ml-4 text-slate-400">{entry.isHit ? "✓ HIT" : "✗ MISS"}</span>
                    </div>
                  ),
                )}
            </div>
          </div>
        </div>
      )}
    </Card>
  )
}
