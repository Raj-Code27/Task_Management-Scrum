import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { User, Lock, Check, AlertCircle } from 'lucide-react';

export const Profile = () => {
  const { user, updateProfile, changePassword } = useAuth();

  // Name update state
  const [name, setName] = useState(user?.name || '');
  const [profileMsg, setProfileMsg] = useState('');
  const [profileError, setProfileError] = useState('');
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);

  // Password update state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [passwordMsg, setPasswordMsg] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setProfileMsg('');
    setProfileError('');
    setIsUpdatingProfile(true);

    try {
      await updateProfile(name);
      setProfileMsg('Profile updated successfully!');
    } catch (err) {
      setProfileError(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setIsUpdatingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPasswordMsg('');
    setPasswordError('');
    setIsUpdatingPassword(true);

    try {
      await changePassword(currentPassword, newPassword);
      setPasswordMsg('Password changed successfully!');
      setCurrentPassword('');
      setNewPassword('');
    } catch (err) {
      setPasswordError(
        err.response?.data?.message || 'Failed to change password'
      );
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-garden-moss tracking-tight">Account Settings</h1>
        <p className="text-xs text-garden-stone mt-0.5">
          Manage your personal details and security credentials
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Profile Card */}
        <div className="bg-white p-6 rounded-3xl border border-garden-cream/80 shadow-xs">
          <div className="flex items-center gap-3 pb-4 border-b border-garden-cream/60 mb-6">
            <div className="w-10 h-10 rounded-xl bg-garden-cream/60 flex items-center justify-center text-garden-moss">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-garden-moss">Personal Info</h3>
              <p className="text-xs text-garden-stone">Update your public display name</p>
            </div>
          </div>

          {profileMsg && (
            <div className="mb-4 p-3 rounded-xl bg-green-50 border border-green-200 text-xs text-green-700 flex items-center gap-2">
              <Check className="w-4 h-4" />
              <span>{profileMsg}</span>
            </div>
          )}

          {profileError && (
            <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
              <AlertCircle className="w-4 h-4" />
              <span>{profileError}</span>
            </div>
          )}

          <form onSubmit={handleUpdateProfile} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-garden-moss mb-1">
                Email Address (Read-only)
              </label>
              <input
                type="email"
                disabled
                value={user?.email || ''}
                className="w-full px-4 py-2.5 rounded-xl border border-garden-cream bg-[#faf8f5] text-sm text-garden-stone cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-garden-moss mb-1">
                Full Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-garden-cream bg-[#faf8f5]/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-garden-slate/30 text-sm text-garden-moss"
              />
            </div>

            <button
              type="submit"
              disabled={isUpdatingProfile}
              className="px-5 py-2.5 rounded-xl bg-garden-slate hover:bg-[#5e6194] text-white text-xs font-bold shadow-sm transition-all disabled:opacity-60 cursor-pointer"
            >
              {isUpdatingProfile ? 'Saving...' : 'Update Name'}
            </button>
          </form>
        </div>

        {/* Change Password Card */}
        <div className="bg-white p-6 rounded-3xl border border-garden-cream/80 shadow-xs">
          <div className="flex items-center gap-3 pb-4 border-b border-garden-cream/60 mb-6">
            <div className="w-10 h-10 rounded-xl bg-garden-cream/60 flex items-center justify-center text-garden-moss">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-garden-moss">Security</h3>
              <p className="text-xs text-garden-stone">Change your password</p>
            </div>
          </div>

          {passwordMsg && (
            <div className="mb-4 p-3 rounded-xl bg-green-50 border border-green-200 text-xs text-green-700 flex items-center gap-2">
              <Check className="w-4 h-4" />
              <span>{passwordMsg}</span>
            </div>
          )}

          {passwordError && (
            <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
              <AlertCircle className="w-4 h-4" />
              <span>{passwordError}</span>
            </div>
          )}

          <form onSubmit={handleChangePassword} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-garden-moss mb-1">
                Current Password
              </label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-2.5 rounded-xl border border-garden-cream bg-[#faf8f5]/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-garden-slate/30 text-sm text-garden-moss"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-garden-moss mb-1">
                New Password
              </label>
              <input
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Min 8 chars, 1 uppercase, 1 digit"
                className="w-full px-4 py-2.5 rounded-xl border border-garden-cream bg-[#faf8f5]/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-garden-slate/30 text-sm text-garden-moss"
              />
            </div>

            <button
              type="submit"
              disabled={isUpdatingPassword}
              className="px-5 py-2.5 rounded-xl bg-garden-slate hover:bg-[#5e6194] text-white text-xs font-bold shadow-sm transition-all disabled:opacity-60 cursor-pointer"
            >
              {isUpdatingPassword ? 'Updating...' : 'Change Password'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
