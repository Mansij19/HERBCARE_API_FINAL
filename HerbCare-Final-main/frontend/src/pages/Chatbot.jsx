import React, { useState, useRef, useEffect, useCallback } from 'react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { 
  Send, 
  Bot, 
  User, 
  MessageSquare, 
  History,
  Trash2,
  MoreVertical
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Chatbot = () => {
  const { user } = useAuth();
  const storageKey = user ? `herbcare_chat_${user.id}` : 'herbcare_chat_guest';

  const initialMessages = () => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) return JSON.parse(saved);
    } catch {}
    return [{ role: 'ai', text: 'Hello! I am your AI Plant Doctor. Ask me about plant care, diseases, or fertilizers.' }];
  };

  const [messages, setMessages] = useState(initialMessages);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);
  const messagesEndRef = useRef(null);

  // Persist messages to localStorage when they change
  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(messages));
    } catch {}
  }, [messages, storageKey]);

  // Derive chat session history (last 5 sessions) from stored messages
  useEffect(() => {
    const sessions = [];
    let sessionStart = null;
    messages.forEach(m => {
      if (m.role === 'user' && !sessionStart) {
        sessionStart = m.text;
      }
    });
    if (sessionStart) {
      sessions.push({ id: 1, title: sessionStart.slice(0, 40), date: 'Current session' });
    }
    setHistory(sessions);
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMsg = { role: 'user', text: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      // Build history for API
      const chatHistory = messages.map(m => ({
        role: m.role === 'ai' ? 'assistant' : 'user',
        text: m.text
      }));

      const res = await api.chat(input, chatHistory);
      setMessages(prev => [...prev, { role: 'ai', text: res.reply }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'ai', text: "I'm having trouble connecting. Please try again." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-fade-in" style={{ height: 'calc(100vh - 160px)', display: 'grid', gridTemplateColumns: '280px 1fr', gap: '1.5rem' }}>
      
      {/* Chat History Sidebar */}
      <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border)' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <History size={18} color="var(--primary)" /> Chat History
          </h3>
        </div>
        <div style={{ flex: 1, overflowY: 'auto', padding: '1rem' }}>
          {history.map(item => (
            <div 
              key={item.id} 
              style={{ 
                padding: '0.75rem', 
                borderRadius: '10px', 
                cursor: 'pointer',
                marginBottom: '0.5rem',
                transition: 'background 0.2s',
                background: 'transparent'
              }}
              className="history-item"
              onMouseEnter={(e) => e.currentTarget.style.background = 'var(--surface-hover)'}
              onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
            >
              <p style={{ fontSize: '0.9rem', fontWeight: '600', color: 'var(--text-primary)', marginBottom: '0.25rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {item.title}
              </p>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>{item.date}</p>
            </div>
          ))}
        </div>
        <button style={{ 
          margin: '1rem', 
          padding: '0.75rem', 
          background: 'none', 
          border: '1px solid var(--border)', 
          borderRadius: '8px', 
          color: 'var(--text-secondary)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '0.5rem',
          cursor: 'pointer'
        }} onClick={() => {
          const initial = [{ role: 'ai', text: 'Hello! I am your AI Plant Doctor. Ask me about plant care, diseases, or fertilizers.' }];
          setMessages(initial);
          try { localStorage.setItem(storageKey, JSON.stringify(initial)); } catch {}
        }}>
          <Trash2 size={16} /> Clear History
        </button>
      </div>

      {/* Main Chat Area */}
      <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {/* Chat Header */}
        <div style={{ padding: '1rem 1.5rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ padding: '0.5rem', borderRadius: '50%', background: 'var(--primary-light)', color: 'var(--primary)' }}>
              <Bot size={24} />
            </div>
            <div>
              <h4 style={{ fontWeight: '700' }}>AI Plant Doctor</h4>
              <p style={{ fontSize: '0.75rem', color: '#10b981' }}>● Online | Ready to help</p>
            </div>
          </div>
          <button style={{ background: 'none', border: 'none', color: 'var(--text-tertiary)', cursor: 'pointer' }}>
            <MoreVertical size={20} />
          </button>
        </div>

        {/* Messages */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {messages.map((msg, idx) => (
            <motion.div 
              key={idx}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              style={{ 
                alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
                maxWidth: '80%',
                display: 'flex',
                gap: '0.75rem',
                flexDirection: msg.role === 'user' ? 'row-reverse' : 'row'
              }}
            >
              <div style={{ 
                padding: '0.4rem', 
                borderRadius: '50%', 
                background: msg.role === 'user' ? 'var(--primary-light)' : 'var(--surface-hover)',
                height: 'fit-content'
              }}>
                {msg.role === 'user' ? <User size={16} color="var(--primary)" /> : <Bot size={16} color="var(--text-secondary)" />}
              </div>
              <div style={{ 
                padding: '1rem', 
                borderRadius: msg.role === 'user' ? '18px 18px 0 18px' : '18px 18px 18px 0',
                background: msg.role === 'user' ? 'var(--primary)' : 'var(--surface-hover)',
                color: msg.role === 'user' ? 'white' : 'var(--text-primary)',
                fontSize: '0.95rem',
                lineHeight: '1.5',
                boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
              }}>
                {msg.text.split('\n').map((line, i) => (
                  <React.Fragment key={i}>
                    {line}
                    <br />
                  </React.Fragment>
                ))}
              </div>
            </motion.div>
          ))}
          {loading && (
            <div style={{ alignSelf: 'flex-start', display: 'flex', gap: '0.75rem' }}>
              <div style={{ padding: '0.4rem', borderRadius: '50%', background: 'var(--surface-hover)' }}>
                <Bot size={16} color="var(--text-secondary)" />
              </div>
              <div style={{ padding: '0.75rem 1.25rem', borderRadius: '0 18px 18px 18px', background: 'var(--surface-hover)' }}>
                <span className="typing-dots">Typing...</span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div style={{ padding: '1.5rem', borderTop: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', gap: '0.75rem', position: 'relative' }}>
            <input 
              type="text" 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Ask about plant diseases, soil, or fertilizers..."
              style={{ 
                flex: 1, 
                padding: '1rem 1.5rem', 
                borderRadius: '14px', 
                border: '1px solid var(--border)',
                background: 'var(--surface)',
                color: 'var(--text-primary)',
                fontSize: '1rem',
                outline: 'none'
              }}
            />
            <button 
              onClick={handleSend}
              disabled={!input.trim() || loading}
              style={{ 
                width: '50px', 
                height: '50px', 
                borderRadius: '12px', 
                background: 'var(--primary)', 
                color: 'white', 
                border: 'none', 
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'transform 0.2s',
                opacity: (!input.trim() || loading) ? 0.6 : 1
              }}
              onMouseDown={(e) => e.currentTarget.style.transform = 'scale(0.95)'}
              onMouseUp={(e) => e.currentTarget.style.transform = 'scale(1)'}
            >
              <Send size={20} />
            </button>
          </div>
          <p style={{ fontSize: '0.7rem', color: 'var(--text-tertiary)', textAlign: 'center', marginTop: '0.75rem' }}>
            Powered by HerbCare AI Intelligence Engine
          </p>
        </div>
      </div>
    </div>
  );
};

export default Chatbot;
