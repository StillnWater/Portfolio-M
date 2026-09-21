export const weights = {
  usage: 0.3,
  repoEvidence: 0.2,
  complexity: 0.15,
  recency: 0.15,
  breadth: 0.1,
  documentation: 0.1,
}

export const coreWeights = {
  breadth: 0.2,
  depth: 0.22,
  evidence: 0.2,
  recency: 0.14,
  complexity: 0.14,
  activity: 0.1,
}

export const coreSignals = {
  breadth: { value: 74, why: 'Six declared stacks across frontend, backend, AI/data, design, cloud and tooling.' },
  depth: { value: 68, why: 'One flagship project is documented in depth; most repositories are not publicly examined.' },
  evidence: { value: 71, why: '43 public repositories, with one README-backed flagship project and platform awards.' },
  recency: { value: 82, why: 'Flagship usage reflects React 19 and Vite, indicating current tooling.' },
  complexity: { value: 72, why: 'Custom client-side routing, drag-and-drop, state persistence, and responsive output.' },
  activity: { value: 63, why: 'GitHub awards, 14 followers, and public org membership indicate active participation.' },
}

export const attributes = [
  { key: 'ENGINEERING', label: 'Engineering', value: 82, meaning: 'Core engineering and system design' },
  { key: 'FRONTEND', label: 'Frontend', value: 87, meaning: 'React and interface implementation' },
  { key: 'BACKEND', label: 'Backend', value: null, meaning: 'Insufficient public evidence' },
  { key: 'AI / DATA', label: 'AI / Data', value: null, meaning: 'Insufficient public evidence' },
  { key: 'DESIGN', label: 'Design', value: 74, meaning: 'Figma, Canva, and interface work' },
  { key: 'PROJECT DEPTH', label: 'Project Depth', value: 81, meaning: 'Architectural and project-backed evidence' },
]
