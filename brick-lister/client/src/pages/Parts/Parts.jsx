import { useEffect, useMemo, useState, useCallback } from 'react'
import { useParams, Link } from 'react-router-dom'
import CsvDownloader from 'react-csv-downloader'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import RegularList from '../../components/RegularList/RegularList.jsx'
import ListItem from '../../components/ListItem/ListItem.jsx'
import styles from './Parts.module.css'

const storageKey = (setId) => `brick-lister:set:${setId}`

const CSV_COLUMNS = [
  { id: 'PartNum', displayName: 'PartNum' },
  { id: 'Name', displayName: 'Name' },
  { id: 'Quantity', displayName: 'Quantity' },
  { id: 'Price', displayName: 'Price' },
  { id: 'Value', displayName: 'Value' },
]

function Parts() {
  const { setId } = useParams()

  const [parts, setParts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const loadFromApi = useCallback(() => {
    setLoading(true)
    setError(null)
    fetch(`/api/sets/${setId}/parts`)
      .then(async (res) => {
        if (!res.ok) {
          const body = await res.json().catch(() => ({}))
          throw new Error(body.error || `HTTP ${res.status}`)
        }
        return res.json()
      })
      .then((data) => {
        setParts(data)
        setLoading(false)
      })
      .catch((err) => {
        setError(err.message)
        setLoading(false)
      })
  }, [setId])

  useEffect(() => {
    if (!setId) return
    const cached = localStorage.getItem(storageKey(setId))
    if (cached) {
      try {
        const data = JSON.parse(cached)
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setParts(data)
        setLoading(false)
        return
      } catch {
        localStorage.removeItem(storageKey(setId))
      }
    }
    loadFromApi()
  }, [setId, loadFromApi])

  useEffect(() => {
    if (!setId || loading || error || parts.length === 0) return
    localStorage.setItem(storageKey(setId), JSON.stringify(parts))
  }, [parts, setId, loading, error])

  const handleQuantityChange = useCallback((partNum, newQty) => {
    setParts((prev) =>
      prev.map((p) =>
        p.PartNum === partNum ? { ...p, Quantity: String(newQty) } : p,
      ),
    )
  }, [])

  const handleReset = () => {
    localStorage.removeItem(storageKey(setId))
    loadFromApi()
  }

  const totalValue = useMemo(
    () =>
      parts.reduce((sum, p) => {
        const q = Number(p.Quantity) || 0
        const price = Number(p.Price) || 0
        return sum + q * price
      }, 0),
    [parts],
  )

  const csvData = useMemo(
    () =>
      parts.map((p) => {
        const q = Number(p.Quantity) || 0
        const price = Number(p.Price) || 0
        return {
          PartNum: p.PartNum ?? '',
          Name: p.Name ?? '',
          Quantity: String(q),
          Price: price.toFixed(2),
          Value: (q * price).toFixed(2),
        }
      }),
    [parts],
  )

  const generatePdf = () => {
    const doc = new jsPDF()
    doc.setFontSize(16)
    doc.text(`Zestaw: ${setId}`, 14, 20)
    doc.setFontSize(10)
    doc.text(`Wygenerowano: ${new Date().toLocaleString('pl-PL')}`, 14, 28)

    autoTable(doc, {
      startY: 35,
      head: [['Numer', 'Nazwa', 'Ilosc', 'Cena (PLN)', 'Wartosc (PLN)']],
      body: parts.map((p) => {
        const q = Number(p.Quantity) || 0
        const price = Number(p.Price) || 0
        return [
          p.PartNum ?? '',
          p.Name ?? '',
          String(q),
          price.toFixed(2),
          (q * price).toFixed(2),
        ]
      }),
      foot: [['', '', '', 'Razem:', totalValue.toFixed(2)]],
      headStyles: { fillColor: [90, 61, 122] },
      footStyles: { fillColor: [243, 236, 250], textColor: [90, 61, 122], fontStyle: 'bold' },
      styles: { fontSize: 9 },
    })

    doc.save(`set-${setId}-parts.pdf`)
  }

  if (!setId) {
    return (
      <section className={styles.empty}>
        <h1>Części</h1>
        <p>Wybierz zestaw z listy Sets.</p>
        <Link to="/sets" className={styles.linkButton}>
          Przejdź do listy zestawów →
        </Link>
      </section>
    )
  }

  const hasData = !loading && !error && parts.length > 0

  return (
    <section className={styles.page}>
      <header className={styles.header}>
        <div>
          <Link to="/sets" className={styles.back}>
            ← Zestawy
          </Link>
          <h1 className={styles.title}>Zestaw: {setId}</h1>
        </div>
        <div className={styles.actions}>
          <button
            type="button"
            className={styles.buttonOutline}
            onClick={handleReset}
            disabled={loading}
          >
            Resetuj do CSV
          </button>
        </div>
      </header>

      {loading && <p className={styles.status}>Ładowanie części...</p>}

      {error && (
        <div className={styles.errorBox}>
          <p>
            <strong>Błąd ładowania:</strong> {error}
          </p>
          <p className={styles.errorHint}>
            Sprawdź, czy w katalogu <code>media/</code> istnieje plik{' '}
            <code>{setId}_parts.csv</code>.
          </p>
          <Link to="/sets" className={styles.linkButton}>
            Wróć do listy zestawów
          </Link>
        </div>
      )}

      {hasData && (
        <>
          <div className={styles.toolbar}>
            <div className={styles.toolbarInfo}>
              <span className={styles.toolbarLabel}>Eksport:</span>
              <span className={styles.toolbarHint}>
                {parts.length} pozycji · suma {totalValue.toFixed(2)} PLN
              </span>
            </div>
            <div className={styles.toolbarActions}>
              <CsvDownloader
                columns={CSV_COLUMNS}
                datas={csvData}
                filename={`set-${setId}-parts`}
                separator=","
                wrapColumnChar='"'
              >
                <button type="button" className={styles.buttonOutline}>
                  Pobierz CSV
                </button>
              </CsvDownloader>
              <button
                type="button"
                className={styles.button}
                onClick={generatePdf}
              >
                Generuj PDF
              </button>
            </div>
          </div>

          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th />
                  <th>Część</th>
                  <th>Ilość</th>
                  <th className={styles.thRight}>Cena</th>
                  <th className={styles.thRight}>Wartość</th>
                </tr>
              </thead>
              <tbody>
                <RegularList
                  items={parts}
                  resourceName="part"
                  itemComponent={ListItem}
                  onQuantityChange={handleQuantityChange}
                />
              </tbody>
              <tfoot>
                <tr>
                  <td colSpan="4" className={styles.totalLabel}>
                    Razem:
                  </td>
                  <td className={styles.totalValue}>
                    {totalValue.toFixed(2)} PLN
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </>
      )}
    </section>
  )
}

export default Parts
