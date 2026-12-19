import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/onest'
import '@fontsource-variable/unbounded'
import './styles.css'
import IdeaApp from './IdeaApp'
import PlannerApp from './App'
import LegacyApp from './LegacyApp'

// The idea-to-report tool is the main page. The IT planner and the register
// statistics stay reachable at ?view=it-planner and ?view=stats (a query
// parameter, so each page keeps its own #anchors).
function Router() {
  const view = new URLSearchParams(window.location.search).get('view')
  if (view === 'it-planner') return <PlannerApp />
  if (view === 'stats') return <LegacyApp />
  return <IdeaApp />
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Router />
  </StrictMode>,
)
