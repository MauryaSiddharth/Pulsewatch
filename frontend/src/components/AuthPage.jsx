import { useState } from "react";
import api from "../api/client";

function AuthPage({ initialMode = "login", onAuthSuccess, onBackHome }) {
  const [mode, setMode] = useState(initialMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const endpoint = mode === "login" ? "/auth/login" : "/auth/register";
      const payload =
        mode === "login" ? { email, password } : { name, email, password };

      const res = await api.post(endpoint, payload);

      localStorage.setItem("token", res.data.token);
      onAuthSuccess(res.data.user);
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        {onBackHome && (
          <button
            type="button"
            className="btn btn-sm"
            style={{ marginBottom: "16px" }}
            onClick={onBackHome}
          >
            &larr; Back to Home
          </button>
        )}
        <div className="brand">
          <span className="brand-dot" />
          <span>PulseWatch</span>
        </div>
        <p className="page-subtitle">
          Minimal uptime monitoring for your websites and APIs.
        </p>

        <div className="auth-tabs">
          <button
            type="button"
            className={`btn ${mode === "login" ? "btn-active" : ""}`}
            onClick={() => {
              setMode("login");
              setError("");
            }}
          >
            Login
          </button>
          <button
            type="button"
            className={`btn ${mode === "register" ? "btn-active" : ""}`}
            onClick={() => {
              setMode("register");
              setError("");
            }}
          >
            Register
          </button>
        </div>

        {error && <div className="alert">{error}</div>}

        <form className="stack" onSubmit={handleSubmit}>
          {mode === "register" && (
            <div className="field">
              <label>Name</label>
              <input
                className="input"
                type="text"
                placeholder="John Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
          )}

          <div className="field">
            <label>Email</label>
            <input
              className="input"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label>Password</label>
            <input
              className="input"
              type="password"
              placeholder="Min 8 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={8}
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
          >
            {loading
              ? "Please wait..."
              : mode === "login"
              ? "Sign In"
              : "Create Account"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default AuthPage;
