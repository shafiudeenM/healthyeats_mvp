import { useState, useRef, useEffect } from 'react';
import { callModel } from './lib/llmClient';
import type { ChatMessage } from './lib/llmClient';
import './App.css';

const SYSTEM_PROMPT: ChatMessage = {
  role: 'system',
  content:
    'You are a helpful Indian healthy-eating assistant. You give practical, science-backed nutrition advice, meal ideas, and diet tips tailored for Indian cuisine and lifestyles. Keep answers concise and friendly.',
};

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const sendMessage = async () => {
    const text = input.trim();
    if (!text || loading) return;

    const userMsg: Message = { role: 'user', content: text };
    const history = [...messages, userMsg];
    setMessages(history);
    setInput('');
    setLoading(true);

    try {
      const chatHistory: ChatMessage[] = [
        SYSTEM_PROMPT,
        ...history.map((m) => ({ role: m.role, content: m.content })),
      ];
      const reply = await callModel(chatHistory, { max_tokens: 512 });
      setMessages([...history, { role: 'assistant', content: reply }]);
    } catch (e) {
      setMessages([
        ...history,
        { role: 'assistant', content: `⚠️ Error: ${(e as Error).message}` },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKey = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="app-layout">
      {/* Header */}
      <header className="app-header">
        <div className="header-inner">
          <span className="logo-icon">🥗</span>
          <div>
            <h1 className="header-title">Healthy Eats</h1>
            <p className="header-sub">Your AI nutrition assistant</p>
          </div>
        </div>
      </header>

      {/* Chat area */}
      <main className="chat-area">
        {messages.length === 0 && (
          <div className="empty-state">
            <p className="empty-icon">🌿</p>
            <h2>Ask me anything about healthy eating!</h2>
            <div className="suggestions">
              {[
                '🍛 Suggest a healthy Indian breakfast',
                '🥗 What foods help with weight loss?',
                '💧 How much water should I drink daily?',
                '🌾 Best high-protein vegetarian meals',
              ].map((s) => (
                <button
                  key={s}
                  className="suggestion-chip"
                  onClick={() => { setInput(s.slice(2).trim()); }}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg, i) => (
          <div key={i} className={`message ${msg.role}`}>
            <div className="bubble">
              <span className="msg-icon">{msg.role === 'user' ? '🧑' : '🥗'}</span>
              <p>{msg.content}</p>
            </div>
          </div>
        ))}

        {loading && (
          <div className="message assistant">
            <div className="bubble typing">
              <span className="msg-icon">🥗</span>
              <span className="dots"><span /><span /><span /></span>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </main>

      {/* Input bar */}
      <footer className="input-bar">
        <textarea
          id="chat-input"
          rows={1}
          placeholder="Ask about nutrition, meals, diet tips…"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKey}
          disabled={loading}
        />
        <button id="send-btn" onClick={sendMessage} disabled={loading || !input.trim()}>
          {loading ? '…' : '↑'}
        </button>
      </footer>
    </div>
  );
}

export default App;
