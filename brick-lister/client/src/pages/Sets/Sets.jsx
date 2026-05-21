import { useEffect, useState } from 'react'
import SetCard from '../../components/SetCard/SetCard.jsx'
import styles from './Sets.module.css'

function Sets() {
  const [sets, setSets] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let cancelled = false
    fetch('/api/sets')
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        return res.json()
      })
      .then((data) => {
        if (!cancelled) {
          setSets(data)
          setLoading(false)
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.message)
          setLoading(false)
        }
      })
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <section className={styles.page}>
      <h1 className={styles.title}>Zestawy</h1>

      {loading && <p className={styles.status}>Ładowanie zestawów...</p>}

      {error && (
        <p className={`${styles.status} ${styles.error}`}>
          Błąd ładowania: {error}
        </p>
      )}

      {!loading && !error && sets.length === 0 && (
        <div className={styles.empty}>
          <p>Brak zestawów. Dodaj pliki do katalogu media/</p>
          <p className={styles.hint}>
            Format nazw: <code>{'{id}'}_preview.jpg</code>,{' '}
            <code>{'{id}'}_parts.csv</code>,{' '}
            <code>{'{id}'}_instruction.pdf</code> (np. <code>6277_preview.jpg</code>)
          </p>
        </div>
      )}

      {!loading && !error && sets.length > 0 && (
        <div className={styles.grid}>
          {sets.map((s) => (
            <SetCard key={s.id} {...s} />
          ))}
        </div>
      )}
    </section>
  )
}

export default Sets
