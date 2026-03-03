import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import { AuthProvider } from "./contexts/AuthContext";
import AppLayout from "./components/AppLayout";
import ProtectedRoute from "./components/ProtectedRoute";
import Events from "./pages/Events";
import NewEvent from "./pages/NewEvents";
import EditEvent from "./pages/EditEvent";
import CheckinRules from "./pages/CheckInRules";
import EventDetails from "./pages/EventDetails";
import Participants from "./pages/Participants";
import Dashboard from "./pages/Dashboard";
import NotFound from "./pages/NotFound";


const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/eventos" element={<Events />} />
              <Route path="/eventos/novo" element={<NewEvent />} />
              <Route path="/eventos/:id" element={<EventDetails />} />
              <Route path="/eventos/:id/editar" element={<EditEvent />} />
              <Route path="/eventos/:id/regras" element={<CheckinRules />} />
              <Route path="/participantes" element={<Participants />} />
            </Route>

            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
