import { useEffect, useState, useRef } from 'react'
import { supabaseClient as db } from 'src/auth'

const ChatPage = () => {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const bottomRef = useRef(null)

  useEffect(() => {
    // 1. Charger les messages existants
    const fetchMessages = async () => {
      const { data } = await db.from('messages').select('*').order('createdAt')
      setMessages(data || [])
    }
    fetchMessages()

    // 2. S'abonner au realtime
    const channel = db
      .channel('messages')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages' },
        (payload) => {
          setMessages((prev) => [...prev, payload.new])
        }
      )
      .subscribe()

    // 3. Cleanup quand on quitte la page
    return () => {
      db.removeChannel(channel)
    }
  }, [])

  // Scroll automatique vers le bas
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const sendMessage = async () => {
    if (!input.trim()) return
    await db.from('messages').insert({ content: input })
    setInput('')
  }

  return (
    <div style={{ maxWidth: '600px', margin: '2rem auto', fontFamily: 'sans-serif' }}>
      <h1>Chat Realtime</h1>

      {/* Liste des messages */}
      <div style={{
        border: '1px solid #ccc',
        borderRadius: '8px',
        height: '400px',
        overflowY: 'auto',
        padding: '1rem',
        marginBottom: '1rem'
      }}>
        {messages.map((msg) => (
          <div key={msg.id} style={{ marginBottom: '0.5rem' }}>
            <span style={{ color: '#888', fontSize: '12px' }}>
              {new Date(msg.createdAt + 'Z').toLocaleTimeString('fr-FR')}
            </span>
            <span style={{ marginLeft: '0.5rem' }}>{msg.content}</span>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Input + bouton */}
      <div style={{ display: 'flex', gap: '0.5rem' }}>
        <input
          style={{ flex: 1, padding: '0.5rem', borderRadius: '6px', border: '1px solid #ccc' }}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
          placeholder="Écris un message..."
        />
        <button
          style={{ padding: '0.5rem 1rem', borderRadius: '6px', background: '#4f46e5', color: 'white', border: 'none', cursor: 'pointer' }}
          onClick={sendMessage}
        >
          Envoyer
        </button>
      </div>
    </div>
  )
}

export default ChatPage
