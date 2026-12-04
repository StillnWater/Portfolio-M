# Manas Developer System

An interactive portfolio built as a game-inspired developer status screen. It presents projects, abilities, profile signals, and contact links as a navigable system interface.

## Experience

- **System overview:** a computed core index and tier, derived from the portfolio's configured signals.
- **Ability matrix:** searchable skill entries with supporting evidence.
- **Project archive:** a browsable project collection with connected skills.
- **Cinematic environment:** Three.js world elements, a particle field, scroll-reactive interactions, and motion transitions.
- **Keyboard command palette:** press `Ctrl+K` or `⌘K` to search sections and open GitHub or LinkedIn. Use the arrow keys to move, Enter to open, and Escape to close.

## Run locally

```bash
cd manas-developer-system
npm install
npm run dev
```

Create a production build with:

```bash
npm run build
```

Run the configured linter with:

```bash
npm run lint
```

## Project details

The project uses React, TypeScript, Vite, Framer Motion, GSAP, Three.js, and Lucide icons. Portfolio content is maintained in `src/data`; visual components and interaction hooks live in `src/components` and `src/hooks`.

## Links

- GitHub: [StillnWater](https://github.com/StillnWater)
- LinkedIn: [Manas Bhasker](https://www.linkedin.com/in/manas-bhasker-6a6b28395)
