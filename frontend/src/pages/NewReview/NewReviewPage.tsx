import { type SubmitEvent, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { AlertIcon } from '../../components/AlertIcon'
import { Button } from '../../components/Button'
import { CodeEditor } from '../../components/CodeEditor'
import { ErrorBanner } from '../../components/ErrorBanner'
import { Page, PageHeading } from '../../components/Page'
import { TextField } from '../../components/TextField'
import { useApp } from '../../context/useApp'
import { ApiError } from '../../utils/apiError'
import { EXAMPLE_SCHEMA } from '../../utils/exampleSchema'
import styles from './NewReviewPage.module.css'
import { describeReviewError } from './reviewErrors'

export function NewReviewPage() {
  const { createReview } = useApp()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [dbml, setDbml] = useState('')
  const [running, setRunning] = useState(false)
  const [error, setError] = useState<ApiError | null>(null)
  const editorRef = useRef<HTMLTextAreaElement>(null)
  const isOpen = useRef(false)

  useEffect(() => {
    isOpen.current = true
    return () => {
      isOpen.current = false
    }
  }, [])

  // the button that had the focus was replaced by the loading state, so the focus is lost
  useEffect(() => {
    if (error && document.activeElement === document.body) {
      editorRef.current?.focus({ preventScroll: true })
    }
  }, [error])

  const submit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)
    setRunning(true)
    try {
      const review = await createReview({ name, dbml })
      if (isOpen.current) await navigate(`/reviews/${review.id}`)
    } catch (reason) {
      setRunning(false)
      if (!(reason instanceof ApiError)) throw reason
      setError(reason)
    }
  }

  const changeDbml = (text: string) => {
    setDbml(text)
    if (!text.trim()) setError(null)
  }

  const loadExample = () => {
    setDbml(EXAMPLE_SCHEMA)
    editorRef.current?.focus({ preventScroll: true })
  }

  const isEmpty = !dbml.trim()
  const errorText = error && describeReviewError(error)

  return (
    <Page title="New review">
      <form className={styles.form} onSubmit={submit}>
        <PageHeading title="Create your review">
          {!running && (
            <>
              {isEmpty && (
                <Button variant="secondary" onClick={loadExample}>
                  Load example
                </Button>
              )}
              <Button type="submit" disabled={isEmpty}>
                Review
              </Button>
            </>
          )}
        </PageHeading>
        {errorText && <ErrorBanner title={errorText.title}>{errorText.text}</ErrorBanner>}
        <TextField
          prominent
          label="Review name"
          className={styles.name}
          maxLength={100}
          autoComplete="off"
          placeholder="If empty, table names are used"
          disabled={running}
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
        <CodeEditor
          ref={editorRef}
          label="DBML schema"
          hint="Up to 50 tables and 100 KB"
          placeholder="Paste or type DBML here"
          value={dbml}
          onChange={changeDbml}
          invalid={error !== null}
          errorLine={error?.line}
          status={running ? 'Reviewing your schema' : undefined}
        />
        <div className={styles.notice}>
          <AlertIcon className={styles.noticeIcon} />
          <span>Your schema is sent to an external LLM provider for analysis.</span>
        </div>
      </form>
    </Page>
  )
}
