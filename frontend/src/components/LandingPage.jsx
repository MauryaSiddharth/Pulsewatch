const FEATURES = [
  {
    title: "Automated Scheduled Checks",
    desc: "Ping your websites or APIs every 1, 5, or 10 minutes automatically using a dedicated scheduler and Redis queue.",
  },
  {
    title: "Smart Incident Detection",
    desc: "Avoid false alarms. An incident opens only after 2 consecutive failed checks and auto-resolves when your site recovers.",
  },
  {
    title: "Uptime & Response Metrics",
    desc: "Track uptime percentage, average latency in milliseconds, HTTP status codes, and full paginated check history.",
  },
  {
    title: "SSRF-Safe URL Validation",
    desc: "Every submitted URL is validated to block localhost and private IP ranges before workers ever make a request.",
  },
  {
    title: "Pause, Resume & Edit",
    desc: "Temporarily pause any monitor during maintenance without losing its historical checks or incident logs.",
  },
  {
    title: "JWT Secured Workspace",
    desc: "Your monitors, stats, and incidents are isolated to your account with bcrypt password hashing and JWT authentication.",
  },
];

const STEPS = [
  {
    step: "01",
    title: "Create an Account",
    desc: "Sign up with your name, email, and password to get your personal monitoring workspace.",
  },
  {
    step: "02",
    title: "Add Your URL",
    desc: "Enter your website or API endpoint, choose a 1, 5, or 10 minute interval, and set a request timeout.",
  },
  {
    step: "03",
    title: "Background Workers Check",
    desc: "The scheduler queues due checks into Redis, and BullMQ workers ping your site and log response time.",
  },
  {
    step: "04",
    title: "Track & Resolve Incidents",
    desc: "View uptime stats, inspect failed check logs, and track or resolve incidents from one clean dashboard.",
  },
];

function LandingPage({ onOpenAuth }) {
  return (
    <div>
      {/* Top Bar */}
      <header className="navbar">
        <div className="navbar-inner">
          <div className="brand">
            <span className="brand-dot" />
            <span>PulseWatch</span>
          </div>

          <div className="row-actions">
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => onOpenAuth("login")}
            >
              Sign In
            </button>
            <button
              type="button"
              className="btn btn-sm btn-primary"
              onClick={() => onOpenAuth("register")}
            >
              Get Started
            </button>
          </div>
        </div>
      </header>

      <main className="container">
        {/* Hero */}
        <section className="hero">
          <span className="hero-tag">UPTIME &amp; INCIDENT MONITORING</span>
          <h1 className="hero-title">
            Know the moment your website goes down.
          </h1>
          <p className="hero-subtitle">
            PulseWatch checks your websites and APIs on schedule, measures
            response times, and logs downtime incidents automatically—built with
            a fast Node.js, MongoDB, Redis, and BullMQ pipeline.
          </p>

          <div className="hero-actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onOpenAuth("register")}
            >
              Start Monitoring Free
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => onOpenAuth("login")}
            >
              Sign In to Dashboard
            </button>
          </div>

          {/* Monochrome Live Preview Card */}
          <div className="hero-preview">
            <div className="preview-row">
              <div>
                <div style={{ fontWeight: 600, color: "#fff" }}>
                  Production API
                </div>
                <div className="mono" style={{ color: "#a3a3a3" }}>
                  https://api.yourapp.com/health
                </div>
              </div>
              <div className="row-actions">
                <span className="mono" style={{ color: "#a3a3a3" }}>
                  118 ms
                </span>
                <span className="badge badge-solid">UP</span>
              </div>
            </div>

            <div className="preview-row">
              <div>
                <div style={{ fontWeight: 600, color: "#fff" }}>
                  Checkout Service
                </div>
                <div className="mono" style={{ color: "#a3a3a3" }}>
                  https://pay.yourapp.com/status
                </div>
              </div>
              <div className="row-actions">
                <span className="mono" style={{ color: "#a3a3a3" }}>
                  240 ms
                </span>
                <span className="badge badge-solid">UP</span>
              </div>
            </div>

            <div className="preview-row">
              <div>
                <div style={{ fontWeight: 600, color: "#fff" }}>
                  Staging Webhook
                </div>
                <div className="mono" style={{ color: "#a3a3a3" }}>
                  https://hooks.yourapp.com/ping
                </div>
              </div>
              <div className="row-actions">
                <span className="mono" style={{ color: "#a3a3a3" }}>
                  Timeout 10000 ms
                </span>
                <span className="badge badge-outline">DOWN</span>
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="landing-section">
          <h2 className="section-title">Everything you need, nothing noisy.</h2>
          <p className="section-subtitle">
            Simple, reliable uptime monitoring designed for developers.
          </p>

          <div className="features-grid">
            {FEATURES.map((item) => (
              <div key={item.title} className="feature-card">
                <h3>{item.title}</h3>
                <p>{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* How It Works */}
        <section className="landing-section">
          <h2 className="section-title">How to use PulseWatch</h2>
          <p className="section-subtitle">
            Up and running in four straightforward steps.
          </p>

          <div className="steps-grid">
            {STEPS.map((item) => (
              <div key={item.step} className="feature-card">
                <div className="step-num">STEP {item.step}</div>
                <h3>{item.title}</h3>
                <p>{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="cta-banner">
          <div>
            <h2 className="section-title" style={{ marginBottom: "6px" }}>
              Ready to monitor your first endpoint?
            </h2>
            <p className="section-subtitle" style={{ margin: 0 }}>
              Create an account and add your URL in under 30 seconds.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onOpenAuth("register")}
          >
            Get Started Now
          </button>
        </section>

        {/* Footer */}
        <footer className="footer">
          <span>PulseWatch — Minimal Uptime Monitoring</span>
          <span className="mono">React + Express + MongoDB + Redis + BullMQ</span>
        </footer>
      </main>
    </div>
  );
}

export default LandingPage;
