'use client'

import React, { useState, useEffect, useRef, useCallback } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Switch } from '@/components/ui/switch'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Label } from '@/components/ui/label'
import { KnowledgeBaseUpload } from '@/components/KnowledgeBaseUpload'
import { cn } from '@/lib/utils'
import {
  FiPhone, FiPhoneOff, FiMic, FiMicOff, FiSearch, FiClock,
  FiCheckCircle, FiAlertTriangle, FiAlertCircle, FiActivity,
  FiUser, FiMail, FiHash, FiChevronDown, FiChevronRight,
  FiHome, FiList, FiTag, FiDatabase, FiSettings, FiBarChart2,
  FiTrendingUp, FiTrendingDown, FiPhoneCall, FiCircle
} from 'react-icons/fi'
import { HiOutlineTicket } from 'react-icons/hi'

// --- Constants ---
const AGENT_ID = '69a03964c6a798eabfb32b2b'
const RAG_ID = '69a03935f572c99c0ffb77fc'
const VOICE_API_URL = 'https://voice-sip.studio.lyzr.ai/session/start'

// --- TypeScript Interfaces ---
interface CallRecord {
  id: string
  customer_name: string
  customer_phone: string
  customer_email: string
  call_summary: string
  issue_category: string
  resolution_status: string
  severity: string
  sentiment: string
  ticket_id: string
  resolution_details: string
  duration: string
  timestamp: string
}

interface TranscriptEntry {
  role: 'agent' | 'user'
  text: string
  timestamp: string
}

// --- Mock Data ---
function generateMockCalls(): CallRecord[] {
  return [
    {
      id: 'CALL-001',
      customer_name: 'Margaret Thompson',
      customer_phone: '(555) 234-8901',
      customer_email: 'margaret.t@email.com',
      call_summary: 'Customer inquired about the availability of the Heritage Oak dining table set and delivery options for a rural address.',
      issue_category: 'product',
      resolution_status: 'resolved',
      severity: 'low',
      sentiment: 'positive',
      ticket_id: '',
      resolution_details: 'Confirmed product availability and provided estimated delivery timeline of 5-7 business days. Customer was satisfied with the options presented.',
      duration: '4:32',
      timestamp: '2026-02-26T09:15:00Z'
    },
    {
      id: 'CALL-002',
      customer_name: 'Robert Chen',
      customer_phone: '(555) 876-5432',
      customer_email: 'r.chen@email.com',
      call_summary: 'Customer reported a damaged marble countertop received in latest shipment. Visible crack across the surface. Requesting immediate replacement.',
      issue_category: 'complaint',
      resolution_status: 'escalated',
      severity: 'high',
      sentiment: 'frustrated',
      ticket_id: 'TKT-4521',
      resolution_details: 'Created HubSpot ticket for damage claim. Scheduled replacement delivery and initiated quality review with shipping partner.',
      duration: '8:15',
      timestamp: '2026-02-26T10:30:00Z'
    },
    {
      id: 'CALL-003',
      customer_name: 'Sarah Williams',
      customer_phone: '(555) 345-6789',
      customer_email: 'sarah.w@email.com',
      call_summary: 'Customer wanted to know about the warranty policy for the SmartHome thermostat system and requested installation guidance.',
      issue_category: 'product',
      resolution_status: 'resolved',
      severity: 'low',
      sentiment: 'positive',
      ticket_id: '',
      resolution_details: 'Provided detailed warranty information (2-year full coverage) and emailed the installation guide PDF. Customer expressed satisfaction.',
      duration: '3:48',
      timestamp: '2026-02-26T11:00:00Z'
    },
    {
      id: 'CALL-004',
      customer_name: 'James Patel',
      customer_phone: '(555) 654-3210',
      customer_email: 'j.patel@email.com',
      call_summary: 'Customer complained about delayed delivery of bathroom renovation kit. Order placed 3 weeks ago with no tracking update.',
      issue_category: 'complaint',
      resolution_status: 'escalated',
      severity: 'medium',
      sentiment: 'negative',
      ticket_id: 'TKT-4522',
      resolution_details: 'Escalated to logistics team. Created priority ticket in HubSpot. Offered 15% discount on next purchase as goodwill gesture.',
      duration: '6:20',
      timestamp: '2026-02-26T12:45:00Z'
    },
    {
      id: 'CALL-005',
      customer_name: 'Emily Rodriguez',
      customer_phone: '(555) 789-0123',
      customer_email: 'emily.r@email.com',
      call_summary: 'Customer provided positive feedback about the new premium paint collection and asked about bulk pricing for a commercial project.',
      issue_category: 'feedback',
      resolution_status: 'resolved',
      severity: 'low',
      sentiment: 'positive',
      ticket_id: '',
      resolution_details: 'Thanked customer for feedback. Transferred pricing request to commercial sales team with customer details for follow-up.',
      duration: '5:10',
      timestamp: '2026-02-26T13:30:00Z'
    },
    {
      id: 'CALL-006',
      customer_name: 'David Kim',
      customer_phone: '(555) 432-1098',
      customer_email: 'd.kim@email.com',
      call_summary: 'Customer reported a malfunctioning smart lock system on their front door. Lock fails to respond to app commands intermittently.',
      issue_category: 'service',
      resolution_status: 'escalated',
      severity: 'critical',
      sentiment: 'frustrated',
      ticket_id: 'TKT-4523',
      resolution_details: 'Created urgent HubSpot ticket. Scheduled emergency technician visit for same-day resolution. Provided temporary manual override instructions.',
      duration: '9:45',
      timestamp: '2026-02-26T14:15:00Z'
    },
    {
      id: 'CALL-007',
      customer_name: 'Lisa Anderson',
      customer_phone: '(555) 567-8901',
      customer_email: 'l.anderson@email.com',
      call_summary: 'Customer asked about return policy for an unused ceiling fan purchased two months ago. Wants to exchange for a different model.',
      issue_category: 'product',
      resolution_status: 'resolved',
      severity: 'low',
      sentiment: 'neutral',
      ticket_id: '',
      resolution_details: 'Explained 90-day return policy. Initiated exchange process and emailed return shipping label. New model will ship upon receipt.',
      duration: '4:05',
      timestamp: '2026-02-26T15:00:00Z'
    }
  ]
}

// --- Helpers ---
function getSeverityColor(severity: string): string {
  switch (severity?.toLowerCase()) {
    case 'low': return 'bg-blue-100 text-blue-800 border-blue-200'
    case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200'
    case 'high': return 'bg-orange-100 text-orange-800 border-orange-200'
    case 'critical': return 'bg-red-100 text-red-800 border-red-200'
    default: return 'bg-gray-100 text-gray-700 border-gray-200'
  }
}

function getStatusColor(status: string): string {
  switch (status?.toLowerCase()) {
    case 'resolved': return 'bg-green-100 text-green-800 border-green-200'
    case 'escalated': return 'bg-amber-100 text-amber-800 border-amber-200'
    case 'pending': return 'bg-gray-100 text-gray-600 border-gray-200'
    default: return 'bg-gray-100 text-gray-600 border-gray-200'
  }
}

function getSentimentColor(sentiment: string): string {
  switch (sentiment?.toLowerCase()) {
    case 'positive': return 'text-green-600'
    case 'neutral': return 'text-gray-500'
    case 'negative': return 'text-orange-600'
    case 'frustrated': return 'text-red-600'
    default: return 'text-gray-500'
  }
}

function getSentimentIcon(sentiment: string) {
  switch (sentiment?.toLowerCase()) {
    case 'positive': return <FiTrendingUp className="h-4 w-4" />
    case 'neutral': return <FiCircle className="h-4 w-4" />
    case 'negative': return <FiTrendingDown className="h-4 w-4" />
    case 'frustrated': return <FiAlertCircle className="h-4 w-4" />
    default: return <FiCircle className="h-4 w-4" />
  }
}

function formatTimestamp(ts: string): string {
  if (!ts) return ''
  try {
    const d = new Date(ts)
    return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
  } catch {
    return ts
  }
}

function formatDate(ts: string): string {
  if (!ts) return ''
  try {
    const d = new Date(ts)
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  } catch {
    return ts
  }
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part
  )
}

// --- ErrorBoundary ---
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm">Try again</button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// --- Voice Call Panel ---
function VoiceCallPanel({
  isOpen,
  onClose,
  onCallComplete
}: {
  isOpen: boolean
  onClose: () => void
  onCallComplete: (data: CallRecord) => void
}) {
  const [callStatus, setCallStatus] = useState<'idle' | 'connecting' | 'connected' | 'ended' | 'error'>('idle')
  const [isMuted, setIsMuted] = useState(false)
  const [callDuration, setCallDuration] = useState(0)
  const [transcript, setTranscript] = useState<TranscriptEntry[]>([])
  const [statusMessage, setStatusMessage] = useState('')
  const [audioLevel, setAudioLevel] = useState(0)

  const wsRef = useRef<WebSocket | null>(null)
  const audioContextRef = useRef<AudioContext | null>(null)
  const mediaStreamRef = useRef<MediaStream | null>(null)
  const processorRef = useRef<ScriptProcessorNode | null>(null)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const isMutedRef = useRef(false)
  const nextPlayTimeRef = useRef(0)
  const sampleRateRef = useRef(24000)
  const transcriptEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    isMutedRef.current = isMuted
  }, [isMuted])

  useEffect(() => {
    if (transcriptEndRef.current) {
      transcriptEndRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [transcript])

  useEffect(() => {
    return () => {
      cleanupCall()
    }
  }, [])

  const cleanupCall = useCallback(() => {
    if (wsRef.current) {
      wsRef.current.close()
      wsRef.current = null
    }
    if (processorRef.current) {
      processorRef.current.disconnect()
      processorRef.current = null
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach(track => track.stop())
      mediaStreamRef.current = null
    }
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      audioContextRef.current.close()
      audioContextRef.current = null
    }
    if (timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
    nextPlayTimeRef.current = 0
  }, [])

  const startCall = async () => {
    setCallStatus('connecting')
    setStatusMessage('Initiating voice connection...')
    setTranscript([])
    setCallDuration(0)

    try {
      const res = await fetch(VOICE_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ agentId: AGENT_ID })
      })

      if (!res.ok) {
        throw new Error(`Session start failed: ${res.status}`)
      }

      const data = await res.json()
      const wsUrl = data?.wsUrl
      const sampleRate = data?.audioConfig?.sampleRate ?? 24000
      sampleRateRef.current = sampleRate

      if (!wsUrl) {
        throw new Error('No WebSocket URL received from server')
      }

      setStatusMessage('Connecting to voice agent...')

      const ws = new WebSocket(wsUrl)
      wsRef.current = ws

      ws.onopen = async () => {
        setCallStatus('connected')
        setStatusMessage('Connected - speak to begin')

        timerRef.current = setInterval(() => {
          setCallDuration(prev => prev + 1)
        }, 1000)

        try {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
          mediaStreamRef.current = stream

          const audioContext = new AudioContext({ sampleRate })
          audioContextRef.current = audioContext

          const source = audioContext.createMediaStreamSource(stream)
          const processor = audioContext.createScriptProcessor(4096, 1, 1)
          processorRef.current = processor

          const silentGain = audioContext.createGain()
          silentGain.gain.value = 0
          silentGain.connect(audioContext.destination)

          source.connect(processor)
          processor.connect(silentGain)

          processor.onaudioprocess = (e) => {
            if (isMutedRef.current) return

            const inputData = e.inputBuffer.getChannelData(0)

            let sum = 0
            for (let i = 0; i < inputData.length; i++) {
              sum += inputData[i] * inputData[i]
            }
            const rms = Math.sqrt(sum / inputData.length)
            setAudioLevel(Math.min(rms * 5, 1))

            const pcm16 = new Int16Array(inputData.length)
            for (let i = 0; i < inputData.length; i++) {
              const s = Math.max(-1, Math.min(1, inputData[i]))
              pcm16[i] = s < 0 ? s * 0x8000 : s * 0x7FFF
            }

            const bytes = new Uint8Array(pcm16.buffer)
            let binary = ''
            for (let i = 0; i < bytes.length; i++) {
              binary += String.fromCharCode(bytes[i])
            }
            const base64 = btoa(binary)

            if (wsRef.current?.readyState === WebSocket.OPEN) {
              wsRef.current.send(JSON.stringify({
                type: 'audio',
                audio: base64,
                sampleRate: sampleRateRef.current
              }))
            }
          }
        } catch (micErr) {
          setStatusMessage('Microphone access denied')
          setCallStatus('error')
        }
      }

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data)

          if (msg.type === 'audio' && msg.audio) {
            playAudioChunk(msg.audio)
          } else if (msg.type === 'transcript') {
            const now = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
            setTranscript(prev => [...prev, {
              role: msg.role === 'user' ? 'user' : 'agent',
              text: msg.text || msg.content || '',
              timestamp: now
            }])
          } else if (msg.type === 'thinking') {
            setStatusMessage('Agent is thinking...')
          } else if (msg.type === 'clear') {
            nextPlayTimeRef.current = 0
          } else if (msg.type === 'error') {
            setStatusMessage(`Error: ${msg.message || 'Unknown error'}`)
          }
        } catch {
          // ignore parse errors
        }
      }

      ws.onerror = () => {
        setStatusMessage('Connection error occurred')
        setCallStatus('error')
      }

      ws.onclose = () => {
        if (callStatus !== 'ended') {
          setCallStatus('ended')
          setStatusMessage('Call ended')
        }
      }

    } catch (err) {
      setStatusMessage(err instanceof Error ? err.message : 'Failed to start call')
      setCallStatus('error')
    }
  }

  const playAudioChunk = (base64Audio: string) => {
    if (!audioContextRef.current) return

    try {
      const binaryString = atob(base64Audio)
      const bytes = new Uint8Array(binaryString.length)
      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i)
      }

      const pcm16 = new Int16Array(bytes.buffer)
      const float32 = new Float32Array(pcm16.length)
      for (let i = 0; i < pcm16.length; i++) {
        float32[i] = pcm16[i] / (pcm16[i] < 0 ? 0x8000 : 0x7FFF)
      }

      const ctx = audioContextRef.current
      const audioBuffer = ctx.createBuffer(1, float32.length, sampleRateRef.current)
      audioBuffer.getChannelData(0).set(float32)

      const sourceNode = ctx.createBufferSource()
      sourceNode.buffer = audioBuffer
      sourceNode.connect(ctx.destination)

      const now = ctx.currentTime
      const startTime = Math.max(now, nextPlayTimeRef.current)
      sourceNode.start(startTime)
      nextPlayTimeRef.current = startTime + audioBuffer.duration
    } catch {
      // ignore audio decode errors
    }
  }

  const endCall = () => {
    setCallStatus('ended')
    setStatusMessage('Call ended')
    cleanupCall()
    nextPlayTimeRef.current = 0

    const callData: CallRecord = {
      id: `CALL-${Date.now().toString(36).toUpperCase()}`,
      customer_name: 'Voice Call Customer',
      customer_phone: '',
      customer_email: '',
      call_summary: Array.isArray(transcript) && transcript.length > 0
        ? transcript.map(t => t.text).join(' ').slice(0, 200) + '...'
        : 'Voice call completed',
      issue_category: 'service',
      resolution_status: 'pending',
      severity: 'medium',
      sentiment: 'neutral',
      ticket_id: '',
      resolution_details: 'Call completed. Review transcript for details.',
      duration: formatCallDuration(callDuration),
      timestamp: new Date().toISOString()
    }
    onCallComplete(callData)
  }

  const handleClose = () => {
    if (callStatus === 'connected' || callStatus === 'connecting') {
      endCall()
    }
    setCallStatus('idle')
    setTranscript([])
    setCallDuration(0)
    setStatusMessage('')
    onClose()
  }

  const formatCallDuration = (seconds: number): string => {
    const m = Math.floor(seconds / 60)
    const s = seconds % 60
    return `${m}:${s.toString().padStart(2, '0')}`
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => { if (!open) handleClose() }}>
      <DialogContent className="sm:max-w-lg bg-card border-border">
        <DialogHeader>
          <DialogTitle className="font-serif text-xl flex items-center gap-2">
            <FiPhoneCall className="h-5 w-5 text-primary" />
            Voice Support Call
          </DialogTitle>
          <DialogDescription>
            {callStatus === 'idle' ? 'Ready to start a voice call with the HomeMate support agent' : statusMessage}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Status */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className={cn('h-3 w-3 rounded-full', callStatus === 'connected' ? 'bg-green-500 animate-pulse' : callStatus === 'connecting' ? 'bg-yellow-500 animate-pulse' : callStatus === 'error' ? 'bg-red-500' : 'bg-gray-400')} />
              <span className="text-sm font-medium capitalize">{callStatus}</span>
            </div>
            {callStatus === 'connected' && (
              <span className="text-sm text-muted-foreground font-mono">{formatCallDuration(callDuration)}</span>
            )}
          </div>

          {/* Audio Level Indicator */}
          {callStatus === 'connected' && (
            <div className="flex items-center gap-2">
              <FiActivity className="h-4 w-4 text-muted-foreground" />
              <div className="flex-1 h-2 bg-secondary rounded-full overflow-hidden">
                <div className="h-full bg-primary rounded-full transition-all duration-75" style={{ width: `${Math.max(audioLevel * 100, 2)}%` }} />
              </div>
            </div>
          )}

          {/* Transcript */}
          {Array.isArray(transcript) && transcript.length > 0 && (
            <ScrollArea className="h-48 rounded-md border border-border/50 bg-background p-3">
              <div className="space-y-3">
                {transcript.map((entry, idx) => (
                  <div key={idx} className={cn('flex flex-col', entry.role === 'user' ? 'items-end' : 'items-start')}>
                    <span className="text-[10px] text-muted-foreground mb-0.5">{entry.role === 'user' ? 'You' : 'Agent'} - {entry.timestamp}</span>
                    <div className={cn('max-w-[85%] rounded-lg px-3 py-2 text-sm', entry.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground')}>
                      {entry.text}
                    </div>
                  </div>
                ))}
                <div ref={transcriptEndRef} />
              </div>
            </ScrollArea>
          )}

          {/* Call ended - no transcript */}
          {callStatus === 'ended' && Array.isArray(transcript) && transcript.length === 0 && (
            <div className="text-center py-4 text-sm text-muted-foreground">
              Call completed. No transcript was captured during this session.
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex items-center justify-center gap-3 pt-2">
            {callStatus === 'idle' && (
              <Button onClick={startCall} className="gap-2 bg-green-600 hover:bg-green-700 text-white">
                <FiPhone className="h-4 w-4" />
                Start Call
              </Button>
            )}

            {callStatus === 'connecting' && (
              <Button disabled className="gap-2">
                <FiActivity className="h-4 w-4 animate-spin" />
                Connecting...
              </Button>
            )}

            {callStatus === 'connected' && (
              <>
                <Button variant={isMuted ? 'destructive' : 'secondary'} size="icon" onClick={() => setIsMuted(!isMuted)} className="h-12 w-12 rounded-full">
                  {isMuted ? <FiMicOff className="h-5 w-5" /> : <FiMic className="h-5 w-5" />}
                </Button>
                <Button variant="destructive" size="icon" onClick={endCall} className="h-14 w-14 rounded-full">
                  <FiPhoneOff className="h-6 w-6" />
                </Button>
              </>
            )}

            {(callStatus === 'ended' || callStatus === 'error') && (
              <div className="flex gap-3">
                <Button onClick={() => { setCallStatus('idle'); setTranscript([]); setCallDuration(0); setStatusMessage(''); }} variant="outline" className="gap-2">
                  <FiPhone className="h-4 w-4" />
                  New Call
                </Button>
                <Button onClick={handleClose} variant="secondary">
                  Close
                </Button>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

// --- Stat Card ---
function StatCard({ title, value, icon, trend, trendLabel }: {
  title: string
  value: string | number
  icon: React.ReactNode
  trend?: 'up' | 'down' | 'neutral'
  trendLabel?: string
}) {
  return (
    <Card className="bg-card border-border/50 shadow-sm hover:shadow-md transition-shadow duration-200">
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-sans text-muted-foreground uppercase tracking-wide">{title}</p>
            <p className="text-2xl font-serif font-semibold mt-1">{value}</p>
            {trendLabel && (
              <div className="flex items-center gap-1 mt-1">
                {trend === 'up' && <FiTrendingUp className="h-3 w-3 text-green-600" />}
                {trend === 'down' && <FiTrendingDown className="h-3 w-3 text-red-600" />}
                <span className={cn('text-[11px] font-sans', trend === 'up' ? 'text-green-600' : trend === 'down' ? 'text-red-600' : 'text-muted-foreground')}>{trendLabel}</span>
              </div>
            )}
          </div>
          <div className="p-2.5 rounded-lg bg-primary/10 text-primary">{icon}</div>
        </div>
      </CardContent>
    </Card>
  )
}

// --- Call Detail Modal ---
function CallDetailModal({ call, isOpen, onClose }: { call: CallRecord | null; isOpen: boolean; onClose: () => void }) {
  if (!call) return null

  return (
    <Dialog open={isOpen} onOpenChange={(open) => { if (!open) onClose() }}>
      <DialogContent className="sm:max-w-2xl bg-card border-border max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-serif text-xl">Call Details - {call?.id ?? 'Unknown'}</DialogTitle>
          <DialogDescription>{formatDate(call?.timestamp ?? '')} at {formatTimestamp(call?.timestamp ?? '')}</DialogDescription>
        </DialogHeader>

        <div className="space-y-5">
          {/* Customer Info */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="flex items-center gap-2 text-sm">
              <FiUser className="h-4 w-4 text-muted-foreground" />
              <span className="font-medium">{call?.customer_name ?? 'Unknown'}</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <FiPhone className="h-4 w-4 text-muted-foreground" />
              <span>{call?.customer_phone ?? 'N/A'}</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <FiMail className="h-4 w-4 text-muted-foreground" />
              <span>{call?.customer_email ?? 'N/A'}</span>
            </div>
          </div>

          <Separator />

          {/* Status Badges */}
          <div className="flex flex-wrap gap-2">
            <Badge className={cn('border', getStatusColor(call?.resolution_status ?? ''))}>{call?.resolution_status ?? 'Unknown'}</Badge>
            <Badge className={cn('border', getSeverityColor(call?.severity ?? ''))}>{call?.severity ?? 'Unknown'} severity</Badge>
            <div className={cn('flex items-center gap-1 text-sm', getSentimentColor(call?.sentiment ?? ''))}>
              {getSentimentIcon(call?.sentiment ?? '')}
              <span className="capitalize">{call?.sentiment ?? 'Unknown'}</span>
            </div>
            <Badge variant="outline" className="border-border">
              <FiTag className="h-3 w-3 mr-1" />
              {call?.issue_category ?? 'Unknown'}
            </Badge>
            <Badge variant="outline" className="border-border">
              <FiClock className="h-3 w-3 mr-1" />
              {call?.duration ?? 'N/A'}
            </Badge>
          </div>

          <Separator />

          {/* Summary */}
          <div>
            <h4 className="text-sm font-semibold font-serif mb-2">Call Summary</h4>
            <div className="text-sm text-muted-foreground bg-background rounded-lg p-3 border border-border/30">
              {renderMarkdown(call?.call_summary ?? '')}
            </div>
          </div>

          {/* Resolution */}
          <div>
            <h4 className="text-sm font-semibold font-serif mb-2">Resolution Details</h4>
            <div className="text-sm text-muted-foreground bg-background rounded-lg p-3 border border-border/30">
              {renderMarkdown(call?.resolution_details ?? '')}
            </div>
          </div>

          {/* Ticket */}
          {call?.ticket_id && (
            <div className="flex items-center gap-2 p-3 bg-amber-50 border border-amber-200 rounded-lg">
              <HiOutlineTicket className="h-4 w-4 text-amber-600" />
              <span className="text-sm font-medium text-amber-800">HubSpot Ticket: {call.ticket_id}</span>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}

// --- Main Page ---
export default function Page() {
  // State
  const [activeScreen, setActiveScreen] = useState<'dashboard' | 'history' | 'tickets'>('dashboard')
  const [sampleDataOn, setSampleDataOn] = useState(false)
  const [calls, setCalls] = useState<CallRecord[]>([])
  const [isCallActive, setIsCallActive] = useState(false)
  const [selectedCall, setSelectedCall] = useState<CallRecord | null>(null)
  const [isDetailOpen, setIsDetailOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [severityFilter, setSeverityFilter] = useState('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [sentimentFilter, setSentimentFilter] = useState('all')
  const [kbOpen, setKbOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [agentActive, setAgentActive] = useState(true)

  // Load sample data
  useEffect(() => {
    if (sampleDataOn) {
      setCalls(generateMockCalls())
    } else {
      setCalls([])
    }
  }, [sampleDataOn])

  // Computed stats
  const totalCalls = calls.length
  const resolvedCalls = Array.isArray(calls) ? calls.filter(c => c?.resolution_status?.toLowerCase() === 'resolved').length : 0
  const escalatedCalls = Array.isArray(calls) ? calls.filter(c => c?.resolution_status?.toLowerCase() === 'escalated').length : 0
  const avgDuration = Array.isArray(calls) && calls.length > 0
    ? (() => {
        const totalMinutes = calls.reduce((sum, c) => {
          const parts = (c?.duration ?? '0:00').split(':')
          return sum + (parseInt(parts[0] ?? '0') * 60) + parseInt(parts[1] ?? '0')
        }, 0)
        const avg = totalMinutes / calls.length
        return `${Math.floor(avg / 60)}:${Math.round(avg % 60).toString().padStart(2, '0')}`
      })()
    : '0:00'

  // Filter logic for Call History
  const filteredHistoryCalls = Array.isArray(calls) ? calls.filter(c => {
    if (statusFilter !== 'all' && c?.resolution_status?.toLowerCase() !== statusFilter) return false
    if (searchQuery) {
      const q = searchQuery.toLowerCase()
      if (!(c?.customer_name?.toLowerCase()?.includes(q) || c?.customer_phone?.includes(q) || c?.call_summary?.toLowerCase()?.includes(q))) return false
    }
    return true
  }) : []

  // Filter logic for Tickets
  const ticketCalls = Array.isArray(calls) ? calls.filter(c => c?.ticket_id) : []
  const filteredTickets = ticketCalls.filter(c => {
    if (severityFilter !== 'all' && c?.severity?.toLowerCase() !== severityFilter) return false
    if (categoryFilter !== 'all' && c?.issue_category?.toLowerCase() !== categoryFilter) return false
    if (sentimentFilter !== 'all' && c?.sentiment?.toLowerCase() !== sentimentFilter) return false
    return true
  })

  // Severity distribution
  const severityDistribution = Array.isArray(calls) ? {
    low: calls.filter(c => c?.severity?.toLowerCase() === 'low').length,
    medium: calls.filter(c => c?.severity?.toLowerCase() === 'medium').length,
    high: calls.filter(c => c?.severity?.toLowerCase() === 'high').length,
    critical: calls.filter(c => c?.severity?.toLowerCase() === 'critical').length,
  } : { low: 0, medium: 0, high: 0, critical: 0 }

  const handleCallComplete = (data: CallRecord) => {
    setCalls(prev => [data, ...prev])
  }

  const openDetail = (call: CallRecord) => {
    setSelectedCall(call)
    setIsDetailOpen(true)
  }

  const navItems = [
    { key: 'dashboard' as const, label: 'Dashboard', icon: <FiHome className="h-5 w-5" /> },
    { key: 'history' as const, label: 'Call History', icon: <FiList className="h-5 w-5" /> },
    { key: 'tickets' as const, label: 'Tickets', icon: <HiOutlineTicket className="h-5 w-5" /> },
  ]

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-background text-foreground flex">
        {/* Sidebar */}
        <aside className={cn('flex flex-col border-r border-border/50 bg-card transition-all duration-300 shrink-0', sidebarCollapsed ? 'w-16' : 'w-60')}>
          {/* Logo */}
          <div className="p-4 border-b border-border/30">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-lg bg-primary flex items-center justify-center shrink-0">
                <FiHome className="h-5 w-5 text-primary-foreground" />
              </div>
              {!sidebarCollapsed && (
                <div>
                  <h1 className="font-serif text-lg font-semibold leading-tight">HomeMate</h1>
                  <p className="text-[10px] font-sans text-muted-foreground uppercase tracking-wider">Voice Support</p>
                </div>
              )}
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-3 space-y-1">
            {navItems.map(item => (
              <button
                key={item.key}
                onClick={() => setActiveScreen(item.key)}
                className={cn('w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-sans transition-colors', activeScreen === item.key ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-secondary hover:text-foreground')}
              >
                {item.icon}
                {!sidebarCollapsed && <span>{item.label}</span>}
              </button>
            ))}
          </nav>

          {/* KB toggle */}
          <div className="p-3 border-t border-border/30">
            <Collapsible open={kbOpen} onOpenChange={setKbOpen}>
              <CollapsibleTrigger asChild>
                <button className={cn('w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-sans text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors')}>
                  <FiDatabase className="h-5 w-5" />
                  {!sidebarCollapsed && (
                    <>
                      <span className="flex-1 text-left">Knowledge Base</span>
                      {kbOpen ? <FiChevronDown className="h-4 w-4" /> : <FiChevronRight className="h-4 w-4" />}
                    </>
                  )}
                </button>
              </CollapsibleTrigger>
              {!sidebarCollapsed && (
                <CollapsibleContent className="mt-2 px-1">
                  <KnowledgeBaseUpload ragId={RAG_ID} />
                </CollapsibleContent>
              )}
            </Collapsible>
          </div>

          {/* Collapse toggle */}
          <div className="p-3 border-t border-border/30">
            <button
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-sans text-muted-foreground hover:bg-secondary transition-colors"
            >
              <FiSettings className="h-5 w-5" />
              {!sidebarCollapsed && <span>Collapse</span>}
            </button>
          </div>

          {/* Agent Info */}
          <div className="p-3 border-t border-border/30 space-y-2">
            <div className="flex items-center gap-2 px-2">
              <span className={cn('h-2.5 w-2.5 rounded-full shrink-0', agentActive ? 'bg-green-500' : 'bg-gray-400')} />
              {!sidebarCollapsed && <span className="text-[11px] font-sans text-muted-foreground">Voice Agent {agentActive ? 'Active' : 'Inactive'}</span>}
            </div>
            {!sidebarCollapsed && (
              <div className="px-2 text-[10px] font-sans text-muted-foreground/70 space-y-0.5">
                <p>ID: {AGENT_ID.slice(0, 12)}...</p>
                <p>Model: GPT-4.1</p>
                <p>Tools: HubSpot</p>
              </div>
            )}
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 flex flex-col min-h-screen overflow-hidden">
          {/* Top Bar */}
          <header className="h-14 border-b border-border/30 bg-card px-6 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3">
              <h2 className="font-serif text-lg font-semibold capitalize">{activeScreen === 'history' ? 'Call History' : activeScreen}</h2>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Label htmlFor="sample-toggle" className="text-xs font-sans text-muted-foreground">Sample Data</Label>
                <Switch id="sample-toggle" checked={sampleDataOn} onCheckedChange={setSampleDataOn} />
              </div>
              <Button onClick={() => setIsCallActive(true)} className="gap-2 bg-primary hover:bg-primary/90">
                <FiPhone className="h-4 w-4" />
                Start Voice Call
              </Button>
            </div>
          </header>

          {/* Content Area */}
          <div className="flex-1 overflow-y-auto p-6">
            {/* ---- DASHBOARD ---- */}
            {activeScreen === 'dashboard' && (
              <div className="space-y-6 max-w-7xl mx-auto">
                {/* Stat Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <StatCard title="Total Calls Today" value={totalCalls} icon={<FiPhoneCall className="h-5 w-5" />} trend="up" trendLabel={sampleDataOn ? '+3 from yesterday' : 'No data yet'} />
                  <StatCard title="Resolved" value={resolvedCalls} icon={<FiCheckCircle className="h-5 w-5" />} trend="up" trendLabel={totalCalls > 0 ? `${Math.round((resolvedCalls / totalCalls) * 100)}% resolution rate` : 'N/A'} />
                  <StatCard title="Escalated" value={escalatedCalls} icon={<FiAlertTriangle className="h-5 w-5" />} trend={escalatedCalls > 2 ? 'down' : 'neutral'} trendLabel={totalCalls > 0 ? `${Math.round((escalatedCalls / totalCalls) * 100)}% escalation rate` : 'N/A'} />
                  <StatCard title="Avg. Call Duration" value={avgDuration} icon={<FiClock className="h-5 w-5" />} trend="neutral" trendLabel="minutes" />
                </div>

                {/* Two column: Recent Activity + Severity Distribution */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Recent Activity */}
                  <Card className="lg:col-span-2 bg-card border-border/50 shadow-sm">
                    <CardHeader className="pb-3">
                      <CardTitle className="font-serif text-base flex items-center gap-2">
                        <FiActivity className="h-4 w-4 text-primary" />
                        Recent Call Activity
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      {Array.isArray(calls) && calls.length > 0 ? (
                        <ScrollArea className="h-80">
                          <div className="space-y-2">
                            {calls.slice(0, 10).map((call) => (
                              <button
                                key={call.id}
                                onClick={() => openDetail(call)}
                                className="w-full text-left p-3 rounded-lg border border-border/30 hover:bg-secondary/50 transition-colors"
                              >
                                <div className="flex items-start justify-between gap-3">
                                  <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 mb-1">
                                      <span className="text-sm font-medium truncate">{call?.customer_name ?? 'Unknown'}</span>
                                      <Badge className={cn('text-[10px] border', getStatusColor(call?.resolution_status ?? ''))}>{call?.resolution_status ?? 'N/A'}</Badge>
                                    </div>
                                    <p className="text-xs text-muted-foreground line-clamp-1">{call?.call_summary ?? ''}</p>
                                  </div>
                                  <div className="text-right shrink-0">
                                    <p className="text-[10px] text-muted-foreground">{formatTimestamp(call?.timestamp ?? '')}</p>
                                    <p className="text-[10px] text-muted-foreground">{call?.duration ?? ''}</p>
                                  </div>
                                </div>
                              </button>
                            ))}
                          </div>
                        </ScrollArea>
                      ) : (
                        <div className="h-80 flex flex-col items-center justify-center text-muted-foreground">
                          <FiPhoneCall className="h-10 w-10 mb-3 text-muted-foreground/40" />
                          <p className="text-sm font-sans">No call activity yet</p>
                          <p className="text-xs mt-1">Start a voice call or enable sample data to see activity</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  {/* Severity Distribution */}
                  <Card className="bg-card border-border/50 shadow-sm">
                    <CardHeader className="pb-3">
                      <CardTitle className="font-serif text-base flex items-center gap-2">
                        <FiBarChart2 className="h-4 w-4 text-primary" />
                        Ticket Severity
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      {totalCalls > 0 ? (
                        <div className="space-y-4">
                          {[
                            { label: 'Low', count: severityDistribution.low, color: 'bg-blue-500' },
                            { label: 'Medium', count: severityDistribution.medium, color: 'bg-yellow-500' },
                            { label: 'High', count: severityDistribution.high, color: 'bg-orange-500' },
                            { label: 'Critical', count: severityDistribution.critical, color: 'bg-red-500' },
                          ].map(item => (
                            <div key={item.label} className="space-y-1.5">
                              <div className="flex items-center justify-between">
                                <span className="text-sm font-sans">{item.label}</span>
                                <span className="text-sm font-semibold">{item.count}</span>
                              </div>
                              <div className="h-2 bg-secondary rounded-full overflow-hidden">
                                <div className={cn('h-full rounded-full transition-all duration-500', item.color)} style={{ width: `${totalCalls > 0 ? (item.count / totalCalls) * 100 : 0}%` }} />
                              </div>
                            </div>
                          ))}

                          <Separator className="my-3" />

                          {/* Category Breakdown */}
                          <div>
                            <p className="text-xs font-sans text-muted-foreground uppercase tracking-wide mb-2">By Category</p>
                            <div className="grid grid-cols-2 gap-2">
                              {['product', 'complaint', 'feedback', 'service'].map(cat => {
                                const count = Array.isArray(calls) ? calls.filter(c => c?.issue_category?.toLowerCase() === cat).length : 0
                                return (
                                  <div key={cat} className="flex items-center justify-between p-2 rounded-md bg-background border border-border/20">
                                    <span className="text-xs capitalize font-sans">{cat}</span>
                                    <span className="text-xs font-semibold">{count}</span>
                                  </div>
                                )
                              })}
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="h-64 flex flex-col items-center justify-center text-muted-foreground">
                          <FiBarChart2 className="h-10 w-10 mb-3 text-muted-foreground/40" />
                          <p className="text-sm font-sans">No data to display</p>
                          <p className="text-xs mt-1">Enable sample data to see distribution</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </div>
              </div>
            )}

            {/* ---- CALL HISTORY ---- */}
            {activeScreen === 'history' && (
              <div className="space-y-4 max-w-7xl mx-auto">
                {/* Filter Bar */}
                <Card className="bg-card border-border/50 shadow-sm">
                  <CardContent className="p-4">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                      <div className="relative flex-1 w-full">
                        <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          placeholder="Search by customer name, phone, or issue..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="pl-9 bg-background font-sans text-sm"
                        />
                      </div>
                      <Select value={statusFilter} onValueChange={setStatusFilter}>
                        <SelectTrigger className="w-full sm:w-40 bg-background font-sans text-sm">
                          <SelectValue placeholder="Status" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Status</SelectItem>
                          <SelectItem value="resolved">Resolved</SelectItem>
                          <SelectItem value="escalated">Escalated</SelectItem>
                          <SelectItem value="pending">Pending</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </CardContent>
                </Card>

                {/* Call Log Table */}
                <Card className="bg-card border-border/50 shadow-sm">
                  <CardContent className="p-0">
                    {Array.isArray(filteredHistoryCalls) && filteredHistoryCalls.length > 0 ? (
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm font-sans">
                          <thead>
                            <tr className="border-b border-border/50 bg-secondary/30">
                              <th className="text-left px-4 py-3 font-medium text-muted-foreground text-xs uppercase tracking-wider">Date/Time</th>
                              <th className="text-left px-4 py-3 font-medium text-muted-foreground text-xs uppercase tracking-wider">Customer</th>
                              <th className="text-left px-4 py-3 font-medium text-muted-foreground text-xs uppercase tracking-wider hidden md:table-cell">Issue Summary</th>
                              <th className="text-left px-4 py-3 font-medium text-muted-foreground text-xs uppercase tracking-wider">Duration</th>
                              <th className="text-left px-4 py-3 font-medium text-muted-foreground text-xs uppercase tracking-wider">Status</th>
                              <th className="text-left px-4 py-3 font-medium text-muted-foreground text-xs uppercase tracking-wider">Action</th>
                            </tr>
                          </thead>
                          <tbody>
                            {filteredHistoryCalls.map((call) => (
                              <tr key={call.id} className="border-b border-border/20 hover:bg-secondary/20 transition-colors">
                                <td className="px-4 py-3">
                                  <div className="text-xs">{formatDate(call?.timestamp ?? '')}</div>
                                  <div className="text-[11px] text-muted-foreground">{formatTimestamp(call?.timestamp ?? '')}</div>
                                </td>
                                <td className="px-4 py-3">
                                  <div className="font-medium">{call?.customer_name ?? 'Unknown'}</div>
                                  <div className="text-[11px] text-muted-foreground">{call?.customer_phone ?? ''}</div>
                                </td>
                                <td className="px-4 py-3 hidden md:table-cell">
                                  <p className="text-muted-foreground line-clamp-2 text-xs max-w-xs">{call?.call_summary ?? ''}</p>
                                </td>
                                <td className="px-4 py-3 font-mono text-xs">{call?.duration ?? 'N/A'}</td>
                                <td className="px-4 py-3">
                                  <Badge className={cn('text-[10px] border', getStatusColor(call?.resolution_status ?? ''))}>{call?.resolution_status ?? 'N/A'}</Badge>
                                </td>
                                <td className="px-4 py-3">
                                  <Button variant="ghost" size="sm" onClick={() => openDetail(call)} className="text-xs text-primary hover:text-primary/80">
                                    View
                                  </Button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <div className="py-16 flex flex-col items-center justify-center text-muted-foreground">
                        <FiList className="h-10 w-10 mb-3 text-muted-foreground/40" />
                        <p className="text-sm font-sans">No calls found</p>
                        <p className="text-xs mt-1">{sampleDataOn ? 'Try adjusting your filters' : 'Enable sample data or make a voice call'}</p>
                      </div>
                    )}
                  </CardContent>
                </Card>

                <p className="text-xs text-muted-foreground font-sans text-right">
                  Showing {filteredHistoryCalls.length} of {calls.length} calls
                </p>
              </div>
            )}

            {/* ---- TICKETS ---- */}
            {activeScreen === 'tickets' && (
              <div className="space-y-4 max-w-7xl mx-auto">
                {/* Filter Bar */}
                <Card className="bg-card border-border/50 shadow-sm">
                  <CardContent className="p-4">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                      <Select value={severityFilter} onValueChange={setSeverityFilter}>
                        <SelectTrigger className="w-full sm:w-36 bg-background font-sans text-sm">
                          <SelectValue placeholder="Severity" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Severity</SelectItem>
                          <SelectItem value="low">Low</SelectItem>
                          <SelectItem value="medium">Medium</SelectItem>
                          <SelectItem value="high">High</SelectItem>
                          <SelectItem value="critical">Critical</SelectItem>
                        </SelectContent>
                      </Select>
                      <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                        <SelectTrigger className="w-full sm:w-36 bg-background font-sans text-sm">
                          <SelectValue placeholder="Category" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Categories</SelectItem>
                          <SelectItem value="product">Product</SelectItem>
                          <SelectItem value="complaint">Complaint</SelectItem>
                          <SelectItem value="feedback">Feedback</SelectItem>
                          <SelectItem value="service">Service</SelectItem>
                        </SelectContent>
                      </Select>
                      <Select value={sentimentFilter} onValueChange={setSentimentFilter}>
                        <SelectTrigger className="w-full sm:w-36 bg-background font-sans text-sm">
                          <SelectValue placeholder="Sentiment" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Sentiment</SelectItem>
                          <SelectItem value="positive">Positive</SelectItem>
                          <SelectItem value="neutral">Neutral</SelectItem>
                          <SelectItem value="negative">Negative</SelectItem>
                          <SelectItem value="frustrated">Frustrated</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </CardContent>
                </Card>

                {/* Tickets Table */}
                <Card className="bg-card border-border/50 shadow-sm">
                  <CardContent className="p-0">
                    {Array.isArray(filteredTickets) && filteredTickets.length > 0 ? (
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm font-sans">
                          <thead>
                            <tr className="border-b border-border/50 bg-secondary/30">
                              <th className="text-left px-4 py-3 font-medium text-muted-foreground text-xs uppercase tracking-wider">Ticket ID</th>
                              <th className="text-left px-4 py-3 font-medium text-muted-foreground text-xs uppercase tracking-wider">Customer</th>
                              <th className="text-left px-4 py-3 font-medium text-muted-foreground text-xs uppercase tracking-wider">Category</th>
                              <th className="text-left px-4 py-3 font-medium text-muted-foreground text-xs uppercase tracking-wider">Severity</th>
                              <th className="text-left px-4 py-3 font-medium text-muted-foreground text-xs uppercase tracking-wider">Sentiment</th>
                              <th className="text-left px-4 py-3 font-medium text-muted-foreground text-xs uppercase tracking-wider hidden md:table-cell">Created</th>
                              <th className="text-left px-4 py-3 font-medium text-muted-foreground text-xs uppercase tracking-wider">Status</th>
                              <th className="text-left px-4 py-3 font-medium text-muted-foreground text-xs uppercase tracking-wider">Action</th>
                            </tr>
                          </thead>
                          <tbody>
                            {filteredTickets.map((call) => (
                              <tr key={call.id} className="border-b border-border/20 hover:bg-secondary/20 transition-colors">
                                <td className="px-4 py-3">
                                  <div className="flex items-center gap-1.5">
                                    <FiHash className="h-3 w-3 text-muted-foreground" />
                                    <span className="font-mono text-xs font-medium">{call?.ticket_id ?? 'N/A'}</span>
                                  </div>
                                </td>
                                <td className="px-4 py-3">
                                  <div className="font-medium text-sm">{call?.customer_name ?? 'Unknown'}</div>
                                </td>
                                <td className="px-4 py-3">
                                  <Badge variant="outline" className="text-[10px] capitalize border-border">{call?.issue_category ?? 'N/A'}</Badge>
                                </td>
                                <td className="px-4 py-3">
                                  <Badge className={cn('text-[10px] border', getSeverityColor(call?.severity ?? ''))}>{call?.severity ?? 'N/A'}</Badge>
                                </td>
                                <td className="px-4 py-3">
                                  <div className={cn('flex items-center gap-1 text-xs', getSentimentColor(call?.sentiment ?? ''))}>
                                    {getSentimentIcon(call?.sentiment ?? '')}
                                    <span className="capitalize">{call?.sentiment ?? 'N/A'}</span>
                                  </div>
                                </td>
                                <td className="px-4 py-3 hidden md:table-cell text-xs text-muted-foreground">{formatDate(call?.timestamp ?? '')}</td>
                                <td className="px-4 py-3">
                                  <Badge className={cn('text-[10px] border', getStatusColor(call?.resolution_status ?? ''))}>{call?.resolution_status ?? 'N/A'}</Badge>
                                </td>
                                <td className="px-4 py-3">
                                  <Button variant="ghost" size="sm" onClick={() => openDetail(call)} className="text-xs text-primary hover:text-primary/80">
                                    Details
                                  </Button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <div className="py-16 flex flex-col items-center justify-center text-muted-foreground">
                        <HiOutlineTicket className="h-10 w-10 mb-3 text-muted-foreground/40" />
                        <p className="text-sm font-sans">
                          {Array.isArray(ticketCalls) && ticketCalls.length === 0
                            ? 'No escalated tickets today -- great job!'
                            : 'No tickets match your filters'}
                        </p>
                        <p className="text-xs mt-1">{!sampleDataOn ? 'Enable sample data to see tickets' : 'Try adjusting your filters'}</p>
                      </div>
                    )}
                  </CardContent>
                </Card>

                <p className="text-xs text-muted-foreground font-sans text-right">
                  Showing {filteredTickets.length} of {ticketCalls.length} tickets
                </p>
              </div>
            )}
          </div>
        </main>

        {/* Voice Call Dialog */}
        <VoiceCallPanel isOpen={isCallActive} onClose={() => setIsCallActive(false)} onCallComplete={handleCallComplete} />

        {/* Call Detail Modal */}
        <CallDetailModal call={selectedCall} isOpen={isDetailOpen} onClose={() => setIsDetailOpen(false)} />
      </div>
    </ErrorBoundary>
  )
}
