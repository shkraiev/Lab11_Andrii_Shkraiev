import { NavLink, Link } from 'react-router-dom'
import styles from './Menu.module.css'

const linkClass = ({ isActive }) =>
  isActive ? `${styles.link} ${styles.active}` : styles.link

function Menu() {
  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Link to="/" className={styles.brand}>
          Brick Lister
        </Link>
        <nav className={styles.nav}>
          <NavLink to="/sets" className={linkClass}>
            Zestawy
          </NavLink>
          <NavLink to="/parts" className={linkClass}>
            Części
          </NavLink>
          <NavLink to="/help" className={linkClass}>
            Pomoc
          </NavLink>
        </nav>
      </div>
    </header>
  )
}

export default Menu
