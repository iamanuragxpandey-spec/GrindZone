import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import AuthLayout from "../components/AuthLayout.jsx";
import FormField from "../components/FormField.jsx";
import { useAuth } from "../context/AuthContext.jsx";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Register() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "", email: "", password: "", confirm: "", accepted: false,
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  function handleChange(e) {
    const { name, type, value, checked } = e.target;
    setForm({ ...form, [name]: type === "checkbox" ? checked : value });
  }

  function validate() {
    if (form.name.trim().length < 2) return "Name must be at least 2 characters";
    if (!EMAIL_REGEX.test(form.email.trim())) return "Email is not valid";
    if (form.password.length < 8) return "Password must be at least 8 characters";
    if (form.password.length > 72) return "Password must be at most 72 characters";
    if (form.password !== form.confirm) return "Passwords do not match";
    if (!form.accepted) return "You must accept the Terms and Conditions";
    return "";
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const message = validate();
    setError(message);
    if (message) return;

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
      <form onSubmit={handleSubmit} className="rounded-3xl border border-line bg-panel p-8">
        <h2 className="text-3xl font-black">Create account</h2>
        <p className="mt-1 text-sm text-muted">It takes less than a minute.</p>

        {error && (
          <p className="mt-4 rounded-xl border border-danger bg-danger/10 px-3 py-2 text-sm text-danger">
            {error}
          </p>
        )}

        <FormField label="Name" id="name" type="text" placeholder="Your name"
          value={form.name} onChange={handleChange} />
        <FormField label="Email" id="email" type="email" placeholder="you@example.com"
          value={form.email} onChange={handleChange} />
        <FormField label="Password" id="password" type="password" placeholder="At least 8 characters"
          value={form.password} onChange={handleChange} />
        <FormField label="Confirm password" id="confirm" type="password" placeholder="Repeat your password"
          value={form.confirm} onChange={handleChange} />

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
