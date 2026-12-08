import { useEffect, useState } from "react";
import api from "./api/client";
import LandingPage from "./components/LandingPage";
import AuthPage from "./components/AuthPage";
import Navbar from "./components/Navbar";
import Dashboard from "./components/Dashboard";
import MonitorDetail from "./components/MonitorDetail";
import IncidentsPage from "./components/IncidentsPage";

function App() {
  const [user, setUser] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [authView, setAuthView] = useState(null); // null | "login" | "register"
  const [currentPage, setCurrentPage] = useState("dashboard");
  const [selectedMonitor, setSelectedMonitor] = useState(null);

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
    setAuthView(null);
    setSelectedMonitor(null);
    setCurrentPage("dashboard");
  };

  const handleSelectMonitor = (monitor) => {
    setSelectedMonitor(monitor);
    setCurrentPage("detail");
  };

  if (checkingAuth) {
    return (
      <div className="auth-wrapper">
        <div style={{ color: "#a3a3a3" }}>Loading PulseWatch...</div>
      </div>
    );
  }

  if (!user) {
    if (authView) {
      return (
        <AuthPage
          initialMode={authView}
          onBackHome={() => setAuthView(null)}
          onAuthSuccess={(loggedInUser) => {
            setUser(loggedInUser);
            setAuthView(null);
            setCurrentPage("dashboard");
          }}
        />
      );
    }

    return <LandingPage onOpenAuth={(mode) => setAuthView(mode)} />;
  }

  return (
    <div>
      <Navbar
        user={user}
        currentPage={currentPage}
        onNavigate={(page) => {
          setCurrentPage(page);
          if (page !== "detail") setSelectedMonitor(null);
        }}
        onLogout={handleLogout}
      />

      {currentPage === "dashboard" && (
        <Dashboard onSelectMonitor={handleSelectMonitor} />
      )}

      {currentPage === "detail" && selectedMonitor && (
        <MonitorDetail
          monitor={selectedMonitor}
          onBack={() => {
            setSelectedMonitor(null);
            setCurrentPage("dashboard");
          }}
        />
      )}

      {currentPage === "incidents" && <IncidentsPage />}
    </div>
  );
}

export default App;
