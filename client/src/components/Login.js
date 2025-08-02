import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import { saveAuth } from "../auth";

export default function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post("/auth/login", { email, password });
      saveAuth(data);
      onLogin && onLogin(data.role);
      navigate(data.role === "admin" ? "/admin" : "/user", { replace: true });
    } catch (err) {
      alert(err?.response?.data?.message || "Login failed");
    }
  };

  return (
    <>
      <nav className="navbar">
        <div className="navbar__row">
          <h2 className="navbar__brand">Production Management</h2>
        </div>
      </nav>

      <div className="auth">
        <div className="card auth-card">
          <h2 className="auth-title">Welcome back</h2>
          <p className="auth-subtitle">Please sign in to continue.</p>

          <form className="stack-16" onSubmit={handleSubmit}>
            <div>
              <label>Email</label>
              <input className="input" type="email" value={email}
                     onChange={e=>setEmail(e.target.value)} required />
            </div>
            <div>
              <label>Password</label>
              <input className="input" type="password" value={password}
                     onChange={e=>setPassword(e.target.value)} required />
            </div>
            <button className="btn btn--primary" type="submit">Login</button>
          </form>
        </div>
      </div>
    </>
  );
}

