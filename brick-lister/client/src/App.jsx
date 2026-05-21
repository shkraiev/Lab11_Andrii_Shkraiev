import { Routes, Route, Link } from 'react-router-dom'
import Layout from './components/Layout/Layout.jsx'
import Intro from './pages/Intro/Intro.jsx'
import Sets from './pages/Sets/Sets.jsx'
import Parts from './pages/Parts/Parts.jsx'
import Help from './pages/Help/Help.jsx'

function NotFound() {
  return (
    <div style={{ padding: '2rem', textAlign: 'center' }}>
      <h1>404</h1>
      <p>Strona nie została znaleziona.</p>
      <Link to="/">Wróć na stronę główną</Link>
    </div>
  )
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Intro />} />
        <Route path="sets" element={<Sets />} />
        <Route path="parts" element={<Parts />} />
        <Route path="parts/:setId" element={<Parts />} />
        <Route path="help" element={<Help />} />
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}

export default App
