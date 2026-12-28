import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Bot, RotateCcw, Send, X } from 'lucide-react';
import {
  getAssistantReply,
  QUICK_PROMPTS,
  type AssistantAction,
} from '../lib/assistantEngine';

interface ChatMessage {
  id: string;
  sender: 'assistant' | 'user';
  text: string;
  actions?: AssistantAction[];
}

const WELCOME_MESSAGE: ChatMessage = {
  id: 'welcome',
  sender: 'assistant',
  text: 'Welcome to FormSaathi Helpdesk. Ask about exam photo/signature sizes, DOP stamp, PDF compression, or live deadlines.',
  actions: [
    { label: 'Doc Resizer', to: '/resizer' },
    { label: 'PDF Tools', to: '/pdf-tools' },
  ],
};

export function SmartAssistant() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE]);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (open) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, open]);

  const sendMessage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: trimmed,
    };
    const reply = getAssistantReply(trimmed);
    const botMsg: ChatMessage = {
      id: `a-${Date.now() + 1}`,
      sender: 'assistant',
      text: reply.text,
      actions: reply.actions,
    };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    setInput('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open Helpdesk Assistant"
          className="fixed right-3 bottom-16 z-40 inline-flex items-center gap-1.5 border border-zinc-950 bg-emerald-700 px-3 py-2 text-xs font-bold uppercase tracking-wide text-white md:right-5 md:bottom-5 md:px-3.5 md:py-2.5"
        >
          <Bot className="h-4 w-4 shrink-0" />
          <span>Helpdesk</span>
        </button>
      )}

      {open && (
        <div className="fixed inset-x-0 bottom-0 z-50 flex flex-col sm:inset-x-auto sm:right-5 sm:bottom-5 sm:w-[360px]">
          <div className="flex max-h-[82vh] flex-col overflow-hidden border-2 border-zinc-900 bg-white sm:max-h-[520px] dark:border-zinc-600 dark:bg-zinc-900">
            {/* Header Bar */}
            <div className="flex items-center justify-between bg-emerald-700 px-3.5 py-2.5 text-white">
              <div className="flex items-center gap-2">
                <Bot className="h-4 w-4" />
                <div className="leading-tight">
                  <p className="text-xs font-bold uppercase tracking-wide">Saathi Helpdesk</p>
                  <p className="text-[10px] text-emerald-100">Exam &amp; Form Support</p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setMessages([WELCOME_MESSAGE])}
                  aria-label="Reset chat"
                  className="border border-emerald-500 p-1 text-white"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close helpdesk"
                  className="border border-emerald-500 p-1 text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 space-y-2.5 overflow-y-auto bg-zinc-50 px-3.5 py-3 dark:bg-zinc-950">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[90%] whitespace-pre-line border px-3 py-2 text-xs leading-relaxed ${
                      msg.sender === 'user'
                        ? 'border-zinc-950 bg-zinc-950 text-white dark:border-zinc-200 dark:bg-zinc-100 dark:text-zinc-950'
                        : 'border-zinc-300 bg-white text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100'
                    }`}
                  >
                    {msg.text}
                  </div>

                  {msg.actions && msg.actions.length > 0 && (
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {msg.actions.map((action) => (
                        <Link
                          key={`${msg.id}-${action.to}-${action.label}`}
                          to={action.to}
                          onClick={() => setOpen(false)}
                          className="inline-flex items-center gap-1 border border-emerald-700 bg-emerald-700 px-2.5 py-1 text-[11px] font-bold text-white"
                        >
                          {action.label}
                          <ArrowRight className="h-3 w-3" />
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ))}
              <div ref={endRef} />
            </div>

            {/* Quick prompts */}
            <div className="flex gap-1.5 overflow-x-auto border-t border-zinc-300 bg-white px-3 py-2 dark:border-zinc-700 dark:bg-zinc-900">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => sendMessage(prompt)}
                  className="shrink-0 border border-zinc-300 bg-zinc-100 px-2 py-1 text-[10px] font-semibold text-zinc-800 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
                >
                  {prompt}
                </button>
              ))}
            </div>

            {/* Input */}
            <form
              onSubmit={handleSubmit}
              className="safe-area-bottom flex items-center gap-2 border-t border-zinc-300 bg-white px-3 py-2 dark:border-zinc-700 dark:bg-zinc-900"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type query (e.g. SSC photo size)"
                className="min-w-0 flex-1 border border-zinc-400 bg-white px-2.5 py-1.5 text-sm text-zinc-950 outline-none focus:border-emerald-700 dark:border-zinc-600 dark:bg-zinc-950 dark:text-zinc-100"
              />
              <button
                type="submit"
                disabled={!input.trim()}
                aria-label="Send message"
                className="flex h-8 w-8 shrink-0 items-center justify-center bg-emerald-700 text-white disabled:opacity-40"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
