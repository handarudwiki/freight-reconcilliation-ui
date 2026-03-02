import { BrowserRouter, Routes, Route } from "react-router-dom"
import { TooltipProvider } from "@/components/ui/tooltip"
import { AppLayout } from "@/components/AppLayout"
import { DashboardPage } from "@/pages/DashboardPage"
import { InvoicesPage } from "@/pages/InvoicesPage"
import { ContractsPage } from "@/pages/ContractsPage"
import { ShipmentsPage } from "@/pages/ShipmentsPage"
import { CarriersPage } from "@/pages/CarriersPage"
import { DisputesPage } from "@/pages/DisputesPage"
import { SettingsPage } from "@/pages/SettingsPage"

export default function App() {
  return (
    <BrowserRouter>
      <TooltipProvider>
        <Routes>
          <Route element={<AppLayout />}>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/invoices" element={<InvoicesPage />} />
            <Route path="/contracts" element={<ContractsPage />} />
            <Route path="/shipments" element={<ShipmentsPage />} />
            <Route path="/carriers" element={<CarriersPage />} />
            <Route path="/disputes" element={<DisputesPage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Route>
        </Routes>
      </TooltipProvider>
    </BrowserRouter>
  )
}
