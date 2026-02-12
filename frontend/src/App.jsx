import { useState, useEffect, useRef } from 'react'
import axios from 'axios'
import ChatMessage from './components/ChatMessage'
import ChatInput from './components/ChatInput'
import LoadingSpinner from './components/LoadingSpinner'
import Header from './components/Header'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001'

function App() {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: 'Hello! I\'m your AI assistant created by Kavi Bharathi P. How can I help you today?'
    }
  ])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)
  const messagesEndRef = useRef(null)
  const chatContainerRef = useRef(null)

  // Auto-scroll to bottom when new messages arrive
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  // Handle sending a message
  const handleSendMessage = async (content) => {
    if (!content.trim() || isLoading) return

    const userMessage = {
      role: 'user',
      content: content.trim()
    }

    // Add user message immediately
    setMessages(prev => [...prev, userMessage])
    setIsLoading(true)
    setError(null)

    try {
      // Prepare messages array (including system message)
      const messagesToSend = [
        {
          role: 'system',
          content: 'You are a helpful, harmless, and honest AI assistant. Provide clear, concise, and accurate responses.'
        },
        ...messages,
        userMessage
      ]

      // Send request to backend
      const response = await axios.post(`${API_URL}/api/chat`, {
        messages: messagesToSend
      }, {
        timeout: 60000 // 60 seconds timeout
      })

      // Add assistant response
      const assistantMessage = {
        role: 'assistant',
        content: response.data.content
      }

      setMessages(prev => [...prev, assistantMessage])

    } catch (err) {
      console.error('Error sending message:', err)
      
      let errorMessage = 'Failed to get response. Please try again.'
      
      if (err.response) {
        errorMessage = err.response.data?.error || errorMessage
      } else if (err.request) {
        errorMessage = 'Network error: Could not connect to server.'
      }

      setError(errorMessage)
      
      // Show error as a message
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: `❌ Error: ${errorMessage}`,
        isError: true
      }])
    } finally {
      setIsLoading(false)
    }
  }

  // Handle reset chat
  const handleResetChat = () => {
    if (window.confirm('Are you sure you want to reset the chat?')) {
      setMessages([
        {
          role: 'assistant',
          content: 'Hello! I\'m your AI assistant created by Kavi Bharathi P. How can I help you today?'
        }
      ])
      setError(null)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <div className="chat-container" ref={chatContainerRef}>
        <Header onReset={handleResetChat} />
        
        {/* Messages Container */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((message, index) => (
            <ChatMessage
              key={index}
              message={message}
              index={index}
            />
          ))}
          
          {isLoading && (
            <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400">
              <LoadingSpinner />
              <span className="text-sm">AI is thinking...</span>
            </div>
          )}
          
          {error && !isLoading && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-3 text-red-700 dark:text-red-400 text-sm">
              {error}
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>

        {/* Input Container */}
        <ChatInput
          onSendMessage={handleSendMessage}
          isLoading={isLoading}
        />
      </div>
    </div>
  )
}

export default App
