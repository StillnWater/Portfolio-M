export type Achievement = {
  tag: string
  name: string
  rare: boolean
  description: string
}

export const achievements: Achievement[] = [
  { tag: 'PS', name: 'Pull Shark', rare: true, description: 'GitHub platform award for merged pull requests.' },
  { tag: 'PE', name: 'Pair Extraordinaire', rare: true, description: 'GitHub platform award for co-authored commits.' },
  { tag: 'YL', name: 'YOLO', rare: true, description: 'GitHub platform award for merging without review.' },
  { tag: 'AK', name: 'Archive Keeper', rare: false, description: '43 public repositories maintained on GitHub.' },
  { tag: 'RT', name: 'Router Wright', rare: false, description: 'Client-side router built from scratch in CV-Builder rather than using a framework route library.' },
  { tag: 'SW', name: 'State Weaver', rare: false, description: 'Context-based state and localStorage persistence are implemented in the project.' },
  { tag: 'GM', name: 'Guild Member', rare: false, description: 'Member of the eOzkull GitHub organisation.' },
  { tag: 'UF', name: 'Interface Forge', rare: false, description: 'Figma and Canva are named in the profile for interface prototyping and brand work.' },
]
