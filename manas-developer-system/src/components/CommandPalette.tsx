import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { ArrowRight, Command, Search, X } from 'lucide-react'
import './CommandPalette.css'

type PaletteCommand = {
  label: string
  description: string
  category: string
  target: string
  keywords: string
}

const commands: PaletteCommand[] = [
  { label: 'System Status', description: 'View the core index and attributes', category: 'Navigate', target: '#status', keywords: 'status score index attributes' },
  { label: 'Ability Matrix', description: 'Explore skills and technical abilities', category: 'Navigate', target: '#tree', keywords: 'skills technology matrix abilities' },
  { label: 'Project Archive', description: 'Browse selected work and projects', category: 'Navigate', target: '#archive', keywords: 'projects work archive portfolio' },
  { label: 'Contact Terminal', description: 'Open verified contact channels', category: 'Navigate', target: '#contact', keywords: 'contact linkedin github social' },
  { label: 'GitHub Profile', description: 'Open repositories and source code', category: 'External', target: 'https://github.com/StillnWater', keywords: 'github source repositories code' },
  { label: 'LinkedIn Profile', description: 'Open the professional profile', category: 'External', target: 'https://www.linkedin.com/in/manas-bhasker-6a6b28395', keywords: 'linkedin professional profile' },
]

export function CommandPalette() {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)

  const filteredCommands = useMemo(() => {
    const term = query.trim().toLowerCase()
    if (!term) return commands
    return commands.filter((item) =>
      [item.label, item.description, item.category, item.keywords]
        .join(' ')
        .toLowerCase()
        .includes(term),
    )
  }, [query])

  useEffect(() => {
    function handleShortcut(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setOpen((current) => !current)
      } else if (event.key === 'Escape') {
        setOpen(false)
      }
    }

    window.addEventListener('keydown', handleShortcut)
    return () => window.removeEventListener('keydown', handleShortcut)
  }, [])

  useEffect(() => {
    if (open) {
      setQuery('')
      setActiveIndex(0)
      inputRef.current?.focus()
    }
  }, [open])

  useEffect(() => {
    setActiveIndex(0)
  }, [query])

  function runCommand(item: PaletteCommand) {
    setOpen(false)
    if (item.target.startsWith('#')) {
      const section = document.querySelector<HTMLElement>(item.target)
      if (section) {
        window.history.replaceState(null, '', item.target)
        section.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }
      return
    }
    window.open(item.target, '_blank', 'noopener,noreferrer')
  }

  function handleInputKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActiveIndex((current) => Math.min(current + 1, filteredCommands.length - 1))
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActiveIndex((current) => Math.max(current - 1, 0))
    } else if (event.key === 'Enter' && filteredCommands[activeIndex]) {
      event.preventDefault()
      runCommand(filteredCommands[activeIndex])
    }
  }

  return (
    <>
      <button
        className="command-trigger"
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open command palette"
      >
        <Command size={15} />
        <span>COMMAND</span>
        <kbd>⌘ K</kbd>
      </button>

      {open && (
        <div className="command-backdrop" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setOpen(false)
        }}>
          <section
            className="command-palette"
            role="dialog"
            aria-modal="true"
            aria-labelledby="command-palette-title"
          >
            <h2 id="command-palette-title" className="sr-only">Command palette</h2>
            <div className="command-search">
              <Search size={18} aria-hidden="true" />
              <input
                ref={inputRef}
                autoComplete="off"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={handleInputKeyDown}
                placeholder="Search sections, projects, or links..."
                aria-label="Search commands"
                aria-controls="command-results"
              />
              <button type="button" onClick={() => setOpen(false)} aria-label="Close command palette">
                <X size={17} />
              </button>
            </div>

            <div className="command-results" id="command-results" role="listbox" aria-label="Available commands">
              {filteredCommands.length ? filteredCommands.map((item, index) => (
                <button
                  className={index === activeIndex ? 'command-option is-active' : 'command-option'}
                  type="button"
                  role="option"
                  aria-selected={index === activeIndex}
                  key={item.label}
                  onMouseEnter={() => setActiveIndex(index)}
                  onClick={() => runCommand(item)}
                >
                  <span className="command-option-copy">
                    <strong>{item.label}</strong>
                    <small>{item.description}</small>
                  </span>
                  <span className="command-option-meta">{item.category}</span>
                  <ArrowRight size={15} aria-hidden="true" />
                </button>
              )) : (
                <p className="command-empty">No matching command. Try “projects” or “skills”.</p>
              )}
            </div>

            <footer className="command-footer">
              <span><kbd>↑</kbd><kbd>↓</kbd> Navigate</span>
              <span><kbd>↵</kbd> Open</span>
              <span><kbd>esc</kbd> Close</span>
            </footer>
          </section>
        </div>
      )}
    </>
  )
}
