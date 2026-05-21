import styles from './ListItem.module.css'

function ListItem({ part, onQuantityChange }) {
  const quantity = Number(part.Quantity) || 0
  const price = Number(part.Price) || 0
  const value = quantity * price

  const update = (next) => {
    const safe = Math.max(0, next)
    onQuantityChange?.(part.PartNum, safe)
  }

  return (
    <tr className={styles.row}>
      <td className={styles.imageCell}>
        {part.imageUrl ? (
          <img src={part.imageUrl} alt={part.Name} className={styles.image} />
        ) : (
          <div className={styles.imagePlaceholder} aria-hidden="true" />
        )}
      </td>
      <td className={styles.nameCell}>
        <div className={styles.name}>{part.Name}</div>
        <div className={styles.meta}>
          <span className={styles.partNum}>{part.PartNum}</span>
        </div>
      </td>
      <td className={styles.qtyCell}>
        <div className={styles.qtyControls}>
          <button
            type="button"
            className={styles.qtyButton}
            onClick={() => update(quantity - 1)}
            disabled={quantity <= 0}
            aria-label="Zmniejsz"
          >
            −
          </button>
          <input
            type="number"
            className={styles.qtyInput}
            value={quantity}
            min="0"
            onChange={(e) => update(parseInt(e.target.value, 10) || 0)}
          />
          <button
            type="button"
            className={styles.qtyButton}
            onClick={() => update(quantity + 1)}
            aria-label="Zwiększ"
          >
            +
          </button>
        </div>
      </td>
      <td className={styles.numCell}>{price.toFixed(2)} PLN</td>
      <td className={`${styles.numCell} ${styles.valueCell}`}>
        {value.toFixed(2)} PLN
      </td>
    </tr>
  )
}

export default ListItem
