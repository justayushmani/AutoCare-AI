import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { ToastProvider } from "./context/ToastContext.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import MainLayout from "./components/layout/MainLayout.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Bookings from "./pages/Bookings.jsx";
import Customers from "./pages/Customers.jsx";
import Support from "./pages/Support.jsx";
import Contacts from "./pages/Contacts.jsx";
import VoiceAgent from "./pages/VoiceAgent.jsx";
import SystemStatus from "./pages/SystemStatus.jsx";

export function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <Routes>
            <Route element={<MainLayout />}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/bookings" element={<Bookings />} />
              <Route path="/customers" element={<Customers />} />
              <Route path="/support" element={<Support />} />
              <Route path="/contacts" element={<Contacts />} />
              <Route path="/voice-agent" element={<VoiceAgent />} />
              <Route path="/system-status" element={<SystemStatus />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}

export default App;
