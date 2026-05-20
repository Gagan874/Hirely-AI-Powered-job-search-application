
export default function LandingPage({ setView, user }) {
  const handleGetStarted = () => {
    if (user) {
      setView('overview');
    } else {
      setView('login');
    }
  };

  return (
    <div className="landing-container">
      {/* Landing Page Header */}
      <header className="landing-header">
        <div className="logo-wrapper">
          {/* Stylized premium sailing-boat/paper-airplane overlapping triangles SVG logo matching screenshot */}
          <svg className="logo-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 20h18L12 4z" fill="currentColor" fillOpacity="0.1" />
            <path d="M12 4v16" />
          </svg>
          <span>Hirely</span>
        </div>
        <nav className="nav-links">
          <a href="#features" className="nav-link" onClick={(e) => e.preventDefault()}>Features</a>
        </nav>
        <div className="header-actions">
          {user ? (
            <button className="login-link" onClick={() => setView('overview')}>Go to Dashboard</button>
          ) : (
            <>
              <button className="login-link" onClick={() => setView('login')}>Log In</button>
              <button className="signup-btn" onClick={() => setView('login')}>Sign Up</button>
            </>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <main className="landing-hero">
        <h1>Find Your Dream Job with the Power of AI</h1>
        <p>
          Hirely helps you build the perfect resume and connects you with jobs
          that match your profile. Get started today and land your dream job
          faster.
        </p>
        <div className="hero-actions">
          <button className="btn-primary" onClick={handleGetStarted}>
            Get Started Free
          </button>
          <button className="btn-secondary" onClick={() => setView(user ? 'overview' : 'login')}>
            I have an account
          </button>
        </div>
      </main>
    </div>
  );
}
