import { type SubmitEvent, useId, useRef, useState } from 'react'
import { Navigate } from 'react-router'
import { Button } from '../../components/Button'
import { ErrorBanner } from '../../components/ErrorBanner'
import { Logo } from '../../components/Logo'
import { TextField } from '../../components/TextField'
import { useApp } from '../../context/useApp'
import { ApiError } from '../../utils/apiError'
import { useDocumentTitle } from '../../utils/useDocumentTitle'
import { LensBackground } from './LensBackground'
import styles from './SignInPage.module.css'

export function SignInPage() {
  const { user, login } = useApp()
  const [failures, setFailures] = useState(0)
  const failed = failures > 0
  const passwordRef = useRef<HTMLInputElement>(null)
  const errorId = useId()
  useDocumentTitle('Sign in')

  if (user) return <Navigate to="/reviews/new" replace />

  const submit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    try {
      await login(String(data.get('email')), String(data.get('password')))
    } catch (error) {
      if (!(error instanceof ApiError && error.code === 'wrong_credentials')) throw error
      setFailures((count) => count + 1)
      if (passwordRef.current) {
        passwordRef.current.value = ''
        passwordRef.current.focus()
      }
    }
  }

  const fieldState = { invalid: failed, 'aria-describedby': failed ? errorId : undefined }

  return (
    <main className={styles.page}>
      <LensBackground />
      <form className={styles.card} onSubmit={submit} noValidate>
        <div className={styles.logo}>
          <Logo size="large" />
        </div>
        <h1 className={styles.title}>Sign in</h1>
        {failed && (
          // the key puts a new banner on the page, so screen readers announce every failure
          <ErrorBanner key={failures} id={errorId}>
            Wrong email or password.
          </ErrorBanner>
        )}
        <TextField label="Email" name="email" type="email" autoComplete="username" {...fieldState} />
        <TextField
          ref={passwordRef}
          label="Password"
          name="password"
          type="password"
          autoComplete="current-password"
          {...fieldState}
        />
        <Button type="submit" size="large">
          Sign in
        </Button>
      </form>
    </main>
  )
}
