import { useState, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Bold, Italic, Underline, List, Paperclip, Link2,
  Send, ChevronDown, X, Palette, Plus,
} from 'lucide-react'
import './ShippingPanel.css'

const NOTE_COLORS = [
  { hex: '#fffef7', name: 'White' },
  { hex: '#fff8e1', name: 'Yellow' },
  { hex: '#fce4ec', name: 'Pink' },
  { hex: '#e3f2fd', name: 'Blue' },
  { hex: '#e8f5e9', name: 'Green' },
  { hex: '#f3e5f5', name: 'Lavender' },
  { hex: '#fff3e0', name: 'Peach' },
]

function darkenHex(hex, factor = 0.62) {
  const r = parseInt(hex.slice(1, 3), 16)
  const g = parseInt(hex.slice(3, 5), 16)
  const b = parseInt(hex.slice(5, 7), 16)
  return `rgb(${Math.round(r * factor)},${Math.round(g * factor)},${Math.round(b * factor)})`
}

function lightenHex(hex, factor = 0.82) {
  const r = parseInt(hex.slice(1, 3), 16)
  const g = parseInt(hex.slice(3, 5), 16)
  const b = parseInt(hex.slice(5, 7), 16)
  return `rgb(${Math.round(r * factor)},${Math.round(g * factor)},${Math.round(b * factor)})`
}

function formatSize(bytes) {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / 1048576).toFixed(1) + ' MB'
}

function isDefaultColor(c) {
  return !c || c === '#fffef7' || c === '#ffffff'
}

const ShippingPanel = ({ onShip, categories, onAddCategory }) => {
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('')
  const [noteColor, setNoteColor] = useState('#fffef7')
  const [phase, setPhase] = useState('editing')
  const [attachments, setAttachments] = useState({ files: [], links: [] })
  const [showLinkInput, setShowLinkInput] = useState(false)
  const [linkUrl, setLinkUrl] = useState('')
  const [shipCount, setShipCount] = useState(0)
  const [boxAnimVals, setBoxAnimVals] = useState(null)
  const [showNewCat, setShowNewCat] = useState(false)
  const [newCatName, setNewCatName] = useState('')
  const [newCatColor, setNewCatColor] = useState('#5a8f7b')
  const editorRef = useRef(null)
  const fileInputRef = useRef(null)
  const shipDataRef = useRef(null)

  const applyFormat = (command, value = null) => {
    document.execCommand(command, false, value)
    editorRef.current?.focus()
  }

  const handleFileChange = (e) => {
    const newFiles = Array.from(e.target.files).map(f => ({
      name: f.name,
      size: formatSize(f.size),
      type: f.type,
    }))
    setAttachments(prev => ({ ...prev, files: [...prev.files, ...newFiles] }))
    e.target.value = ''
  }

  const handleAddLink = () => {
    if (linkUrl.trim()) {
      setAttachments(prev => ({ ...prev, links: [...prev.links, linkUrl.trim()] }))
      setLinkUrl('')
      setShowLinkInput(false)
    }
  }

  const removeFile = (i) => setAttachments(prev => ({ ...prev, files: prev.files.filter((_, idx) => idx !== i) }))
  const removeLink = (i) => setAttachments(prev => ({ ...prev, links: prev.links.filter((_, idx) => idx !== i) }))

  const handleCategoryChange = (e) => {
    if (e.target.value === '__new__') {
      setShowNewCat(true)
      setCategory('')
    } else {
      setCategory(e.target.value)
      setShowNewCat(false)
    }
  }

  const handleCreateCategory = () => {
    const name = newCatName.trim()
    if (!name) return
    const value = name.toLowerCase().replace(/\s+/g, '-')
    onAddCategory({ value, label: name, color: newCatColor })
    setCategory(value)
    setShowNewCat(false)
    setNewCatName('')
    setNewCatColor('#5a8f7b')
  }

  const handleShip = useCallback(() => {
    if (!title.trim() || phase !== 'editing') return

    const note = {
      title: title.trim(),
      description: editorRef.current?.innerHTML || '',
      category,
      attachments: { ...attachments },
      noteColor,
    }

    shipDataRef.current = { title: title.trim(), category, noteColor }

    const w = window.innerWidth
    const h = window.innerHeight
    setBoxAnimVals({
      centerX: w / 2 - 70,
      centerY: h * 0.38,
      conveyorY: h - 155,
      exitX: w + 220,
    })

    setPhase('packaging')

    setTimeout(() => {
      setPhase('shipping')
      onShip(note)
      setTimeout(() => {
        setTitle('')
        setCategory('')
        setNoteColor('#fffef7')
        setAttachments({ files: [], links: [] })
        setShowLinkInput(false)
        setShowNewCat(false)
        setLinkUrl('')
        if (editorRef.current) editorRef.current.innerHTML = ''
        setShipCount(c => c + 1)
        setPhase('editing')
        setBoxAnimVals(null)
        shipDataRef.current = null
      }, 1300)
    }, 600)
  }, [title, category, attachments, noteColor, phase, onShip])

  const getCategoryColor = (val) => {
    const cat = categories.find(c => c.value === val)
    return cat ? cat.color : 'transparent'
  }

  const boxStyles = (color) => {
    if (isDefaultColor(color)) return {}
    return {
      '--cb-lighter': color,
      '--cb-light': lightenHex(color, 0.85),
      '--cb-base': lightenHex(color, 0.7),
      '--cb-dark': darkenHex(color, 0.55),
      '--cb-shadow': darkenHex(color, 0.4),
    }
  }

  const sd = shipDataRef.current

  return (
    <div className="shipping-panel">
      <div className="shipping-stage">
        <AnimatePresence mode="wait">
          {phase === 'editing' && (
            <motion.div
              key={`form-${shipCount}`}
              className="note-form-container"
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.7, y: -10 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="note-form" style={{ backgroundColor: noteColor }}>
                <div className="form-header">
                  <div className="form-header-line" />
                  <span className="form-header-text">new note</span>
                  <div className="form-header-line" />
                </div>

                <input
                  className="note-title-input"
                  placeholder="Title"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  maxLength={80}
                />

                <div className="formatting-toolbar">
                  <button className="fmt-btn" onMouseDown={e => { e.preventDefault(); applyFormat('bold') }} title="Bold">
                    <Bold size={14} />
                  </button>
                  <button className="fmt-btn" onMouseDown={e => { e.preventDefault(); applyFormat('italic') }} title="Italic">
                    <Italic size={14} />
                  </button>
                  <button className="fmt-btn" onMouseDown={e => { e.preventDefault(); applyFormat('underline') }} title="Underline">
                    <Underline size={14} />
                  </button>
                  <div className="toolbar-divider" />
                  <button className="fmt-btn" onMouseDown={e => { e.preventDefault(); applyFormat('insertUnorderedList') }} title="Bullet List">
                    <List size={14} />
                  </button>
                  <div className="toolbar-divider" />
                  <label className="color-picker-wrap" title="Text Color">
                    <Palette size={14} />
                    <input
                      type="color"
                      defaultValue="#3d3229"
                      className="color-picker-input"
                      onChange={e => applyFormat('foreColor', e.target.value)}
                    />
                  </label>
                </div>

                <div className="note-color-row">
                  <span className="color-label">Color</span>
                  {NOTE_COLORS.map(c => (
                    <button
                      key={c.hex}
                      className={`note-color-swatch ${noteColor === c.hex ? 'active' : ''}`}
                      style={{ backgroundColor: c.hex }}
                      onClick={() => setNoteColor(c.hex)}
                      aria-label={`${c.name} note color`}
                    />
                  ))}
                </div>

                <div
                  className="note-editor"
                  contentEditable
                  ref={editorRef}
                  data-placeholder="Write your note..."
                  suppressContentEditableWarning
                />

                <div className="attachments-area">
                  <div className="attach-buttons">
                    <button className="attach-btn" onClick={() => fileInputRef.current?.click()}>
                      <Paperclip size={13} />
                      <span>File</span>
                    </button>
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleFileChange}
                      multiple
                      style={{ display: 'none' }}
                    />
                    <button
                      className={`attach-btn ${showLinkInput ? 'active' : ''}`}
                      onClick={() => setShowLinkInput(!showLinkInput)}
                    >
                      <Link2 size={13} />
                      <span>Link</span>
                    </button>
                  </div>

                  <AnimatePresence>
                    {showLinkInput && (
                      <motion.div
                        className="link-input-row"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.2 }}
                      >
                        <input
                          className="link-input"
                          placeholder="Paste URL..."
                          value={linkUrl}
                          onChange={e => setLinkUrl(e.target.value)}
                          onKeyDown={e => e.key === 'Enter' && handleAddLink()}
                          autoFocus
                        />
                        <button className="link-add-btn" onClick={handleAddLink}>Add</button>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {(attachments.files.length > 0 || attachments.links.length > 0) && (
                    <div className="attached-list">
                      {attachments.files.map((f, i) => (
                        <span key={`f-${i}`} className="chip file-chip">
                          <Paperclip size={11} />
                          <span>{f.name}</span>
                          <button className="chip-remove" onClick={() => removeFile(i)}><X size={10} /></button>
                        </span>
                      ))}
                      {attachments.links.map((l, i) => (
                        <span key={`l-${i}`} className="chip link-chip">
                          <Link2 size={11} />
                          <span>{l.length > 30 ? l.slice(0, 30) + '…' : l}</span>
                          <button className="chip-remove" onClick={() => removeLink(i)}><X size={10} /></button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="note-footer">
                  <div className="category-area">
                    <div className="category-wrapper">
                      {category && (
                        <span className="category-dot" style={{ backgroundColor: getCategoryColor(category) }} />
                      )}
                      <select className="category-select" value={category} onChange={handleCategoryChange}>
                        <option value="">Category</option>
                        {categories.map(c => (
                          <option key={c.value} value={c.value}>{c.label}</option>
                        ))}
                        <option value="__new__">+ New Category</option>
                      </select>
                      <ChevronDown size={13} className="select-icon" />
                    </div>

                    <AnimatePresence>
                      {showNewCat && (
                        <motion.div
                          className="new-cat-form"
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.2 }}
                        >
                          <input
                            className="new-cat-input"
                            placeholder="Category name"
                            value={newCatName}
                            onChange={e => setNewCatName(e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && handleCreateCategory()}
                            autoFocus
                          />
                          <input
                            type="color"
                            value={newCatColor}
                            onChange={e => setNewCatColor(e.target.value)}
                            className="new-cat-color"
                          />
                          <button className="new-cat-add" onClick={handleCreateCategory}>
                            <Plus size={12} />
                          </button>
                          <button className="new-cat-cancel" onClick={() => setShowNewCat(false)}>
                            <X size={12} />
                          </button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  <button className="ship-btn" onClick={handleShip} disabled={!title.trim()}>
                    <Send size={15} />
                    <span>Ship</span>
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {phase !== 'editing' && (
            <motion.div
              key="packaging-placeholder"
              className="packaging-placeholder"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            />
          )}
        </AnimatePresence>
      </div>

      {/* Fixed-position box animation overlay */}
      <AnimatePresence>
        {(phase === 'packaging' || phase === 'shipping') && boxAnimVals && (
          <motion.div
            key="box-overlay"
            className="box-anim-overlay"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <motion.div
              className="box-anim-mover"
              initial={{
                top: boxAnimVals.centerY,
                left: boxAnimVals.centerX,
                scale: 0.3,
                opacity: 0,
              }}
              animate={
                phase === 'packaging'
                  ? {
                      top: boxAnimVals.centerY,
                      left: boxAnimVals.centerX,
                      scale: 1,
                      opacity: 1,
                      rotate: 0,
                    }
                  : {
                      top: [boxAnimVals.centerY, boxAnimVals.conveyorY, boxAnimVals.conveyorY],
                      left: [boxAnimVals.centerX, boxAnimVals.centerX, boxAnimVals.exitX],
                      scale: [1, 0.7, 0.7],
                      rotate: [0, 0, 3],
                      opacity: 1,
                    }
              }
              transition={
                phase === 'packaging'
                  ? { duration: 0.5, ease: [0.34, 1.56, 0.64, 1] }
                  : { duration: 1.2, times: [0, 0.3, 1], ease: 'easeInOut' }
              }
            >
              <div className="anim-box" style={boxStyles(sd?.noteColor)}>
                <div className="anim-box-flaps">
                  <div className="anim-flap anim-flap-l" />
                  <div className="anim-flap anim-flap-r" />
                </div>
                <div className="anim-box-body">
                  <div className="anim-box-tape" />
                  <div className="anim-box-label">
                    <span>{sd?.title}</span>
                    {sd?.category && (
                      <span className="anim-label-dot" style={{ backgroundColor: getCategoryColor(sd.category) }} />
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default ShippingPanel
