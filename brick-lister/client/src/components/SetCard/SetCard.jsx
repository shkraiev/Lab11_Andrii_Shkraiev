import { Link } from 'react-router-dom'
import styles from './SetCard.module.css'

function SetCard({ id, hasImage, hasParts, hasInstruction, imageUrl }) {
  return (
    <article className={styles.card}>
      <div className={styles.imageWrap}>
        {hasImage && imageUrl ? (
          <img src={imageUrl} alt={`Zestaw ${id}`} className={styles.image} />
        ) : (
          <div className={styles.placeholder}>
            <span>{id}</span>
          </div>
        )}
      </div>

      <div className={styles.body}>
        <h2 className={styles.id}>{id}</h2>

        <div className={styles.actions}>
          {hasParts && (
            <Link to={`/parts/${id}`} className={styles.button}>
              Lista części
            </Link>
          )}
          {hasInstruction && (
            <a
              href={`/api/sets/${id}/instruction`}
              target="_blank"
              rel="noreferrer"
              className={styles.buttonOutline}
            >
              Instrukcja
            </a>
          )}
          {!hasParts && !hasInstruction && (
            <span className={styles.empty}>Brak zasobów</span>
          )}
        </div>
      </div>
    </article>
  )
}

export default SetCard
