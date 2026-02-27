import { useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Package, Check, ListPlus, Inbox, X,
  Paperclip, Link2, ChevronRight, ChevronDown, Filter,
} from 'lucide-react'
import './ReceivingPanel.css'

function darkenHex(hex, factor = 0.62) {
  if (!hex || hex.length < 7) return null
  const r = parseInt(hex.slice(1, 3), 16)
  const g = parseInt(hex.slice(3, 5), 16)
  const b = parseInt(hex.slice(5, 7), 16)
  return `rgb(${Math.round(r * factor)},${Math.round(g * factor)},${Math.round(b * factor)})`
}

function lightenHex(hex, factor = 0.82) {
  if (!hex || hex.length < 7) return null
  const r = parseInt(hex.slice(1, 3), 16)
  const g = parseInt(hex.slice(3, 5), 16)
  const b = parseInt(hex.slice(5, 7), 16)
  return `rgb(${Math.round(r * factor)},${Math.round(g * factor)},${Math.round(b * factor)})`
}

function isDefaultColor(c) {
  return !c || c === '#fffef7' || c === '#ffffff'
}

const ReceivingPanel = ({
  notes, queue, categories,
  onComplete, onAddToQueue, onRemoveFromQueue,
}) => {
  const [phase, setPhase] = useState('idle')
  const [currentNote, setCurrentNote] = useState(null)
  const [expandedQueueItem, setExpandedQueueItem] = useState(null)
  const [categoryFilter, setCategoryFilter] = useState('')
  const [boxAnimVals, setBoxAnimVals] = useState(null)

  const availableNotes = notes.filter(n => {
    if (queue.find(q => q.id === n.id)) return false
    if (categoryFilter && n.category !== categoryFilter) return false
    return true
  })

  const getCategoryInfo = (value) =>
    categories.find(c => c.value === value) || { label: '', color: '#b0a598' }

  const boxStyles = (noteColor) => {
    if (isDefaultColor(noteColor)) return {}
    return {
      '--cb-lighter': noteColor,
      '--cb-light': lightenHex(noteColor, 0.85),
      '--cb-base': lightenHex(noteColor, 0.7),
      '--cb-dark': darkenHex(noteColor, 0.55),
      '--cb-shadow': darkenHex(noteColor, 0.4),
    }
  }

  const handleReceive = useCallback(() => {
    if (availableNotes.length === 0) return

    const note = availableNotes[Math.floor(Math.random() * availableNotes.length)]
    setCurrentNote(note)

    const w = window.innerWidth
    const h = window.innerHeight
    setBoxAnimVals({
      centerX: w / 2 - 70,
      centerY: h * 0.38,
      conveyorY: h - 155,
      startX: -200,
    })

    setPhase('incoming')

    setTimeout(() => {
      setPhase('opening')
      setTimeout(() => {
        setPhase('reading')
        setBoxAnimVals(null)
      }, 600)
    }, 1500)
  }, [availableNotes])

  const handleComplete = useCallback(() => {
    if (!currentNote) return
    setPhase('completing')
    setTimeout(() => {
      onComplete(currentNote.id)
      setCurrentNote(null)
      setPhase('idle')
    }, 500)
  }, [currentNote, onComplete])

  const handleAddToQueue = useCallback(() => {
    if (!currentNote) return
    setPhase('queuing')
    setTimeout(() => {
      onAddToQueue(currentNote)
      setCurrentNote(null)
      setPhase('idle')
    }, 400)
  }, [currentNote, onAddToQueue])

  const handleQueueComplete = useCallback((noteId) => {
    onComplete(noteId)
    if (expandedQueueItem === noteId) setExpandedQueueItem(null)
  }, [onComplete, expandedQueueItem])

  return (
    <div className="receiving-panel">
      {/* Category Filter */}
      <div className="filter-bar">
        <div className="filter-wrapper">
          <Filter size={13} className="filter-icon" />
          <select
            className="filter-select"
            value={categoryFilter}
            onChange={e => setCategoryFilter(e.target.value)}
          >
            <option value="">All Categories</option>
            {categories.map(c => (
              <option key={c.value} value={c.value}>{c.label}</option>
            ))}
          </select>
          <ChevronDown size={13} className="filter-chevron" />
        </div>
        {categoryFilter && (
          <button className="filter-clear" onClick={() => setCategoryFilter('')}>
            <X size={12} /> Clear
          </button>
        )}
      </div>

      <div className="receiving-stage">
        <AnimatePresence mode="wait">
          {phase === 'idle' && (
            <motion.div
              key="idle"
              className="receive-idle"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.3 }}
            >
              {availableNotes.length > 0 ? (
                <div className="receive-prompt">
                  <div className="prompt-icon-wrap">
                    <Inbox size={40} strokeWidth={1.2} />
                  </div>
                  <p className="prompt-count">
                    {availableNotes.length} package{availableNotes.length !== 1 ? 's' : ''} waiting
                    {categoryFilter && (
                      <span className="filter-note"> in {getCategoryInfo(categoryFilter).label}</span>
                    )}
                  </p>
                  <button className="receive-btn" onClick={handleReceive}>
                    <Package size={18} />
                    <span>Receive Package</span>
                  </button>
                </div>
              ) : (
                <div className="receive-empty">
                  <div className="empty-icon-wrap">
                    <Package size={40} strokeWidth={1.2} />
                  </div>
                  <p className="empty-title">
                    {queue.length > 0
                      ? (categoryFilter ? 'No packages in this category' : 'All packages queued')
                      : (categoryFilter ? 'No packages in this category' : 'No packages')}
                  </p>
                  <p className="empty-hint">
                    {categoryFilter
                      ? 'Try a different category or clear the filter'
                      : queue.length > 0
                        ? 'Ship more notes or work through your queue below'
                        : 'Ship some notes and come back!'}
                  </p>
                </div>
              )}
            </motion.div>
          )}

          {/* Box incoming / opening - just a placeholder to keep layout */}
          {(phase === 'incoming' || phase === 'opening') && (
            <motion.div
              key="box-placeholder"
              className="receive-box-placeholder"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            />
          )}

          {phase === 'reading' && currentNote && (
            <motion.div
              key="reading"
              className="note-reveal"
              initial={{ opacity: 0, y: 30, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            >
              <div
                className="revealed-card"
                style={!isDefaultColor(currentNote.noteColor)
                  ? { backgroundColor: currentNote.noteColor }
                  : undefined
                }
              >
                <div className="revealed-header">
                  <h2 className="revealed-title">{currentNote.title}</h2>
                  {currentNote.category && (
                    <span
                      className="category-tag"
                      style={{
                        backgroundColor: getCategoryInfo(currentNote.category).color + '18',
                        color: getCategoryInfo(currentNote.category).color,
                        borderColor: getCategoryInfo(currentNote.category).color + '30',
                      }}
                    >
                      {getCategoryInfo(currentNote.category).label}
                    </span>
                  )}
                </div>

                {currentNote.description && (
                  <div
                    className="revealed-body"
                    dangerouslySetInnerHTML={{ __html: currentNote.description }}
                  />
                )}

                {(currentNote.attachments?.files?.length > 0 ||
                  currentNote.attachments?.links?.length > 0) && (
                  <div className="revealed-attachments">
                    {currentNote.attachments.files.map((f, i) => (
                      <span key={`f-${i}`} className="r-attach-tag">
                        <Paperclip size={11} /> {f.name}
                        {f.size && <span className="r-attach-size">{f.size}</span>}
                      </span>
                    ))}
                    {currentNote.attachments.links.map((l, i) => (
                      <span key={`l-${i}`} className="r-attach-tag link">
                        <Link2 size={11} />
                        {l.length > 35 ? l.slice(0, 35) + '…' : l}
                      </span>
                    ))}
                  </div>
                )}

                <div className="revealed-actions">
                  <button className="action-btn complete-btn" onClick={handleComplete}>
                    <Check size={16} />
                    <span>Mark Complete</span>
                  </button>
                  <button className="action-btn queue-btn" onClick={handleAddToQueue}>
                    <ListPlus size={16} />
                    <span>Add to Queue</span>
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {phase === 'completing' && (
            <motion.div
              key="completing"
              className="completing-stage"
              initial={{ opacity: 1, scale: 1 }}
              animate={{ opacity: 0, scale: 0.8, y: -40 }}
              transition={{ duration: 0.45 }}
            >
              <div className="complete-icon-wrap"><Check size={40} /></div>
              <p>Done!</p>
            </motion.div>
          )}

          {phase === 'queuing' && (
            <motion.div
              key="queuing"
              className="queuing-stage"
              initial={{ opacity: 1, scale: 1 }}
              animate={{ opacity: 0, y: 60, scale: 0.9 }}
              transition={{ duration: 0.35 }}
            >
              <div className="queue-icon-wrap"><ListPlus size={40} /></div>
              <p>Added to queue</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Fixed-position box animation overlay */}
      <AnimatePresence>
        {(phase === 'incoming' || phase === 'opening') && boxAnimVals && currentNote && (
          <motion.div
            key="recv-box-overlay"
            className="box-anim-overlay"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <motion.div
              className="box-anim-mover"
              initial={{
                top: boxAnimVals.conveyorY,
                left: boxAnimVals.startX,
                scale: 0.7,
              }}
              animate={
                phase === 'incoming'
                  ? {
                      top: [boxAnimVals.conveyorY, boxAnimVals.conveyorY, boxAnimVals.centerY],
                      left: [boxAnimVals.startX, boxAnimVals.centerX, boxAnimVals.centerX],
                      scale: [0.7, 0.7, 1],
                    }
                  : {
                      top: boxAnimVals.centerY,
                      left: boxAnimVals.centerX,
                      scale: 1,
                    }
              }
              transition={
                phase === 'incoming'
                  ? { duration: 1.4, times: [0, 0.5, 1], ease: 'easeInOut' }
                  : { duration: 0.3 }
              }
            >
              <div
                className={`recv-anim-box ${phase === 'opening' ? 'opening' : ''}`}
                style={boxStyles(currentNote.noteColor)}
              >
                <div className="recv-anim-flaps">
                  <div className="recv-anim-flap recv-anim-flap-l" />
                  <div className="recv-anim-flap recv-anim-flap-r" />
                </div>
                <div className="recv-anim-body">
                  <div className="recv-anim-tape" />
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Queue */}
      <AnimatePresence>
        {queue.length > 0 && (
          <motion.div
            className="queue-section"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 30 }}
            transition={{ duration: 0.3 }}
          >
            <div className="queue-header">
              <h3 className="queue-title">Queue</h3>
              <span className="queue-badge">{queue.length}</span>
            </div>
            <div className="queue-list">
              <AnimatePresence>
                {queue.map(note => (
                  <motion.div
                    key={note.id}
                    className={`q-item ${expandedQueueItem === note.id ? 'expanded' : ''}`}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 60, height: 0, marginBottom: 0, padding: 0 }}
                    transition={{ duration: 0.25 }}
                    layout
                    style={!isDefaultColor(note.noteColor)
                      ? { borderLeftColor: note.noteColor, borderLeftWidth: 3 }
                      : undefined
                    }
                  >
                    <div
                      className="q-item-row"
                      onClick={() =>
                        setExpandedQueueItem(expandedQueueItem === note.id ? null : note.id)
                      }
                    >
                      <div className="q-item-left">
                        <ChevronRight
                          size={13}
                          className={`q-chevron ${expandedQueueItem === note.id ? 'rotated' : ''}`}
                        />
                        {note.category && (
                          <span
                            className="q-dot"
                            style={{ backgroundColor: getCategoryInfo(note.category).color }}
                          />
                        )}
                        <span className="q-item-title">{note.title}</span>
                      </div>
                      <div className="q-item-right">
                        <button
                          className="q-action-btn q-complete"
                          onClick={e => { e.stopPropagation(); handleQueueComplete(note.id) }}
                          title="Mark complete"
                        >
                          <Check size={13} />
                        </button>
                        <button
                          className="q-action-btn q-remove"
                          onClick={e => { e.stopPropagation(); onRemoveFromQueue(note.id) }}
                          title="Remove"
                        >
                          <X size={13} />
                        </button>
                      </div>
                    </div>

                    <AnimatePresence>
                      {expandedQueueItem === note.id && (
                        <motion.div
                          className="q-item-detail"
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.2 }}
                        >
                          {note.description ? (
                            <div
                              className="q-description"
                              dangerouslySetInnerHTML={{ __html: note.description }}
                            />
                          ) : (
                            <p className="q-no-desc">No description</p>
                          )}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default ReceivingPanel
