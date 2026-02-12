const express = require('express');
const cors = require('cors');
const axios = require('axios');
const dotenv = require('dotenv');
const rateLimit = require('express-rate-limit');

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
}));
app.use(express.json());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use('/api/', limiter);

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Chat endpoint (non-streaming)
app.post('/api/chat', async (req, res) => {
  try {
    const { messages } = req.body;

    // Validation
    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({
        error: 'Invalid request: messages array is required and must not be empty'
      });
    }

    // Validate message structure
    for (const msg of messages) {
      if (!msg.role || !msg.content) {
        return res.status(400).json({
          error: 'Invalid message format: each message must have role and content'
        });
      }
    }

    // Check API key
    if (!process.env.OPENROUTER_API_KEY) {
      console.error('OPENROUTER_API_KEY is not set');
      return res.status(500).json({
        error: 'Server configuration error: API key not found'
      });
    }

    // Forward request to OpenRouter
    const response = await axios.post(
      'https://openrouter.ai/api/v1/chat/completions',
      {
        model: 'meta-llama/llama-3-8b-instruct',
        messages: messages
      },
      {
        headers: {
          'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': process.env.FRONTEND_URL || 'http://localhost:5173',
          'X-Title': 'AI Chat App'
        },
        timeout: 60000 // 60 seconds timeout
      }
    );

    // Extract assistant message
    const assistantMessage = response.data.choices[0]?.message?.content || 'No response generated';

    res.json({
      role: 'assistant',
      content: assistantMessage,
      usage: response.data.usage || null
    });

  } catch (error) {
    console.error('Chat API Error:', error.response?.data || error.message);

    // Handle different error types
    if (error.response) {
      // API returned an error response
      const status = error.response.status;
      const errorData = error.response.data;

      if (status === 401) {
        return res.status(401).json({
          error: 'Authentication failed: Invalid API key'
        });
      } else if (status === 429) {
        return res.status(429).json({
          error: 'Rate limit exceeded: Please try again later'
        });
      } else if (status >= 500) {
        return res.status(502).json({
          error: 'AI service error: Please try again later'
        });
      } else {
        return res.status(status).json({
          error: errorData?.error?.message || 'Request failed'
        });
      }
    } else if (error.request) {
      // Request was made but no response received
      return res.status(504).json({
        error: 'Request timeout: AI service is not responding'
      });
    } else {
      // Error setting up the request
      return res.status(500).json({
        error: 'Internal server error: ' + error.message
      });
    }
  }
});

// Streaming chat endpoint
app.post('/api/chat/stream', async (req, res) => {
  try {
    const { messages } = req.body;

    // Validation
    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({
        error: 'Invalid request: messages array is required and must not be empty'
      });
    }

    // Validate message structure
    for (const msg of messages) {
      if (!msg.role || !msg.content) {
        return res.status(400).json({
          error: 'Invalid message format: each message must have role and content'
        });
      }
    }

    // Check API key
    if (!process.env.OPENROUTER_API_KEY) {
      console.error('OPENROUTER_API_KEY is not set');
      return res.status(500).json({
        error: 'Server configuration error: API key not found'
      });
    }

    // Set up SSE headers
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no'); // Disable buffering for nginx

    // Forward streaming request to OpenRouter
    const response = await axios.post(
      'https://openrouter.ai/api/v1/chat/completions',
      {
        model: 'meta-llama/llama-3-8b-instruct',
        messages: messages,
        stream: true
      },
      {
        headers: {
          'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': process.env.FRONTEND_URL || 'http://localhost:5173',
          'X-Title': 'AI Chat App'
        },
        responseType: 'stream',
        timeout: 120000 // 2 minutes timeout for streaming
      }
    );

    // Pipe the stream to client
    response.data.on('data', (chunk) => {
      res.write(chunk);
    });

    response.data.on('end', () => {
      res.end();
    });

    response.data.on('error', (error) => {
      console.error('Stream error:', error);
      res.write(`data: ${JSON.stringify({ error: 'Stream error occurred' })}\n\n`);
      res.end();
    });

    // Handle client disconnect
    req.on('close', () => {
      response.data.destroy();
      res.end();
    });

  } catch (error) {
    console.error('Streaming Chat API Error:', error.response?.data || error.message);

    if (!res.headersSent) {
      if (error.response) {
        const status = error.response.status;
        return res.status(status).json({
          error: error.response.data?.error?.message || 'Streaming request failed'
        });
      } else {
        return res.status(500).json({
          error: 'Internal server error: ' + error.message
        });
      }
    }
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    error: 'Internal server error'
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: 'Endpoint not found'
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📡 Health check: http://localhost:${PORT}/health`);
  console.log(`💬 Chat endpoint: http://localhost:${PORT}/api/chat`);
  console.log(`🌊 Streaming endpoint: http://localhost:${PORT}/api/chat/stream`);
});
