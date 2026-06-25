// Square UI shell data — collections shown in the sidebar, sample bookmark
// contents for the non-tree collections, and the tag list.
// The "grade-4-6" collection is special: its content is the living peach tree.

export const COLLECTIONS = [
  { id: 'grade-4-6', name: 'Grade(4-6)', icon: 'sprout', tree: true },
  { id: 'grade-7-9', name: 'Grade(7-9)', icon: 'book' },
  { id: 'grade-10-12', name: 'Grade(10-12)', icon: 'atom' },
  { id: 'tertiary', name: 'Tertiary', icon: 'cap' },
  { id: 'optional-design', name: 'Optional Design', icon: 'design' },
  { id: 'optional-design-2', name: 'Optional Design 2', icon: 'layers' },
  { id: 'optional-design-3', name: 'Optional Design 3', icon: 'sparkles' },
  { id: 'optional-design-4', name: 'Optional Design 4', icon: 'mountain' },
  { id: 'optional-design-5', name: 'Optional Design 5', icon: 'globe' },
]

export const TAGS = [
  { name: 'React', color: '#61DAFB' },
  { name: 'TypeScript', color: '#3178C6' },
  { name: 'UI/UX', color: '#EC4899' },
  { name: 'Next.js', color: '#A1A1AA' },
  { name: 'Tailwind', color: '#38BDF8' },
  { name: 'Tutorial', color: '#22C55E' },
  { name: 'Documentation', color: '#F59E0B' },
  { name: 'Free', color: '#34D399' },
]

export const SECONDARY = [
  
  { id: 'favorites', name: 'Favorites', icon: 'star' },
  { id: 'archive', name: 'Archive', icon: 'archive' },
  { id: 'trash', name: 'Trash', icon: 'trash' },
]

// Sample bookmark contents for the non-tree collections.
export const BOOKMARKS = [
  { collection: 'grade-7-9', title: 'MDN Web Docs', domain: 'developer.mozilla.org', desc: 'The canonical reference for HTML, CSS, and JavaScript.', tags: ['Documentation', 'Free'], hue: 18 },
  { collection: 'grade-7-9', title: 'JavaScript.info', domain: 'javascript.info', desc: 'The modern JavaScript tutorial, from basics to advanced.', tags: ['Tutorial', 'Free'], hue: 48 },
  { collection: 'grade-7-9', title: 'Flexbox Froggy', domain: 'flexboxfroggy.com', desc: 'Learn CSS flexbox by helping frogs find their lily pads.', tags: ['UI/UX', 'Tutorial'], hue: 130 },
  { collection: 'grade-7-9', title: 'Tailwind CSS Docs', domain: 'tailwindcss.com', desc: 'Utility-first CSS framework documentation and playground.', tags: ['Tailwind', 'Documentation'], hue: 198 },
  { collection: 'grade-7-9', title: 'Frontend Mentor', domain: 'frontendmentor.io', desc: 'Real-world HTML/CSS/JS challenges with designs.', tags: ['UI/UX', 'Free'], hue: 252 },
  { collection: 'tertiary', title: 'React Docs', domain: 'react.dev', desc: 'The official React documentation with interactive examples.', tags: ['React', 'Documentation'], hue: 196 },
  { collection: 'tertiary', title: 'TypeScript Handbook', domain: 'typescriptlang.org', desc: 'Everything you need to know about the type system.', tags: ['TypeScript', 'Documentation'], hue: 212 },
  { collection: 'tertiary', title: 'Next.js Learn', domain: 'nextjs.org/learn', desc: 'Build a full-stack web app with the App Router, step by step.', tags: ['Next.js', 'Tutorial'], hue: 220 },
  { collection: 'tertiary', title: 'Refactoring UI', domain: 'refactoringui.com', desc: 'Make your apps look professional with simple design tactics.', tags: ['UI/UX', 'React'], hue: 320 },
  { collection: 'tertiary', title: 'Patterns.dev', domain: 'patterns.dev', desc: 'Modern web app design patterns & component architectures.', tags: ['React', 'Free'], hue: 280 },
]
