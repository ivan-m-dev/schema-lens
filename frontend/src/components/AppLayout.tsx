import { Navigate, Outlet } from 'react-router'
import { useApp } from '../context/useApp'
import { AppHeader } from './AppHeader'

export function AppLayout() {
  const { user, logout } = useApp()

  if (!user) return <Navigate to="/login" replace />

  return (
    <>
      <AppHeader email={user.email} onSignOut={logout} />
      {/* another user gets fresh pages, even when Back restores an old one */}
      <Outlet key={user.id} />
    </>
  )
}
