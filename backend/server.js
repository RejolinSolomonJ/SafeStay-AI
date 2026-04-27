const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();
const { GoogleGenAI } = require('@google/genai');

// Initialize Gemini client (uses process.env.GEMINI_API_KEY by default)
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || 'MOCK_KEY_PLEASE_REPLACE_IN_ENV' });


const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

app.use(cors());
app.use(express.json());

// Mock MongoDB connection for prototype 
// mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true });

// --- Mock Models for Prototype ---
let incidents = [];

// API Endpoints
app.get('/api/incidents', (req, res) => {
  res.json(incidents);
});

app.post('/api/incidents', (req, res) => {
  const newIncident = {
    id: Date.now().toString(),
    ...req.body,
    status: 'reported',
    timestamp: new Date()
  };
  incidents.push(newIncident);
  
  // Alert all connected clients
  io.emit('new_incident', newIncident);
  
  res.status(201).json(newIncident);
});

// Gemini Chatbot Endpoint
app.post('/api/chat', async (req, res) => {
  try {
    const { message } = req.body;
    
    // Using gemini-2.5-flash for fast, responsive text generation
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: message,
        config: {
            systemInstruction: "You are the SafeStay AI crisis assistant. You provide brief, calm, and actionable advice to guests experiencing hospitality emergencies such as fires, medical issues, or security threats. Keep answers very short and focused on immediate personal safety."
        }
    });
    
    res.json({ reply: response.text });
  } catch (error) {
    console.error('Gemini API Error:', error);
    res.status(500).json({ error: 'AI helper is currently unavailable.' });
  }
});

// Admin Broadcast Endpoint
app.post('/api/broadcast', (req, res) => {
  const { message, type } = req.body;
  io.emit('broadcast_alert', { message, type: type || 'evacuation' });
  res.json({ success: true, message: 'Broadcast sent to all devices.' });
});

// Admin AI Report Generation
app.get('/api/report', async (req, res) => {
  try {
    const activeIncidents = incidents.filter(i => i.status !== 'resolved');
    const prompt = `As the SafeStay crisis manager AI, generate a brief status report based on these active incidents: ${JSON.stringify(activeIncidents)}. Outline current threats, recommend immediate operational actions for staff, and provide a 1-sentence executive summary. Format neatly in text.`;
    
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt
    });
    
    res.json({ report: response.text });
  } catch (error) {
    console.error('Gemini Report Error:', error);
    res.status(500).json({ error: 'Failed to generate report.' });
  }
});

// Real-time Socket Connection
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// --- IoT / AI CCTV Simulator ---
// Periodically simulate an anomaly detected by an external module
setInterval(() => {
  const anomalies = [
    { type: 'AI CCTV: Unauthorized Access', location: 'Server Room', severity: 'medium', source: 'cctv_ai' },
    { type: 'IoT: Smoke Detected', location: 'Kitchen', severity: 'high', source: 'iot_sensor' },
    { type: 'IoT: Elevated Temperature', location: 'Lobby', severity: 'low', source: 'iot_sensor' }
  ];
  
  // 10% chance every 10 seconds to generate an event
  if (Math.random() > 0.9) {
    const randomEvent = anomalies[Math.floor(Math.random() * anomalies.length)];
    const newIncident = {
      id: Date.now().toString(),
      ...randomEvent,
      status: 'reported',
      time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})
    };
    incidents.push(newIncident);
    console.log('Simulated IoT event generated:', newIncident.type);
    io.emit('new_incident', newIncident);
  }
}, 10000);

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
