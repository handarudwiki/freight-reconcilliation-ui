import { BrowserRouter, Routes, Route } from "react-router-dom"
import { TooltipProvider } from "@/components/ui/tooltip"
import { AppLayout } from "@/components/AppLayout"
import { ProtectedRoute } from "@/components/ProtectedRoute"
import { LoginPage } from "@/pages/LoginPage"
import { RegisterPage } from "@/pages/RegisterPage"
import { DashboardPage } from "@/pages/DashboardPage"
import { InvoicesPage } from "@/pages/InvoicesPage"
import { ContractsPage } from "@/pages/ContractsPage"
import { ContractDetailPage } from "@/pages/ContractDetailPage"
import { CreateContractPage } from "@/pages/CreateContractPage"
import { ShipmentsPage } from "@/pages/ShipmentsPage"
import { ShipmentDetailPage } from "@/pages/ShipmentDetailPage"
import { CarriersPage } from "@/pages/CarriersPage"
import { DisputesPage } from "@/pages/DisputesPage"
import { SettingsPage } from "@/pages/SettingsPage"
import { NotFoundPage } from "@/pages/NotFoundPage"

export default function App() {
  return (
    <BrowserRouter>
      <TooltipProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/invoices" element={<InvoicesPage />} />
              <Route path="/contracts" element={<ContractsPage />} />
              <Route path="/contracts/new" element={<CreateContractPage />} />
              <Route path="/contracts/:id" element={<ContractDetailPage />} />
              <Route path="/shipments" element={<ShipmentsPage />} />
              <Route path="/shipments/:id" element={<ShipmentDetailPage />} />
              <Route path="/carriers" element={<CarriersPage />} />
              <Route path="/disputes" element={<DisputesPage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Route>
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </TooltipProvider>
    </BrowserRouter>
  )
}
