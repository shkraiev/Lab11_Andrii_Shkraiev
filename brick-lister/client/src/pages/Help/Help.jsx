import { useState } from 'react'
import SplitScreen from '../../components/SplitScreen/SplitScreen.jsx'
import Faq from '../Faq/Faq.jsx'
import Form from '../Form/Form.jsx'
import styles from './Help.module.css'

function Help() {
  const [orientation, setOrientation] = useState('horizontal')

  const toggle = () =>
    setOrientation((o) => (o === 'horizontal' ? 'vertical' : 'horizontal'))

  return (
    <section className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>Pomoc</h1>
        <button type="button" className={styles.toggle} onClick={toggle}>
          Zmień układ ({orientation === 'horizontal' ? 'poziomy' : 'pionowy'})
        </button>
      </header>

      <SplitScreen
        orientation={orientation}
        leftWeight={1}
        rightWeight={1}
        left={<Faq />}
        right={<Form />}
      />
    </section>
  )
}

export default Help
