import { useEffect, useState } from 'react'
import styles from './Form.module.css'

const EMPTY = { author: '', title: '', message: '' }

function validate({ author, title, message }) {
  const errors = {}
  if (!author.trim()) errors.author = 'Pole wymagane'
  else if (author.includes('@') && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(author))
    errors.author = 'Nieprawidłowy adres e-mail'
  if (!title.trim()) errors.title = 'Pole wymagane'
  if (!message.trim()) errors.message = 'Pole wymagane'
  return errors
}

function Form() {
  const [form, setForm] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle') // idle | sending | success | error
  const [errorMsg, setErrorMsg] = useState(null)
  const [showToast, setShowToast] = useState(false)

  useEffect(() => {
    if (!showToast) return
    const t = setTimeout(() => setShowToast(false), 3000)
    return () => clearTimeout(t)
  }, [showToast])

  const handleChange = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }))
    if (errors[field]) {
      setErrors((prev) => {
        if (!prev[field]) return prev
        const next = { ...prev }
        delete next[field]
        return next
      })
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const v = validate(form)
    if (Object.keys(v).length > 0) {
      setErrors(v)
      return
    }
    setStatus('sending')
    setErrorMsg(null)
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const data = await res.json()
      if (!data.ok) throw new Error(data.error || 'Nieznany błąd')
      setStatus('success')
      setForm(EMPTY)
      setShowToast(true)
    } catch (err) {
      setStatus('error')
      setErrorMsg(err.message)
    }
  }

  const sending = status === 'sending'

  return (
    <section className={styles.formSection}>
      <h2 className={styles.heading}>Formularz kontaktowy</h2>

      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        <label className={styles.field}>
          <span className={styles.label}>Autor (imię lub e-mail)</span>
          <input
            type="text"
            value={form.author}
            onChange={handleChange('author')}
            className={errors.author ? `${styles.input} ${styles.invalid}` : styles.input}
            placeholder="np. jan@example.com"
            disabled={sending}
          />
          {errors.author && <span className={styles.error}>{errors.author}</span>}
        </label>

        <label className={styles.field}>
          <span className={styles.label}>Tytuł</span>
          <input
            type="text"
            value={form.title}
            onChange={handleChange('title')}
            className={errors.title ? `${styles.input} ${styles.invalid}` : styles.input}
            placeholder="Krótki temat"
            disabled={sending}
          />
          {errors.title && <span className={styles.error}>{errors.title}</span>}
        </label>

        <label className={styles.field}>
          <span className={styles.label}>Wiadomość</span>
          <textarea
            value={form.message}
            onChange={handleChange('message')}
            className={errors.message ? `${styles.textarea} ${styles.invalid}` : styles.textarea}
            placeholder="Treść wiadomości..."
            rows="5"
            disabled={sending}
          />
          {errors.message && <span className={styles.error}>{errors.message}</span>}
        </label>

        <div className={styles.actions}>
          <button type="submit" className={styles.submit} disabled={sending}>
            {sending ? 'Wysyłanie…' : 'Wyślij'}
          </button>
          {status === 'error' && errorMsg && (
            <span className={styles.errorInline}>Błąd: {errorMsg}</span>
          )}
        </div>
      </form>

      {showToast && (
        <div className={styles.toast} role="status">
          Wiadomość wysłana!
        </div>
      )}
    </section>
  )
}

export default Form
