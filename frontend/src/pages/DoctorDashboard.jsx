import React, { useEffect, useState } from 'react';
import { doctorApi, appointmentApi, getApiErrorMessage } from '../api/client';
import {
  Calendar,
  Clock,
  Plus,
  Trash2,
  CheckCircle,
  Settings,
  Users,
  Search,
  MapPin,
  Phone,
  Mail,
  FileText,
  XCircle,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

export const DoctorDashboard = () => {
  const [profile, setProfile] = useState(null);
  const [stats, setStats] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [availabilities, setAvailabilities] = useState([]);
  const [activeTab, setActiveTab] = useState('appointments');
  const [loading, setLoading] = useState(true);

  // Appointment filters
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [apptSearch, setApptSearch] = useState('');

  // My Patients search & expanded history
  const [patientSearch, setPatientSearch] = useState('');
  const [expandedPatientId, setExpandedPatientId] = useState(null);

  // Weekly schedule form
  const [newDay, setNewDay] = useState(0);
  const [newStart, setNewStart] = useState('09:00');
  const [newEnd, setNewEnd] = useState('13:00');
  const [savingSchedule, setSavingSchedule] = useState(false);

  // Profile form
  const [fee, setFee] = useState(500);
  const [slotDuration, setSlotDuration] = useState(30);
  const [clinicAddress, setClinicAddress] = useState('');
  const [bio, setBio] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  // Complete consultation modal
  const [completeAppt, setCompleteAppt] = useState(null);
  const [prescription, setPrescription] = useState('');
  const [doctorNotes, setDoctorNotes] = useState('');
  const [completing, setCompleting] = useState(false);

  // Cancel consultation modal
  const [cancelAppt, setCancelAppt] = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelling, setCancelling] = useState(false);

  const dayNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const today = new Date().toISOString().split('T')[0];

  const fetchData = async () => {
    try {
      setLoading(true);
      const [profRes, statsRes, apptRes, patRes, availRes] = await Promise.all([
        doctorApi.getMyProfile(),
        doctorApi.getStats(),
        appointmentApi.list(),
        doctorApi.getMyPatients(),
        doctorApi.getAvailabilities(),
      ]);
      setProfile(profRes.data);
      setStats(statsRes.data);
      setFee(profRes.data.consultation_fee);
      setSlotDuration(profRes.data.slot_duration_minutes);
      setClinicAddress(profRes.data.clinic_address || '');
      setBio(profRes.data.bio || '');
      setAppointments(apptRes.data);
      setPatients(patRes.data);
      setAvailabilities(availRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAddAvailability = async (e) => {
    e.preventDefault();
    try {
      setSavingSchedule(true);
      await doctorApi.addAvailability({
        day_of_week: parseInt(newDay, 10),
        start_time: newStart,
        end_time: newEnd,
        is_active: true,
      });
      const res = await doctorApi.getAvailabilities();
      setAvailabilities(res.data);
    } catch (err) {
      alert(getApiErrorMessage(err, 'Failed to add availability.'));
    } finally {
      setSavingSchedule(false);
    }
  };

  const handleDeleteAvailability = async (id) => {
    try {
      await doctorApi.deleteAvailability(id);
      setAvailabilities((prev) => prev.filter((a) => a.id !== id));
    } catch {
      alert('Failed to delete schedule window.');
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      setSavingProfile(true);
      const res = await doctorApi.updateMyProfile({
        consultation_fee: fee,
        slot_duration_minutes: parseInt(slotDuration, 10),
        clinic_address: clinicAddress,
        bio,
      });
      setProfile(res.data);
      const statsRes = await doctorApi.getStats();
      setStats(statsRes.data);
      alert('Profile updated!');
    } catch (err) {
      alert(getApiErrorMessage(err, 'Failed to update profile.'));
    } finally {
      setSavingProfile(false);
    }
  };

  const handleComplete = async () => {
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
      fetchData();
    } catch (err) {
      alert(getApiErrorMessage(err, 'Failed to complete appointment.'));
    } finally {
      setCompleting(false);
    }
  };

  const handleCancel = async () => {
    if (!cancelAppt) return;
    try {
      setCancelling(true);
      await appointmentApi.cancel(cancelAppt.id, cancelReason || 'Cancelled by doctor');
      setCancelAppt(null);
      setCancelReason('');
      fetchData();
    } catch (err) {
      alert(getApiErrorMessage(err, 'Failed to cancel appointment.'));
    } finally {
      setCancelling(false);
    }
  };

  // Filtered appointments
  const filteredAppointments = appointments.filter((a) => {
    if (statusFilter === 'TODAY' && (a.date !== today || a.status === 'CANCELLED')) return false;
    if (['CONFIRMED', 'COMPLETED', 'CANCELLED'].includes(statusFilter) && a.status !== statusFilter) return false;
    if (apptSearch.trim()) {
      const q = apptSearch.toLowerCase();
      const text = `${a.patient_name} ${a.symptoms || ''} ${a.patient_address || ''} ${a.patient_phone || ''}`.toLowerCase();
      if (!text.includes(q)) return false;
    }
    return true;
  });

  // Filtered patients
  const filteredPatients = patients.filter((p) => {
    if (!patientSearch.trim()) return true;
    const q = patientSearch.toLowerCase();
    const text = `${p.name} ${p.phone || ''} ${p.email || ''} ${p.address || ''}`.toLowerCase();
    return text.includes(q);
  });

  if (loading) return <div className="py-16 text-center text-sm text-slate-500">Loading doctor portal...</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header Banner */}
      <div className="bg-teal-800 rounded-3xl p-6 text-white flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-xs uppercase font-semibold text-teal-200">Doctor Portal</span>
            <span className={`px-2 py-0.5 text-[10px] font-bold uppercase rounded-full ${
              profile?.is_approved
                ? 'bg-emerald-400/20 text-emerald-100 border border-emerald-300/30'
                : 'bg-amber-400/20 text-amber-100 border border-amber-300/30'
            }`}>
              {profile?.is_approved ? 'Approved' : 'Pending Admin Approval'}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold mt-1">{profile?.full_name}</h1>
          <p className="text-xs text-teal-100 mt-1">
            {profile?.specialty} • License: {profile?.license_number} • Fee: ₹{profile?.consultation_fee}
          </p>
          {profile?.clinic_address && (
            <p className="text-xs text-teal-200 mt-0.5 flex items-center">
              <MapPin className="w-3.5 h-3.5 mr-1" /> {profile.clinic_address}
            </p>
          )}
        </div>
      </div>

      {/* Summary Stats */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {[
            { label: "Today's Visits", value: stats.today_count },
            { label: 'Upcoming', value: stats.upcoming_count },
            { label: 'Completed', value: stats.completed_count },
            { label: 'My Patients', value: stats.unique_patients },
            { label: 'Total Earnings', value: `₹${stats.total_earnings}` },
          ].map((item) => (
            <div key={item.label} className="bg-white p-4 rounded-2xl border border-slate-200">
              <span className="text-[11px] text-slate-400 uppercase block">{item.label}</span>
              <span className="text-xl font-extrabold text-slate-900 mt-0.5 block">{item.value}</span>
            </div>
          ))}
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-6 border-b border-slate-200 text-sm font-semibold">
        <button
          onClick={() => setActiveTab('appointments')}
          className={`pb-3 flex items-center space-x-1.5 border-b-2 ${activeTab === 'appointments' ? 'border-teal-600 text-teal-700' : 'border-transparent text-slate-500'}`}
        >
          <Calendar className="w-4 h-4" />
          <span>Appointments ({appointments.length})</span>
        </button>
        <button
          onClick={() => setActiveTab('patients')}
          className={`pb-3 flex items-center space-x-1.5 border-b-2 ${activeTab === 'patients' ? 'border-teal-600 text-teal-700' : 'border-transparent text-slate-500'}`}
        >
          <Users className="w-4 h-4" />
          <span>My Patients ({patients.length})</span>
        </button>
        <button
          onClick={() => setActiveTab('schedule')}
          className={`pb-3 flex items-center space-x-1.5 border-b-2 ${activeTab === 'schedule' ? 'border-teal-600 text-teal-700' : 'border-transparent text-slate-500'}`}
        >
          <Clock className="w-4 h-4" />
          <span>Weekly Schedule</span>
        </button>
        <button
          onClick={() => setActiveTab('settings')}
          className={`pb-3 flex items-center space-x-1.5 border-b-2 ${activeTab === 'settings' ? 'border-teal-600 text-teal-700' : 'border-transparent text-slate-500'}`}
        >
          <Settings className="w-4 h-4" />
          <span>Profile Settings</span>
        </button>
      </div>

      {/* Tab 1: Appointments */}
      {activeTab === 'appointments' && (
        <div className="space-y-4">
          <div className="bg-white p-3 rounded-2xl border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {['ALL', 'TODAY', 'CONFIRMED', 'COMPLETED', 'CANCELLED'].map((st) => (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                    statusFilter === st
                      ? 'bg-teal-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {st === 'ALL' ? 'All' : st.charAt(0) + st.slice(1).toLowerCase()}
                </button>
              ))}
            </div>

            <div className="relative md:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={apptSearch}
                onChange={(e) => setApptSearch(e.target.value)}
                placeholder="Search patient, symptoms, village..."
                className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
          </div>

          {filteredAppointments.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-xs text-slate-500">
              No appointments match this filter.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredAppointments.map((appt) => (
                <div key={appt.id} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-bold text-slate-900">{appt.patient_name}</h3>
                      <p className="text-xs text-slate-500">
                        {appt.patient_phone || 'No phone'} • {appt.patient_email}
                      </p>
                      {appt.patient_address && (
                        <p className="text-xs text-slate-500 flex items-center mt-0.5">
                          <MapPin className="w-3 h-3 mr-1 text-teal-600" />
                          {appt.patient_address}
                        </p>
                      )}
                    </div>
                    <span className={`px-2 py-0.5 text-[11px] font-bold rounded-md ${
                      appt.status === 'CONFIRMED'
                        ? 'bg-emerald-50 text-emerald-700'
                        : appt.status === 'COMPLETED'
                        ? 'bg-blue-50 text-blue-700'
                        : 'bg-red-50 text-red-700'
                    }`}>
                      {appt.status}
                    </span>
                  </div>

                  <div className="bg-slate-50 p-2.5 rounded-xl flex justify-between text-xs font-mono text-slate-700">
                    <span>{appt.date}</span>
                    <span>{appt.start_time.slice(0, 5)} - {appt.end_time.slice(0, 5)}</span>
                  </div>

                  {appt.symptoms && (
                    <p className="text-xs text-slate-600"><strong>Symptoms:</strong> {appt.symptoms}</p>
                  )}
                  {appt.patient_notes && (
                    <p className="text-xs text-slate-500"><strong>Patient Note:</strong> {appt.patient_notes}</p>
                  )}
                  {appt.doctor_prescription && (
                    <div className="text-xs bg-teal-50 border border-teal-100 p-2.5 rounded-xl text-teal-900">
                      <div className="font-bold flex items-center mb-0.5">
                        <FileText className="w-3.5 h-3.5 mr-1" /> Prescription
                      </div>
                      <p>{appt.doctor_prescription}</p>
                    </div>
                  )}
                  {appt.cancellation_reason && (
                    <p className="text-xs text-red-600 italic">Cancelled: {appt.cancellation_reason}</p>
                  )}

                  {appt.status === 'CONFIRMED' && (
                    <div className="pt-2 border-t border-slate-100 flex items-center justify-end gap-2">
                      <button
                        onClick={() => setCancelAppt(appt)}
                        className="px-3 py-1.5 text-xs font-semibold text-red-600 border border-red-200 hover:bg-red-50 rounded-xl flex items-center space-x-1"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Cancel</span>
                      </button>
                      <button
                        onClick={() => {
                          setCompleteAppt(appt);
                          setPrescription(appt.doctor_prescription || '');
                          setDoctorNotes(appt.doctor_notes || '');
                        }}
                        className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold flex items-center space-x-1.5"
                      >
                        <CheckCircle className="w-4 h-4" />
                        <span>Complete &amp; Prescribe</span>
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: My Patients */}
      {activeTab === 'patients' && (
        <div className="space-y-4">
          <div className="bg-white p-3 rounded-2xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-bold text-sm text-slate-900">Patients Assigned to You</h2>
              <p className="text-xs text-slate-500">All patients who have booked consultations with you</p>
            </div>
            <div className="relative sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={patientSearch}
                onChange={(e) => setPatientSearch(e.target.value)}
                placeholder="Search name, phone, city/village..."
                className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
          </div>

          {filteredPatients.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-xs text-slate-500">
              No patients found yet.
            </div>
          ) : (
            <div className="space-y-3">
              {filteredPatients.map((p) => {
                const isExpanded = expandedPatientId === p.id;
                return (
                  <div key={p.id} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex items-center space-x-2">
                          <h3 className="font-bold text-slate-900 text-base">{p.name}</h3>
                          {p.gender && (
                            <span className="px-2 py-0.5 text-[10px] font-semibold uppercase rounded-full bg-slate-100 text-slate-600">
                              {p.gender}
                            </span>
                          )}
                        </div>
                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                          {p.phone && (
                            <span className="flex items-center"><Phone className="w-3 h-3 mr-1 text-teal-600" />{p.phone}</span>
                          )}
                          {p.email && (
                            <span className="flex items-center"><Mail className="w-3 h-3 mr-1 text-teal-600" />{p.email}</span>
                          )}
                          {p.address && (
                            <span className="flex items-center"><MapPin className="w-3 h-3 mr-1 text-teal-600" />{p.address}</span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-4 text-xs">
                        <div className="text-center">
                          <span className="block font-bold text-slate-900">{p.total_visits}</span>
                          <span className="text-[10px] text-slate-400 uppercase">Visits</span>
                        </div>
                        <div className="text-center">
                          <span className="block font-bold font-mono text-slate-900">{p.last_visit_date}</span>
                          <span className="text-[10px] text-slate-400 uppercase">Last Visit</span>
                        </div>
                        <button
                          onClick={() => setExpandedPatientId(isExpanded ? null : p.id)}
                          className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-xl font-semibold text-slate-700 flex items-center space-x-1"
                        >
                          <span>History</span>
                          {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="pt-3 border-t border-slate-100 space-y-2">
                        {p.history.map((h) => (
                          <div key={h.id} className="p-3 bg-slate-50 rounded-xl text-xs space-y-1">
                            <div className="flex items-center justify-between">
                              <span className="font-mono font-semibold text-slate-800">
                                {h.date} at {h.start_time}
                              </span>
                              <span className={`px-2 py-0.5 text-[10px] font-bold rounded ${
                                h.status === 'CONFIRMED'
                                  ? 'bg-emerald-100 text-emerald-700'
                                  : h.status === 'COMPLETED'
                                  ? 'bg-blue-100 text-blue-700'
                                  : 'bg-red-100 text-red-700'
                              }`}>
                                {h.status}
                              </span>
                            </div>
                            {h.symptoms && <p className="text-slate-600"><strong>Symptoms:</strong> {h.symptoms}</p>}
                            {h.doctor_prescription && (
                              <p className="text-teal-800"><strong>Prescription:</strong> {h.doctor_prescription}</p>
                            )}
                            {h.doctor_notes && (
                              <p className="text-slate-500"><strong>Doctor Notes:</strong> {h.doctor_notes}</p>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Weekly Schedule */}
      {activeTab === 'schedule' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form onSubmit={handleAddAvailability} className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3 h-fit">
            <h3 className="font-bold text-sm flex items-center">
              <Plus className="w-4 h-4 text-teal-600 mr-1" /> Add Working Hours
            </h3>
            <select value={newDay} onChange={(e) => setNewDay(e.target.value)} className="w-full text-xs p-2.5 border border-slate-300 rounded-xl bg-white">
              {dayNames.map((name, i) => (
                <option key={name} value={i}>{name}</option>
              ))}
            </select>
            <div className="grid grid-cols-2 gap-2">
              <input type="time" required value={newStart} onChange={(e) => setNewStart(e.target.value)} className="text-xs p-2.5 border border-slate-300 rounded-xl" />
              <input type="time" required value={newEnd} onChange={(e) => setNewEnd(e.target.value)} className="text-xs p-2.5 border border-slate-300 rounded-xl" />
            </div>
            <button type="submit" disabled={savingSchedule} className="w-full py-2.5 bg-teal-600 text-white rounded-xl text-xs font-semibold">
              {savingSchedule ? 'Saving...' : 'Add Window'}
            </button>
          </form>

          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
            <h3 className="font-bold text-sm">Current Working Windows</h3>
            {availabilities.length === 0 ? (
              <p className="text-xs text-slate-400">No schedule windows added yet.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {availabilities.map((a) => (
                  <div key={a.id} className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between text-xs">
                    <div>
                      <span className="font-bold text-slate-800 block">{a.day_name}</span>
                      <span className="font-mono text-teal-700">{a.start_time.slice(0, 5)} - {a.end_time.slice(0, 5)}</span>
                    </div>
                    <button onClick={() => handleDeleteAvailability(a.id)} className="p-1.5 text-slate-400 hover:text-red-600">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 4: Profile Settings */}
      {activeTab === 'settings' && (
        <form onSubmit={handleSaveProfile} className="max-w-xl bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold block mb-1">Consultation Fee (₹)</label>
              <input type="number" min="0" step="50" value={fee} onChange={(e) => setFee(e.target.value)} className="w-full text-xs p-2.5 border border-slate-300 rounded-xl" />
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1">Slot Duration</label>
              <select value={slotDuration} onChange={(e) => setSlotDuration(e.target.value)} className="w-full text-xs p-2.5 border border-slate-300 rounded-xl bg-white">
                <option value="15">15 Minutes</option>
                <option value="30">30 Minutes</option>
                <option value="45">45 Minutes</option>
                <option value="60">60 Minutes</option>
              </select>
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold block mb-1">Clinic Address (City or Village)</label>
            <input value={clinicAddress} onChange={(e) => setClinicAddress(e.target.value)} className="w-full text-xs p-2.5 border border-slate-300 rounded-xl" />
          </div>
          <div>
            <label className="text-xs font-semibold block mb-1">Bio</label>
            <textarea rows="3" value={bio} onChange={(e) => setBio(e.target.value)} className="w-full text-xs p-2.5 border border-slate-300 rounded-xl" />
          </div>
          <button type="submit" disabled={savingProfile} className="px-5 py-2.5 bg-teal-600 text-white rounded-xl text-xs font-semibold">
            {savingProfile ? 'Saving...' : 'Save Settings'}
          </button>
        </form>
      )}

      {/* Complete Consultation Modal */}
      {completeAppt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4">
            <h3 className="font-bold text-slate-900">Complete Consultation — {completeAppt.patient_name}</h3>
            <div>
              <label className="text-xs font-semibold block mb-1">Prescription</label>
              <textarea rows="3" value={prescription} onChange={(e) => setPrescription(e.target.value)} placeholder="Medicines, dosage, follow-up advice..." className="w-full text-xs p-3 border border-slate-300 rounded-xl" />
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1">Doctor Notes</label>
              <textarea rows="2" value={doctorNotes} onChange={(e) => setDoctorNotes(e.target.value)} placeholder="Blood pressure, temperature, observations..." className="w-full text-xs p-3 border border-slate-300 rounded-xl" />
            </div>
            <div className="flex gap-2">
              <button onClick={() => setCompleteAppt(null)} className="flex-1 py-2 bg-slate-100 rounded-xl text-xs font-semibold">Cancel</button>
              <button onClick={handleComplete} disabled={completing} className="flex-1 py-2 bg-emerald-600 text-white rounded-xl text-xs font-semibold">
                {completing ? 'Saving...' : 'Mark Completed'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cancel Appointment Modal */}
      {cancelAppt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4">
            <h3 className="font-bold text-slate-900">Cancel Appointment — {cancelAppt.patient_name}?</h3>
            <textarea
              rows="2"
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              placeholder="Reason for cancellation (e.g. emergency leave)"
              className="w-full text-xs p-3 border border-slate-300 rounded-xl"
            />
            <div className="flex gap-2">
              <button onClick={() => setCancelAppt(null)} className="flex-1 py-2 bg-slate-100 rounded-xl text-xs font-semibold">Keep</button>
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
