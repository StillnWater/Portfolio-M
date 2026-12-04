import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowUpRight,
  Search,
  TerminalSquare,
} from 'lucide-react'
import { profile } from './data/profile'
import { projects } from './data/projects'
import { coreSignals, coreWeights, weights } from './data/systemConfig'
import { skills, skillCategories } from './data/skills'
import { NeuralParticleField } from './components/NeuralParticleField'
import { FantasyWorld } from './components/FantasyWorld'
import { CommandPalette } from './components/CommandPalette'
import { useScrollSystem } from './hooks/useScrollSystem'
import './App.css'

const round = (value: number) => Math.round(value)

const getMasteryScore = (signals: Record<string, number> | null) => {
  if (!signals) return null
  return round(
    Object.entries(weights).reduce(
      (total, [key, weight]) => total + (signals[key] ?? 0) * weight,
      0,
    ),
  )
}

const skillData = skills.map((skill) => ({
  ...skill,
  score: getMasteryScore(skill.signals),
}))

const coreIndex = round(
  Object.entries(coreWeights).reduce(
    (total, [key, value]) => total + (coreSignals[key as keyof typeof coreSignals]?.value ?? 0) * value,
    0,
  ),
)

const coreTier = coreIndex >= 85 ? 'APEX' : coreIndex >= 70 ? 'ASCENDANT' : coreIndex >= 55 ? 'ADEPT' : 'EMERGENT'

const searchableProjects = projects.map((project) => ({
  ...project,
  relatedSkills: project.connectedSkills,
}))

const categoryMap = skillCategories.map((category) => ({
  category,
  items: skillData.filter((skill) => skill.category === category),
}))

function App() {
  const [isBooted, setIsBooted] = useState(false)
  const [activeFilter, setActiveFilter] = useState('ALL')
  const [search, setSearch] = useState('')
  const [selectedSkill, setSelectedSkill] = useState<string | null>(null)
  const [coreClicks, setCoreClicks] = useState(0)
  const coreRef = useRef<HTMLDivElement>(null)
  const scrollProgressRef = useRef(0)

  useScrollSystem({ coreRef, scrollProgressRef })

  useEffect(() => {
    const timer = window.setTimeout(() => setIsBooted(true), 1600)
    return () => window.clearTimeout(timer)
  }, [])

  const filteredSkills = useMemo(() => {
    const term = search.trim().toLowerCase()
    if (!term) return skillData
    return skillData.filter((skill) =>
      [skill.name, skill.category, skill.source, skill.evidence.join(' '), skill.relatedSkills.join(' ')]
        .join(' ')
        .toLowerCase()
        .includes(term),
    )
  }, [search])

  const topAttributes = useMemo(() => {
    const categoryScores = categoryMap.map(({ category, items }) => {
      const values = items.map((skill) => skill.score).filter((score): score is number => score !== null)
      return {
        category,
        value: values.length ? round(values.reduce((sum, score) => sum + score, 0) / values.length) : null,
      }
    })

    return [
      { key: 'ENGINEERING', label: 'Engineering', value: categoryScores.find((item) => item.category === 'Core Engineering')?.value ?? null },
      { key: 'FRONTEND', label: 'Frontend', value: categoryScores.find((item) => item.category === 'Frontend Systems')?.value ?? null },
      { key: 'BACKEND', label: 'Backend', value: null },
      { key: 'AI / DATA', label: 'AI / Data', value: null },
      { key: 'DESIGN', label: 'Design', value: categoryScores.find((item) => item.category === 'Design Systems')?.value ?? null },
      { key: 'PROJECT DEPTH', label: 'Project Depth', value: 81 },
    ]
  }, [])

  const filters = ['ALL', 'ABILITIES', 'TECHNOLOGIES', 'PROJECTS']

  const handleCoreClick = () => {
    setCoreClicks((current) => {
      const next = current + 1
      if (next >= 5) {
        document.body.classList.add('gold-core')
        return 0
      }
      return next
    })
  }

  const selectedSkillData = skillData.find((skill) => skill.name === selectedSkill) ?? null

  return (
    <>
      <NeuralParticleField coreRef={coreRef} scrollProgressRef={scrollProgressRef} />
      <CommandPalette />

      <div className="scroll-state" data-scroll-state="top" aria-live="polite">
        <span className="scroll-state-line" />
        <span data-state-code>STATE 00</span>
        <strong data-state-label>SYSTEM READY</strong>
      </div>

      <div className={`boot-panel ${isBooted ? 'is-hidden' : ''}`} aria-live="polite">
        <div className="boot-stack">
          <div className="boot-line">SYSTEM INITIALIZING</div>
          <div className="boot-line">IDENTITY SCAN ........ COMPLETE</div>
          <div className="boot-line boot-name">MANAS BHASKER</div>
          <div className="boot-line">PROFILE DATA ........ VERIFIED</div>
          <div className="boot-line">ABILITY DATABASE ..... LOADED</div>
          <div className="boot-line">PROJECT MATRIX ....... LOADED</div>
          <div className="boot-line">SYSTEM CORE .......... ONLINE</div>
          <div className="boot-line boot-good">ANALYTICAL MODE ...... ACTIVE</div>
          <div className="boot-bar"><span /></div>
        </div>
        <button className="skip-button" type="button" onClick={() => setIsBooted(true)}>
          Skip
        </button>
      </div>

      <header className="site-header">
        <div className="wrap nav-shell">
          <a href="#top" className="brand-mark">
            MANAS BHASKER
          </a>
          <nav aria-label="System sections" className="main-nav">
            <a href="#status">Status</a>
            <a href="#tree">Matrix</a>
            <a href="#archive">Archive</a>
            <a href="#contact">Contact</a>
          </nav>
        </div>
      </header>

      <main id="top" className="page-shell">
        <FantasyWorld profile={profile} projects={projects} />

        <section className="hero wrap">
          <div className="hero-copy">
            <div className="system-status">
              <span className="status-dot" />
              System online — identity verified
            </div>
            <h1>
              MANAS
              <span>BHASKER</span>
            </h1>
            <div className="role-label">SOFTWARE DEVELOPER</div>
            <p>
              Builds interfaces and tools across frontend engineering, backend systems, and product-focused delivery. Public evidence supports React, JavaScript, GitHub workflow, and a strong browser-first development record.
            </p>
            <div className="cta-row">
              <a className="secondary-button" href="#archive">
                View Projects
              </a>
            </div>
            <div className="social-row">
              <a href={profile.links.github} target="_blank" rel="noreferrer">GitHub</a>
              <a href={profile.links.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
            </div>
          </div>

          <div ref={coreRef} className="core-hud" aria-label="System core">
            <div className="ring ring-outer" />
            <div className="ring ring-mid" />
            <div className="ring ring-inner" />
            <div className="core-glow" />
            <div className="core-center">
              <button type="button" className="core-trigger" onClick={handleCoreClick} aria-label="System core trigger" />
              <div className="core-name">MANAS</div>
              <div className="core-index">{coreIndex}</div>
              <div className="core-index-sub">/ 100</div>
              <div className="core-tier">{coreTier}</div>
            </div>
            {skillData.slice(0, 4).map((skill, index) => (
              <span key={skill.name} className={`core-node core-node-${index}`}>{skill.name}</span>
            ))}
            <div className="ring-label ring-label-1">PROFILE</div>
            <div className="ring-label ring-label-2">ABILITIES</div>
            <div className="ring-label ring-label-3">PROJECTS</div>
            <div className="ring-label ring-label-4">EVOLUTION</div>
            <div className="ring-label ring-label-5">SYSTEM DATA</div>
          </div>
        </section>

        <section id="status" className="wrap section-block">
          <div className="section-head">
            <span className="section-tag">01</span>
            <h2>System Status</h2>
          </div>
          <p className="section-copy">
            Portfolio-based system index derived from verified public evidence. The numbers describe what is visible in the public record rather than a claim about intrinsic human ability.
          </p>

          <div className="status-grid status-system-grid">
            <div className="panel status-panel" data-status-panel="attributes">
              <div className="panel-title">CORE ATTRIBUTES</div>
              <div className="attribute-list">
                {topAttributes.map((attribute) => (
                  <div className="attribute-row" data-status-attribute key={attribute.key}>
                    <span>{attribute.key}</span>
                    <div className="attribute-track" data-status-bar>
                      <span style={{ width: attribute.value ? `${attribute.value}%` : '0%' }} />
                    </div>
                    <strong data-status-value={attribute.value ?? undefined}>{attribute.value ?? '--'}</strong>
                  </div>
                ))}
              </div>
            </div>

            <div className="panel status-panel" data-status-panel="index">
              <div className="panel-title">CORE INDEX</div>
              <div className="core-metric-panel">
                <div className="core-score" data-status-core-score={coreIndex}>0<span>/ 100</span></div>
                <div className="core-calculation">
                  {Object.entries(coreSignals).map(([key, signal]) => (
                    <div className="calc-row" data-status-calc key={key}>
                      <span>{key}</span>
                      <div className="calc-bar" data-status-bar>
                        <span style={{ width: `${signal.value}%` }} />
                      </div>
                      <strong data-status-value={signal.value}>{signal.value}</strong>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="tree" className="wrap section-block">
          <div className="section-head">
            <span className="section-tag">02</span>
            <h2>Ability Matrix</h2>
          </div>
          <div className="panel matrix-panel">
            <div className="matrix-search">
              <Search size={16} />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search system..."
                aria-label="Search system ability matrix"
              />
            </div>
            <div className="matrix-visual" aria-label="Skill graph">
              <div className="tree-node root" data-matrix-node>CORE</div>
              <div className="tree-node branch branch-one" data-matrix-node>FRONTEND</div>
              <div className="tree-node branch branch-two" data-matrix-node>ENGINEERING</div>
              <div className="tree-node branch branch-three" data-matrix-node>AI / DATA</div>
              <div className="tree-node branch branch-four" data-matrix-node>DESIGN</div>
              <div className="tree-node branch branch-five" data-matrix-node>TOOLS</div>
              {filteredSkills.slice(0, 12).map((skill, index) => (
                <div
                  key={skill.name}
                  className={`mini-node node-${index}`}
                  data-matrix-node
                  onClick={() => setSelectedSkill(skill.name)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      setSelectedSkill(skill.name)
                    }
                  }}
                  tabIndex={0}
                  role="button"
                  aria-label={`Open ${skill.name} skill data`}
                >
                  {skill.name}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="archive" className="wrap section-block">
          <div className="section-head">
            <span className="section-tag">03</span>
            <h2>Project Archive</h2>
          </div>

          <div className="filter-row">
            {filters.map((filter) => (
              <button
                key={filter}
                type="button"
                className={`filter-chip ${activeFilter === filter ? 'active' : ''}`}
                onClick={() => setActiveFilter(filter)}
              >
                {filter}
              </button>
            ))}
          </div>

          <div className="project-grid" data-project-grid>
            {searchableProjects.map((project) => (
              <button key={project.id} type="button" className="project-card" data-project-card onClick={() => setSelectedSkill(project.connectedSkills[0])}>
                <div className="project-header">
                  <span className="project-id">{project.id}</span>
                  <span className="project-status">{project.status}</span>
                </div>
                <div className="project-name">{project.name}</div>
                <div className="project-type">{project.type}</div>
                <p>{project.description}</p>
                <div className="tag-cluster">
                  {project.technologies.slice(0, 4).map((tech) => (
                    <span key={tech}>{tech}</span>
                  ))}
                </div>
                <div className="project-actions">
                  <span>Inspect</span>
                  <ArrowUpRight size={14} />
                </div>
              </button>
            ))}
          </div>
        </section>

        <section id="contact" className="wrap section-block last-section">
          <div className="panel terminal-panel">
            <div className="terminal-header">
              <TerminalSquare size={16} />
              Communication terminal available
            </div>
            <h3>COMMUNICATION TERMINAL</h3>
            <p>
              Available channels are limited to public and verified profiles. No personal email is published and none is fabricated.
            </p>
            <div className="terminal-actions">
              <a className="primary-button inline" href={profile.links.linkedin} target="_blank" rel="noreferrer">
                <ArrowUpRight size={16} /> LinkedIn
              </a>
              <a className="secondary-button inline" href={profile.links.github} target="_blank" rel="noreferrer">
                <ArrowUpRight size={16} /> GitHub
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="wrap footer-shell">
          <span>MANAS BHASKER // SYSTEM CORE</span>
          <span>Portfolio-based index · derived from public evidence</span>
        </div>
      </footer>

      <AnimatePresence>
        {selectedSkillData && (
          <motion.div
            className="analysis-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedSkill(null)}
          >
            <motion.div
              className="skill-modal panel"
              initial={{ y: 18, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 12, opacity: 0 }}
              onClick={(event) => event.stopPropagation()}
            >
              <div className="modal-header">
                <div>
                  <small>TRACE ABILITY</small>
                  <h3>{selectedSkillData.name}</h3>
                </div>
                <button type="button" className="close-button" onClick={() => setSelectedSkill(null)}>
                  Close
                </button>
              </div>

              <div className="modal-body">
                <div className="modal-ring" style={{ background: `conic-gradient(#a88a4a ${selectedSkillData.score ?? 0}%, rgba(200,193,181,0.08) 0)` }}>
                  <span>{selectedSkillData.score ?? 'DATA'}</span>
                </div>

                <div className="modal-copy">
                  <p><strong>Category:</strong> {selectedSkillData.category}</p>
                  <p><strong>Confidence:</strong> {selectedSkillData.confidence.toUpperCase()}</p>
                  <p><strong>Evidence:</strong> {selectedSkillData.source}</p>
                  <p><strong>Related project:</strong> {selectedSkillData.projects.length ? selectedSkillData.projects.join(', ') : 'No public project located'}</p>
                </div>
              </div>

              <ul className="trace-list">
                {selectedSkillData.evidence.map((fact) => (
                  <li key={fact}>{fact}</li>
                ))}
              </ul>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="status-toast">{coreClicks > 0 ? `CORE RESONANCE ${coreClicks} / 5` : 'SYSTEM READY'}</div>
    </>
  )
}

export default App
