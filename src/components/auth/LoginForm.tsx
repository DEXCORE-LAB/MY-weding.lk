
import { useState, type FormEvent } from "react";
import "./LoginForm.css";

export default function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    // Replace this with authentication API later.
    setLoading(true);

    window.setTimeout(() => {
      setLoading(false);
      setError("Authentication will be connected later.");
    }, 500);
  }

  return (
    <section className="login-section">
      <div className="login-content">
        <header className="login-heading">
          <h1>Welcome back</h1>
          <p>Log in to continue planning your dream wedding.</p>
        </header>

        <button
          className="google-button"
          type="button"
          onClick={() =>
            setError("Google sign-in will be connected later.")
          }
        >
          <span className="google-icon">G</span>
          Continue with Google
        </button>

        <div className="login-divider">
          <span />
          <p>or log in with email</p>
          <span />
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          <div className="form-field">
            <label htmlFor="email">Email address</label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="name@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="password">Password</label>

            <div className="password-wrapper">
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />

              <button
                className="password-toggle"
                type="button"
                aria-label={
                  showPassword ? "Hide password" : "Show password"
                }
                onClick={() => setShowPassword((previous) => !previous)}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          <div className="forgot-password-row">
            <a href="/forgot-password">Forgot password?</a>
          </div>

          {error && (
            <p className="login-error" role="alert">
              {error}
            </p>
          )}

          <button
            className="login-button"
            type="submit"
            disabled={loading}
          >
            {loading ? "Logging in..." : "Log in"}
          </button>
        </form>

        <p className="signup-prompt">
          New here? <a href="/register">Create an account</a>
        </p>

        <a className="back-home" href="/">
          <span aria-hidden="true">←</span> Back to home
        </a>
      </div>
    </section>
  );
}
