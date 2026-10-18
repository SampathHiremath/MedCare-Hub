import React, { useEffect, useState } from 'react';
import { 
  adminApi, 
  doctorApi 
} from '../api/client';
import { 
  ShieldCheck, 
  Users, 
  Calendar, 
  DollarSign, 
  AlertTriangle, 
  CheckCircle, 
  XCircle, 
  Clock, 
  BarChart3, 
  Lock, 
  Send, 
  RefreshCw,
  Search
} from 'lucide-react';

export const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [doctors, setDoctors] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);

  // Background reminder trigger state
  const [triggeringReminder, setTriggeringReminder] = useState(false);
  const [reminderResult, setReminderResult] = useState(null);

  // Action status message
  const [actionMessage, setActionMessage] = useState('');

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    try {
      setLoading(true);
      const [statsRes, docRes, auditRes] = await Promise.all([
        adminApi.getStats(),
        doctorApi.getDoctors(), // Admin can see all doctors
        adminApi.getAuditLogs(),
      ]);
      setStats(statsRes.data);
      setDoctors(docRes.data);
      setAuditLogs(auditRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDoctorApproval = async (doctorId, action) => {
    try {
      const res = await adminApi.approveDoctor(doctorId, action);
      setActionMessage(res.data?.message || `Doctor ${action}ed successfully.`);
      setTimeout(() => setActionMessage(''), 4000);
      fetchAdminData();
    } catch (err) {
      alert(`Failed to ${action} doctor.`);
    }
  };

  const handleTriggerReminders = async () => {
    try {
      setTriggeringReminder(true);
      const res = await adminApi.triggerReminders();
      setReminderResult(res.data?.result);
    } catch (err) {
      alert('Failed to trigger background reminder scan.');
    } finally {
      setTriggeringReminder(false);
    }
  };

  const pendingDoctors = doctors.filter((d) => !d.is_approved);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-amber-950 rounded-3xl p-6 sm:p-8 text-white shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-amber-400 text-xs font-semibold uppercase tracking-wider flex items-center">
              <ShieldCheck className="w-4 h-4 mr-1 text-amber-400" />
              Administrative Operations & Analytics
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold mt-1">Platform Control Center</h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1">
            Doctor credential verification, appointment telemetry, security audit logs, and background job runners.
          </p>
        </div>

        {/* Quick reminder task trigger */}
        <div className="bg-white/10 p-3.5 rounded-2xl border border-white/10 backdrop-blur-xs flex flex-col items-start space-y-2">
          <div className="text-[11px] text-amber-300 font-semibold uppercase tracking-wider flex items-center">
            <Clock className="w-3.5 h-3.5 mr-1" />
            Background Reminders Job
          </div>
          <button
            onClick={handleTriggerReminders}
            disabled={triggeringReminder}
            className="px-4 py-2 bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold shadow-xs transition-all flex items-center space-x-1.5"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{triggeringReminder ? 'Scanning & Sending...' : 'Run Email Reminders'}</span>
          </button>
          {reminderResult && (
            <span className="text-[10px] text-emerald-300 font-mono">
              Sent 24h: {reminderResult['24h_reminders']}, 1h: {reminderResult['1h_reminders']}
            </span>
          )}
        </div>
      </div>

      {actionMessage && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-xs font-semibold flex items-center space-x-2 animate-fade-in">
          <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span>{actionMessage}</span>
        </div>
      )}

      {/* Stats Cards Grid */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
            <span className="text-[10px] text-slate-400 uppercase font-semibold block">Appointments</span>
            <span className="text-xl font-extrabold text-slate-900 mt-0.5 block">{stats.total_appointments}</span>
            <span className="text-[10px] text-teal-600 font-medium">All Time</span>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
            <span className="text-[10px] text-slate-400 uppercase font-semibold block">Confirmed</span>
            <span className="text-xl font-extrabold text-emerald-600 mt-0.5 block">{stats.confirmed_count}</span>
            <span className="text-[10px] text-slate-400">Active queue</span>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
            <span className="text-[10px] text-slate-400 uppercase font-semibold block">Completed</span>
            <span className="text-xl font-extrabold text-blue-600 mt-0.5 block">{stats.completed_count}</span>
            <span className="text-[10px] text-slate-400">Finished</span>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
            <span className="text-[10px] text-slate-400 uppercase font-semibold block">Pending Doctors</span>
            <span className="text-xl font-extrabold text-amber-600 mt-0.5 block">{stats.pending_doctors}</span>
            <span className="text-[10px] text-amber-700 font-medium">Needs Review</span>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
            <span className="text-[10px] text-slate-400 uppercase font-semibold block">Total Revenue</span>
            <span className="text-xl font-extrabold text-slate-900 mt-0.5 block">${stats.total_revenue}</span>
            <span className="text-[10px] text-slate-400">Completed fees</span>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
            <span className="text-[10px] text-slate-400 uppercase font-semibold block">No-Show Rate</span>
            <span className="text-xl font-extrabold text-slate-900 mt-0.5 block">{stats.no_show_rate}%</span>
            <span className="text-[10px] text-slate-400">Low target</span>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex border-b border-slate-200 space-x-6 text-sm font-semibold">
        <button
          onClick={() => setActiveTab('overview')}
          className={`pb-3 flex items-center space-x-2 border-b-2 transition-all ${
            activeTab === 'overview'
              ? 'border-amber-600 text-amber-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <BarChart3 className="w-4 h-4" />
          <span>Analytics & Busiest Hours</span>
        </button>

        <button
          onClick={() => setActiveTab('doctors')}
          className={`pb-3 flex items-center space-x-2 border-b-2 transition-all ${
            activeTab === 'doctors'
              ? 'border-amber-600 text-amber-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Doctor Approvals</span>
          {pendingDoctors.length > 0 && (
            <span className="px-2 py-0.5 text-xs rounded-full bg-amber-100 text-amber-800 font-bold animate-pulse">
              {pendingDoctors.length}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab('audit')}
          className={`pb-3 flex items-center space-x-2 border-b-2 transition-all ${
            activeTab === 'audit'
              ? 'border-amber-600 text-amber-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Lock className="w-4 h-4" />
          <span>Security Audit Trails</span>
          <span className="px-2 py-0.5 text-xs rounded-full bg-slate-100 text-slate-600">
            {auditLogs.length}
          </span>
        </button>
      </div>

      {/* Tab 1: Analytics & Hourly Distribution */}
      {activeTab === 'overview' && stats && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Busiest Hours Bar Chart */}
          <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-200 p-6 space-y-4 shadow-xs">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">Busiest Booking Hours Telemetry</h3>
                <p className="text-xs text-slate-500">Distribution of patient appointments across clinic operating hours</p>
              </div>
              <span className="text-xs bg-slate-100 px-3 py-1 rounded-full text-slate-600 font-mono">08:00 - 18:00</span>
            </div>

            <div className="pt-4 space-y-2.5">
              {stats.hourly_distribution?.map((item) => {
                const maxCount = Math.max(...stats.hourly_distribution.map((h) => h.count), 1);
                const widthPercent = (item.count / maxCount) * 100;

                return (
                  <div key={item.hour} className="flex items-center space-x-3 text-xs">
                    <span className="w-12 font-mono text-slate-500 text-right">{item.hour}</span>
                    <div className="flex-1 bg-slate-100 h-6 rounded-lg overflow-hidden flex items-center px-2">
                      <div
                        className="bg-gradient-to-r from-teal-500 to-teal-600 h-4 rounded-md transition-all duration-500"
                        style={{ width: `${Math.max(widthPercent, 4)}%` }}
                      ></div>
                    </div>
                    <span className="w-8 font-mono font-bold text-slate-700">{item.count}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Top Specialties */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4 shadow-xs">
            <h3 className="text-base font-bold text-slate-900">Top Consultation Disciplines</h3>
            <div className="space-y-3 pt-2">
              {stats.top_specialties?.map((spec, i) => (
                <div key={i} className="flex items-center justify-between p-3 bg-slate-50 rounded-2xl text-xs">
                  <span className="font-semibold text-slate-800">{spec.doctor__specialty}</span>
                  <span className="px-2.5 py-1 bg-teal-50 text-teal-800 font-bold rounded-lg border border-teal-200">
                    {spec.count} visits
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Doctor Approvals */}
      {activeTab === 'doctors' && (
        <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
          <div className="p-6 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900">Doctor Credential Verification Roster</h3>
              <p className="text-xs text-slate-500">Approve or suspend clinicians before they are exposed to public booking</p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider text-[10px] border-b border-slate-200">
                <tr>
                  <th className="px-6 py-3.5 font-bold">Doctor</th>
                  <th className="px-6 py-3.5 font-bold">Specialty</th>
                  <th className="px-6 py-3.5 font-bold">License #</th>
                  <th className="px-6 py-3.5 font-bold">Experience</th>
                  <th className="px-6 py-3.5 font-bold">Fee</th>
                  <th className="px-6 py-3.5 font-bold">Status</th>
                  <th className="px-6 py-3.5 font-bold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {doctors.map((doc) => (
                  <tr key={doc.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-6 py-4 font-bold text-slate-900">{doc.full_name}</td>
                    <td className="px-6 py-4 text-teal-700 font-medium">{doc.specialty}</td>
                    <td className="px-6 py-4 font-mono text-slate-500">{doc.license_number}</td>
                    <td className="px-6 py-4 text-slate-600">{doc.experience_years} Years</td>
                    <td className="px-6 py-4 font-bold text-slate-800">${doc.consultation_fee}</td>
                    <td className="px-6 py-4">
                      {doc.is_approved ? (
                        <span className="px-2.5 py-1 text-[10px] font-bold uppercase rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                          Approved
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 text-[10px] font-bold uppercase rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                          Pending
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right space-x-2">
                      {!doc.is_approved ? (
                        <button
                          onClick={() => handleDoctorApproval(doc.id, 'approve')}
                          className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-semibold text-xs shadow-xs"
                        >
                          Approve
                        </button>
                      ) : (
                        <button
                          onClick={() => handleDoctorApproval(doc.id, 'reject')}
                          className="px-3 py-1.5 bg-red-100 hover:bg-red-200 text-red-700 rounded-lg font-semibold text-xs"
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
      )}

      {/* Tab 3: Security Audit Logs */}
      {activeTab === 'audit' && (
        <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
          <div className="p-6 border-b border-slate-100">
            <h3 className="text-base font-bold text-slate-900">Security & Clinical Audit Logs</h3>
            <p className="text-xs text-slate-500">Immutable trail of account logins, bookings, cancellations, and administrative overrides</p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider text-[10px] border-b border-slate-200 font-sans">
                <tr>
                  <th className="px-6 py-3 font-bold">Timestamp</th>
                  <th className="px-6 py-3 font-bold">User</th>
                  <th className="px-6 py-3 font-bold">Action</th>
                  <th className="px-6 py-3 font-bold">IP Address</th>
                  <th className="px-6 py-3 font-bold">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {auditLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-3 text-slate-500 whitespace-nowrap">
                      {new Date(log.timestamp).toLocaleString()}
                    </td>
                    <td className="px-6 py-3 font-sans font-semibold text-slate-800">
                      {log.user_name}
                    </td>
                    <td className="px-6 py-3">
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-semibold">
                        {log.action}
                      </span>
                    </td>
                    <td className="px-6 py-3 text-slate-400">
                      {log.ip_address || '127.0.0.1'}
                    </td>
                    <td className="px-6 py-3 text-slate-600 truncate max-w-xs font-sans text-xs">
                      {JSON.stringify(log.details)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
