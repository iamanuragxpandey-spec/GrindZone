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
$root = (Get-Location).Path
$code = @'
import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import AuthLayout from "../components/AuthLayout.jsx";
import FormField from "../components/FormField.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { validateRegister } from "../utils/validators.js";

export default function Register() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "", email: "", password: "", confirm: "", accepted: false,
  });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  function handleChange(e) {
    const { name, type, value, checked } = e.target;
    setForm({ ...form, [name]: type === "checkbox" ? checked : value });
    setErrors({ ...errors, [name]: undefined });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const found = validateRegister(form);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setError("");
    setSubmitting(true);
    try {
      await register(form.name.trim(), form.email.trim(), form.password);
      navigate("/login", { state: { registered: true } });
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout
      heading="Start your grind."
      text="Create a free account, set your goal and turn daily learning into a habit."
    >
      <form onSubmit={handleSubmit} noValidate className="rounded-3xl border border-line bg-panel p-8">
        <h2 className="text-3xl font-black">Create account</h2>
        <p className="mt-1 text-sm text-muted">It takes less than a minute.</p>

        {error && (
          <p className="mt-4 rounded-xl border border-danger bg-danger/10 px-3 py-2 text-sm text-danger">
            {error}
          </p>
        )}

        <FormField label="Name" id="name" type="text" placeholder="Your name"
          value={form.name} onChange={handleChange} error={errors.name} />
        <FormField label="Email" id="email" type="email" placeholder="you@example.com"
          value={form.email} onChange={handleChange} error={errors.email} />
        <FormField label="Password" id="password" type="password" placeholder="At least 8 characters"
          value={form.password} onChange={handleChange} error={errors.password} />
        <FormField label="Confirm password" id="confirm" type="password" placeholder="Repeat your password"
          value={form.confirm} onChange={handleChange} error={errors.confirm} />

        <label className="mt-4 flex items-start gap-3 text-sm text-muted">
          <input
            type="checkbox"
            name="accepted"
            checked={form.accepted}
            onChange={handleChange}
            className="mt-1 h-4 w-4 accent-brand"
          />
          <span>
            I accept the <Link to="/terms" className="font-bold text-neon">Terms and Conditions</Link>
          </span>
        </label>
        {errors.accepted && <p className="mt-1 text-xs text-danger">{errors.accepted}</p>}

        <button
          type="submit"
          disabled={submitting}
          className="mt-6 w-full rounded-xl bg-linear-to-br from-brand to-brand2 px-4 py-3 font-black text-white disabled:opacity-60"
        >
          {submitting ? "Creating account..." : "Register"}
        </button>

        <p className="mt-5 text-center text-sm text-muted">
          Already have an account? <Link to="/login" className="font-bold text-neon">Log in</Link>
        </p>
      </form>
    </AuthLayout>
  );
}