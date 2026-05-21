import { Outlet } from 'react-router-dom'
import Menu from '../Menu/Menu.jsx'
import styles from './Layout.module.css'

function Layout() {
  return (
    <div className={styles.layout}>
      <Menu />
      <main className={styles.main}>
        <Outlet />
      </main>
    </div>
  )
}

export default Layout
