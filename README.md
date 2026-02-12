# 🤖 AI Chatbox - Production-Ready Chat Application

A complete, production-ready AI chat application built with React, Node.js, Express, and OpenRouter API using the LLaMA 3 model.

## 📁 Project Structure

```
ai-chatbox/
├── backend/
│   ├── server.js          # Express server with OpenRouter integration
│   ├── package.json       # Backend dependencies
│   ├── .env               # Environment variables (API key)
│   └── .env.example       # Example environment file
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Header.jsx         # App header with dark mode toggle
│   │   │   ├── ChatMessage.jsx    # Individual message component
│   │   │   ├── ChatInput.jsx      # Input field with auto-resize
│   │   │   └── LoadingSpinner.jsx # Loading animation
│   │   ├── App.jsx                # Main application component
│   │   ├── main.jsx               # React entry point
│   │   └── index.css              # Tailwind CSS styles
│   ├── index.html                 # HTML template
│   ├── vite.config.js             # Vite configuration
│   ├── tailwind.config.js         # Tailwind CSS configuration
│   ├── postcss.config.js          # PostCSS configuration
│   └── package.json               # Frontend dependencies
│
└── README.md              # This file
```

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ and npm/yarn/pnpm
- OpenRouter API key (already configured in `.env`)

### Installation & Setup

#### 1. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# The .env file is already configured with your API key
# If you need to modify it, edit backend/.env

# Start the server
npm start

# For development with auto-reload:
npm run dev
```

The backend will run on `http://localhost:3001`

#### 2. Frontend Setup

```bash
# Navigate to frontend directory (in a new terminal)
cd frontend

# Install dependencies
npm install

# Start development server
npm dev
```

The frontend will run on `http://localhost:5173`

### 3. Access the Application

Open your browser and navigate to: **http://localhost:5173**

## 📦 Dependencies

### Backend (`backend/package.json`)
- `express` - Web framework
- `cors` - Cross-origin resource sharing
- `dotenv` - Environment variable management
- `axios` - HTTP client for API requests
- `express-rate-limit` - Rate limiting middleware
- `nodemon` (dev) - Auto-reload for development

### Frontend (`frontend/package.json`)
- `react` & `react-dom` - React framework
- `axios` - HTTP client
- `vite` - Build tool and dev server
- `tailwindcss` - Utility-first CSS framework
- `autoprefixer` & `postcss` - CSS processing

## 🎨 Features

✅ **Complete Chat Interface**
- Modern, responsive UI with Tailwind CSS
- User messages (blue, right-aligned)
- AI messages (gray, left-aligned)
- Auto-scrolling to latest message
- Loading states and error handling

✅ **Backend Features**
- Express server with CORS configuration
- OpenRouter API integration
- Request validation and error handling
- Rate limiting (100 requests per 15 minutes)
- Health check endpoint
- Comprehensive error responses

✅ **Frontend Features**
- React hooks (useState, useEffect, useRef)
- Auto-resizing textarea input
- Enter key to send, Shift+Enter for new line
- Copy button for AI messages
- Dark mode toggle (persisted in localStorage)
- Reset chat functionality
- Character counter
- Responsive design (mobile-friendly)

✅ **Security**
- API key stored in backend `.env` only
- Never exposed to frontend
- CORS configured for specific origin
- Rate limiting enabled

## 🔧 Configuration

### Backend Environment Variables (`backend/.env`)

```env
OPENROUTER_API_KEY=your-api-key-here
PORT=3001
FRONTEND_URL=http://localhost:5173
```

### Frontend Environment Variables (`frontend/.env`)

```env
VITE_API_URL=http://localhost:3001
```

## 🌍 Deployment Guide

### Backend Deployment (e.g., Railway, Render, Heroku)

1. **Set Environment Variables:**
   - `OPENROUTER_API_KEY` - Your OpenRouter API key
   - `PORT` - Server port (usually auto-set by platform)
   - `FRONTEND_URL` - Your frontend URL (e.g., `https://your-app.vercel.app`)

2. **Update CORS in `server.js`:**
   ```javascript
   app.use(cors({
     origin: process.env.FRONTEND_URL || 'https://your-frontend-domain.com',
     credentials: true
   }));
   ```

3. **Deploy:**
   - Push code to GitHub
   - Connect repository to your hosting platform
   - Set environment variables
   - Deploy

### Frontend Deployment (e.g., Vercel, Netlify)

1. **Build the app:**
   ```bash
   cd frontend
   npm run build
   ```

2. **Set Environment Variable:**
   - `VITE_API_URL` - Your backend URL (e.g., `https://your-backend.railway.app`)

3. **Deploy:**
   - Connect repository to Vercel/Netlify
   - Set `VITE_API_URL` environment variable
   - Deploy

### Production Checklist

- [ ] Update CORS origin to production frontend URL
- [ ] Set `FRONTEND_URL` in backend environment
- [ ] Set `VITE_API_URL` in frontend environment
- [ ] Enable HTTPS for both frontend and backend
- [ ] Review rate limiting settings
- [ ] Set up monitoring and error tracking
- [ ] Configure proper logging

## ⚡ Optional: Streaming Implementation

The backend includes a streaming endpoint at `/api/chat/stream`. To use it in the frontend:

1. Update `App.jsx` to use Server-Sent Events (SSE) or fetch streaming
2. Process chunks as they arrive
3. Update UI incrementally

Example streaming implementation:

```javascript
const response = await fetch(`${API_URL}/api/chat/stream`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ messages: messagesToSend })
})

const reader = response.body.getReader()
const decoder = new TextDecoder()

while (true) {
  const { done, value } = await reader.read()
  if (done) break
  
  const chunk = decoder.decode(value)
  // Process chunk and update UI
}
```

## 🧠 Bonus Enhancements

### Already Implemented:
- ✅ Dark mode toggle
- ✅ Copy message button
- ✅ Reset chat functionality
- ✅ Character counter
- ✅ Auto-scroll
- ✅ Loading states
- ✅ Error handling
- ✅ Responsive design

### Additional Enhancements You Can Add:

1. **Markdown Rendering:**
   - Install `react-markdown` or `marked`
   - Parse and render markdown in messages

2. **Message History Persistence:**
   - Save conversations to localStorage
   - Add conversation list sidebar

3. **Export Chat:**
   - Download conversation as text/markdown
   - Copy entire conversation

4. **Voice Input:**
   - Web Speech API integration
   - Voice-to-text input

5. **Code Syntax Highlighting:**
   - Highlight code blocks in responses
   - Use `react-syntax-highlighter`

6. **Image Support:**
   - Upload and send images
   - Display images in chat

## 🔍 API Endpoints

### `POST /api/chat`
Send a chat message and receive AI response.

**Request:**
```json
{
  "messages": [
    { "role": "system", "content": "You are a helpful assistant." },
    { "role": "user", "content": "Hello!" }
  ]
}
```

**Response:**
```json
{
  "role": "assistant",
  "content": "Hello! How can I help you?",
  "usage": {
    "prompt_tokens": 10,
    "completion_tokens": 8,
    "total_tokens": 18
  }
}
```

### `POST /api/chat/stream`
Streaming version (Server-Sent Events).

### `GET /health`
Health check endpoint.

## 🐛 Troubleshooting

### Backend Issues

**Port already in use:**
```bash
# Change PORT in .env or kill the process using port 3001
```

**API key error:**
- Verify `OPENROUTER_API_KEY` is set in `backend/.env`
- Check API key is valid and has credits

**CORS errors:**
- Ensure `FRONTEND_URL` matches your frontend URL
- Check browser console for specific CORS error

### Frontend Issues

**Cannot connect to backend:**
- Verify backend is running on port 3001
- Check `VITE_API_URL` in `frontend/.env`
- Verify proxy settings in `vite.config.js`

**Build errors:**
- Clear `node_modules` and reinstall: `rm -rf node_modules && npm install`
- Check Node.js version (18+ required)

## 📝 License

MIT License - Feel free to use this project for your own applications.

## 🙏 Credits

- **OpenRouter** - AI API service
- **Meta LLaMA** - Language model
- **React** - UI framework
- **Express** - Backend framework
- **Tailwind CSS** - Styling

---

**Built with ❤️ for production-ready AI chat applications**
