import { Link } from "react-router-dom";

const FEATURES = [
  {
    tag: "SCHEDULER",
    title: "Automated Scheduled Checks",
    desc: "Ping your websites or APIs every 1, 5, or 10 minutes automatically using a dedicated scheduler and Redis queue.",
  },
  {
    tag: "ALERTING",
    title: "Warning, Down & Recovery Emails",
    desc: "Get an early warning on the first failed check, a DOWN alert when an incident opens, and a RECOVERED email when your site returns.",
  },
  {
    tag: "METRICS",
    title: "Uptime & Response Metrics",
    desc: "Track uptime percentage, average latency in milliseconds, HTTP status codes, and full paginated check history.",
  },
  {
    tag: "SECURITY",
    title: "SSRF-Safe URL Validation",
    desc: "Every submitted URL is validated to block localhost and private IP ranges before workers ever make a request.",
  },
  {
    tag: "CONTROL",
    title: "Pause, Resume & Edit",
    desc: "Temporarily pause any monitor during maintenance without losing its historical checks or incident logs.",
  },
  {
    tag: "AUTH",
    title: "JWT Secured Workspace",
    desc: "Your monitors, stats, and incidents are isolated to your account with bcrypt password hashing and JWT authentication.",
  },
];

const STEPS = [
  {
    step: "01",
    title: "Create an Account",
    desc: "Sign up with your name, email, and password to get your personal monitoring workspace and alert address.",
  },
  {
    step: "02",
    title: "Add Your Endpoint",
    desc: "Enter your website or API URL, choose a 1, 5, or 10 minute interval, and enable instant email alerts.",
  },
  {
    step: "03",
    title: "Workers Check & Verify",
    desc: "The scheduler queues due checks into Redis, and BullMQ workers ping your site and log response latency.",
  },
  {
    step: "04",
    title: "Get Notified & Resolve",
    desc: "Receive warning and downtime emails automatically, inspect response charts, and resolve incidents cleanly.",
  },
];

function LandingPage() {
  return (
    <div className="landing-page">
      <header className="navbar">
        <div className="navbar-inner">
          <Link to="/" className="brand">
            <span className="brand-dot" />
            <span>PulseWatch</span>
          </Link>

          <div className="row-actions">
            <Link to="/login" className="btn btn-sm">
              Sign In
            </Link>
            <Link to="/register" className="btn btn-sm btn-primary">
              Get Started
            </Link>
          </div>
        </div>
      </header>

      <main className="container">
        <section className="hero">
          <div className="hero-tag">
            <span className="status-dot status-dot-up pulse" />
            <span>REAL-TIME UPTIME &amp; INCIDENT MONITORING</span>
          </div>
          <h1 className="hero-title">
            Know the moment your website goes down.
          </h1>
          <p className="hero-subtitle">
            PulseWatch checks your websites and APIs on schedule, measures
            response times, and sends warning, downtime, and recovery alerts
            automatically.
          </p>

          <div className="hero-actions">
            <Link to="/register" className="btn btn-primary btn-lg">
              Start Monitoring Free
            </Link>
            <Link to="/login" className="btn btn-lg">
              Sign In to Dashboard
            </Link>
          </div>

          <div className="hero-preview">
            <div className="preview-header">
              <span className="mono" style={{ color: "var(--muted)" }}>
                LIVE MONITOR STREAM
              </span>
              <span className="badge badge-up">ALL SYSTEMS TRACKED</span>
            </div>

            <div className="preview-row">
              <div>
                <div className="preview-name">
                  <span className="status-dot status-dot-up pulse" />
                  <span>Production API</span>
                </div>
                <div className="mono preview-url">
                  https://api.yourapp.com/health
                </div>
              </div>
              <div className="row-actions">
                <span className="mono preview-latency">118 ms</span>
                <span className="badge badge-up">UP</span>
              </div>
            </div>

            <div className="preview-row">
              <div>
                <div className="preview-name">
                  <span className="status-dot status-dot-up" />
                  <span>Checkout Service</span>
                </div>
                <div className="mono preview-url">
                  https://pay.yourapp.com/status
                </div>
              </div>
              <div className="row-actions">
                <span className="mono preview-latency">240 ms</span>
                <span className="badge badge-up">UP</span>
              </div>
            </div>

            <div className="preview-row">
              <div>
                <div className="preview-name">
                  <span className="status-dot status-dot-down" />
                  <span>Staging Webhook</span>
                </div>
                <div className="mono preview-url">
                  https://hooks.yourapp.com/ping
                </div>
              </div>
              <div className="row-actions">
                <span className="mono preview-latency">Timeout 10000 ms</span>
                <span className="badge badge-down">DOWN</span>
              </div>
            </div>
          </div>
        </section>

        <section className="landing-section">
          <h2 className="section-title">Everything you need, nothing noisy.</h2>
          <p className="section-subtitle">
            Simple, reliable uptime monitoring designed for modern engineering teams.
          </p>

          <div className="features-grid">
            {FEATURES.map((item) => (
              <div key={item.title} className="feature-card">
                <div className="step-num">{item.tag}</div>
                <h3>{item.title}</h3>
                <p>{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="landing-section">
          <h2 className="section-title">How PulseWatch works</h2>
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

        <section className="cta-banner">
          <div>
            <h2 className="section-title" style={{ marginBottom: "6px" }}>
              Ready to monitor your first endpoint?
            </h2>
            <p className="section-subtitle" style={{ margin: 0 }}>
              Create an account and add your URL in under 30 seconds.
            </p>
          </div>
          <Link to="/register" className="btn btn-primary btn-lg">
            Get Started Now
          </Link>
        </section>

                <footer className="footer">
          <div>
            <div style={{ marginBottom: "6px" }}>
              <strong>PulseWatch</strong> — Uptime &amp; Incident Monitoring
            </div>
            <div className="mono" style={{ fontSize: "0.85rem", color: "var(--muted)" }}>
              <span className="status-dot status-dot-up" style={{ marginRight: "6px" }} />
              All Systems Operational 
            </div>
          </div>

          <div style={{ textAlign: "right" }}>
            <div className="row-actions" style={{ justifyContent: "flex-end", marginBottom: "6px" }}>
              <a
                href="https://github.com/MauryaSiddharth"
                target="_blank"
                rel="noreferrer"
                className="mono"
              >
                GitHub
              </a>
              <span style={{ color: "var(--muted)" }}>&bull;</span>
              <a
                href="https://www.linkedin.com/in/mauryasiddharth/"
                target="_blank"
                rel="noreferrer"
                className="mono"
              >
                LinkedIn
              </a>
              <span style={{ color: "var(--muted)" }}>&bull;</span>
              <a href="mailto:siddharthmaurya7451@gmail.com" className="mono">
                Contact
              </a>
            </div>

            <div className="mono" style={{ fontSize: "0.85rem", color: "var(--muted)" }}>
              &copy; {new Date().getFullYear()} Made with ❤️ by{" "}
              <a
                href="https://github.com/MauryaSiddharth"
                target="_blank"
                rel="noreferrer"
                style={{ color: "inherit", textDecoration: "underline" }}
              >
                Siddharth Maurya
              </a>
            </div>
          </div>
        </footer>

      </main>
    </div>
  );
}

export default LandingPage;
