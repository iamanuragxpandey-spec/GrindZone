import { useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import AuthLayout from "../components/AuthLayout.jsx";
import FormField from "../components/FormField.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { validateLogin } from "../utils/validators.js";

export default function Login() {
  const { user, login } = useAuth();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    setErrors({ ...errors, [name]: undefined });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const found = validateLogin(form);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setError("");
    setSubmitting(true);
    try {
      await login(form.email.trim(), form.password);
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout
      heading="Learn. Focus. Level up."
      text="Build your learning routine, stay consistent, and compete while you grow."
    >
      <form onSubmit={handleSubmit} noValidate className="rounded-3xl border border-line bg-panel p-8">
        <h2 className="text-3xl font-black">Welcome back</h2>
        <p className="mt-1 text-sm text-muted">Log in to continue your grind.</p>

        {location.state?.registered && (
          <p className="mt-4 rounded-xl border border-good bg-good/10 px-3 py-2 text-sm text-good">
            Account created. Please log in.
          </p>
        )}

        {error && (
          <p className="mt-4 rounded-xl border border-danger bg-danger/10 px-3 py-2 text-sm text-danger">
            {error}
          </p>
        )}

        <FormField label="Email" id="email" type="email" placeholder="you@example.com"
          value={form.email} onChange={handleChange} error={errors.email} />
        <FormField label="Password" id="password" type="password" placeholder="Your password"
          value={form.password} onChange={handleChange} error={errors.password} />

        <button
          type="submit"
          disabled={submitting}
          className="mt-6 w-full rounded-xl bg-linear-to-br from-brand to-brand2 px-4 py-3 font-black text-white disabled:opacity-60"
        >
          {submitting ? "Logging in..." : "Login"}
        </button>

        <p className="mt-5 text-center text-sm text-muted">
          New here? <Link to="/register" className="font-bold text-neon">Create account</Link>
        </p>
      </form>
    </AuthLayout>
  );
}