import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import { Send, Trash2, Info } from 'lucide-react';
import { API_BASE } from '../lib/api';

const MODES = [
  { id: 'explain', label: 'Explain' },
  { id: 'mission', label: 'Mission helper' },
  { id: 'report', label: 'Report writer' },
];

const SUGGESTED_PROMPTS = [
  'Why is landing on Mars harder than landing on the Moon?',
  'Explain orbital velocity without heavy math.',
  'What is the difference between a flyby and an orbiter mission?',
  'How do astronomers measure asteroid miss distances?',
];

export default function OrbitAi() {
  const location = useLocation();
  const [mode, setMode] = useState('explain');
  const [context, setContext] = useState(location.state?.context || '');
  const [input, setInput] = useState(location.state?.prompt || '');
  const [messages, setMessages] = useState([]);
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState('');
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  async function sendMessage(promptText) {
    const text = (promptText ?? input).trim();
    if (!text || streaming) return;

    setError('');
    const userMsg = { role: 'user', content: text };
    const nextHistory = [...messages, userMsg];
    setMessages([...nextHistory, { role: 'assistant', content: '' }]);
    setInput('');
    setStreaming(true);

    try {
      const res = await fetch(`${API_BASE}/ai/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          message: text,
          mode,
          context,
          history: messages.slice(-8),
        }),
      });

      if (!res.ok || !res.body) {
        const errData = await res.json().catch(() => null);
        throw new Error(
          errData?.error?.message || 'ORBIT AI is temporarily unavailable. Please try again.'
        );
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          const payload = JSON.parse(line.slice(6));
          if (payload.error) {
            throw new Error(payload.error.message || 'ORBIT AI error');
          }
          if (payload.text) {
            setMessages((prev) => {
              const updated = [...prev];
              const lastIdx = updated.length - 1;
              updated[lastIdx] = {
                ...updated[lastIdx],
                content: updated[lastIdx].content + payload.text,
              };
              return updated;
            });
          }
        }
      }
    } catch (err) {
      setError(err.message || 'ORBIT AI is currently unavailable.');
      setMessages((prev) => prev.filter((m, idx) => !(idx === prev.length - 1 && m.content === '')));
    } finally {
      setStreaming(false);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    sendMessage();
  }

  return (
    <section className="mx-auto max-w-[1440px] px-4 py-12 sm:px-8 lg:px-12 lg:py-16">
      <div className="flex flex-col justify-between gap-4 border-b border-white/[0.08] pb-6 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl text-[#f5f5f4] sm:text-5xl">ORBIT AI</h1>
          <p className="font-body mt-2 max-w-[60ch] text-base text-[#a1a1aa]">
            Ask an AI space scientist about planets, orbital mechanics, or your virtual mission plans.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setMode(m.id)}
              className={`min-h-[40px] rounded-md border px-3.5 py-1.5 font-ui text-xs transition-colors ${
                mode === m.id
                  ? 'border-[#f5f5f4] bg-[#f5f5f4] text-black font-medium'
                  : 'border-white/[0.1] bg-[#0d0d10] text-[#a1a1aa] hover:text-[#f5f5f4]'
              }`}
            >
              {m.label}
            </button>
          ))}
          {messages.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setMessages([]);
                setError('');
              }}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-white/[0.1] bg-[#0d0d10] px-3 py-1.5 font-ui text-xs text-[#a1a1aa] hover:text-[#f5f5f4]"
            >
              <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
              Clear
            </button>
          )}
        </div>
      </div>

      <div className="mt-4 flex items-start gap-2.5 rounded-md border border-white/[0.08] bg-[#070709] px-4 py-2.5">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#f5f5f4]" strokeWidth={1.5} />
        <p className="font-ui text-xs text-[#a1a1aa]">
          Educational assistant only. AI answers can be wrong and must never be used for real spacecraft operation.
        </p>
      </div>

      {context && (
        <div className="mt-4 flex items-center justify-between gap-4 rounded-md border border-[#f5f5f4]/30 bg-[#f5f5f4]/10 px-4 py-2.5">
          <p className="font-ui text-xs text-[#d4d4d8] line-clamp-1">
            Page context attached: {context}
          </p>
          <button
            type="button"
            onClick={() => setContext('')}
            className="font-ui text-xs text-[#f5f5f4] underline"
          >
            Remove
          </button>
        </div>
      )}

      {/* Chat Area */}
      <div className="surface-card mt-6 flex min-h-[420px] flex-col justify-between rounded-lg p-4 sm:p-6">
        <div className="space-y-6 overflow-y-auto pb-4">
          {messages.length === 0 ? (
            <div className="py-8">
              <p className="font-ui text-sm text-[#a1a1aa]">Try a question to begin:</p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {SUGGESTED_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => sendMessage(prompt)}
                    className="rounded-md border border-white/[0.1] bg-black p-4 text-left font-ui text-sm text-[#f5f5f4] transition-colors hover:border-[#f5f5f4]/60"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg, i) => (
              <div
                key={i}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[78ch] rounded-lg px-4 py-3 ${
                    msg.role === 'user'
                      ? 'bg-[#f5f5f4] text-black font-ui text-sm'
                      : 'border border-white/[0.08] bg-[#070709] text-[#f5f5f4] font-body text-sm'
                  }`}
                >
                  {msg.role === 'assistant' ? (
                    <div className="prose prose-invert prose-sm max-w-none prose-p:my-2 prose-headings:font-ui prose-headings:text-[#f5f5f4]">
                      <ReactMarkdown>{msg.content || '...'}</ReactMarkdown>
                    </div>
                  ) : (
                    msg.content
                  )}
                </div>
              </div>
            ))
          )}
          <div ref={endRef} />
        </div>

        {error && (
          <div role="alert" className="mb-4 rounded-md border border-[#f5f5f4]/40 bg-[#f5f5f4]/10 px-4 py-3 font-ui text-sm text-[#d4d4d8]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex gap-3 border-t border-white/[0.08] pt-4">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask ORBIT AI about planets, orbits, or missions..."
            aria-label="Message ORBIT AI"
            className="min-h-[44px] flex-1 liquid-pill bg-black px-4 font-ui text-sm text-[#f5f5f4] placeholder:text-[#6b6b76] focus:border-[#f5f5f4] focus:outline-none"
          />
          <button
            type="submit"
            disabled={streaming || !input.trim()}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-md liquid-pill-primary px-5 font-ui text-sm font-medium hover:bg-[#d4d4d8] disabled:opacity-40"
          >
            <Send className="h-4 w-4" strokeWidth={1.5} />
            {streaming ? 'Thinking...' : 'Send'}
          </button>
        </form>
      </div>
    </section>
  );
}
