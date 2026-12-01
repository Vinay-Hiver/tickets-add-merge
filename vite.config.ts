import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// assetsInlineLimit 0: the omni-boilerplate UI masks SVG icons with CSS url(), which breaks when SVGs are inlined as data URIs.
// fs.strict false: the parent folder name contains a ':' which breaks Vite's file-access allow check (403).
export default defineConfig({
  plugins: [react()],
  // Pages: the prototype (index.html), the demo's intro slideshow (concept.html) and its run sheet (flows.html), the co-assignee demo's second view (co-assignee.html), the always-on-the-ticket notes version (ticket-notes.html), the conversation-sentiment options (sentiment.html) and a list of every page (otherlinks.html).
  build: {
    assetsInlineLimit: 0,
    rollupOptions: { input: { main: 'index.html', concept: 'concept.html', flows: 'flows.html', coAssignee: 'co-assignee.html', ticketNotes: 'ticket-notes.html', sentiment: 'sentiment.html', otherLinks: 'otherlinks.html' } },
  },
  server: { fs: { strict: false } },
})
