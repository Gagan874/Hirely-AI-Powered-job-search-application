import { useState } from 'react';

export default function LoginPage({ setView, setUser, showToast }) {
  const [email, setEmail] = useState('mr.gagansandesh@gmail.com');
  const [password, setPassword] = useState('••••••••••••');

  const handleLogin = (e) => {
    e.preventDefault();
    // Simulate successful login
    setUser({
      name: 'gagan',
      email: email
    });
    showToast('Logged In', 'Welcome back!');
    setView('overview');
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-card-header">
          <h2>Login to Hirely</h2>
          <p>Enter your email below to login to your account</p>
        </div>

        <form onSubmit={handleLogin}>
          <div className="form-group">
            <label className="form-label" htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              className="form-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              required
            />
          </div>

          <div className="form-group">
            <div className="form-label-row">
              <label className="form-label" htmlFor="password">Password</label>
              <a href="#forgot" className="forgot-link" onClick={(e) => {
                e.preventDefault();
                showToast('Password Reset', 'A reset link has been sent to your email.');
              }}>
                Forgot your password?
              </a>
            </div>
            <input
              id="password"
              type="password"
              className="form-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
            />
          </div>

          <button type="submit" className="btn-login">
            Login
          </button>
        </form>

        <div className="login-footer">
          Don't have an account? 
          <a href="#signup" className="signup-link" onClick={(e) => {
            e.preventDefault();
            showToast('Sign Up Info', 'Sign up is mock-enabled. Just click Login directly!');
          }}>
            Sign up
          </a>
        </div>
      </div>
    </div>
  );
}
