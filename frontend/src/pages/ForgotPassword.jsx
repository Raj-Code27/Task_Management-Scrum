import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { FolderKanban, Mail, ArrowRight, ArrowLeft, CheckCircle2, AlertCircle } from 'lucide-react';

export const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [tokenHint, setTokenHint] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setIsSubmitting(true);

    try {
      const res = await api.post('/auth/forgot-password', { email });
      setMessage(res.data.message || 'If an account exists, a reset token has been issued.');
      if (res.data.data?.resetToken) {
        setTokenHint(res.data.data.resetToken);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[#faf8f5]">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-garden-slate text-garden-cream shadow-md mb-4">
            <FolderKanban className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-bold text-garden-moss tracking-tight">Forgot Password</h1>
          <p className="text-sm text-garden-stone mt-1">
            Enter your email to receive a password reset token
          </p>
        </div>

        <div className="bg-white rounded-2xl p-8 border border-garden-cream/80 shadow-sm">
          {message && (
            <div className="mb-6 p-4 rounded-xl bg-green-50 border border-green-200 text-xs text-green-800 space-y-2">
              <div className="flex items-center gap-2 font-bold">
                <CheckCircle2 className="w-4 h-4 text-green-600" />
                <span>{message}</span>
              </div>
              {tokenHint && (
                <div className="p-2.5 bg-white rounded-lg border border-green-200 break-all">
                  <span className="font-semibold text-garden-moss">Dev Token Hint: </span>
                  <code className="text-garden-slate font-mono select-all">{tokenHint}</code>
                </div>
              )}
              <div className="pt-2">
                <Link
                  to={`/reset-password?token=${tokenHint || ''}`}
                  className="font-bold text-garden-slate hover:underline inline-flex items-center gap-1"
                >
                  Proceed to Reset Password <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          )}

          {error && (
            <div className="mb-6 p-3.5 rounded-xl bg-red-50 border border-red-200 flex items-center gap-2 text-xs text-red-700">
              <AlertCircle className="w-4 h-4" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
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
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-garden-cream bg-[#faf8f5]/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-garden-slate/30 text-sm text-garden-moss"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-garden-slate hover:bg-[#5e6194] text-white font-semibold text-sm shadow-sm transition-all disabled:opacity-60 cursor-pointer"
            >
              {isSubmitting ? 'Requesting...' : 'Send Reset Link'}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-garden-cream/60 text-center">
            <Link
              to="/login"
              className="inline-flex items-center gap-1 text-xs font-bold text-garden-slate hover:underline"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
