import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";
import { StoreProvider } from "./context/StoreContext";
import { PrivateRoute } from "./components/PrivateRoute";
import { Toaster } from "sonner";
import Login from "./pages/Login";
import Menu from "./pages/Menu";
import Dashboard from "./pages/Dashboard";
import Home from "./pages/Home";
import DeliveryDashboard from "./pages/DeliveryDashboard";
import AvailableDeliveries from "./pages/AvailableDeliveries";
import ActiveDeliveries from "./pages/ActiveDeliveries";
import DeliveryHistory from "./pages/DeliveryHistory";
import DeliverySettings from "./pages/DeliverySettings";

export default function App() {
  return (
    <AuthProvider>
      <StoreProvider>
        <CartProvider>
          <Toaster position="top-center" richColors />
          <BrowserRouter>
            <Routes>
            {/* Multi-Store Home */}
            <Route path="/" element={<Home />} />

            {/* Store Routes */}
            <Route path="/:slug" element={<Menu />} />
            <Route path="/:slug/login" element={<Login />} />

            {/* Role-Based Protected Routes */}
            <Route
              path="/:slug/cliente"
              element={
                <PrivateRoute role="cliente">
                  <Menu />
                </PrivateRoute>
              }
            />

            <Route
              path="/:slug/vendedor"
              element={
                <PrivateRoute role="vendedor">
                  <Dashboard />
                </PrivateRoute>
              }
            />

            {/* Delivery Driver Routes */}
            <Route
              path="/delivery/:slug"
              element={
                <PrivateRoute role="entregador">
                  <DeliveryDashboard />
                </PrivateRoute>
              }
            />
            <Route
              path="/delivery/:slug/available"
              element={
                <PrivateRoute role="entregador">
                  <AvailableDeliveries />
                </PrivateRoute>
              }
            />
            <Route
              path="/delivery/:slug/active"
              element={
                <PrivateRoute role="entregador">
                  <ActiveDeliveries />
                </PrivateRoute>
              }
            />
            <Route
              path="/delivery/:slug/history"
              element={
                <PrivateRoute role="entregador">
                  <DeliveryHistory />
                </PrivateRoute>
              }
            />
            <Route
              path="/delivery/:slug/settings"
              element={
                <PrivateRoute role="entregador">
                  <DeliverySettings />
                </PrivateRoute>
              }
            />

            <Route
              path="/:slug/entregador"
              element={
                <PrivateRoute role="entregador">
                  <DeliveryDashboard />
                </PrivateRoute>
              }
            />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </CartProvider>
    </StoreProvider>
    </AuthProvider>
  );
}
