import { Link } from 'react-router-dom'
import styles from './Intro.module.css'

function Intro() {
  return (
    <section className={styles.intro}>
      <h1 className={styles.title}>Brick Lister</h1>
      <p className={styles.lead}>
        Przeglądaj zestawy klocków, eksploruj listy części i pobieraj dane
        w wygodnych formatach. Wybierz zestaw, aby zobaczyć jego szczegóły
        oraz instrukcję.
      </p>
      <Link to="/sets" className={styles.cta}>
        Przejdź do zestawów
      </Link>
    </section>
  )
}

export default Intro
