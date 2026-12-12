import { useState } from "react";
import { Link } from "react-router-dom";
import AuthLayout from "../components/AuthLayout.jsx";
import FormField from "../components/FormField.jsx";

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!form.email.trim() || !form.password) {
      setError("Email and password are required");
      return;
    }
    setError("");
    console.log("Login form is valid (not connected to the backend yet)");
  }

  return (
    <AuthLayout
      heading="Learn. Focus. Level up."
      text="Build your learning routine, stay consistent, and compete while you grow."
    >
      <form onSubmit={handleSubmit} className="rounded-3xl border border-line bg-panel p-8">
        <h2 className="text-3xl font-black">Welcome back</h2>
        <p className="mt-1 text-sm text-muted">Log in to continue your grind.</p>

        {error && (
          <p className="mt-4 rounded-xl border border-danger bg-danger/10 px-3 py-2 text-sm text-danger">
            {error}
          </p>
        )}

        <FormField label="Email" id="email" type="email" placeholder="you@example.com"
          value={form.email} onChange={handleChange} />
        <FormField label="Password" id="password" type="password" placeholder="Your password"
          value={form.password} onChange={handleChange} />

        <button
          type="submit"
          className="mt-6 w-full rounded-xl bg-linear-to-br from-brand to-brand2 px-4 py-3 font-black text-white"
        >
          Login
        </button>

        <p className="mt-5 text-center text-sm text-muted">
          New here? <Link to="/register" className="font-bold text-neon">Create account</Link>
        </p>
      </form>
    </AuthLayout>
  );
}
