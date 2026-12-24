import { useEffect, useState } from 'react'
import { Closing } from './components/Closing'
import { Collection } from './components/Collection'
import { CustomOrder } from './components/CustomOrder'
import { Details } from './components/Details'
import { Hero } from './components/Hero'
import { Nav } from './components/Nav'
import { Statement } from './components/Statement'
import { Visit } from './components/Visit'
import { loadLiveContent } from './content/live'
import { searchDetails } from './lib/search'

export function App() {
  // The landing screen shows at once. The rest waits for the admin's saved content (or for it to fail
  // or time out), so no old price or hidden piece appears and then changes.
  const [ready, setReady] = useState(false)
  useEffect(() => {
    loadLiveContent().finally(() => setReady(true))
  }, [])

  // A link to a section can be used before that section is there: go to it now, unless the visitor has scrolled on
  useEffect(() => {
    if (ready && window.scrollY < window.innerHeight)
      document.getElementById(window.location.hash.slice(1))?.scrollIntoView()
  }, [ready])

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: searchDetails() }} />
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Nav />
      <main id="main">
        <span id="top" />
        <Hero />
        {ready && (
          <>
            <Statement />
            <Collection />
            <Details />
            <CustomOrder />
            <Visit />
          </>
        )}
      </main>
      {/* Until then, about as much room as the rest takes up, so a reload returns to the same place on the page */}
      {ready ? <Closing /> : <div style={{ height: '1000vh' }} />}
    </>
  )
}
