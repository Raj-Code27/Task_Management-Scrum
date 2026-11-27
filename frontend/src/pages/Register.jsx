import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FolderKanban, Mail, Lock, User, ArrowRight, AlertCircle, CheckCircle2 } from 'lucide-react';

export const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { register, login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      await register(name, email, password);
      // Auto-login after registration
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      const apiErrors = err.response?.data?.errors;
      if (apiErrors && apiErrors.length > 0) {
        setError(apiErrors.map((e) => e.message).join('. '));
      } else {
        setError(
          err.response?.data?.message || 'Registration failed. Please check your details.'
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[#faf8f5]">
      <div className="w-full max-w-md">
        {/* Brand Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-garden-slate text-garden-cream shadow-md mb-4">
            <FolderKanban className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-bold text-garden-moss tracking-tight">Create your account</h1>
          <p className="text-sm text-garden-stone mt-1">
            Join TaskFlow to streamline your daily workflow
          </p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl p-8 border border-garden-cream/80 shadow-sm">
          {error && (
            <div className="mb-6 p-3.5 rounded-xl bg-red-50 border border-red-200/60 flex items-start gap-2.5 text-xs text-red-700">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-500" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-garden-moss mb-1.5">
                Full Name
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-garden-stone absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="John Doe"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-garden-cream bg-[#faf8f5]/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-garden-slate/30 focus:border-garden-slate text-sm text-garden-moss transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-garden-moss mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-garden-stone absolute left-3.5 top-3.5" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-garden-cream bg-[#faf8f5]/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-garden-slate/30 focus:border-garden-slate text-sm text-garden-moss transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-garden-moss mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-garden-stone absolute left-3.5 top-3.5" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min 8 chars, 1 uppercase, 1 digit"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-garden-cream bg-[#faf8f5]/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-garden-slate/30 focus:border-garden-slate text-sm text-garden-moss transition-all"
                />
              </div>
              <p className="text-[11px] text-garden-stone mt-1.5">
                Must contain at least 8 characters, 1 uppercase letter, and 1 number.
              </p>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-garden-slate hover:bg-[#5e6194] text-white font-semibold text-sm shadow-sm transition-all disabled:opacity-60 cursor-pointer mt-2"
            >
              {isSubmitting ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  <span>Create Account</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-garden-cream/60 text-center text-xs text-garden-stone">
            Already have an account?{' '}
            <Link to="/login" className="font-bold text-garden-slate hover:underline">
              Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
