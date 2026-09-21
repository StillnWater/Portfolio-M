export type Project = {
  id: string
  name: string
  type: string
  status: string
  description: string
  url: string
  technologies: string[]
  features: string[]
  evidence: string
  connectedSkills: string[]
}

export const projects: Project[] = [
  {
    id: 'WEB-001',
    name: 'CV Builder',
    type: 'Web Application',
    status: 'Completed',
    description:
      'A browser-based CV builder focused on local editing, custom routing, drag-and-drop organization, and export-friendly layout design.',
    url: 'https://github.com/StillnWater/CV-Builder',
    technologies: ['React 19', 'Vite', 'JavaScript', 'CSS Modules', 'localStorage', 'HTML5 Drag & Drop'],
    features: [
      'Live preview updates as CV fields are edited',
      'Drag-and-drop arrangement for sections',
      'Custom client-side router without React Router',
      'localStorage-backed persistence',
      'Responsive desktop and mobile layout',
      'Print-friendly export layout',
    ],
    evidence: 'HIGH',
    connectedSkills: ['React', 'JavaScript', 'Vite', 'CSS', 'HTML', 'State Management'],
  },
  {
    id: 'GIT-001',
    name: 'Public Repository Archive',
    type: 'Profile Repository Index',
    status: 'Active',
    description:
      'The public GitHub footprint includes 43 repositories, with only some repositories having README-backed narrative detail visible.',
    url: 'https://github.com/StillnWater?tab=repositories',
    technologies: ['Git', 'GitHub'],
    features: ['43 public repositories', 'Pull Shark and Pair Extraordinaire awards', 'YOLO achievement', 'Org membership in eOzkull'],
    evidence: 'HIGH',
    connectedSkills: ['Git', 'GitHub', 'Version Control'],
  },
]
