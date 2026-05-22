import { useState, useRef, useCallback } from 'react'
import { COUNCIL_RUN_URL } from '../config'

export default function useSSE() {
  const [events, setEvents] = useState([])
  const [isRunning, setIsRunning] = useState(false)
  const abortRef = useRef(null)

  const runCouncil = useCallback(async (request, context = '') => {
    setEvents([])
    setIsRunning(true)

    const controller = new AbortController()
    abortRef.current = controller

    let buffer = ''

    try {
      const response = await fetch(COUNCIL_RUN_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ request, context }),
        signal: controller.signal,
      })

      if (!response.ok) {
        const text = await response.text().catch(() => '')
        throw new Error(
          `API error ${response.status}${text ? `: ${text.slice(0, 200)}` : ''}`
        )
      }

      if (!response.body) {
        throw new Error('No response body from council API')
      }

      const reader = response.body.getReader()
      const decoder = new TextDecoder()

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n')
        buffer = lines.pop() || ''

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue
          const data = line.slice(6).trim()
          if (data === '[DONE]') {
            setIsRunning(false)
            return
          }
          try {
            const event = JSON.parse(data)
            setEvents(prev => [...prev, event])
          } catch {
            // wait for next chunk if JSON was split (should not happen with line buffer)
          }
        }
      }
    } catch (err) {
      if (err.name === 'AbortError') {
        setEvents(prev => [
          ...prev,
          { type: 'error', message: 'Council run cancelled.' },
        ])
      } else {
        setEvents(prev => [
          ...prev,
          {
            type: 'error',
            message: `Connection error: ${err.message}. Is the backend running on port 8000?`,
          },
        ])
      }
    } finally {
      abortRef.current = null
      setIsRunning(false)
    }
  }, [])

  const cancel = useCallback(() => {
    abortRef.current?.abort()
    setIsRunning(false)
  }, [])

  return { events, isRunning, runCouncil, cancel }
}
