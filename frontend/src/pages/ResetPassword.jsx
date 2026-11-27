import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import api from '../services/api';
import { FolderKanban, Lock, Key, ArrowRight, ArrowLeft, CheckCircle2, AlertCircle } from 'lucide-react';

export const ResetPassword = () => {
  const [searchParams] = useSearchParams();
  const [token, setToken] = useState(searchParams.get('token') || '');
  const [newPassword, setNewPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setIsSubmitting(true);

    try {
      const res = await api.post('/auth/reset-password', {
        token,
        newPassword,
      });
      setMessage(res.data.message || 'Password successfully reset.');
      setTimeout(() => {
        navigate('/login');
      }, 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reset password');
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
          <h1 className="text-2xl font-bold text-garden-moss tracking-tight">Reset Password</h1>
          <p className="text-sm text-garden-stone mt-1">
            Choose a strong new password for your account
          </p>
        </div>

        <div className="bg-white rounded-2xl p-8 border border-garden-cream/80 shadow-sm">
          {message && (
            <div className="mb-6 p-4 rounded-xl bg-green-50 border border-green-200 text-xs text-green-800 flex items-center gap-2 font-bold">
              <CheckCircle2 className="w-4 h-4 text-green-600" />
              <span>{message} Redirecting to login...</span>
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
                Reset Token
              </label>
              <div className="relative">
                <Key className="w-4 h-4 text-garden-stone absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  required
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  placeholder="Paste reset token here"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-garden-cream bg-[#faf8f5]/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-garden-slate/30 text-sm text-garden-moss font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-garden-moss mb-1.5">
                New Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-garden-stone absolute left-3.5 top-3.5" />
                <input
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Min 8 chars, 1 uppercase, 1 digit"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-garden-cream bg-[#faf8f5]/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-garden-slate/30 text-sm text-garden-moss"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-garden-slate hover:bg-[#5e6194] text-white font-semibold text-sm shadow-sm transition-all disabled:opacity-60 cursor-pointer"
            >
              {isSubmitting ? 'Resetting...' : 'Set New Password'}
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
