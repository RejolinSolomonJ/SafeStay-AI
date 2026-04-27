import React, { useState, useEffect } from 'react';
import { io } from 'socket.io-client';
import { AlertCircle, MapPin, Activity, Bell, PhoneCall, ShieldAlert } from 'lucide-react';
import './Dashboard.css';

const MOCK_INCIDENTS = [
  { id: '1', type: 'Fire Detected', location: '4th Floor, East Wing', status: 'Unresolved', time: '10:24 AM', severity: 'high' },
  { id: '2', type: 'Crowd Panic', location: 'Main Lobby', status: 'In Progress', time: '10:20 AM', severity: 'medium' },
  { id: '3', type: 'Smoke Alarm', location: 'Room 302', status: 'Resolved', time: '09:45 AM', severity: 'low' }
];

const Dashboard = () => {
  const [incidents, setIncidents] = useState(MOCK_INCIDENTS);
  const [report, setReport] = useState(null);
  const [loadingReport, setLoadingReport] = useState(false);
  
  const handleBroadcast = async () => {
    if (window.confirm("Are you sure you want to trigger a FULL EVACUATION?")) {
      await fetch('http://localhost:5000/api/broadcast', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: "A severe emergency has been declared. Evacuate the premises immediately via the nearest safe exit." })
      });
      alert('Broadcast dispatched.');
    }
  };

  const generateReport = async () => {
    setLoadingReport(true);
    try {
      const response = await fetch('http://localhost:5000/api/report');
      const data = await response.json();
      setReport(data.report);
    } catch {
      alert("Failed to generate report.");
    } finally {
      setLoadingReport(false);
    }
  };
  
  useEffect(() => {
    // Connect to backend socket
    const socket = io('http://localhost:5000');
    
    socket.on('new_incident', (incident) => {
      setIncidents(prev => [incident, ...prev]);
    });

    return () => socket.disconnect();
  }, []);

  return (
    <div className="dashboard">
      <aside className="sidebar glass-panel">
        <div className="brand">
          <ShieldAlert size={32} color="var(--accent-red)" />
          <h2>SafeStay AI</h2>
        </div>
        
        <div className="sidebar-nav">
          <button className="nav-item active"><Activity size={20} /> Live Monitoring</button>
          <button className="nav-item"><Bell size={20} /> Alert History</button>
          <button className="nav-item"><PhoneCall size={20} /> Communication</button>
        </div>

        <div className="incident-list">
          <h3>Active Alerts</h3>
          {incidents.filter(i => i.status !== 'Resolved').map(incident => (
            <div key={incident.id} className={`incident-card border-${incident.severity}`}>
              <div className="incident-header">
                <AlertCircle size={16} color={incident.severity === 'high' ? 'var(--accent-red)' : 'var(--accent-orange)'} />
                <span className="incident-type">{incident.type}</span>
                <span className="incident-time">{incident.time}</span>
              </div>
              <div className="incident-body">
                <p><MapPin size={14} /> {incident.location}</p>
              </div>
            </div>
          ))}
        </div>
      </aside>

      <main className="main-content">
        <header className="dashboard-header">
          <h1>Command Center</h1>
          <div className="status-badges">
            <span className="badge badge-red">3 Critical</span>
            <span className="badge badge-orange">1 Warning</span>
            <span className="badge badge-green">System Stable</span>
          </div>
        </header>

        <div className="dashboard-content-grid">
          <div className="map-container glass-card">
            <div className="mock-map">
              <div className="map-overlay">
                <div className="map-marker critical" style={{ top: '30%', left: '40%' }}>
                  <span className="pulse"></span>
                </div>
                <div className="map-marker warning" style={{ top: '60%', left: '70%' }}>
                  <span className="pulse"></span>
                </div>
              </div>
              <p className="map-placeholder">Interactive Facility Map</p>
            </div>
          </div>

          <div className="cctv-container glass-card">
            <h3>Live AI Camera Streams</h3>
            <div className="cctv-grid">
              <div className="cctv-feed border-high">
                <div className="cam-label">CAM 04 - Kitchen (AI Alert)</div>
                <div className="scanlines"></div>
                {/* Fallback pattern for CCTV if image cannot load */}
                <div className="cctv-img-placeholder fire-alert">
                  Bounding Box: FIRE 98%
                </div>
              </div>
              <div className="cctv-feed">
                <div className="cam-label">CAM 02 - Main Lobby</div>
                <div className="scanlines"></div>
                <div className="cctv-img-placeholder">Safe</div>
              </div>
            </div>
          </div>
        </div>

        <div className="action-panel">
          <button className="action-btn btn-primary">Dispatch Responders</button>
          <button className="action-btn btn-secondary" onClick={handleBroadcast}>Broadcast Full Evacuation</button>
          <button className="action-btn btn-outline" onClick={generateReport} disabled={loadingReport}>
            {loadingReport ? 'Analyzing...' : 'Generate AI Report'}
          </button>
        </div>

        {report && (
          <div className="report-modal">
            <div className="report-content glass-card">
               <h2>Live AI Status Report</h2>
               <div className="report-text" style={{ whiteSpace: 'pre-wrap', color: 'var(--text-secondary)' }}>{report}</div>
               <button className="action-btn btn-primary mt-1" onClick={() => setReport(null)}>Close</button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Dashboard;
