import React, { useEffect, useState } from 'react';
import { 
  doctorApi, 
  appointmentApi 
} from '../api/client';
import { useAuth } from '../context/AuthContext';
import { 
  Activity, 
  Clock, 
  Calendar, 
  User, 
  Video, 
  CheckCircle, 
  AlertCircle, 
  Plus, 
  Trash2, 
  FileText, 
  Star,
  Settings,
  DollarSign
} from 'lucide-react';
import { VideoCallModal } from '../components/VideoCallModal';

export const DoctorDashboard = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [availabilities, setAvailabilities] = useState([]);
  const [activeTab, setActiveTab] = useState('roster');
  const [loading, setLoading] = useState(true);

  // New Availability Window Form
  const [newDay, setNewDay] = useState(0);
  const [newStart, setNewStart] = useState('09:00');
  const [newEnd, setNewEnd] = useState('13:00');
  const [savingSchedule, setSavingSchedule] = useState(false);

  // Profile Form
  const [fee, setFee] = useState(50);
  const [slotDuration, setSlotDuration] = useState(30);
  const [clinicAddress, setClinicAddress] = useState('');
  const [bio, setBio] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  // Complete consultation modal
  const [completeAppt, setCompleteAppt] = useState(null);
  const [prescription, setPrescription] = useState('');
  const [doctorNotes, setDoctorNotes] = useState('');
  const [completing, setCompleting] = useState(false);

  // Video Modal
  const [videoModalAppt, setVideoModalAppt] = useState(null);

  const dayNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  useEffect(() => {
    fetchDoctorData();
  }, []);

  const fetchDoctorData = async () => {
    try {
      setLoading(true);
      const [profRes, apptRes, availRes] = await Promise.all([
        doctorApi.getMyProfile(),
        appointmentApi.list(),
        doctorApi.getAvailabilities(),
      ]);
      setProfile(profRes.data);
      setFee(profRes.data.consultation_fee);
      setSlotDuration(profRes.data.slot_duration_minutes);
      setClinicAddress(profRes.data.clinic_address || '');
      setBio(profRes.data.bio || '');
      setAppointments(apptRes.data);
      setAvailabilities(availRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddAvailability = async (e) => {
    e.preventDefault();
    try {
      setSavingSchedule(true);
      await doctorApi.addAvailability({
        day_of_week: parseInt(newDay),
        start_time: newStart,
        end_time: newEnd,
        is_active: true,
      });
      const res = await doctorApi.getAvailabilities();
      setAvailabilities(res.data);
    } catch (err) {
      alert(err.response?.data?.non_field_errors?.[0] || 'Failed to add availability window.');
    } finally {
      setSavingSchedule(false);
    }
  };

  const handleDeleteAvailability = async (id) => {
    try {
      await doctorApi.deleteAvailability(id);
      setAvailabilities(availabilities.filter((a) => a.id !== id));
    } catch (err) {
      alert('Failed to delete schedule window.');
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      setSavingProfile(true);
      const res = await doctorApi.updateMyProfile({
        consultation_fee: fee,
        slot_duration_minutes: slotDuration,
        clinic_address: clinicAddress,
        bio: bio,
      });
      setProfile(res.data);
      alert('Practice settings saved successfully!');
    } catch (err) {
      alert('Failed to update settings.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleCompleteConsultation = async () => {
    if (!completeAppt) return;
    try {
      setCompleting(true);
      await appointmentApi.complete(completeAppt.id, {
        doctor_prescription: prescription,
        doctor_notes: doctorNotes,
      });
      setCompleteAppt(null);
      setPrescription('');
      setDoctorNotes('');
      fetchDoctorData();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to complete appointment.');
    } finally {
      setCompleting(false);
    }
  };

  const confirmedAppointments = appointments.filter((a) => a.status === 'CONFIRMED');
  const completedAppointments = appointments.filter((a) => a.status === 'COMPLETED');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-teal-800 to-cyan-900 rounded-3xl p-6 sm:p-8 text-white shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-teal-200 text-xs font-semibold uppercase tracking-wider">Clinician Portal</span>
            {profile?.is_approved ? (
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-400/20 text-emerald-200 border border-emerald-400/30">
                Verified Practitioner
              </span>
            ) : (
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-400/20 text-amber-200 border border-amber-400/30">
                Pending Admin Approval
              </span>
            )}
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold mt-1">
            {profile?.full_name || `Dr. ${user?.username}`}
          </h1>
          <p className="text-xs sm:text-sm text-teal-100 mt-1">
            Specialty: {profile?.specialty} • License: {profile?.license_number}
          </p>
        </div>

        {/* Mini stats */}
        <div className="flex items-center space-x-3 bg-white/10 p-3 rounded-2xl backdrop-blur-xs border border-white/10 text-xs">
          <div className="text-center px-3 border-r border-white/20">
            <span className="block text-xl font-bold">{confirmedAppointments.length}</span>
            <span className="text-teal-200 text-[10px]">Upcoming</span>
          </div>
          <div className="text-center px-3 border-r border-white/20">
            <span className="block text-xl font-bold">{completedAppointments.length}</span>
            <span className="text-teal-200 text-[10px]">Completed</span>
          </div>
          <div className="text-center px-3">
            <span className="block text-xl font-bold flex items-center justify-center">
              <Star className="w-4 h-4 fill-amber-300 text-amber-300 mr-1" />
              {profile?.average_rating || 5.0}
            </span>
            <span className="text-teal-200 text-[10px]">Rating</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 space-x-6 text-sm font-semibold">
        <button
          onClick={() => setActiveTab('roster')}
          className={`pb-3 flex items-center space-x-2 border-b-2 transition-all ${
            activeTab === 'roster'
              ? 'border-teal-600 text-teal-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Calendar className="w-4 h-4" />
          <span>Patient Roster</span>
          <span className="px-2 py-0.5 text-xs rounded-full bg-teal-50 text-teal-700">
            {appointments.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('schedule')}
          className={`pb-3 flex items-center space-x-2 border-b-2 transition-all ${
            activeTab === 'schedule'
              ? 'border-teal-600 text-teal-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Clock className="w-4 h-4" />
          <span>Weekly Schedule & Availability</span>
        </button>

        <button
          onClick={() => setActiveTab('settings')}
          className={`pb-3 flex items-center space-x-2 border-b-2 transition-all ${
            activeTab === 'settings'
              ? 'border-teal-600 text-teal-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Settings className="w-4 h-4" />
          <span>Practice Settings & Fees</span>
        </button>
      </div>

      {/* Tab 1: Patient Roster */}
      {activeTab === 'roster' && (
        <div className="space-y-4">
          {appointments.length === 0 ? (
            <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center text-xs text-slate-500">
              No appointments booked yet. Once patients book your open slots, they will appear here.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {appointments.map((appt) => (
                <div
                  key={appt.id}
                  className="bg-white rounded-3xl border border-slate-200/90 p-5 shadow-xs space-y-4"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                        Patient
                      </span>
                      <h3 className="text-base font-bold text-slate-900">{appt.patient_name}</h3>
                      <p className="text-xs text-slate-500">{appt.patient_email} • {appt.patient_phone || 'No phone'}</p>
                    </div>

                    <span className={`px-2.5 py-1 text-xs font-bold rounded-lg uppercase tracking-wider ${
                      appt.status === 'CONFIRMED'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : appt.status === 'COMPLETED'
                        ? 'bg-blue-50 text-blue-700 border border-blue-200'
                        : 'bg-red-50 text-red-700 border border-red-200'
                    }`}>
                      {appt.status}
                    </span>
                  </div>

                  <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100 flex items-center justify-between text-xs font-mono text-slate-700">
                    <span>{appt.date}</span>
                    <span>{appt.start_time} - {appt.end_time}</span>
                  </div>

                  {appt.symptoms && (
                    <div className="text-xs bg-slate-50 p-2.5 rounded-xl text-slate-600">
                      <strong>Reported Symptoms:</strong> {appt.symptoms}
                    </div>
                  )}

                  {appt.doctor_prescription && (
                    <div className="text-xs bg-teal-50 border border-teal-200 p-2.5 rounded-xl text-teal-900 font-mono">
                      <strong>Prescription:</strong> {appt.doctor_prescription}
                    </div>
                  )}

                  {/* Doctor actions */}
                  {appt.status === 'CONFIRMED' && (
                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                      <button
                        onClick={() => setVideoModalAppt(appt)}
                        className="px-3.5 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-semibold flex items-center space-x-1.5 shadow-xs"
                      >
                        <Video className="w-4 h-4" />
                        <span>Launch Telehealth Room</span>
                      </button>

                      <button
                        onClick={() => {
                          setCompleteAppt(appt);
                          setPrescription(appt.doctor_prescription || '');
                          setDoctorNotes(appt.doctor_notes || '');
                        }}
                        className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold flex items-center space-x-1.5 shadow-xs"
                      >
                        <CheckCircle className="w-4 h-4" />
                        <span>Finish & Prescribe</span>
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Weekly Schedule Manager */}
      {activeTab === 'schedule' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Add schedule window */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4 shadow-xs">
            <h3 className="font-bold text-slate-900 text-sm flex items-center">
              <Plus className="w-4 h-4 text-teal-600 mr-2" />
              Add Working Time Window
            </h3>

            <form onSubmit={handleAddAvailability} className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Day of Week</label>
                <select
                  value={newDay}
                  onChange={(e) => setNewDay(e.target.value)}
                  className="w-full text-xs p-2.5 border border-slate-300 rounded-xl outline-none"
                >
                  {dayNames.map((name, i) => (
                    <option key={i} value={i}>{name}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Start Time</label>
                  <input
                    type="time"
                    required
                    value={newStart}
                    onChange={(e) => setNewStart(e.target.value)}
                    className="w-full text-xs p-2.5 border border-slate-300 rounded-xl outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">End Time</label>
                  <input
                    type="time"
                    required
                    value={newEnd}
                    onChange={(e) => setNewEnd(e.target.value)}
                    className="w-full text-xs p-2.5 border border-slate-300 rounded-xl outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={savingSchedule}
                className="w-full py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-semibold shadow-xs"
              >
                {savingSchedule ? 'Saving...' : 'Add Schedule Block'}
              </button>
            </form>
          </div>

          {/* Active Windows List */}
          <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-200 p-6 space-y-4 shadow-xs">
            <h3 className="font-bold text-slate-900 text-sm">Active Weekly Schedule Blocks</h3>

            {availabilities.length === 0 ? (
              <p className="text-xs text-slate-400 py-4">
                No active availability blocks set. Add your working hours to allow patients to book slots.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {availabilities.map((avail) => (
                  <div
                    key={avail.id}
                    className="p-3 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between text-xs"
                  >
                    <div>
                      <span className="font-bold text-slate-800 block">{avail.day_name}</span>
                      <span className="font-mono text-teal-700">
                        {avail.start_time.slice(0, 5)} - {avail.end_time.slice(0, 5)}
                      </span>
                    </div>
                    <button
                      onClick={() => handleDeleteAvailability(avail.id)}
                      className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title="Remove window"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 3: Practice Settings */}
      {activeTab === 'settings' && (
        <div className="max-w-2xl bg-white rounded-3xl border border-slate-200 p-8 shadow-xs space-y-6">
          <h3 className="text-lg font-bold text-slate-900">Practice & Consultation Configuration</h3>

          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Consultation Fee ($ USD)
                </label>
                <input
                  type="number"
                  step="5"
                  value={fee}
                  onChange={(e) => setFee(e.target.value)}
                  className="w-full text-xs p-2.5 border border-slate-300 rounded-xl outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Slot Duration (Minutes)
                </label>
                <select
                  value={slotDuration}
                  onChange={(e) => setSlotDuration(e.target.value)}
                  className="w-full text-xs p-2.5 border border-slate-300 rounded-xl outline-none bg-white"
                >
                  <option value="15">15 Minutes</option>
                  <option value="30">30 Minutes</option>
                  <option value="45">45 Minutes</option>
                  <option value="60">60 Minutes</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Clinic Location / Address
              </label>
              <input
                type="text"
                value={clinicAddress}
                onChange={(e) => setClinicAddress(e.target.value)}
                placeholder="Clinic address or Virtual consultation"
                className="w-full text-xs p-2.5 border border-slate-300 rounded-xl outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Bio & Clinical Focus
              </label>
              <textarea
                rows="3"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full text-xs p-2.5 border border-slate-300 rounded-xl outline-none resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={savingProfile}
              className="px-6 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-semibold shadow-xs"
            >
              {savingProfile ? 'Saving...' : 'Update Settings'}
            </button>
          </form>
        </div>
      )}

      {/* Complete Consultation Modal */}
      {completeAppt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl shadow-xl max-w-lg w-full p-6 space-y-4">
            <h3 className="font-bold text-slate-900 text-base">
              Complete Consultation with {completeAppt.patient_name}
            </h3>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Prescription & Treatment Recommendations:
              </label>
              <textarea
                rows="3"
                value={prescription}
                onChange={(e) => setPrescription(e.target.value)}
                placeholder="Prescribe medications, dosage, duration, or tests..."
                className="w-full text-xs p-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-teal-500 outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Doctor Clinical Notes (Internal Records):
              </label>
              <textarea
                rows="2"
                value={doctorNotes}
                onChange={(e) => setDoctorNotes(e.target.value)}
                placeholder="Vitals, clinical observations..."
                className="w-full text-xs p-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-teal-500 outline-none"
              />
            </div>

            <div className="flex space-x-2 pt-2">
              <button
                onClick={() => setCompleteAppt(null)}
                className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={handleCompleteConsultation}
                disabled={completing}
                className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold"
              >
                {completing ? 'Completing...' : 'Mark as Completed'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Video Call Modal */}
      <VideoCallModal
        isOpen={!!videoModalAppt}
        onClose={() => setVideoModalAppt(null)}
        meetingLink={videoModalAppt?.video_meeting_link}
        appointment={videoModalAppt}
      />
    </div>
  );
};
