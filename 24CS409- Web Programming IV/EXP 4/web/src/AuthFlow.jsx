
import { useState } from "react";
import { loginUser, registerUser, getProfile } from "../../../Experiment 6 - Connecting Frontend with Backend/web/src/api";

export default function AuthFlow({ onLogin }) {
  const [isRegister, setIsRegister] = useState(false);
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
      if (isRegister) {
        const result = await registerUser({ name, email, password });
        if (!result.success) throw new Error(result.message);
        setIsRegister(false);
        setError("Registration successful! Please log in.");
      } else {
        const result = await loginUser({ email, password });
        if (!result.success) throw new Error(result.message);

        localStorage.setItem("token", result.token);
        localStorage.setItem("user", JSON.stringify(result.user));
       const profile = await getProfile(result.token);

if (profile.success && profile.user && profile.user.age) {
  localStorage.setItem("profileComplete", "true");
} else {
  localStorage.removeItem("profileComplete");
}

onLogin(result.user, profile.success && !!profile.user && !!profile.user.age);
      }
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={handleSubmit}>
        <h1>NutriPlan 🌿</h1>
        <h2>{isRegister ? "Create Account" : "Welcome Back"}</h2>

        {isRegister && (
          <input
            placeholder="Full Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        )}

        <input
          type="email"
          placeholder="Email Address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Password (minimum 6 characters)"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          minLength={6}
          required
        />

        {error && <p>{error}</p>}

        <button type="submit" disabled={loading}>
          {loading ? "Please wait..." : isRegister ? "Register" : "Login"}
        </button>

        <p>
          {isRegister ? "Already have an account?" : "New to NutriPlan?"}
          <button
            type="button"
            onClick={() => {
              setIsRegister(!isRegister);
              setError("");
            }}
          >
            {isRegister ? "Login" : "Create Account"}
          </button>
        </p>
      </form>
    </div>
  );
}
