import { useEffect } from 'react'
import './App.css'
import Heading from './components/Heading'
import Projects from './components/Projects/Projects'
import Experience from './components/Experience'
import Education from './components/Education'
import Contact from './components/Contact'

// Arriving from another page (e.g. /playground/ → /#contact), the browser looks for the
// hash target before React has rendered it, so scroll there ourselves once it exists.
// #projects is skipped: Projects aligns its pinned section itself.
function useScrollToHashOnLoad() {
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1))
    if (!id || id === 'projects') return

    let userScrolled = false
    const stop = () => { userScrolled = true }
    const userEvents = ['wheel', 'touchstart', 'keydown', 'pointerdown']
    userEvents.forEach((type) => window.addEventListener(type, stop, { passive: true, once: true }))

    const jump = () => {
      if (userScrolled || window.location.hash.slice(1) !== id) return
      document.getElementById(id)?.scrollIntoView({ behavior: 'instant' })
    }

    // Once fonts settle, then again after images load in case the layout shifted.
    document.fonts.ready.then(jump)
    if (document.readyState === 'complete') jump()
    else window.addEventListener('load', jump, { once: true })

    return () => {
      userEvents.forEach((type) => window.removeEventListener(type, stop))
      window.removeEventListener('load', jump)
    }
  }, [])
}

function App() {
  useScrollToHashOnLoad()

  return (
    <main>
    <Heading/>
    <Projects/>
    <Experience/>
    <Education/>
    <Contact/>
    </main>
  )
}

export default App
