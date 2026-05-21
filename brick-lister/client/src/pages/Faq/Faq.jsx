import { useState } from 'react'
import faqData from '../../data/faq.json'
import styles from './Faq.module.css'

function Faq() {
  const [selectedId, setSelectedId] = useState(null)
  const selected = faqData.find((q) => q.id === selectedId)

  return (
    <section className={styles.faq}>
      <h2 className={styles.heading}>Najczęściej zadawane pytania</h2>

      <ol className={styles.list}>
        {faqData.map((item) => (
          <li key={item.id}>
            <button
              type="button"
              className={
                item.id === selectedId
                  ? `${styles.question} ${styles.active}`
                  : styles.question
              }
              onClick={() => setSelectedId(item.id)}
            >
              {item.question}
            </button>
          </li>
        ))}
      </ol>

      <div className={styles.answerBox}>
        {selected ? (
          <>
            <h3 className={styles.answerTitle}>{selected.question}</h3>
            <p className={styles.answerText}>{selected.answer}</p>
          </>
        ) : (
          <p className={styles.placeholder}>
            Wybierz pytanie z listy, aby zobaczyć odpowiedź.
          </p>
        )}
      </div>
    </section>
  )
}

export default Faq
