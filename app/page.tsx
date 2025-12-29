'use client'

import { useState, useEffect } from 'react'

export default function Home() {
  const [qrCode, setQrCode] = useState<string>('')
  const [isConnected, setIsConnected] = useState(false)
  const [missedCalls, setMissedCalls] = useState<Array<{ number: string, name: string, time: string }>>([])
  const [status, setStatus] = useState<string>('Initializing...')
  const [customMessage, setCustomMessage] = useState('I missed your call. I will call you back soon.')

  useEffect(() => {
    const eventSource = new EventSource('/api/whatsapp/status')

    eventSource.onmessage = (event) => {
      const data = JSON.parse(event.data)

      if (data.type === 'qr') {
        setQrCode(data.qr)
        setStatus('Scan QR code with WhatsApp')
      } else if (data.type === 'ready') {
        setIsConnected(true)
        setStatus('Connected to WhatsApp')
        setQrCode('')
      } else if (data.type === 'status') {
        setStatus(data.message)
      } else if (data.type === 'missed_call') {
        setMissedCalls(prev => [{
          number: data.number,
          name: data.name,
          time: new Date().toLocaleTimeString()
        }, ...prev].slice(0, 10))
      }
    }

    eventSource.onerror = () => {
      setStatus('Connection lost. Refresh to reconnect.')
    }

    return () => eventSource.close()
  }, [])

  const updateMessage = async () => {
    await fetch('/api/whatsapp/message', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: customMessage })
    })
    alert('Message updated successfully!')
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-gray-800 mb-2">
              WhatsApp Auto-Reply Agent
            </h1>
            <p className="text-gray-600">
              Automatically reply to missed calls with a custom message
            </p>
          </div>

          <div className="mb-8">
            <div className={`p-4 rounded-lg ${isConnected ? 'bg-green-100' : 'bg-yellow-100'}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className={`w-3 h-3 rounded-full mr-3 ${isConnected ? 'bg-green-500' : 'bg-yellow-500'}`}></div>
                  <span className="font-medium text-gray-800">{status}</span>
                </div>
                {isConnected && (
                  <span className="text-green-600 font-semibold">Active</span>
                )}
              </div>
            </div>
          </div>

          {qrCode && (
            <div className="mb-8 text-center">
              <div className="bg-white p-6 rounded-xl border-2 border-gray-200 inline-block">
                <img src={qrCode} alt="QR Code" className="w-64 h-64 mx-auto" />
                <p className="mt-4 text-sm text-gray-600">
                  Open WhatsApp on your phone and scan this QR code
                </p>
              </div>
            </div>
          )}

          <div className="mb-8">
            <label className="block text-gray-700 font-semibold mb-2">
              Custom Reply Message
            </label>
            <textarea
              value={customMessage}
              onChange={(e) => setCustomMessage(e.target.value)}
              className="w-full p-4 border-2 border-gray-300 rounded-lg focus:border-green-500 focus:outline-none resize-none"
              rows={3}
              placeholder="Enter your auto-reply message..."
            />
            <button
              onClick={updateMessage}
              className="mt-3 bg-green-500 hover:bg-green-600 text-white font-semibold py-2 px-6 rounded-lg transition duration-200"
            >
              Update Message
            </button>
          </div>

          {missedCalls.length > 0 && (
            <div>
              <h2 className="text-2xl font-bold text-gray-800 mb-4">
                Recent Auto-Replies
              </h2>
              <div className="space-y-3">
                {missedCalls.map((call, index) => (
                  <div
                    key={index}
                    className="bg-gray-50 p-4 rounded-lg border border-gray-200"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-semibold text-gray-800">{call.name}</p>
                        <p className="text-sm text-gray-600">{call.number}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-gray-500">{call.time}</p>
                        <span className="inline-block mt-1 text-xs bg-green-100 text-green-800 px-2 py-1 rounded">
                          Message Sent
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {!isConnected && missedCalls.length === 0 && !qrCode && (
            <div className="text-center py-12 text-gray-500">
              <p>Waiting for WhatsApp connection...</p>
            </div>
          )}
        </div>

        <div className="mt-6 text-center text-gray-600 text-sm">
          <p>⚠️ Keep this page open for the agent to work</p>
          <p className="mt-2">Your WhatsApp session will remain active as long as the browser is open</p>
        </div>
      </div>
    </main>
  )
}
