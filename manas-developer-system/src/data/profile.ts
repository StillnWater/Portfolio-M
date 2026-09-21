export const profile = {
  name: 'Manas Bhasker',
  handle: 'StillnWater',
  role: 'Full Stack Software Developer',
  location: 'Delhi, India',
  timezone: 'UTC +05:30',
  statement:
    'Builds and designs end-to-end: React front ends, Python and Node services, and the interface craft in between.',
  links: {
    github: 'https://github.com/StillnWater',
    linkedin: 'https://www.linkedin.com/in/manas-bhasker-6a6b28395',
    email: null,
  },
  github: {
    repos: 43,
    followers: 14,
    following: 12,
    starred: 2,
    org: 'eOzkull',
    awards: ['Pull Shark', 'Pair Extraordinaire', 'YOLO'],
  },
} as const

export const verifiedSources = {
  note:
    'Verified from public GitHub data available on 2026-09-17. LinkedIn access is restricted, so no LinkedIn profile fields are auto-extracted.',
  github: ['Public repo count', 'GitHub awards', 'Followers/following', 'Public org membership'],
  linkedin: ['Profile link only'],
}
