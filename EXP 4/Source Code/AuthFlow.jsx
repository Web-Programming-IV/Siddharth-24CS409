import { useState } from "react";
import { loginUser, registerUser, getProfile } from "../../../Experiment 6 - Connecting Frontend with Backend/web/src/api";
import { BrandLogo, Icon } from "../../../Experiment 3 - Building the Frontend with React/web/src/components/Icons";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function AuthFlow({ initialMode = "login", onLogin, onBackToLanding, onModeChange }) {
  const [isRegister, setIsRegister] = useState(initialMode === "register");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const switchMode = (registerMode) => {
    setIsRegister(registerMode);
    setError("");
    setSuccessMsg("");
    setFieldErrors({});
    if (onModeChange) onModeChange(registerMode ? "register" : "login");
  };

  const validate = () => {
    const next = {};
    if (isRegister && name.trim().length < 2) {
      next.name = "Please enter your full name (at least 2 characters).";
    }
    if (!email.trim() || !EMAIL_REGEX.test(email.trim())) {
      next.email = "Please enter a valid email address.";
    }
    if (password.length < 6) {
      next.password = "Password must be at least 6 characters.";
    }
    if (isRegister && password !== confirmPassword) {
      next.confirmPassword = "Passwords do not match.";
    }
    setFieldErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");

    if (!validate()) return;
    setLoading(true);

    try {
      if (isRegister) {
        const result = await registerUser({
          name: name.trim(),
          email: email.trim().toLowerCase(),
          password,
        });

        if (!result.success) {
          throw new Error(result.message || "Registration failed. Please try again.");
        }

        // If backend returned a token on register, log in seamlessly; otherwise prompt login
        if (result.token && result.user) {
          localStorage.setItem("token", result.token);
          localStorage.setItem("user", JSON.stringify(result.user));
          localStorage.removeItem("profileComplete");
          onLogin(result.user, false);
          return;
        }

        setIsRegister(false);
        setPassword("");
        setConfirmPassword("");
        setSuccessMsg("Account created successfully! Please sign in to continue.");
        if (onModeChange) onModeChange("login");
      } else {
        const result = await loginUser({
          email: email.trim().toLowerCase(),
          password,
        });

        if (!result.success) {
          throw new Error(result.message || "Invalid email or password.");
        }

        localStorage.setItem("token", result.token);
        localStorage.setItem("user", JSON.stringify(result.user));

        const profile = await getProfile(result.token);
        const hasCompleteProfile = Boolean(
          profile.success &&
            profile.user &&
            profile.user.age &&
            profile.user.height &&
            profile.user.weight &&
            profile.user.goal
        );

        if (hasCompleteProfile) {
          localStorage.setItem("profileComplete", "true");
        } else {
          localStorage.removeItem("profileComplete");
        }

        onLogin(profile.success && profile.user ? profile.user : result.user, hasCompleteProfile);
      }
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-visual-panel">
        <img
          src="/images/auth-kitchen.jpg"
          alt="Fresh meal prep jars, green smoothie, berries, and oats"
          className="auth-visual-img"
        />
        <div className="auth-visual-overlay">
          <div className="auth-visual-top">
            <BrandLogo light />
          </div>
          <div className="auth-visual-bottom">
            <span className="auth-quote-pill">Smart Personalized Nutrition</span>
            <h2>&ldquo;Bodies aren&apos;t built in the gym; they&apos;re built in the kitchen.&rdquo;</h2>
            <p>
              Calculate your exact macro targets, explore personalized meal plans, and track
              hydration effortlessly every day.
            </p>
            <div className="auth-highlights">
              <span><Icon name="checkCircle" size={15} /> Personalized Calorie Targets</span>
              <span><Icon name="checkCircle" size={15} /> 7-Day Meal &amp; Grocery Sync</span>
              <span><Icon name="checkCircle" size={15} /> Secure JWT Authentication</span>
            </div>
          </div>
        </div>
      </div>

      <div className="auth-form-panel">
        <div className="auth-form-inner">
          {onBackToLanding && (
            <button type="button" className="auth-back-link" onClick={onBackToLanding}>
              <Icon name="arrowLeft" size={16} />
              Back to Home
            </button>
          )}

          <div className="auth-mobile-logo">
            <BrandLogo />
          </div>

          <div className="auth-header">
            <h1>{isRegister ? "Create your account" : "Welcome back"}</h1>
            <p>
              {isRegister
                ? "Start your personalized nutrition journey in under two minutes."
                : "Sign in to access your diet plan, hydration logs, and analytics."}
            </p>
          </div>

          <div className="auth-tab-switch" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={!isRegister}
              className={!isRegister ? "active" : ""}
              onClick={() => switchMode(false)}
            >
              Login
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={isRegister}
              className={isRegister ? "active" : ""}
              onClick={() => switchMode(true)}
            >
              Register
            </button>
          </div>

          {error && (
            <div className="alert alert-error" role="alert">
              <Icon name="alert" size={17} />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="alert alert-success" role="status">
              <Icon name="checkCircle" size={17} />
              <span>{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="auth-form" noValidate>
            {isRegister && (
              <div className="form-field">
                <label htmlFor="auth-name">Full Name</label>
                <input
                  id="auth-name"
                  type="text"
                  placeholder="e.g., Siddharth Kumar"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (fieldErrors.name) setFieldErrors((p) => ({ ...p, name: "" }));
                  }}
                  className={fieldErrors.name ? "has-error" : ""}
                />
                {fieldErrors.name && <small className="field-error">{fieldErrors.name}</small>}
              </div>
            )}

            <div className="form-field">
              <label htmlFor="auth-email">Email Address</label>
              <input
                id="auth-email"
                type="email"
                placeholder="you@example.com"
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: "" }));
                }}
                className={fieldErrors.email ? "has-error" : ""}
              />
              {fieldErrors.email && <small className="field-error">{fieldErrors.email}</small>}
            </div>

            <div className="form-field">
              <label htmlFor="auth-password">Password</label>
              <div className="password-input-wrap">
                <input
                  id="auth-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Minimum 6 characters"
                  autoComplete={isRegister ? "new-password" : "current-password"}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (fieldErrors.password) setFieldErrors((p) => ({ ...p, password: "" }));
                  }}
                  className={fieldErrors.password ? "has-error" : ""}
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  <Icon name={showPassword ? "eyeOff" : "eye"} size={18} />
                </button>
              </div>
              {fieldErrors.password && <small className="field-error">{fieldErrors.password}</small>}
            </div>

            {isRegister && (
              <div className="form-field">
                <label htmlFor="auth-confirm">Confirm Password</label>
                <div className="password-input-wrap">
                  <input
                    id="auth-confirm"
                    type={showConfirm ? "text" : "password"}
                    placeholder="Re-enter your password"
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      if (fieldErrors.confirmPassword) {
                        setFieldErrors((p) => ({ ...p, confirmPassword: "" }));
                      }
                    }}
                    className={fieldErrors.confirmPassword ? "has-error" : ""}
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowConfirm((s) => !s)}
                    aria-label={showConfirm ? "Hide confirm password" : "Show confirm password"}
                  >
                    <Icon name={showConfirm ? "eyeOff" : "eye"} size={18} />
                  </button>
                </div>
                {fieldErrors.confirmPassword && (
                  <small className="field-error">{fieldErrors.confirmPassword}</small>
                )}
              </div>
            )}

            <button type="submit" className="btn-primary btn-block btn-lg" disabled={loading}>
              {loading ? (
                <>
                  <span className="spinner-sm" />
                  {isRegister ? "Creating account..." : "Signing in..."}
                </>
              ) : isRegister ? (
                <>
                  Create Account
                  <Icon name="arrowRight" size={18} />
                </>
              ) : (
                <>
                  Sign In
                  <Icon name="arrowRight" size={18} />
                </>
              )}
            </button>
          </form>

          <p className="auth-footer-switch">
            {isRegister ? "Already have an account?" : "Don't have an account yet?"}{" "}
            <button type="button" onClick={() => switchMode(!isRegister)}>
              {isRegister ? "Sign in" : "Create one free"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
