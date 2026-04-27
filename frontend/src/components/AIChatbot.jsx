import React, { useState } from 'react';
import { Send, Bot, User, X } from 'lucide-react';
import './AIChatbot.css';

const AIChatbot = ({ onClose }) => {
  const [messages, setMessages] = useState([
    { role: 'ai', text: 'Hello. I am the SafeStay AI Assistant. Describe your situation and I will advise you instantly.' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const sendMessage = async () => {
    if (!input.trim()) return;
    
    const userMsg = input.trim();
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await fetch('http://localhost:5000/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMsg })
      });
      const data = await response.json();
      
      setMessages(prev => [...prev, { 
        role: 'ai', 
        text: data.reply || 'Sorry, I couldn\'t process that.' 
      }]);
    } catch (error) {
      setMessages(prev => [...prev, { 
        role: 'ai', 
        text: 'Connection error. Please try again or use the main SOS button.' 
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="chatbot-overlay glass-card">
      <div className="chatbot-header">
        <div className="chatbot-title">
          <Bot size={20} color="var(--accent-blue)" />
          <span>Emergency AI Guide</span>
        </div>
        <button className="chat-close-btn" onClick={onClose}><X size={20} /></button>
      </div>
      
      <div className="chatbot-messages">
        {messages.map((msg, i) => (
          <div key={i} className={`chat-bubble ${msg.role === 'ai' ? 'ai-bubble' : 'user-bubble'}`}>
            {msg.role === 'ai' ? <Bot size={14} className="msg-icon"/> : <User size={14} className="msg-icon"/>}
            <p>{msg.text}</p>
          </div>
        ))}
        {isLoading && (
          <div className="chat-bubble ai-bubble typing">
            <span className="dot"></span><span className="dot"></span><span className="dot"></span>
          </div>
        )}
      </div>

      <div className="chatbot-input">
        <input 
          type="text" 
          placeholder="Describe your emergency..." 
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
          disabled={isLoading}
        />
        <button onClick={sendMessage} disabled={isLoading || !input.trim()}>
          <Send size={18} color={input.trim() ? 'var(--accent-blue)' : '#555'} />
        </button>
      </div>
    </div>
  );
};

export default AIChatbot;
