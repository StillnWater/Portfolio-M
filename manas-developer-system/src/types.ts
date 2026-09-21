export type SiteFilter = 'ALL' | 'ABILITIES' | 'TECHNOLOGIES' | 'PROJECTS' | 'ACHIEVEMENTS' | 'EDUCATION' | 'EXPERIENCE'

export type SkillNode = {
  name: string
  x: number
  y: number
  level: 'root' | 'branch'
}
