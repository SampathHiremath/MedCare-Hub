import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authApi, doctorApi, getApiErrorMessage } from '../api/client';
import { Activity, User, Stethoscope, AlertCircle, CheckCircle, ArrowRight } from 'lucide-react';

export const Register = () => {
  const [role, setRole] = useState('patient');
  const [specialties, setSpecialties] = useState(['General Medicine', 'Cardiology', 'Dermatology']);
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirm_password: '',
    first_name: '',
    last_name: '',
    phone: '',
    date_of_birth: '',
    gender: 'male',
    address: '',
    // Doctor fields
    specialty: 'General Medicine',
    license_number: '',
    experience_years: 1,
    consultation_fee: 400,
    slot_duration_minutes: 30,
    clinic_address: '',
    bio: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    doctorApi.getSpecialties().then((res) => setSpecialties(res.data)).catch(() => {});
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (formData.password !== formData.confirm_password) {
      setError('Passwords do not match.');
      return;
    }

    try {
      setLoading(true);
      await authApi.register({ ...formData, role });
      setSuccess('Account created! Redirecting to login...');
      setTimeout(() => navigate('/login'), 1500);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Registration failed. Please check your inputs.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center py-12 px-4">
      <div className="max-w-2xl w-full space-y-6 bg-white p-8 rounded-3xl border border-slate-200 shadow-lg">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 bg-teal-600 text-white rounded-2xl flex items-center justify-center mx-auto">
            <Activity className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900">Create an Account</h2>
          <p className="text-xs text-slate-500">Register as a patient or doctor across India</p>
        </div>

        {/* Role toggle */}
        <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-2xl">
          <button
            type="button"
            onClick={() => setRole('patient')}
            className={`py-2.5 text-xs font-bold rounded-xl flex items-center justify-center space-x-2 ${
              role === 'patient' ? 'bg-white text-teal-700 shadow-sm' : 'text-slate-600'
            }`}
          >
            <User className="w-4 h-4" />
            <span>Patient</span>
          </button>
          <button
            type="button"
            onClick={() => setRole('doctor')}
            className={`py-2.5 text-xs font-bold rounded-xl flex items-center justify-center space-x-2 ${
              role === 'doctor' ? 'bg-white text-teal-700 shadow-sm' : 'text-slate-600'
            }`}
          >
            <Stethoscope className="w-4 h-4" />
            <span>Doctor</span>
          </button>
        </div>

        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-xl flex items-center space-x-2 text-xs text-red-700">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}
        {success && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center space-x-2 text-xs text-emerald-700">
            <CheckCircle className="w-4 h-4 flex-shrink-0" />
            <span>{success}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">Username *</label>
              <input name="username" required value={formData.username} onChange={handleChange} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl" />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">Email *</label>
              <input name="email" type="email" required value={formData.email} onChange={handleChange} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl" />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">First Name *</label>
              <input name="first_name" required value={formData.first_name} onChange={handleChange} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl" />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">Last Name</label>
              <input name="last_name" value={formData.last_name} onChange={handleChange} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl" />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">Password *</label>
              <input name="password" type="password" required minLength={6} value={formData.password} onChange={handleChange} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl" />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">Confirm Password *</label>
              <input name="confirm_password" type="password" required minLength={6} value={formData.confirm_password} onChange={handleChange} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">Phone</label>
              <input name="phone" value={formData.phone} onChange={handleChange} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl" />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">Date of Birth</label>
              <input name="date_of_birth" type="date" value={formData.date_of_birth} onChange={handleChange} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl" />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">Gender</label>
              <select name="gender" value={formData.gender} onChange={handleChange} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white">
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>

          {role === 'doctor' && (
            <div className="p-4 bg-teal-50/50 border border-teal-100 rounded-2xl space-y-4">
              <div className="text-xs font-bold text-teal-800 uppercase">Doctor Profile Details</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Specialty *</label>
                  <select name="specialty" value={formData.specialty} onChange={handleChange} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white">
                    {specialties.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">License Number *</label>
                  <input name="license_number" required={role === 'doctor'} value={formData.license_number} onChange={handleChange} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl" />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Experience (yrs)</label>
                  <input name="experience_years" type="number" min="0" value={formData.experience_years} onChange={handleChange} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Fee (₹)</label>
                  <input name="consultation_fee" type="number" min="0" step="5" value={formData.consultation_fee} onChange={handleChange} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Slot Duration</label>
                  <select name="slot_duration_minutes" value={formData.slot_duration_minutes} onChange={handleChange} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white">
                    <option value="15">15 Minutes</option>
                    <option value="30">30 Minutes</option>
                    <option value="45">45 Minutes</option>
                    <option value="60">60 Minutes</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Clinic / Hospital Address (City or Village)</label>
                <input name="clinic_address" value={formData.clinic_address} onChange={handleChange} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl" />
              </div>
              <p className="text-[11px] text-amber-800 bg-amber-50 p-2 rounded-lg border border-amber-200">
                New doctors must be approved by an admin before appearing in the public doctor list.
              </p>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white rounded-xl font-semibold text-sm flex items-center justify-center space-x-2"
          >
            <span>{loading ? 'Creating account...' : 'Register'}</span>
            {!loading && <ArrowRight className="w-4 h-4" />}
          </button>
        </form>

        <p className="text-center text-xs text-slate-500">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-teal-600 hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
};
