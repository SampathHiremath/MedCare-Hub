import React, { useEffect, useState } from 'react';
import { 
  appointmentApi, 
  waitlistApi, 
  reviewApi 
} from '../api/client';
import { useAuth } from '../context/AuthContext';
import { 
  Calendar, 
  Clock, 
  Video, 
  Download, 
  AlertCircle, 
  CheckCircle, 
  X, 
  Star, 
  FileText, 
  Bell,
  ExternalLink
} from 'lucide-react';
import { CalendarExportModal } from '../components/CalendarExportModal';
import { VideoCallModal } from '../components/VideoCallModal';
import { Link } from 'react-router-dom';

export const PatientDashboard = () => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [waitlists, setWaitlists] = useState([]);
  const [activeTab, setActiveTab] = useState('upcoming');
  const [loading, setLoading] = useState(true);

  // Cancellation modal state
  const [cancelModalAppointment, setCancelModalAppointment] = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelling, setCancelling] = useState(false);

  // Review modal state
  const [reviewModalAppointment, setReviewModalAppointment] = useState(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  // Action Modals
  const [calendarModalAppt, setCalendarModalAppt] = useState(null);
  const [videoModalAppt, setVideoModalAppt] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [apptRes, waitRes] = await Promise.all([
        appointmentApi.list(),
        waitlistApi.list(),
      ]);
      setAppointments(apptRes.data);
      setWaitlists(waitRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelAppointment = async () => {
    if (!cancelModalAppointment) return;
    try {
      setCancelling(true);
      await appointmentApi.cancel(cancelModalAppointment.id, cancelReason || 'Patient requested cancellation');
      setCancelModalAppointment(null);
      setCancelReason('');
      fetchData();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to cancel appointment.');
    } finally {
      setCancelling(false);
    }
  };

  const handleSubmitReview = async () => {
    if (!reviewModalAppointment) return;
    try {
      setSubmittingReview(true);
      await reviewApi.create({
        appointment_id: reviewModalAppointment.id,
        rating: reviewRating,
        comment: reviewComment,
      });
      setReviewModalAppointment(null);
      setReviewComment('');
      fetchData();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to submit review.');
    } finally {
      setSubmittingReview(false);
    }
  };

  const today = new Date().toISOString().split('T')[0];

  const upcomingAppointments = appointments.filter(
    (a) => (a.status === 'CONFIRMED' || a.status === 'PENDING') && a.date >= today
  );

  const pastAppointments = appointments.filter(
    (a) => a.status === 'COMPLETED' || a.status === 'CANCELLED' || a.date < today
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-teal-700 via-teal-800 to-slate-900 rounded-3xl p-6 sm:p-8 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-md">
        <div>
          <span className="text-teal-200 text-xs font-semibold uppercase tracking-wider">Patient Portal</span>
          <h1 className="text-2xl sm:text-3xl font-extrabold mt-1">
            Welcome back, {user?.first_name || user?.username}!
          </h1>
          <p className="text-xs sm:text-sm text-teal-100 mt-1">
            Manage your consultations, join secure video sessions, or review past prescriptions.
          </p>
        </div>

        <Link
          to="/doctors"
          className="self-start sm:self-auto px-5 py-2.5 bg-white text-teal-800 hover:bg-teal-50 rounded-2xl text-xs font-bold shadow-sm transition-all flex items-center space-x-1.5"
        >
          <Calendar className="w-4 h-4 text-teal-600" />
          <span>Book New Appointment</span>
        </Link>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 space-x-6 text-sm font-semibold">
        <button
          onClick={() => setActiveTab('upcoming')}
          className={`pb-3 flex items-center space-x-2 border-b-2 transition-all ${
            activeTab === 'upcoming'
              ? 'border-teal-600 text-teal-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <span>Upcoming Appointments</span>
          <span className="px-2 py-0.5 text-xs rounded-full bg-teal-50 text-teal-700 border border-teal-200">
            {upcomingAppointments.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('past')}
          className={`pb-3 flex items-center space-x-2 border-b-2 transition-all ${
            activeTab === 'past'
              ? 'border-teal-600 text-teal-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <span>Past / Completed</span>
          <span className="px-2 py-0.5 text-xs rounded-full bg-slate-100 text-slate-600">
            {pastAppointments.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('waitlists')}
          className={`pb-3 flex items-center space-x-2 border-b-2 transition-all ${
            activeTab === 'waitlists'
              ? 'border-teal-600 text-teal-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Bell className="w-4 h-4 text-amber-500" />
          <span>Active Waitlists</span>
          <span className="px-2 py-0.5 text-xs rounded-full bg-amber-50 text-amber-700 border border-amber-200">
            {waitlists.length}
          </span>
        </button>
      </div>

      {/* Tab Content */}
      {loading ? (
        <div className="py-16 text-center">
          <div className="w-8 h-8 border-4 border-teal-500 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
          <p className="text-xs text-slate-400">Fetching records...</p>
        </div>
      ) : activeTab === 'upcoming' ? (
        upcomingAppointments.length === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center max-w-md mx-auto space-y-4">
            <div className="w-12 h-12 bg-teal-50 text-teal-600 rounded-full flex items-center justify-center mx-auto">
              <Calendar className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-slate-800">No Upcoming Appointments</h3>
            <p className="text-xs text-slate-500">
              You do not have any pending or confirmed upcoming appointments scheduled.
            </p>
            <Link
              to="/doctors"
              className="inline-block px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-semibold"
            >
              Find a Doctor
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {upcomingAppointments.map((appt) => (
              <div
                key={appt.id}
                className="bg-white rounded-3xl border border-slate-200/90 p-5 shadow-xs hover:shadow-md transition-all space-y-4"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <span className="inline-block px-2.5 py-0.5 text-[10px] font-semibold text-teal-700 bg-teal-50 rounded-full border border-teal-200">
                      {appt.doctor_specialty}
                    </span>
                    <h3 className="text-base font-bold text-slate-900 mt-1">
                      {appt.doctor_name}
                    </h3>
                  </div>

                  <span className="px-2.5 py-1 text-xs font-bold rounded-lg uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200">
                    {appt.status}
                  </span>
                </div>

                <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100 grid grid-cols-2 gap-2 text-xs text-slate-600">
                  <div className="flex items-center">
                    <Calendar className="w-4 h-4 text-teal-600 mr-1.5" />
                    <span className="font-medium font-mono">{appt.date}</span>
                  </div>
                  <div className="flex items-center">
                    <Clock className="w-4 h-4 text-teal-600 mr-1.5" />
                    <span className="font-medium font-mono">{appt.start_time} - {appt.end_time}</span>
                  </div>
                </div>

                {appt.symptoms && (
                  <div className="text-xs text-slate-600 bg-slate-50/50 p-2.5 rounded-xl">
                    <strong className="text-slate-700">Reason:</strong> {appt.symptoms}
                  </div>
                )}

                {/* Actions */}
                <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                  <button
                    onClick={() => setVideoModalAppt(appt)}
                    className="px-3.5 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-semibold flex items-center space-x-1.5 shadow-xs transition-all animate-pulse-glow"
                  >
                    <Video className="w-4 h-4" />
                    <span>Join Video Call</span>
                  </button>

                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => setCalendarModalAppt(appt)}
                      title="Sync Calendar"
                      className="p-2 text-slate-500 hover:text-teal-700 hover:bg-teal-50 rounded-xl border border-slate-200 transition-colors"
                    >
                      <Calendar className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() => setCancelModalAppointment(appt)}
                      className="px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 rounded-xl border border-red-200 transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )
      ) : activeTab === 'past' ? (
        pastAppointments.length === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-200 p-8 text-center text-xs text-slate-500">
            No past consultations recorded.
          </div>
        ) : (
          <div className="space-y-4">
            {pastAppointments.map((appt) => (
              <div
                key={appt.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-slate-900 text-sm">{appt.doctor_name}</span>
                      <span className="text-xs text-slate-400">({appt.doctor_specialty})</span>
                    </div>
                    <p className="text-xs text-slate-500 font-mono mt-0.5">
                      {appt.date} @ {appt.start_time}
                    </p>
                  </div>

                  <div className="flex items-center space-x-2">
                    <span className={`px-2.5 py-1 text-xs font-semibold rounded-lg uppercase ${
                      appt.status === 'COMPLETED'
                        ? 'bg-blue-50 text-blue-700 border border-blue-200'
                        : 'bg-red-50 text-red-700 border border-red-200'
                    }`}>
                      {appt.status}
                    </span>

                    {appt.status === 'COMPLETED' && !appt.has_review && (
                      <button
                        onClick={() => setReviewModalAppointment(appt)}
                        className="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-xs font-semibold flex items-center space-x-1"
                      >
                        <Star className="w-3.5 h-3.5 fill-current" />
                        <span>Leave Review</span>
                      </button>
                    )}
                  </div>
                </div>

                {appt.doctor_prescription && (
                  <div className="bg-teal-50 border border-teal-200 p-3 rounded-xl text-xs text-teal-900 space-y-1">
                    <div className="font-bold flex items-center">
                      <FileText className="w-4 h-4 mr-1 text-teal-700" />
                      Doctor Prescription & Treatment:
                    </div>
                    <p className="font-mono text-slate-800">{appt.doctor_prescription}</p>
                  </div>
                )}

                {appt.cancellation_reason && (
                  <div className="text-xs text-red-600 italic">
                    Reason: {appt.cancellation_reason}
                  </div>
                )}
              </div>
            ))}
          </div>
        )
      ) : (
        /* Active Waitlists Tab */
        waitlists.length === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-200 p-8 text-center text-xs text-slate-500">
            You are not currently waiting on any slot cancellation lists.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {waitlists.map((w) => (
              <div key={w.id} className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-slate-800 text-sm">{w.doctor_name}</h4>
                  <span className={`px-2 py-0.5 text-xs font-bold rounded-full ${
                    w.status === 'NOTIFIED'
                      ? 'bg-emerald-100 text-emerald-800 animate-pulse'
                      : 'bg-amber-100 text-amber-800'
                  }`}>
                    {w.status}
                  </span>
                </div>
                <p className="text-xs text-slate-500">Date: {w.date} • {w.doctor_specialty}</p>
                {w.status === 'NOTIFIED' && (
                  <p className="text-xs text-emerald-700 font-semibold bg-emerald-50 p-2 rounded-lg border border-emerald-200">
                    A slot just opened up! Book now before another patient claims it.
                  </p>
                )}
              </div>
            ))}
          </div>
        )
      )}

      {/* Cancel Appointment Modal */}
      {cancelModalAppointment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl shadow-xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center space-x-3 text-red-600">
              <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center">
                <AlertCircle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-base">Cancel Appointment?</h3>
                <p className="text-xs text-slate-500">This slot will be made available to other patients.</p>
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Reason for cancellation (optional):
              </label>
              <textarea
                rows="2"
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="e.g. Schedule conflict, feeling better..."
                className="w-full text-xs p-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-red-500 outline-none resize-none"
              />
            </div>

            <div className="flex space-x-2 pt-2">
              <button
                onClick={() => setCancelModalAppointment(null)}
                className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold"
              >
                Keep Appointment
              </button>
              <button
                onClick={handleCancelAppointment}
                disabled={cancelling}
                className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-semibold"
              >
                {cancelling ? 'Cancelling...' : 'Confirm Cancellation'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Review Modal */}
      {reviewModalAppointment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl shadow-xl max-w-md w-full p-6 space-y-4">
            <h3 className="font-bold text-slate-900 text-base">
              Review Dr. {reviewModalAppointment.doctor_name}
            </h3>

            {/* Star Selector */}
            <div className="flex items-center justify-center space-x-2 py-2">
              {[1, 2, 3, 4, 5].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setReviewRating(s)}
                  className="p-1 text-amber-400 hover:scale-110 transition-transform"
                >
                  <Star className={`w-8 h-8 ${s <= reviewRating ? 'fill-current' : 'text-slate-300'}`} />
                </button>
              ))}
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Feedback & Comments:
              </label>
              <textarea
                rows="3"
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="How was your consultation experience?"
                className="w-full text-xs p-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-teal-500 outline-none resize-none"
              />
            </div>

            <div className="flex space-x-2 pt-2">
              <button
                onClick={() => setReviewModalAppointment(null)}
                className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmitReview}
                disabled={submittingReview}
                className="flex-1 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-semibold"
              >
                {submittingReview ? 'Submitting...' : 'Submit Review'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Calendar & Video Modals */}
      <CalendarExportModal
        isOpen={!!calendarModalAppt}
        onClose={() => setCalendarModalAppt(null)}
        appointment={calendarModalAppt}
      />
      <VideoCallModal
        isOpen={!!videoModalAppt}
        onClose={() => setVideoModalAppt(null)}
        meetingLink={videoModalAppt?.video_meeting_link}
        appointment={videoModalAppt}
      />
    </div>
  );
};
