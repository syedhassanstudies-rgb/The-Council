import { useState, useRef, useCallback } from 'react'

export default function useSSE() {
  const [events, setEvents] = useState([])
  const [isRunning, setIsRunning] = useState(false)
  const readerRef = useRef(null)

  const runCouncil = useCallback(async (request, context = '') => {
    setEvents([])
    setIsRunning(true)

    try {
      const response = await fetch('http://localhost:8000/api/council/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ request, context })
      })

      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      readerRef.current = reader

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        const chunk = decoder.decode(value)
        const lines = chunk.split('\n')

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6).trim()
            if (data === '[DONE]') {
              setIsRunning(false)
              return
            }
            try {
              const event = JSON.parse(data)
              setEvents(prev => [...prev, event])
            } catch {
              // skip malformed lines
            }
          }
        }
      }
    } catch (err) {
      setEvents(prev => [...prev, {
        type: 'error',
        message: `Connection error: ${err.message}`
      }])
    } finally {
      setIsRunning(false)
    }
  }, [])

  const cancel = useCallback(() => {
    readerRef.current?.cancel()
    setIsRunning(false)
  }, [])

  return { events, isRunning, runCouncil, cancel }
}
