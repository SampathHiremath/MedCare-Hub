import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getApiErrorMessage } from '../api/client';
import { Activity, Lock, User, AlertCircle, ArrowRight } from 'lucide-react';

export const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      setLoading(true);
      const user = await login(username, password);
      if (from === '/') {
        if (user.role === 'doctor') navigate('/doctor/dashboard');
        else if (user.role === 'admin' || user.is_staff) navigate('/admin/dashboard');
        else navigate('/patient/dashboard');
      } else {
        navigate(from, { replace: true });
      }
    } catch (err) {
      setError(getApiErrorMessage(err, 'Invalid username or password.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4">
      <div className="max-w-md w-full space-y-6 bg-white p-8 rounded-3xl border border-slate-200 shadow-lg">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 bg-teal-600 text-white rounded-2xl flex items-center justify-center mx-auto">
            <Activity className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900">Sign in to MedCare Hub</h2>
          <p className="text-xs text-slate-500">Use your account credentials to continue</p>
        </div>

        {/* Demo Autofill */}
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3 space-y-2">
          <p className="text-[11px] font-semibold text-slate-600 uppercase">Demo Accounts (click to fill):</p>
          <div className="grid grid-cols-3 gap-1.5">
            <button
              type="button"
              onClick={() => { setUsername('arjun_kumar'); setPassword('Patient123!'); }}
              className="py-1.5 bg-white border border-slate-200 hover:border-teal-500 rounded-lg text-xs font-medium"
            >
              Patient
            </button>
            <button
              type="button"
              onClick={() => { setUsername('dr_rajesh'); setPassword('Doctor123!'); }}
              className="py-1.5 bg-white border border-slate-200 hover:border-teal-500 rounded-lg text-xs font-medium"
            >
              Doctor
            </button>
            <button
              type="button"
              onClick={() => { setUsername('admin'); setPassword('Admin123!'); }}
              className="py-1.5 bg-white border border-slate-200 hover:border-amber-500 rounded-lg text-xs font-medium"
            >
              Admin
            </button>
          </div>
        </div>

        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-xl flex items-center space-x-2 text-xs text-red-700">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">Username</label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter username"
                className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-teal-500 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-teal-500 outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white rounded-xl font-semibold text-sm flex items-center justify-center space-x-2"
          >
            <span>{loading ? 'Signing in...' : 'Sign In'}</span>
            {!loading && <ArrowRight className="w-4 h-4" />}
          </button>
        </form>

        <p className="text-center text-xs text-slate-500">
          Don&apos;t have an account?{' '}
          <Link to="/register" className="font-semibold text-teal-600 hover:underline">
            Register
          </Link>
        </p>
      </div>
    </div>
  );
};
