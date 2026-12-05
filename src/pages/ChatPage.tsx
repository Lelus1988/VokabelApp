import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowUp, Bot, RotateCcw, Sparkles } from 'lucide-react'
import { useStore } from '../store'
import { Badge, PageHeader } from '../components/ui'
import { getDifficulty, profileSummary } from '../lib/difficulty'
import { CHAT_TONES } from '../lib/settings'
import { tutorGreeting, tutorReply, tutorSuggestions, type PendingQuiz } from '../lib/tutor'
import { uid } from '../lib/id'
import type { ChatTone } from '../types'

interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  text: string
}

function MessageText({ text }: { text: string }) {
  return (
    <div className="space-y-1">
      {text.split('\n').map((line, index) =>
        !line.trim() ? (
          <div key={index} className="h-1.5" />
        ) : line.startsWith('• ') ? (
          <div key={index} className="flex gap-2 text-[13px] leading-relaxed sm:text-sm">
            <span className="mt-[7px] size-1 shrink-0 rounded-full bg-current opacity-50" />
            <span>{line.slice(2)}</span>
          </div>
        ) : (
          <p key={index} className="text-[13px] leading-relaxed sm:text-sm">
            {line}
          </p>
        ),
      )}
    </div>
  )
}

export default function ChatPage() {
  const { lists, settings, setChatTone } = useStore()
  const { profile, stats, chatTone } = settings
  const difficulty = useMemo(() => getDifficulty(profile, stats), [profile, stats])

  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    { id: uid('msg'), role: 'assistant', text: tutorGreeting(profile, difficulty, chatTone) },
  ])
  const [pending, setPending] = useState<PendingQuiz | null>(null)
  const [input, setInput] = useState('')
  const [thinking, setThinking] = useState(false)

  const endRef = useRef<HTMLDivElement>(null)
  const timer = useRef<number | null>(null)

  const suggestions = useMemo(() => tutorSuggestions(lists), [lists])
  const hasUserMessage = messages.some((message) => message.role === 'user')

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages, thinking])

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current)
    },
    [],
  )

  const send = (raw: string) => {
    const text = raw.trim()
    if (!text || thinking) return

    setMessages((current) => [...current, { id: uid('msg'), role: 'user', text }])
    setInput('')
    setThinking(true)

    const reply = tutorReply({
      message: text,
      lists,
      profile,
      difficulty,
      tone: chatTone,
      pending,
    })

    timer.current = window.setTimeout(() => {
      setMessages((current) => [...current, { id: uid('msg'), role: 'assistant', text: reply.text }])
      setPending(reply.pending)
      setThinking(false)
    }, 520)
  }

  const reset = () => {
    if (timer.current) window.clearTimeout(timer.current)
    setThinking(false)
    setPending(null)
    setInput('')
    setMessages([{ id: uid('msg'), role: 'assistant', text: tutorGreeting(profile, difficulty, chatTone) }])
  }

  const changeTone = (tone: ChatTone) => setChatTone(tone)

  return (
    <div>
      <PageHeader
        eyebrow="KI-Lerncoach"
        title="Frag, bis es klick macht."
        description={`Erklärt Vokabeln und Grammatik aus deinen Listen – im Ton „${
          CHAT_TONES.find((tone) => tone.value === chatTone)?.label
        }“ und passend zu ${profileSummary(profile)}.`}
        actions={
          <button
            onClick={reset}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-[13px] font-semibold text-muted transition hover:bg-surface-2 hover:text-ink"
          >
            <RotateCcw className="size-3.5" />
            Chat leeren
          </button>
        }
      />

              <div className="card flex h-[calc(100dvh-15rem)] min-h-[400px] flex-col overflow-hidden pb-24 lg:min-h-[480px] lg:pb-0">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3 sm:px-5">
          <div className="flex items-center gap-2.5">
            <span className="grid size-9 place-items-center rounded-xl bg-linear-to-br from-accent to-accent-strong text-on-accent">
              <Bot className="size-4" />
            </span>
            <div>
              <p className="flex items-center gap-2 text-[13px] font-bold text-ink">
                Lerncoach
                <Badge tone="emerald">lokal</Badge>
              </p>
              <p className="text-[12px] text-muted">Niveau {difficulty.label} · {profileSummary(profile)}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-1">
            {CHAT_TONES.map((tone) => (
              <button
                key={tone.value}
                onClick={() => changeTone(tone.value)}
                aria-pressed={chatTone === tone.value}
                className={`rounded-lg px-2.5 py-1.5 text-[12px] font-semibold transition ${
                  chatTone === tone.value
                    ? 'bg-accent-soft text-accent'
                    : 'text-subtle hover:bg-surface-2 hover:text-ink'
                }`}
              >
                {tone.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto px-4 py-5 sm:px-5" aria-live="polite">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`animate-fade-up flex gap-2.5 ${message.role === 'user' ? 'justify-end' : ''}`}
            >
              {message.role === 'assistant' && (
                <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg bg-accent-soft text-accent">
                  <Sparkles className="size-3.5" />
                </span>
              )}
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 sm:max-w-[78%] ${
                  message.role === 'user'
                    ? 'rounded-tr-md bg-accent text-on-accent'
                    : 'rounded-tl-md bg-surface-2 text-ink'
                }`}
              >
                <MessageText text={message.text} />
              </div>
            </div>
          ))}

          {thinking && (
            <div className="flex items-center gap-2.5">
              <span className="grid size-7 place-items-center rounded-lg bg-accent-soft text-accent">
                <Sparkles className="size-3.5" />
              </span>
              <span className="flex items-center gap-1 rounded-2xl rounded-tl-md bg-surface-2 px-4 py-3">
                <span className="typing-dot size-1.5 rounded-full bg-muted" />
                <span className="typing-dot size-1.5 rounded-full bg-muted [animation-delay:150ms]" />
                <span className="typing-dot size-1.5 rounded-full bg-muted [animation-delay:300ms]" />
              </span>
            </div>
          )}

          <div ref={endRef} />
        </div>

        {!hasUserMessage && (
          <div className="flex flex-wrap gap-2 border-t border-line px-4 py-3 sm:px-5">
            {suggestions.map((suggestion) => (
              <button
                key={suggestion}
                onClick={() => send(suggestion)}
                className="rounded-full border border-line bg-surface px-3 py-1.5 text-[12px] font-semibold text-muted transition hover:border-accent/30 hover:bg-accent-soft hover:text-accent"
              >
                {suggestion}
              </button>
            ))}
          </div>
        )}

        <form
          className="flex items-end gap-2 border-t border-line bg-surface p-3 sm:p-4"
          onSubmit={(event) => {
            event.preventDefault()
            send(input)
          }}
        >
          <textarea
            rows={1}
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && !event.shiftKey) {
                event.preventDefault()
                send(input)
              }
            }}
            placeholder="Frage zu Wort oder Grammatik"
            className="field chat-input max-h-32 min-h-11 flex-1 resize-none py-2.5"
          />
          <button
            type="submit"
            disabled={!input.trim() || thinking}
            aria-label="Nachricht senden"
            className="grid size-11 shrink-0 place-items-center rounded-xl bg-accent text-on-accent transition hover:bg-accent/90 disabled:opacity-40"
          >
            <ArrowUp className="size-4" />
          </button>
        </form>
      </div>

      <p className="mt-3 px-1 text-[12px] leading-relaxed text-subtle">
        Der Coach antwortet lokal aus deinen Vokabeln und Lernregeln – ohne Cloud, ohne Kosten. Er passt
        Erklärungen an Klasse {profile.grade} und {profile.schoolType === 'gymnasium' ? 'das Gymnasium' : 'deine Schulform'} an.
      </p>
    </div>
  )
}
