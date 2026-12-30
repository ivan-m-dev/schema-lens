import { Link, useMatch } from 'react-router'
import styles from './AppHeader.module.css'
import { Logo } from './Logo'

interface AppHeaderProps {
  email: string
  onSignOut: () => void
}

const NEW_REVIEW = '/reviews/new'
const MY_REVIEWS = '/reviews'

export function AppHeader({ email, onSignOut }: AppHeaderProps) {
  const onNewReview = useMatch(NEW_REVIEW) !== null
  const onList = useMatch(MY_REVIEWS) !== null
  const onReview = useMatch(`${MY_REVIEWS}/:id`) !== null && !onNewReview

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Link to={NEW_REVIEW} className={styles.home}>
          <Logo />
        </Link>
        <nav aria-label="Main" className={styles.nav}>
          <Link
            to={NEW_REVIEW}
            className={styles.item}
            aria-current={onNewReview ? 'page' : undefined}
          >
            New review
          </Link>
          <Link
            to={MY_REVIEWS}
            className={styles.item}
            aria-current={onList || onReview ? 'page' : undefined}
          >
            My reviews
          </Link>
        </nav>
        <div className={styles.account}>
          <span className={styles.email}>{email}</span>
          <button type="button" className={styles.signOut} onClick={onSignOut}>
            Sign out
          </button>
        </div>
      </div>
    </header>
  )
}
