import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { BrandLockup } from "../brand";

export default function AuthPage({ user, setUser, api, fadeUp }) {
  const navigate = useNavigate();
  const [mode, setMode] = useState("login");
  const [loginForm, setLoginForm] = useState({ username: "", password: "" });
  const [signupForm, setSignupForm] = useState({
    fullName: "",
    username: "",
    email: "",
    phone: "",
    password: ""
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      navigate("/home");
    }
  }, [navigate, user]);

  const submitLogin = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const { data } = await api.post("/auth/login", loginForm);
      setUser(data);
      navigate("/home");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed. Please check your username and password.");
    } finally {
      setSubmitting(false);
    }
  };

  const submitSignup = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const { data } = await api.post("/auth/signup", signupForm);
      setUser(data);
      navigate("/home");
    } catch (err) {
      setError(err.response?.data?.message || "Signup failed. Please review your details.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <motion.section className="login-page" initial="hidden" animate="visible" variants={fadeUp}>
      <div className="login-visual">
        <div className="visual-overlay" />
        <div className="visual-copy">
          <p className="eyebrow">Premium Self Drive Experience</p>
          <BrandLockup />
          <h1>Book premium, family, and adventure cars with fast signup, secure login, and a smoother admin experience.</h1>
          <p>Use `user / user123` for customer view and `admin / admin123` for admin dashboard access.</p>
          <div className="login-badges">
            <span>React 18</span>
            <span>Spring Boot 2.7</span>
            <span>Java 8</span>
            <span>PostgreSQL 17</span>
          </div>
        </div>
      </div>
      <div className="login-card auth-card">
        <p className="eyebrow">Welcome</p>
        <h2>{mode === "login" ? "Login to your account" : "Create your account"}</h2>
        <p className="muted-copy">
          {mode === "login"
            ? "Secure session-based login without JWT, now backed by encrypted passwords."
            : "New users can create an account here and start booking cars right away."}
        </p>

        <div className="auth-switch">
          <button className={mode === "login" ? "tab-btn active" : "tab-btn"} type="button" onClick={() => setMode("login")}>Login</button>
          <button className={mode === "signup" ? "tab-btn active" : "tab-btn"} type="button" onClick={() => setMode("signup")}>Sign Up</button>
        </div>

        {mode === "login" ? (
          <form onSubmit={submitLogin} className="form-grid">
            <label className="field">
              <span>Username</span>
              <input
                placeholder="Enter username"
                value={loginForm.username}
                onChange={(event) => setLoginForm({ ...loginForm, username: event.target.value })}
                required
              />
            </label>
            <label className="field">
              <span>Password</span>
              <input
                placeholder="Enter password"
                type="password"
                value={loginForm.password}
                onChange={(event) => setLoginForm({ ...loginForm, password: event.target.value })}
                required
              />
            </label>
            {error && <div className="error-box">{error}</div>}
            <button type="submit" className="primary-btn" disabled={submitting}>{submitting ? "Signing in..." : "Login"}</button>
          </form>
        ) : (
          <form onSubmit={submitSignup} className="form-grid">
            <label className="field">
              <span>Full name</span>
              <input
                placeholder="Enter full name"
                value={signupForm.fullName}
                onChange={(event) => setSignupForm({ ...signupForm, fullName: event.target.value })}
                required
              />
            </label>
            <label className="field">
              <span>Username</span>
              <input
                placeholder="Choose username"
                value={signupForm.username}
                onChange={(event) => setSignupForm({ ...signupForm, username: event.target.value })}
                required
              />
            </label>
            <label className="field">
              <span>Email</span>
              <input
                type="email"
                placeholder="Enter email"
                value={signupForm.email}
                onChange={(event) => setSignupForm({ ...signupForm, email: event.target.value })}
                required
              />
            </label>
            <label className="field">
              <span>Phone number</span>
              <input
                placeholder="10 digit mobile number"
                value={signupForm.phone}
                onChange={(event) => setSignupForm({ ...signupForm, phone: event.target.value.replace(/\D/g, "").slice(0, 10) })}
                required
              />
            </label>
            <label className="field">
              <span>Password</span>
              <input
                placeholder="Create password"
                type="password"
                value={signupForm.password}
                onChange={(event) => setSignupForm({ ...signupForm, password: event.target.value })}
                required
              />
            </label>
            {error && <div className="error-box">{error}</div>}
            <button type="submit" className="primary-btn" disabled={submitting}>{submitting ? "Creating account..." : "Create Account"}</button>
          </form>
        )}
      </div>
    </motion.section>
  );
}
