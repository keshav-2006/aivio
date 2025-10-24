// Test script for streaming interview implementation
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = 3001;

// Middleware
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true
}));
app.use(express.json());
app.use(express.text({ type: ["application/sdp", "text/plain"] }));

// Test endpoints
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    message: 'Streaming interview backend is running'
  });
});

app.get('/api/token', async (req, res) => {
  try {
    const { domain } = req.query;
    const apiKey = process.env.OPENAI_API_KEY;
    
    if (!apiKey) {
      return res.status(500).json({ error: 'OpenAI API key not configured' });
    }

    const model = "gpt-4o-mini-realtime-preview-2024-12-17";
    
    const sessionConfig = {
      session: {
        type: "realtime",
        model: model,
        instructions: "You are a professional AI interviewer conducting a technical interview. Ask relevant questions and provide helpful feedback.",
        audio: {
          output: {
            voice: "alloy",
          },
        },
      }
    };

    console.log('Sending session config:', JSON.stringify(sessionConfig, null, 2));
    
    const response = await fetch(
      "https://api.openai.com/v1/realtime/client_secrets",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(sessionConfig),
      }
    );

    if (!response.ok) {
      const errorData = await response.json();
      console.error('OpenAI API error:', errorData);
      return res.status(response.status).json({ 
        error: 'Failed to generate ephemeral token', 
        details: errorData 
      });
    }

    const data = await response.json();
    
    res.json({
      ...data,
      firstQuestion: "Hello! I'm your AI interviewer. Let's start with your interview. Please tell me about yourself.",
      domain: domain || 'technical'
    });
    
  } catch (error) {
    console.error('Token generation error:', error);
    res.status(500).json({ error: 'Failed to generate token' });
  }
});

app.post('/api/tts', async (req, res) => {
  try {
    const { text, voice = 'alloy' } = req.body;
    const apiKey = process.env.OPENAI_API_KEY;
    
    if (!apiKey) {
      return res.status(500).json({ error: 'OpenAI API key not configured' });
    }

    if (!text) {
      return res.status(400).json({ error: 'Text is required' });
    }

    const response = await fetch('https://api.openai.com/v1/audio/speech', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'tts-1',
        input: text,
        voice: voice,
        response_format: 'mp3'
      })
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error('OpenAI TTS API error:', errorData);
      return res.status(response.status).json({ 
        error: 'Failed to generate speech', 
        details: errorData 
      });
    }

    // Get the audio data as buffer
    const audioBuffer = await response.arrayBuffer();
    
    // Set appropriate headers for audio response
    res.set({
      'Content-Type': 'audio/mpeg',
      'Content-Length': audioBuffer.byteLength,
      'Cache-Control': 'no-cache'
    });
    
    res.send(Buffer.from(audioBuffer));
    
  } catch (error) {
    console.error('TTS generation error:', error);
    res.status(500).json({ error: 'Failed to generate speech' });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Test streaming backend running on port ${PORT}`);
  console.log(`📡 CORS enabled for: http://localhost:3000`);
  console.log(`🔑 OpenAI API key configured: ${process.env.OPENAI_API_KEY ? 'Yes' : 'No'}`);
  console.log(`\nTest endpoints:`);
  console.log(`- GET  http://localhost:${PORT}/api/health`);
  console.log(`- GET  http://localhost:${PORT}/api/token?domain=technical`);
  console.log(`- POST http://localhost:${PORT}/api/tts`);
});
