import { useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";
import { ThemeProvider } from "./context/ThemeContext";
import { TransactionProvider } from "./context/TransactionContext";
import { AuthProvider } from "./context/AuthContext";
import { RecurringProvider } from "./context/RecurringContext";
import Navbar from "./components/Navbar";
import ClockSidebar from "./components/ClockSidebar";
import Dashboard from "./pages/Dashboard";
import Transactions from "./pages/Transactions";
import Login from "./pages/Login";
import Register from "./pages/Register";
import AddTransactionModal from "./components/AddTransactionModal";
import ProtectedRoute from "./components/ProtectedRoute";
import Footer from "./components/Footer";

const AUTH_PATHS = ["/login", "/register"];

function AppContent() {
  const [modalOpen, setModalOpen] = useState(false);
  const location = useLocation();
  const isAuthPage = AUTH_PATHS.includes(location.pathname);

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-950 transition-colors duration-300">
      <Navbar onAddClick={() => setModalOpen(true)} />
      <ClockSidebar />
      {/* Offset content to the right on large screens when sidebar is showing */}
      <div className={`flex flex-col flex-1 ${!isAuthPage ? "lg:ml-56" : ""}`}>
        <main className="flex-1">
          <Routes>
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/transactions"
              element={
                <ProtectedRoute>
                  <Transactions />
                </ProtectedRoute>
              }
            />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        <Footer />
      </div>
      <AddTransactionModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        editData={null}
      />
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <TransactionProvider>
            <RecurringProvider>
              <AppContent />
            </RecurringProvider>
          </TransactionProvider>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}

export default App;
