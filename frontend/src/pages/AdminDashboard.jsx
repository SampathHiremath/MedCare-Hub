import React, { useEffect, useState } from 'react';
import { adminApi, doctorApi, getApiErrorMessage } from '../api/client';
import { ShieldCheck, CheckCircle } from 'lucide-react';

export const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  const fetchData = async () => {
    try {
      setLoading(true);
      const [statsRes, docRes] = await Promise.all([
        adminApi.getStats(),
        doctorApi.getDoctors(),
      ]);
      setStats(statsRes.data);
      setDoctors(docRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAction = async (doctorId, action) => {
    try {
      const res = await adminApi.approveDoctor(doctorId, action);
      setMessage(res.data?.message || 'Updated successfully.');
      setTimeout(() => setMessage(''), 3000);
      fetchData();
    } catch (err) {
      alert(getApiErrorMessage(err, 'Failed to update doctor status.'));
    }
  };

  if (loading) return <div className="py-16 text-center text-sm text-slate-500">Loading admin dashboard...</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="bg-slate-900 rounded-3xl p-6 text-white">
        <div className="flex items-center space-x-2 text-amber-400 text-xs font-semibold uppercase">
          <ShieldCheck className="w-4 h-4" />
          <span>Admin Dashboard</span>
        </div>
        <h1 className="text-2xl font-extrabold mt-1">Doctor Approvals & Summary</h1>
        <p className="text-xs text-slate-300 mt-1">Approve or suspend registered doctors and monitor appointment counts.</p>
      </div>

      {message && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-semibold flex items-center space-x-2">
          <CheckCircle className="w-4 h-4" />
          <span>{message}</span>
        </div>
      )}

      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
          {[
            { label: 'Total Appts', value: stats.total_appointments },
            { label: 'Confirmed', value: stats.confirmed_count },
            { label: 'Completed', value: stats.completed_count },
            { label: 'Cancelled', value: stats.cancelled_count },
            { label: 'Pending Doctors', value: stats.pending_doctors },
            { label: 'Revenue', value: `₹${stats.total_revenue}` },
          ].map((item) => (
            <div key={item.label} className="bg-white p-4 rounded-2xl border border-slate-200">
              <span className="text-[11px] text-slate-400 uppercase block">{item.label}</span>
              <span className="text-xl font-extrabold text-slate-900">{item.value}</span>
            </div>
          ))}
        </div>
      )}

      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden">
        <div className="p-5 border-b border-slate-100">
          <h2 className="font-bold text-slate-900">Registered Doctors</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] border-b border-slate-200">
              <tr>
                <th className="px-5 py-3">Doctor</th>
                <th className="px-5 py-3">Specialty</th>
                <th className="px-5 py-3">License #</th>
                <th className="px-5 py-3">Fee</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {doctors.map((doc) => (
                <tr key={doc.id}>
                  <td className="px-5 py-3.5 font-bold text-slate-900">{doc.full_name}</td>
                  <td className="px-5 py-3.5 text-teal-700">{doc.specialty}</td>
                  <td className="px-5 py-3.5 font-mono text-slate-500">{doc.license_number}</td>
                  <td className="px-5 py-3.5 font-semibold">₹{doc.consultation_fee}</td>
                  <td className="px-5 py-3.5">
                    <span className={`px-2 py-0.5 text-[10px] font-bold uppercase rounded-full ${
                      doc.is_approved ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                    }`}>
                      {doc.is_approved ? 'Approved' : 'Pending'}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    {!doc.is_approved ? (
                      <button
                        onClick={() => handleAction(doc.id, 'approve')}
                        className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-semibold"
                      >
                        Approve
                      </button>
                    ) : (
                      <button
                        onClick={() => handleAction(doc.id, 'reject')}
                        className="px-3 py-1.5 bg-red-100 hover:bg-red-200 text-red-700 rounded-lg font-semibold"
                      >
                        Suspend
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
