
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  MessageCircle,
  Eye,
  EyeOff,
  User,
  Mail,
  Lock,
  ArrowRight,
  ShieldCheck,
  Zap,
} from "lucide-react";

import { registerUser } from "../services/authApi";

const Register = () => {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setFieldErrors((prev) => ({
      ...prev,
      [name]: "",
    }));

    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setFieldErrors({});
    setLoading(true);

    try {
      await registerUser(formData);
      navigate("/login");
    } catch (err) {
      const errors = {};

      if (Array.isArray(err.errors)) {
        err.errors.forEach((item) => {
          if (item.field) {
            errors[item.field] = item.message;
          }
        });
      }

      setFieldErrors(errors);

      if (Object.keys(errors).length === 0) {
        setError(err.message || "Registration failed");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-violet-100 flex items-center justify-center px-4 py-10">

      <div className="w-full max-w-md">

        {/* Brand */}
        <div className="text-center mb-7">

          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-600 shadow-xl shadow-violet-200">
            <MessageCircle size={32} className="text-white" />
          </div>

          <h1 className="text-3xl font-extrabold text-slate-800 mt-4 tracking-tight">
            Chat<span className="text-violet-600">Wave</span>
          </h1>

          <p className="text-slate-500 text-sm mt-2">
            Conversations that bring people closer.
          </p>

        </div>

        {/* Register Card */}
        <div className="bg-white border border-slate-200 rounded-3xl p-7 sm:p-8 shadow-xl shadow-indigo-100/60">

          <div className="mb-7">
            <h2 className="text-2xl font-bold text-slate-800">
              Create your account
            </h2>

            <p className="text-slate-500 text-sm mt-2">
              Get started with your ChatWave journey.
            </p>
          </div>

          {/* General Error */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 text-sm p-3 rounded-xl mb-5">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Name */}
            <div>
              <label className="text-slate-700 text-sm font-semibold block mb-2">
                Full Name
              </label>

              <div
                className={`flex items-center bg-slate-50 border rounded-xl px-3 transition-all focus-within:bg-white focus-within:ring-4 focus-within:ring-violet-100 ${
                  fieldErrors.name
                    ? "border-red-400"
                    : "border-slate-200 focus-within:border-violet-500"
                }`}
              >
                <User size={19} className="text-slate-400 shrink-0" />

                <input
                  type="text"
                  name="name"
                  placeholder="Enter your full name"
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full bg-transparent p-3.5 text-slate-800 outline-none placeholder:text-slate-400 text-sm"
                />
              </div>

              {fieldErrors.name && (
                <p className="text-red-500 text-xs mt-2">
                  {fieldErrors.name}
                </p>
              )}
            </div>

            {/* Email */}
            <div>
              <label className="text-slate-700 text-sm font-semibold block mb-2">
                Email Address
              </label>

              <div
                className={`flex items-center bg-slate-50 border rounded-xl px-3 transition-all focus-within:bg-white focus-within:ring-4 focus-within:ring-violet-100 ${
                  fieldErrors.email
                    ? "border-red-400"
                    : "border-slate-200 focus-within:border-violet-500"
                }`}
              >
                <Mail size={19} className="text-slate-400 shrink-0" />

                <input
                  type="text"
                  name="email"
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full bg-transparent p-3.5 text-slate-800 outline-none placeholder:text-slate-400 text-sm"
                />
              </div>

              {fieldErrors.email && (
                <p className="text-red-500 text-xs mt-2">
                  {fieldErrors.email}
                </p>
              )}
            </div>

            {/* Password */}
            <div>
              <label className="text-slate-700 text-sm font-semibold block mb-2">
                Password
              </label>

              <div
                className={`flex items-center bg-slate-50 border rounded-xl px-3 transition-all focus-within:bg-white focus-within:ring-4 focus-within:ring-violet-100 ${
                  fieldErrors.password
                    ? "border-red-400"
                    : "border-slate-200 focus-within:border-violet-500"
                }`}
              >
                <Lock size={19} className="text-slate-400 shrink-0" />

                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Create a password"
                  value={formData.password}
                  onChange={handleChange}
                  className="w-full bg-transparent p-3.5 text-slate-800 outline-none placeholder:text-slate-400 text-sm"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-slate-400 hover:text-violet-600 transition"
                >
                  {showPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>
              </div>

              {fieldErrors.password && (
                <p className="text-red-500 text-xs mt-2">
                  {fieldErrors.password}
                </p>
              )}
            </div>

            {/* Security Info */}
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <ShieldCheck size={16} className="text-emerald-500" />
              Your account information stays protected.
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 disabled:opacity-60 text-white font-semibold py-3.5 rounded-xl shadow-lg shadow-violet-200 transition-all duration-200"
            >
              {loading ? (
                "Creating Account..."
              ) : (
                <>
                  Create Account
                  <ArrowRight size={18} />
                </>
              )}
            </button>

          </form>

          {/* Login */}
          <div className="mt-7 text-center">
            <p className="text-slate-500 text-sm">
              Already have an account?{" "}
              <Link
                to="/login"
                className="text-violet-600 hover:text-violet-700 font-bold"
              >
                Login
              </Link>
            </p>
          </div>

        </div>

        {/* Footer */}
        <div className="flex items-center justify-center gap-2 mt-6 text-xs text-slate-400">
          <Zap size={14} className="text-violet-500" />
          <span>Connect. Communicate. Stay Together.</span>
        </div>

        <p className="text-center text-slate-400 text-xs mt-3">
          © 2026 ChatWave. All rights reserved.
        </p>

      </div>
    </div>
  );
};

export default Register;
