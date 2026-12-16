import { useEffect, useState } from "react";
import { Navigate, Route, Routes, useNavigate } from "react-router-dom";
import api from "./api/client";
import LandingPage from "./components/LandingPage";
import AuthPage from "./components/AuthPage";
import Navbar from "./components/Navbar";
import Dashboard from "./components/Dashboard";
import MonitorDetail from "./components/MonitorDetail";
import IncidentsPage from "./components/IncidentsPage";

function ProtectedLayout({ user, onLogout, children }) {
  return (
    <div className="app-shell">
      <Navbar user={user} onLogout={onLogout} />
      <main className="app-main">{children}</main>
    </div>
  );
}

function App() {
  const [user, setUser] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const checkUser = async () => {
      const token = localStorage.getItem("token");
      if (!token) {
        setCheckingAuth(false);
        return;
      }

      try {
        const res = await api.get("/auth/me");
        setUser(res.data.user);
      } catch {
        localStorage.removeItem("token");
      } finally {
        setCheckingAuth(false);
      }
    };

    checkUser();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    setUser(null);
    navigate("/", { replace: true });
  };

  const handleAuthSuccess = (loggedInUser) => {
    setUser(loggedInUser);
    navigate("/dashboard", { replace: true });
  };

  if (checkingAuth) {
    return (
      <div className="auth-wrapper">
        <div className="loading-pill">
          <span className="status-dot status-dot-up pulse" />
          <span>Loading PulseWatch...</span>
        </div>
      </div>
    );
  }

  return (
    <Routes>
      <Route
        path="/"
        element={
          user ? <Navigate to="/dashboard" replace /> : <LandingPage />
        }
      />

      <Route
        path="/login"
        element={
          user ? (
            <Navigate to="/dashboard" replace />
          ) : (
            <AuthPage initialMode="login" onAuthSuccess={handleAuthSuccess} />
          )
        }
      />

      <Route
        path="/register"
        element={
          user ? (
            <Navigate to="/dashboard" replace />
          ) : (
            <AuthPage initialMode="register" onAuthSuccess={handleAuthSuccess} />
          )
        }
      />

      <Route
        path="/dashboard"
        element={
          user ? (
            <ProtectedLayout user={user} onLogout={handleLogout}>
              <Dashboard user={user} />
            </ProtectedLayout>
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />

      <Route
        path="/monitors/:id"
        element={
          user ? (
            <ProtectedLayout user={user} onLogout={handleLogout}>
              <MonitorDetail />
            </ProtectedLayout>
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />

      <Route
        path="/incidents"
        element={
          user ? (
            <ProtectedLayout user={user} onLogout={handleLogout}>
              <IncidentsPage />
            </ProtectedLayout>
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />

      <Route
        path="*"
        element={<Navigate to={user ? "/dashboard" : "/"} replace />}
      />
    </Routes>
  );
}

export default App;
