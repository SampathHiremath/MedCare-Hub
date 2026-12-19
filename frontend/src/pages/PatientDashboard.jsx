import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { appointmentApi, getApiErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { Calendar, Clock, AlertCircle, FileText } from 'lucide-react';

export const PatientDashboard = () => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [activeTab, setActiveTab] = useState('upcoming');
  const [loading, setLoading] = useState(true);

  const [cancelAppt, setCancelAppt] = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelling, setCancelling] = useState(false);

  const fetchAppointments = () => {
    setLoading(true);
    appointmentApi
      .list()
      .then((res) => setAppointments(res.data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const handleCancel = async () => {
    if (!cancelAppt) return;
    try {
      setCancelling(true);
      await appointmentApi.cancel(cancelAppt.id, cancelReason || 'Cancelled by patient');
      setCancelAppt(null);
      setCancelReason('');
      fetchAppointments();
    } catch (err) {
      alert(getApiErrorMessage(err, 'Failed to cancel appointment.'));
    } finally {
      setCancelling(false);
    }
  };

  const upcoming = appointments.filter((a) => a.status === 'CONFIRMED');
  const past = appointments.filter((a) => a.status !== 'CONFIRMED');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="bg-teal-700 rounded-3xl p-6 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs uppercase font-semibold text-teal-200">Patient Dashboard</span>
          <h1 className="text-2xl font-extrabold mt-1">Welcome, {user?.first_name || user?.username}</h1>
          <p className="text-xs text-teal-100 mt-1">View your upcoming consultations, cancellations, and prescriptions.</p>
        </div>
        <Link
          to="/doctors"
          className="px-4 py-2 bg-white text-teal-800 rounded-xl text-xs font-bold self-start sm:self-auto"
        >
          + Book Appointment
        </Link>
      </div>

      <div className="flex space-x-6 border-b border-slate-200 text-sm font-semibold">
        <button
          onClick={() => setActiveTab('upcoming')}
          className={`pb-3 border-b-2 ${activeTab === 'upcoming' ? 'border-teal-600 text-teal-700' : 'border-transparent text-slate-500'}`}
        >
          Upcoming ({upcoming.length})
        </button>
        <button
          onClick={() => setActiveTab('past')}
          className={`pb-3 border-b-2 ${activeTab === 'past' ? 'border-teal-600 text-teal-700' : 'border-transparent text-slate-500'}`}
        >
          Completed / Cancelled ({past.length})
        </button>
      </div>

      {loading ? (
        <p className="text-xs text-slate-500 py-8">Loading appointments...</p>
      ) : activeTab === 'upcoming' ? (
        upcoming.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-xs text-slate-500">
            No upcoming appointments. <Link to="/doctors" className="text-teal-600 font-semibold underline">Book one now</Link>.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {upcoming.map((appt) => (
              <div key={appt.id} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[11px] font-semibold text-teal-700 bg-teal-50 px-2 py-0.5 rounded-full">
                      {appt.doctor_specialty}
                    </span>
                    <h3 className="font-bold text-slate-900 mt-1">{appt.doctor_name}</h3>
                  </div>
                  <span className="px-2 py-0.5 text-[11px] font-bold bg-emerald-50 text-emerald-700 rounded-md">
                    {appt.status}
                  </span>
                </div>

                <div className="flex items-center space-x-4 text-xs text-slate-600 font-mono bg-slate-50 p-2.5 rounded-xl">
                  <span className="flex items-center"><Calendar className="w-3.5 h-3.5 mr-1 text-teal-600" />{appt.date}</span>
                  <span className="flex items-center"><Clock className="w-3.5 h-3.5 mr-1 text-teal-600" />{appt.start_time.slice(0, 5)} - {appt.end_time.slice(0, 5)}</span>
                </div>

                {appt.symptoms && (
                  <p className="text-xs text-slate-600"><strong>Symptoms:</strong> {appt.symptoms}</p>
                )}

                <div className="pt-2 border-t border-slate-100 flex justify-end">
                  <button
                    onClick={() => setCancelAppt(appt)}
                    className="px-3 py-1.5 text-xs font-semibold text-red-600 border border-red-200 hover:bg-red-50 rounded-lg"
                  >
                    Cancel Appointment
                  </button>
                </div>
              </div>
            ))}
          </div>
        )
      ) : past.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs text-slate-500">
          No past appointments yet.
        </div>
      ) : (
        <div className="space-y-3">
          {past.map((appt) => (
            <div key={appt.id} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <span className="font-bold text-slate-900 text-sm">{appt.doctor_name}</span>
                  <span className="text-xs text-slate-400 ml-2">({appt.doctor_specialty})</span>
                  <p className="text-xs text-slate-500 font-mono">{appt.date} at {appt.start_time.slice(0, 5)}</p>
                </div>
                <span className={`px-2 py-0.5 text-[11px] font-bold rounded-md ${
                  appt.status === 'COMPLETED' ? 'bg-blue-50 text-blue-700' : 'bg-red-50 text-red-700'
                }`}>
                  {appt.status}
                </span>
              </div>

              {appt.doctor_prescription && (
                <div className="bg-teal-50 border border-teal-100 p-3 rounded-xl text-xs text-teal-900">
                  <div className="font-bold flex items-center mb-1">
                    <FileText className="w-3.5 h-3.5 mr-1" /> Prescription
                  </div>
                  <p>{appt.doctor_prescription}</p>
                </div>
              )}

              {appt.cancellation_reason && (
                <p className="text-xs text-red-600 italic">Reason: {appt.cancellation_reason}</p>
              )}
            </div>
          ))}
        </div>
      )}

      {cancelAppt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center space-x-2 text-red-600">
              <AlertCircle className="w-5 h-5" />
              <h3 className="font-bold text-slate-900">Cancel Appointment?</h3>
            </div>
            <textarea
              rows="2"
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              placeholder="Reason for cancellation (optional)"
              className="w-full text-xs p-3 border border-slate-300 rounded-xl"
            />
            <div className="flex gap-2">
              <button onClick={() => setCancelAppt(null)} className="flex-1 py-2 bg-slate-100 rounded-xl text-xs font-semibold">
                Keep
              </button>
              <button onClick={handleCancel} disabled={cancelling} className="flex-1 py-2 bg-red-600 text-white rounded-xl text-xs font-semibold">
                {cancelling ? 'Cancelling...' : 'Confirm Cancel'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
