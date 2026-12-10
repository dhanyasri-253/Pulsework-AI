import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import api from "../api";

const loginSchema = z.object({ email: z.string().email("Enter a valid email"), password: z.string().min(6, "Password must be at least 6 characters") });
export default function Login({ onSignup, onLoginSuccess }) {
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(loginSchema) });
  const loginUser = async (data) => {
    setLoading(true); setServerError("");
    try {
      const { data: result } = await api.post("/api/auth/login", data);
      localStorage.setItem("token", result.token);
      onLoginSuccess(result.user);
    } catch (error) { setServerError(error.response?.data?.message || "Unable to log in. Check your details."); }
    finally { setLoading(false); }
  };
  return <div className="auth-screen"><div className="auth-topline"><span className="brand-mark">P</span><span>PulseWorks AI</span><span className="auth-environment">DEVELOPMENT</span></div><div className="auth-card"><div className="auth-logo">P</div><h1>Welcome back</h1><p className="auth-subtitle">Sign in to continue to your workspace</p><form onSubmit={handleSubmit(loginUser)} className="auth-form"><label>Email address</label><input type="email" placeholder="name@college.edu" {...register("email")} />{errors.email && <small className="field-error">{errors.email.message}</small>}<label>Password</label><input type="password" placeholder="Enter your password" {...register("password")} />{errors.password && <small className="field-error">{errors.password.message}</small>}{serverError && <p className="form-error">{serverError}</p>}<button className="primary-button auth-submit" disabled={loading}>{loading ? "Signing in…" : "Log in"}</button></form><p className="auth-switch">New here? <button onClick={onSignup}>Create a workspace account</button></p></div><p className="auth-footer">© 2026 PulseWorks AI · Secure workspace management</p></div>;
}
