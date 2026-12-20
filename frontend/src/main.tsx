import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/onest'
import '@fontsource-variable/unbounded'
import './styles.css'
import IdeaApp from './IdeaApp'
import PlannerApp from './App'

// The idea-to-report tool is the main page. The IT planner stays reachable at
// ?view=it-planner (a query parameter, so the page keeps its own #anchors).
// The register statistics page was removed on 20 Dec 2026.

function Router() {
  const view = new URLSearchParams(window.location.search).get('view')
  if (view === 'it-planner') return <PlannerApp />
  return <IdeaApp />
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Router />
  </StrictMode>,
)
