import { Outlet, useNavigate } from 'react-router'
import { AppHeader } from './AppHeader'

/** Frame of every page except sign in. The real user comes in task 2. */
export function AppLayout() {
  const navigate = useNavigate()

  return (
    <>
      <AppHeader email="demo@example.com" onSignOut={() => navigate('/login')} />
      <Outlet />
    </>
  )
}
