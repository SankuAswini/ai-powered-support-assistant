import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { v4 as uuidv4 } from 'uuid';
import './App.css';

const API = 'http://localhost:5000/api';

function App() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState('');
  const bottomRef = useRef(null);

  useEffect(() => {
    let sid = localStorage.getItem('sessionId');
    if (!sid) {
      sid = uuidv4();
      localStorage.setItem('sessionId', sid);
    }
    setSessionId(sid);

    axios.get(`${API}/conversations/${sid}`).then(res => {
      setMessages(res.data);
    });
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim()) return;

    const userMsg = { role: 'user', content: input, created_at: new Date().toISOString() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await axios.post(`${API}/chat`, { sessionId, message: input });
      const botMsg = { role: 'assistant', content: res.data.reply, created_at: new Date().toISOString() };
      setMessages(prev => [...prev, botMsg]);
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Error: Could not get a response.', created_at: new Date().toISOString() }]);
    } finally {
      setLoading(false);
    }
  };

  const newChat = () => {
    const sid = uuidv4();
    localStorage.setItem('sessionId', sid);
    setSessionId(sid);
    setMessages([]);
  };

  return (
    <div className="app">
      <div className="header">
        <h2>Support Assistant</h2>
        <button onClick={newChat}>New Chat</button>
      </div>
      <div className="chat-window">
        {messages.map((m, i) => (
          <div key={i} className={`message ${m.role}`}>
            <span className="bubble">{m.content}</span>
            <span className="time">{new Date(m.created_at).toLocaleTimeString()}</span>
          </div>
        ))}
        {loading && <div className="message assistant"><span className="bubble">Typing...</span></div>}
        <div ref={bottomRef} />
      </div>
      <div className="input-area">
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && sendMessage()}
          placeholder="Ask something..."
        />
        <button onClick={sendMessage} disabled={loading}>Send</button>
      </div>
    </div>
  );
}

export default App;