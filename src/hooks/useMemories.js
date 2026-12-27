import { useContext } from 'react'
import { MemoryContext } from '../context/memoryContextInstance'

export function useMemories() {
  const context = useContext(MemoryContext)
  if (!context) {
    throw new Error('useMemories must be used within a MemoryProvider')
  }
  return context
}
