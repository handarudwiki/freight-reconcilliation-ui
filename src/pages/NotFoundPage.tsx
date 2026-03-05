import { useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"

export function NotFoundPage() {
  const navigate = useNavigate()

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 text-center">
      <h1 className="text-6xl font-bold text-muted-foreground">404</h1>
      <p className="text-lg text-muted-foreground">Page not found</p>
      <Button variant="outline" onClick={() => navigate("/")}>
        Back to Dashboard
      </Button>
    </div>
  )
}
