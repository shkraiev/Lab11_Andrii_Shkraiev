import styles from './SplitScreen.module.css'

function SplitScreen({
  left,
  right,
  leftWeight = 1,
  rightWeight = 1,
  orientation = 'horizontal',
}) {
  const containerClass =
    orientation === 'vertical'
      ? `${styles.container} ${styles.vertical}`
      : `${styles.container} ${styles.horizontal}`

  return (
    <div className={containerClass}>
      <div className={styles.pane} style={{ flex: leftWeight }}>
        {left}
      </div>
      <div className={styles.pane} style={{ flex: rightWeight }}>
        {right}
      </div>
    </div>
  )
}

export default SplitScreen
