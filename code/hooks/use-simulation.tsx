"use client"

import { useState, useCallback } from "react"

interface CacheLine {
  index: number
  tag: number | null
  data: number | null
  valid: boolean
  lastUsed?: number
  fifoOrder?: number
}

interface SimulationConfig {
  mainMemorySize: number
  cacheSize: number
  blockSize: number
  mappingType: "direct" | "fully-associative" | "set-associative"
  replacementPolicy: "FIFO" | "LRU" | "Random"
}

export function useSimulation(config: SimulationConfig) {
  const [cache, setCache] = useState<CacheLine[]>([])
  const [stats, setStats] = useState({
    totalAccesses: 0,
    hits: 0,
    misses: 0,
    hitRatio: 0,
  })
  const [lastAccess, setLastAccess] = useState<{
    index: number
    isHit: boolean
  } | null>(null)
  const [accessHistory, setAccessHistory] = useState<Array<{ address: number; isHit: boolean; timestamp: number }>>([])

  const initializeCache = useCallback(() => {
    const numLines = Math.floor(config.cacheSize / config.blockSize)
    const newCache: CacheLine[] = Array.from({ length: numLines }, (_, i) => ({
      index: i,
      tag: null,
      data: null,
      valid: false,
      lastUsed: 0,
      fifoOrder: 0,
    }))
    setCache(newCache)
  }, [config.cacheSize, config.blockSize])

  const accessMemory = useCallback(
    (address: number) => {
      setCache((currentCache) => {
        if (currentCache.length === 0) {
          const numLines = Math.floor(config.cacheSize / config.blockSize)
          currentCache = Array.from({ length: numLines }, (_, i) => ({
            index: i,
            tag: null,
            data: null,
            valid: false,
            lastUsed: 0,
            fifoOrder: 0,
          }))
        }

        const offsetBits = Math.log2(config.blockSize)
        const numCacheLines = Math.floor(config.cacheSize / config.blockSize)
        const indexBits =
          config.mappingType === "direct"
            ? Math.log2(numCacheLines)
            : config.mappingType === "set-associative"
              ? Math.log2(numCacheLines / 2)
              : 0

        const offset = address & ((1 << offsetBits) - 1)
        const index = config.mappingType === "direct" ? (address >> offsetBits) & ((1 << indexBits) - 1) : 0
        const tag = address >> (offsetBits + indexBits)

        let lineIndex = -1
        let isHit = false

        if (config.mappingType === "direct") {
          const line = currentCache[index]
          if (line && line.valid && line.tag === tag) {
            lineIndex = index
            isHit = true
          } else {
            lineIndex = index
            isHit = false
          }
        } else if (config.mappingType === "fully-associative") {
          for (let i = 0; i < currentCache.length; i++) {
            if (currentCache[i].valid && currentCache[i].tag === tag) {
              lineIndex = i
              isHit = true
              break
            }
          }
          if (!isHit) {
            lineIndex = -1
          }
        } else {
          const setSize = 2
          const setIndex = index % (numCacheLines / setSize)
          const startLine = setIndex * setSize

          for (let i = startLine; i < startLine + setSize; i++) {
            if (currentCache[i].valid && currentCache[i].tag === tag) {
              lineIndex = i
              isHit = true
              break
            }
          }
          if (!isHit) {
            lineIndex = startLine
          }
        }

        const newCache = currentCache.map((line) => ({ ...line }))
        const timestamp = Date.now() + Math.random()

        if (isHit) {
          if (newCache[lineIndex]) {
            newCache[lineIndex].lastUsed = timestamp
          }
          setLastAccess({ index: lineIndex, isHit: true })
        } else {
          let targetLine = lineIndex

          if (lineIndex === -1) {
            if (config.mappingType === "fully-associative") {
              const emptyLine = newCache.findIndex((line) => !line.valid)
              if (emptyLine !== -1) {
                targetLine = emptyLine
              } else {
                if (config.replacementPolicy === "LRU") {
                  let lruLine = 0
                  let minTime = newCache[0].lastUsed || 0
                  for (let i = 1; i < newCache.length; i++) {
                    if ((newCache[i].lastUsed || 0) < minTime) {
                      minTime = newCache[i].lastUsed || 0
                      lruLine = i
                    }
                  }
                  targetLine = lruLine
                } else if (config.replacementPolicy === "FIFO") {
                  let fifoLine = 0
                  let minOrder = newCache[0].fifoOrder || 0
                  for (let i = 1; i < newCache.length; i++) {
                    if ((newCache[i].fifoOrder || 0) < minOrder) {
                      minOrder = newCache[i].fifoOrder || 0
                      fifoLine = i
                    }
                  }
                  targetLine = fifoLine
                } else {
                  targetLine = Math.floor(Math.random() * newCache.length)
                }
              }
            } else if (config.mappingType === "set-associative") {
              const setSize = 2
              const setIndex = index % (numCacheLines / setSize)
              const startLine = setIndex * setSize

              const emptyLine = newCache.findIndex(
                (line, i) => !line.valid && i >= startLine && i < startLine + setSize,
              )
              if (emptyLine !== -1) {
                targetLine = emptyLine
              } else {
                if (config.replacementPolicy === "LRU") {
                  targetLine =
                    (newCache[startLine].lastUsed || 0) < (newCache[startLine + 1].lastUsed || 0)
                      ? startLine
                      : startLine + 1
                } else {
                  targetLine = Math.random() < 0.5 ? startLine : startLine + 1
                }
              }
            }
          }

          if (newCache[targetLine]) {
            newCache[targetLine].tag = tag
            newCache[targetLine].data = address
            newCache[targetLine].valid = true
            newCache[targetLine].lastUsed = timestamp
            newCache[targetLine].fifoOrder = timestamp
          }
          setLastAccess({ index: targetLine, isHit: false })
        }

        setStats((currentStats) => {
          const newStats = {
            totalAccesses: currentStats.totalAccesses + 1,
            hits: currentStats.hits + (isHit ? 1 : 0),
            misses: currentStats.misses + (isHit ? 0 : 1),
            hitRatio: 0,
          }
          newStats.hitRatio = newStats.totalAccesses > 0 ? newStats.hits / newStats.totalAccesses : 0
          return newStats
        })

        setAccessHistory((currentHistory) => [...currentHistory, { address, isHit, timestamp: Date.now() }])

        return newCache
      })
    },
    [config],
  )

  const accessSequence = useCallback(
    (addresses: number[]) => {
      let currentIndex = 0

      const processNextAddress = () => {
        if (currentIndex < addresses.length) {
          accessMemory(addresses[currentIndex])
          currentIndex++
          setTimeout(processNextAddress, 10)
        }
      }

      processNextAddress()
    },
    [accessMemory],
  )

  const reset = useCallback(() => {
    initializeCache()
    setStats({ totalAccesses: 0, hits: 0, misses: 0, hitRatio: 0 })
    setLastAccess(null)
    setAccessHistory([])
  }, [initializeCache])

  if (cache.length === 0) {
    initializeCache()
  }

  return {
    cache,
    stats,
    lastAccess,
    accessHistory,
    accessMemory,
    accessSequence,
    reset,
  }
}
