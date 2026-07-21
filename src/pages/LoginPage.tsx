import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  isAuthenticated,
  login,
} from '../services/auth.service'


export default function LoginPage() {
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (isAuthenticated()) {
      navigate('/', { replace: true })
    }
  }, [navigate])

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault()

    if (!email.trim() || !password.trim()) {
      setError('E-posta ve şifre alanlarını doldur.')
      return
    }

    try {
      setIsSubmitting(true)
      setError(null)

      await login({
        email: email.trim(),
        password,
      })

      navigate('/', { replace: true })
    } catch (requestError) {
      const message =
        requestError instanceof Error
          ? requestError.message
          : 'Giriş sırasında bir hata oluştu.'

      setError(message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main style={styles.page}>
      <section style={styles.card}>
        <div style={styles.logoArea}>
          <div style={styles.logo}>R</div>

          <div>
            <p style={styles.brand}>Restaurant OS</p>
            <p style={styles.brandSubtitle}>
              İşletme Yönetim Paneli
            </p>
          </div>
        </div>

        <div style={styles.headingArea}>
          <h1 style={styles.title}>Tekrar hoş geldin</h1>

          <p style={styles.description}>
            Restoranını yönetmek için hesabına giriş yap.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          style={styles.form}
        >
          <label style={styles.label}>
            E-posta adresi

            <input
              type="email"
              value={email}
              onChange={(event) =>
                setEmail(event.target.value)
              }
              placeholder="ornek@restoran.com"
              autoComplete="email"
              disabled={isSubmitting}
              style={styles.input}
            />
          </label>

          <label style={styles.label}>
            Şifre

            <input
              type="password"
              value={password}
              onChange={(event) =>
                setPassword(event.target.value)
              }
              placeholder="Şifreni gir"
              autoComplete="current-password"
              disabled={isSubmitting}
              style={styles.input}
            />
          </label>

          {error && (
            <div style={styles.error}>
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            style={{
              ...styles.button,
              opacity: isSubmitting ? 0.65 : 1,
              cursor: isSubmitting
                ? 'not-allowed'
                : 'pointer',
            }}
          >
            {isSubmitting
              ? 'Giriş yapılıyor...'
              : 'Giriş yap'}
          </button>
        </form>

        <p style={styles.footer}>
          Restaurant OS • İşletmenin dijital yönetim sistemi
        </p>
      </section>
    </main>
  )
}

const styles: Record<string, React.CSSProperties> = {
  page: {
    width: '100%',
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '24px',
    background:
      'linear-gradient(135deg, #0f172a 0%, #111827 48%, #1f2937 100%)',
  },

  card: {
    width: '100%',
    maxWidth: '460px',
    padding: '38px',
    borderRadius: '24px',
    backgroundColor: '#ffffff',
    boxShadow: '0 24px 70px rgba(0, 0, 0, 0.35)',
  },

  logoArea: {
    display: 'flex',
    alignItems: 'center',
    gap: '14px',
    marginBottom: '38px',
  },

  logo: {
    width: '48px',
    height: '48px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '14px',
    backgroundColor: '#111827',
    color: '#ffffff',
    fontSize: '24px',
    fontWeight: 800,
  },

  brand: {
    margin: 0,
    color: '#111827',
    fontSize: '18px',
    fontWeight: 800,
  },

  brandSubtitle: {
    margin: '3px 0 0',
    color: '#64748b',
    fontSize: '13px',
  },

  headingArea: {
    marginBottom: '28px',
  },

  title: {
    margin: 0,
    color: '#111827',
    fontSize: '30px',
    lineHeight: 1.2,
  },

  description: {
    margin: '10px 0 0',
    color: '#64748b',
    fontSize: '15px',
    lineHeight: 1.6,
  },

  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '18px',
  },

  label: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    color: '#334155',
    fontSize: '14px',
    fontWeight: 700,
  },

  input: {
    width: '100%',
    boxSizing: 'border-box',
    padding: '14px 15px',
    border: '1px solid #cbd5e1',
    borderRadius: '12px',
    outline: 'none',
    backgroundColor: '#ffffff',
    color: '#111827',
    fontSize: '15px',
  },

  error: {
    padding: '12px 14px',
    border: '1px solid #fecaca',
    borderRadius: '10px',
    backgroundColor: '#fef2f2',
    color: '#b91c1c',
    fontSize: '14px',
    lineHeight: 1.5,
  },

  button: {
    width: '100%',
    padding: '14px 18px',
    border: 'none',
    borderRadius: '12px',
    backgroundColor: '#111827',
    color: '#ffffff',
    fontSize: '15px',
    fontWeight: 800,
  },

  footer: {
    margin: '28px 0 0',
    color: '#94a3b8',
    fontSize: '12px',
    textAlign: 'center',
  },
}