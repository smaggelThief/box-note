import { useState, useCallback, useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Package, Send, Inbox } from 'lucide-react'
import ShippingPanel from './components/ShippingPanel'
import ReceivingPanel from './components/ReceivingPanel'
import './App.css'

const DEFAULT_CATEGORIES = [
  { value: 'task', label: 'Task', color: '#5a8f7b' },
  { value: 'idea', label: 'Idea', color: '#d4a035' },
  { value: 'reminder', label: 'Reminder', color: '#c75c5c' },
  { value: 'meeting', label: 'Meeting', color: '#6b8fc7' },
  { value: 'personal', label: 'Personal', color: '#9b7bc7' },
]

function loadState(key, fallback) {
  try {
    const raw = localStorage.getItem(`boxnote_${key}`)
    return raw ? JSON.parse(raw) : fallback
  } catch { return fallback }
}

function saveState(key, value) {
  try { localStorage.setItem(`boxnote_${key}`, JSON.stringify(value)) } catch {}
}

function App() {
  const [activePanel, setActivePanel] = useState('shipping')
  const [shippedNotes, setShippedNotes] = useState(() => loadState('shipped', []))
  const [queue, setQueue] = useState(() => loadState('queue', []))
  const [customCategories, setCustomCategories] = useState(() => loadState('categories', []))

  useEffect(() => { saveState('shipped', shippedNotes) }, [shippedNotes])
  useEffect(() => { saveState('queue', queue) }, [queue])
  useEffect(() => { saveState('categories', customCategories) }, [customCategories])

  const allCategories = [...DEFAULT_CATEGORIES, ...customCategories]

  const handleShip = useCallback((note) => {
    setShippedNotes(prev => [
      ...prev,
      { ...note, id: Date.now() + Math.random(), shippedAt: new Date().toISOString() },
    ])
  }, [])

  const handleComplete = useCallback((noteId) => {
    setShippedNotes(prev => prev.filter(n => n.id !== noteId))
    setQueue(prev => prev.filter(n => n.id !== noteId))
  }, [])

  const handleAddToQueue = useCallback((note) => {
    setQueue(prev => {
      if (prev.find(n => n.id === note.id)) return prev
      return [...prev, note]
    })
  }, [])

  const handleRemoveFromQueue = useCallback((noteId) => {
    setQueue(prev => prev.filter(n => n.id !== noteId))
  }, [])

  const handleAddCategory = useCallback((cat) => {
    setCustomCategories(prev => {
      if (prev.find(c => c.value === cat.value)) return prev
      return [...prev, cat]
    })
  }, [])

  return (
    <div className="app">
      <header className="app-header">
        <div className="logo">
          <Package size={22} strokeWidth={1.5} />
          <span className="logo-text">box-note</span>
        </div>
        <nav className="panel-nav">
          <button
            className={`nav-tab ${activePanel === 'shipping' ? 'active' : ''}`}
            onClick={() => setActivePanel('shipping')}
          >
            <Send size={15} />
            <span>Shipping</span>
          </button>
          <button
            className={`nav-tab ${activePanel === 'receiving' ? 'active' : ''}`}
            onClick={() => setActivePanel('receiving')}
          >
            <Inbox size={15} />
            <span>Receiving</span>
            {shippedNotes.length > 0 && (
              <span className="nav-badge">{shippedNotes.length}</span>
            )}
          </button>
        </nav>
      </header>

      <main className="app-main">
        <AnimatePresence mode="wait">
          {activePanel === 'shipping' ? (
            <motion.div
              key="shipping"
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className="panel-wrapper"
            >
              <ShippingPanel
                onShip={handleShip}
                categories={allCategories}
                onAddCategory={handleAddCategory}
              />
            </motion.div>
          ) : (
            <motion.div
              key="receiving"
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 30 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className="panel-wrapper"
            >
              <ReceivingPanel
                notes={shippedNotes}
                queue={queue}
                categories={allCategories}
                onComplete={handleComplete}
                onAddToQueue={handleAddToQueue}
                onRemoveFromQueue={handleRemoveFromQueue}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <div className="conveyor-belt">
        <div className="belt-surface" />
        <div className="rollers">
          {Array.from({ length: 24 }).map((_, i) => (
            <div key={i} className="roller" />
          ))}
        </div>
      </div>
    </div>
  )
}

export default App
