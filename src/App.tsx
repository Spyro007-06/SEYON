import { Closing } from './components/Closing'
import { Collection } from './components/Collection'
import { CustomOrder } from './components/CustomOrder'
import { Details } from './components/Details'
import { Hero } from './components/Hero'
import { Nav } from './components/Nav'
import { Statement } from './components/Statement'
import { Visit } from './components/Visit'

export function App() {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Nav />
      <main id="main">
        <span id="top" />
        <Hero />
        <Statement />
        <Collection />
        <Details />
        <CustomOrder />
        <Visit />
      </main>
      <Closing />
    </>
  )
}
