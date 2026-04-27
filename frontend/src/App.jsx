import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import MobileSOS from './pages/MobileSOS';
import './App.css';

function App() {
  return (
    <Router>
      <div className="app-container">
        {/* Navigation for Dev purposes. In real app, separate domains or dynamic routing based on user role */}
        <nav className="dev-nav">
          <Link to="/">Admin Dashboard</Link>
          <Link to="/sos">Guest SOS App</Link>
        </nav>
        
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/sos" element={<MobileSOS />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
