import { useEffect, useRef, useState } from 'react';
import { X, Sparkles, Send, Bot } from 'lucide-react';
import { sendAssistantMessage } from '../services/api';

const DEFAULT_SUGGESTIONS = [
  'Show at-risk students',
  'Why is this student underperforming?',
  'Predict class performance',
  'Generate intervention strategies',
  'Analyze this semester',
];

const INITIAL_CONVERSATION = [
  { role: 'user', text: 'Which students are most likely to fail this semester?' },
  {
    role: 'ai',
    text: 'I analyzed the live student cohort in your Firestore database. The strongest risk factors are low attendance (<65%), declining internal assessment scores, and incomplete assignments.',
  },
];

export function AssistantPanel({ open, onClose }) {
  const [messages, setMessages] = useState(INITIAL_CONVERSATION);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, typing]);

  const send = async (text) => {
    const value = text ?? input;
    if (!value.trim()) return;
    setMessages((m) => [...m, { role: 'user', text: value }]);
    setInput('');
    setTyping(true);
    const res = await sendAssistantMessage(value);
    setTyping(false);
    setMessages((m) => [...m, { role: 'ai', text: res.data.text }]);
  };

  if (!open) return null;

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/40" onClick={onClose} />
      <div className="fixed bottom-0 right-0 top-0 z-50 flex w-full flex-col border-l border-white/[0.08] bg-navy-900 shadow-2xl animate-rise sm:w-[400px]">
        <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-beam-blue to-beam-violet">
              <Sparkles size={15} className="text-white" />
            </div>
            <div>
              <p className="font-display text-[14px] font-semibold text-ink-100">Academic AI Assistant</p>
              <p className="text-[11.5px] text-ink-500">Grounded in your live Firestore data</p>
            </div>
          </div>
          <button onClick={onClose} className="text-ink-400 hover:text-ink-100">
            <X size={18} />
          </button>
        </div>

        <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              {m.role === 'ai' && (
                <div className="mr-2 mt-1 flex h-6 w-6 flex-none items-center justify-center rounded-full bg-white/[0.06]">
                  <Bot size={12} className="text-beam-cyan" />
                </div>
              )}
              <div
                className={`max-w-[85%] rounded-[14px] px-4 py-2.5 text-[13.5px] leading-relaxed ${
                  m.role === 'user'
                    ? 'rounded-br-sm bg-gradient-to-r from-beam-blue to-beam-violet text-white'
                    : 'rounded-bl-sm border border-white/[0.06] bg-white/[0.03] text-ink-200'
                }`}
              >
                {m.text}
              </div>
            </div>
          ))}

          {typing && (
            <div className="flex items-center gap-1.5 pl-8">
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-ink-500 [animation-delay:-0.3s]" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-ink-500 [animation-delay:-0.15s]" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-ink-500" />
            </div>
          )}
        </div>

        <div className="border-t border-white/[0.06] px-4 py-3">
          <div className="mb-3 flex flex-wrap gap-1.5">
            {DEFAULT_SUGGESTIONS.map((s) => (
              <button
                key={s}
                onClick={() => send(s)}
                className="rounded-full border border-white/10 px-2.5 py-1 text-[11.5px] text-ink-400 transition-colors hover:border-beam-violet/30 hover:text-ink-100"
              >
                {s}
              </button>
            ))}
          </div>
          <form
            className="flex items-center gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              send();
            }}
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about a student, class, or trend..."
              className="h-10 flex-1 rounded-[10px] border border-white/10 bg-white/[0.03] px-3.5 text-[13.5px] text-ink-100 placeholder:text-ink-500 focus:border-beam-violet/40 focus:outline-none"
            />
            <button
              type="submit"
              className="flex h-10 w-10 flex-none items-center justify-center rounded-[10px] bg-gradient-to-r from-beam-blue to-beam-violet text-white"
            >
              <Send size={16} />
            </button>
          </form>
        </div>
      </div>
    </>
  );
}
