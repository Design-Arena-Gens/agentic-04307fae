import { NextRequest } from 'next/server'
import { addClient, removeClient } from '@/lib/event-broadcaster'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  const encoder = new TextEncoder()

  const stream = new ReadableStream({
    start(controller) {
      addClient(controller)

      const sendEvent = (data: any) => {
        try {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(data)}\n\n`))
        } catch (err) {
          console.error('Error sending event:', err)
        }
      }

      sendEvent({ type: 'status', message: 'Connecting to WhatsApp...' })

      request.signal.addEventListener('abort', () => {
        removeClient(controller)
        try {
          controller.close()
        } catch (err) {
          // Already closed
        }
      })
    },
  })

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
    },
  })
}
