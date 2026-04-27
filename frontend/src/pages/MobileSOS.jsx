import React, { useState, useEffect } from 'react';
import { io } from 'socket.io-client';
import { ShieldAlert, Flame, Stethoscope, MessageSquare, Bot } from 'lucide-react';
import AIChatbot from '../components/AIChatbot';
import './MobileSOS.css';

const MobileSOS = () => {
  const [active, setActive] = useState(false);
  const [status, setStatus] = useState('idle'); // idle, sending, sent
  const [showChat, setShowChat] = useState(false);
  const [evacAlert, setEvacAlert] = useState(null);

  useEffect(() => {
    const socket = io('http://localhost:5000');
    socket.on('broadcast_alert', (data) => {
      // Intentionally intrusive UI for evacuation
      setEvacAlert(data);
      // Play a web audio beep in a real app
    });
    return () => socket.disconnect();
  }, []);

  const triggerSOS = (type = 'General Emergency') => {
    setActive(true);
    setStatus('sending');

    // Connect and send
    const socket = io('http://localhost:5000');
    
    // Simulate API call delay
    setTimeout(() => {
      fetch('http://localhost:5000/api/incidents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: type,
          location: 'Room 402',
          severity: 'high'
        })
      }).then(() => {
        setStatus('sent');
        // Disconnect after sending
        socket.disconnect();
      });
    }, 1000);
  };

  return (
    <div className="mobile-simulator">
      <div className="mobile-device">
        <header className="mobile-header">
          <h2>SafeStay</h2>
          <div className="user-info">Room 402</div>
        </header>

        <div className="mobile-content">
          <div className="sos-container">
            <button 
              className={`sos-btn ${active ? 'active' : ''}`}
              onClick={() => triggerSOS('Emergency SOS')}
              disabled={status !== 'idle'}
            >
              <div className="sos-ripple"></div>
              <div className="sos-content">
                <ShieldAlert size={48} />
                <span>{status === 'idle' ? 'SOS' : status === 'sending' ? 'SENDING...' : 'ALERT SENT'}</span>
              </div>
            </button>
            <p className="sos-hint">Hold for 3 seconds to trigger emergency</p>
          </div>

          <div className="quick-actions">
            <h3>Quick Actions</h3>
            <div className="grid-2">
              <button className="quick-btn" onClick={() => triggerSOS('Fire Report')}>
                <Flame size={24} color="var(--accent-orange)" />
                <span>Report Fire</span>
              </button>
              <button className="quick-btn" onClick={() => triggerSOS('Medical Emergency')}>
                <Stethoscope size={24} color="var(--accent-blue)" />
                <span>Medical Aid</span>
              </button>
            </div>
            
            <button className="quick-btn w-full mt-1" onClick={() => setShowChat(true)}>
              <Bot size={24} color="var(--accent-blue)" />
              <span>Ask AI Emergency Guide</span>
            </button>
          </div>
        </div>

        {showChat && <AIChatbot onClose={() => setShowChat(false)} />}

        {status === 'sent' && (
          <div className="status-toast glass-card">
            <div className="toast-content">
              <strong>Help is on the way.</strong>
              <p>Security has been dispatched to your location.</p>
            </div>
            <button className="toast-close" onClick={() => {setStatus('idle'); setActive(false);}}>X</button>
          </div>
        )}

        {evacAlert && (
          <div className="evacuation-modal glass-card">
            <ShieldAlert size={80} color="white" />
            <div className="evac-text">EVACUATE IMMEDIATELY</div>
            <p>{evacAlert.message}</p>
            <button className="btn-primary w-full mt-1" onClick={() => setEvacAlert(null)}>Acknowledge</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default MobileSOS;
