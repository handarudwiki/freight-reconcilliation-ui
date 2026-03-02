import { useEffect } from "react"
import { Navigate, Outlet } from "react-router-dom"
import { useAuthStore } from "@/stores/auth-store"

export function ProtectedRoute() {
  const { token, user, isLoading, fetchMe } = useAuthStore()

  useEffect(() => {
    if (token && !user) {
      fetchMe()
    }
  }, [token, user, fetchMe])

  if (!token) {
    return <Navigate to="/login" replace />
  }

  if (isLoading && !user) {
    return (
      <div className="flex h-screen items-center justify-center">
        <p className="text-muted-foreground">Loading…</p>
      </div>
    )
  }

  return <Outlet />
}
