import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  doctorApi, 
  appointmentApi, 
  waitlistApi 
} from '../api/client';
import { useAuth } from '../context/AuthContext';
import { 
  Star, 
  Clock, 
  MapPin, 
  Award, 
  Calendar as CalendarIcon, 
  CheckCircle, 
  AlertCircle, 
  ShieldCheck, 
  Video, 
  User, 
  FileText,
  Bell,
  ArrowRight
} from 'lucide-react';
import { CalendarExportModal } from '../components/CalendarExportModal';
import { VideoCallModal } from '../components/VideoCallModal';

export const DoctorDetail = () => {
  const { id } = useParams();
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Date & Slot Picker State
  const getTomorrowDate = () => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  };

  const [selectedDate, setSelectedDate] = useState(getTomorrowDate());
  const [slotsData, setSlotsData] = useState(null);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState(null);

  // Booking Form State
  const [patientNotes, setPatientNotes] = useState('');
  const [symptoms, setSymptoms] = useState('');
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingConflict, setBookingConflict] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(null);

  // Waitlist State
  const [waitlistSuccess, setWaitlistSuccess] = useState(false);
  const [waitlistLoading, setWaitlistLoading] = useState(false);

  // Modals
  const [calendarModalOpen, setCalendarModalOpen] = useState(false);
  const [videoModalOpen, setVideoModalOpen] = useState(false);

  useEffect(() => {
    fetchDoctor();
  }, [id]);

  useEffect(() => {
    if (doctor && selectedDate) {
      fetchSlots();
    }
  }, [doctor, selectedDate]);

  const fetchDoctor = async () => {
    try {
      setLoading(true);
      const res = await doctorApi.getDoctor(id);
      setDoctor(res.data);
    } catch (err) {
      setError('Unable to load doctor profile. Doctor might not exist or is pending approval.');
    } finally {
      setLoading(false);
    }
  };

  const fetchSlots = async () => {
    try {
      setSlotsLoading(true);
      setSelectedSlot(null);
      setBookingConflict(false);
      const res = await doctorApi.getSlots(id, selectedDate);
      setSlotsData(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setSlotsLoading(false);
    }
  };

  const handleBookSlot = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: `/doctors/${id}` } } });
      return;
    }
    if (!selectedSlot) return;

    try {
      setBookingLoading(true);
      setBookingConflict(false);

      const payload = {
        doctor_id: parseInt(id),
        date: selectedDate,
        start_time: selectedSlot.start_time,
        patient_notes: patientNotes,
        symptoms: symptoms,
      };

      const res = await appointmentApi.book(payload);
      setBookingSuccess(res.data);
      // Refresh slots
      fetchSlots();
    } catch (err) {
      if (err.response?.status === 409 || err.response?.data?.conflict) {
        setBookingConflict(true);
        fetchSlots(); // Reload current slot state
      } else {
        alert(err.response?.data?.error || 'Failed to book slot. Please try again.');
      }
    } finally {
      setBookingLoading(false);
    }
  };

  const handleJoinWaitlist = async () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: `/doctors/${id}` } } });
      return;
    }

    try {
      setWaitlistLoading(true);
      await waitlistApi.join({
        doctor_id: parseInt(id),
        date: selectedDate,
        preferred_time_range: 'Any',
      });
      setWaitlistSuccess(true);
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to join waitlist.');
    } finally {
      setWaitlistLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <div className="w-10 h-10 border-4 border-teal-500 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
        <p className="text-slate-500 text-sm">Loading specialist profile...</p>
      </div>
    );
  }

  if (error || !doctor) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <div className="w-12 h-12 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
          <AlertCircle className="w-6 h-6" />
        </div>
        <h2 className="text-xl font-bold text-slate-800 mb-2">Doctor Profile Unavailable</h2>
        <p className="text-slate-500 text-sm mb-6">{error}</p>
        <button
          onClick={() => navigate('/doctors')}
          className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-semibold"
        >
          Return to Doctors Directory
        </button>
      </div>
    );
  }

  const avatar = doctor.user?.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(doctor.full_name)}&background=0d9488&color=fff&size=200`;

  const dayNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Doctor Header Banner */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col md:flex-row gap-6 items-start">
          <img
            src={avatar}
            alt={doctor.full_name}
            className="w-28 h-28 sm:w-32 sm:h-32 rounded-3xl object-cover border-4 border-teal-50 shadow-md flex-shrink-0"
          />

          <div className="flex-1 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="inline-block px-3 py-1 text-xs font-semibold text-teal-700 bg-teal-50 rounded-full border border-teal-200">
                  {doctor.specialty}
                </span>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
                  {doctor.full_name}
                </h1>
              </div>

              <div className="flex items-center space-x-1.5 px-3 py-1.5 bg-amber-50 border border-amber-200 rounded-2xl text-amber-900">
                <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
                <span className="font-bold text-sm">{doctor.average_rating}</span>
                <span className="text-xs text-amber-700 font-normal">({doctor.total_reviews} reviews)</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs text-slate-600">
              <div className="flex items-center">
                <Award className="w-4 h-4 text-teal-600 mr-2 flex-shrink-0" />
                <span>{doctor.experience_years} Years Clinical Exp</span>
              </div>
              <div className="flex items-center">
                <Clock className="w-4 h-4 text-teal-600 mr-2 flex-shrink-0" />
                <span>{doctor.slot_duration_minutes} Minutes / Consultation</span>
              </div>
              {doctor.hospital_affiliation && (
                <div className="flex items-center truncate">
                  <MapPin className="w-4 h-4 text-teal-600 mr-2 flex-shrink-0" />
                  <span className="truncate">{doctor.hospital_affiliation}</span>
                </div>
              )}
            </div>

            {doctor.bio && (
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed pt-2">
                {doctor.bio}
              </p>
            )}

            {doctor.education && (
              <div className="text-xs text-slate-500 bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                <strong>Education & Credentials:</strong> {doctor.education} • License: {doctor.license_number}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Grid: Interactive Slot Booking & Weekly Schedule */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: Slot Booking Interface */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-xs space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-xl font-bold text-slate-900 flex items-center">
                  <CalendarIcon className="w-5 h-5 text-teal-600 mr-2" />
                  Select Consultation Slot
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Real-time concurrency checked. Slots are locked upon confirmation.
                </p>
              </div>

              {/* Consultation Fee Badge */}
              <div className="text-right">
                <span className="text-[10px] text-slate-400 uppercase font-semibold block">Fee</span>
                <span className="text-xl font-extrabold text-slate-900">${doctor.consultation_fee}</span>
              </div>
            </div>

            {/* Success Card after booking */}
            {bookingSuccess && (
              <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5 space-y-4 animate-fade-in">
                <div className="flex items-start space-x-3">
                  <CheckCircle className="w-6 h-6 text-emerald-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-bold text-emerald-900 text-base">Appointment Confirmed!</h3>
                    <p className="text-xs text-emerald-700 mt-1">
                      Your consultation with {doctor.full_name} is reserved for {bookingSuccess.date} at {bookingSuccess.start_time}.
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 pt-2">
                  <button
                    onClick={() => setCalendarModalOpen(true)}
                    className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold flex items-center space-x-1.5 shadow-xs"
                  >
                    <CalendarIcon className="w-3.5 h-3.5" />
                    <span>Sync to Google / Download .ICS</span>
                  </button>

                  <button
                    onClick={() => setVideoModalOpen(true)}
                    className="px-3.5 py-2 bg-white border border-emerald-300 text-emerald-800 hover:bg-emerald-100/60 rounded-xl text-xs font-semibold flex items-center space-x-1.5"
                  >
                    <Video className="w-3.5 h-3.5 text-emerald-600" />
                    <span>View Telehealth Video Room</span>
                  </button>

                  <button
                    onClick={() => navigate('/patient/dashboard')}
                    className="px-3.5 py-2 text-slate-600 hover:text-slate-900 text-xs font-medium ml-auto"
                  >
                    Go to Dashboard →
                  </button>
                </div>
              </div>
            )}

            {/* Concurrency Conflict Alert */}
            {bookingConflict && (
              <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex items-start space-x-3 text-red-900 animate-fade-in">
                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-xs uppercase tracking-wide">Slot Conflict Encountered</h4>
                  <p className="text-xs text-red-700 mt-0.5">
                    Another patient just finalized a booking for this exact time slot! Our concurrency engine protected the schedule from double-booking. Please choose another green open slot below.
                  </p>
                </div>
              </div>
            )}

            {/* Date Picker Bar */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-700 block">
                Choose Consultation Date:
              </label>
              <input
                type="date"
                min={new Date().toISOString().split('T')[0]}
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full sm:w-64 px-3.5 py-2 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-teal-500 outline-none"
              />
            </div>

            {/* Available Slots Grid */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Available time slots for {selectedDate}:</span>
                {slotsData && (
                  <span className="font-semibold text-teal-700">
                    {slotsData.available_slots_count} of {slotsData.total_slots} open
                  </span>
                )}
              </div>

              {slotsLoading ? (
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5 py-6">
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                    <div key={i} className="h-11 bg-slate-100 rounded-xl animate-pulse"></div>
                  ))}
                </div>
              ) : !slotsData || slotsData.slots.length === 0 ? (
                <div className="bg-slate-50 rounded-2xl p-6 text-center border border-slate-200 space-y-3">
                  <p className="text-xs text-slate-600">
                    Dr. {doctor.full_name} is not scheduled to consult on this day of the week.
                  </p>
                  <p className="text-[11px] text-slate-400">
                    Check the doctor's weekly working days on the right.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {slotsData.slots.map((slot, index) => {
                    const isSelected = selectedSlot?.start_time === slot.start_time;

                    if (!slot.is_available) {
                      return (
                        <div
                          key={index}
                          className="p-2.5 rounded-xl border border-slate-200 bg-slate-100/70 text-slate-400 text-center text-xs line-through cursor-not-allowed select-none flex flex-col items-center justify-center"
                          title={slot.is_booked ? "Slot is already booked" : "Time has passed"}
                        >
                          <span className="font-mono">{slot.start_time}</span>
                          <span className="text-[9px] no-underline uppercase tracking-wider font-semibold text-slate-400">
                            {slot.is_booked ? 'Booked' : 'Expired'}
                          </span>
                        </div>
                      );
                    }

                    return (
                      <button
                        key={index}
                        type="button"
                        onClick={() => setSelectedSlot(slot)}
                        className={`p-2.5 rounded-xl border text-xs font-semibold transition-all flex flex-col items-center justify-center ${
                          isSelected
                            ? 'bg-teal-600 border-teal-600 text-white shadow-md scale-102 ring-2 ring-teal-400/50'
                            : 'bg-white hover:bg-teal-50 border-slate-200 text-slate-800 hover:border-teal-300'
                        }`}
                      >
                        <span className="font-mono text-sm">{slot.start_time}</span>
                        <span className={`text-[10px] ${isSelected ? 'text-teal-100' : 'text-teal-600'}`}>
                          Available
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Waitlist option if all slots are booked */}
              {slotsData && slotsData.slots.length > 0 && slotsData.available_slots_count === 0 && (
                <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 space-y-2 mt-4">
                  <div className="flex items-center space-x-2 text-xs font-bold text-amber-900">
                    <Bell className="w-4 h-4 text-amber-600" />
                    <span>All Slots Booked for this Day</span>
                  </div>
                  <p className="text-xs text-amber-800">
                    If another patient cancels their appointment, waitlisted patients are automatically notified first.
                  </p>
                  {waitlistSuccess ? (
                    <div className="text-xs text-emerald-700 font-semibold flex items-center pt-1">
                      <CheckCircle className="w-4 h-4 mr-1 text-emerald-600" />
                      You are on the priority waitlist for {selectedDate}.
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={handleJoinWaitlist}
                      disabled={waitlistLoading}
                      className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold rounded-xl shadow-xs transition-all"
                    >
                      {waitlistLoading ? 'Joining...' : 'Join Waitlist for this Date'}
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Selected Slot Booking Form */}
            {selectedSlot && (
              <form onSubmit={handleBookSlot} className="border-t border-slate-100 pt-6 space-y-4 animate-fade-in">
                <div className="bg-teal-50/70 p-3.5 rounded-2xl border border-teal-100 flex items-center justify-between text-xs">
                  <div>
                    <span className="text-slate-500 block">Selected Consultation:</span>
                    <strong className="text-teal-900 text-sm font-bold font-mono">
                      {selectedDate} at {selectedSlot.start_time} - {selectedSlot.end_time}
                    </strong>
                  </div>
                  <span className="px-2.5 py-1 bg-white rounded-lg border border-teal-200 font-bold text-teal-800">
                    ${doctor.consultation_fee}
                  </span>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">
                      Symptoms / Reason for Visit (Optional)
                    </label>
                    <input
                      type="text"
                      value={symptoms}
                      onChange={(e) => setSymptoms(e.target.value)}
                      placeholder="e.g. Chest tightness, skin rash, routine checkup..."
                      className="w-full px-3.5 py-2.5 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-teal-500 outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">
                      Notes for the Doctor (Optional)
                    </label>
                    <textarea
                      rows="2"
                      value={patientNotes}
                      onChange={(e) => setPatientNotes(e.target.value)}
                      placeholder="Any relevant medical history, medications, or specific questions..."
                      className="w-full px-3.5 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-teal-500 outline-none resize-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={bookingLoading}
                  className="w-full py-3.5 bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white rounded-2xl font-bold text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center space-x-2"
                >
                  {bookingLoading ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <>
                      <span>Confirm & Reserve Appointment</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            )}
          </div>

          {/* Patient Reviews Section */}
          <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-bold text-slate-900">
                Patient Feedback ({doctor.reviews?.length || 0})
              </h3>
              <div className="flex items-center text-amber-500 text-xs font-bold">
                <Star className="w-4 h-4 fill-current mr-1" />
                <span>{doctor.average_rating} overall rating</span>
              </div>
            </div>

            {doctor.reviews?.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">
                No patient reviews yet. Be the first to leave a review after your consultation!
              </p>
            ) : (
              <div className="space-y-3">
                {doctor.reviews?.map((rev) => (
                  <div key={rev.id} className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <div className="w-6 h-6 rounded-full bg-teal-100 text-teal-800 text-[10px] font-bold flex items-center justify-center">
                          {rev.patient_name?.[0]?.toUpperCase()}
                        </div>
                        <span className="text-xs font-semibold text-slate-800">{rev.patient_name}</span>
                      </div>
                      <div className="flex items-center text-amber-500">
                        {[...Array(rev.rating)].map((_, i) => (
                          <Star key={i} className="w-3 h-3 fill-current" />
                        ))}
                      </div>
                    </div>
                    {rev.comment && (
                      <p className="text-xs text-slate-600 leading-relaxed">{rev.comment}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right 1 Col: Weekly Schedule & Clinic Details */}
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-4">
            <h3 className="font-bold text-slate-900 text-sm flex items-center">
              <Clock className="w-4 h-4 text-teal-600 mr-2" />
              Weekly Clinic Hours
            </h3>

            <div className="space-y-2 text-xs">
              {dayNames.map((day, idx) => {
                const dayAvailabilities = doctor.availabilities?.filter((a) => a.day_of_week === idx && a.is_active);
                const hasHours = dayAvailabilities && dayAvailabilities.length > 0;

                return (
                  <div key={day} className="flex items-center justify-between py-1.5 border-b border-slate-100 last:border-0">
                    <span className={`font-medium ${hasHours ? 'text-slate-800' : 'text-slate-400'}`}>
                      {day}
                    </span>
                    <span className={hasHours ? 'font-mono text-teal-700' : 'text-slate-400 italic text-[11px]'}>
                      {hasHours
                        ? dayAvailabilities.map((a) => `${a.start_time.slice(0, 5)} - ${a.end_time.slice(0, 5)}`).join(', ')
                        : 'Closed'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Telehealth & Safety Box */}
          <div className="bg-gradient-to-br from-teal-50 to-cyan-50 border border-teal-100 rounded-3xl p-6 space-y-3">
            <div className="flex items-center space-x-2 text-teal-900 font-bold text-xs uppercase tracking-wider">
              <ShieldCheck className="w-4 h-4 text-teal-600" />
              <span>Telehealth Guarantee</span>
            </div>
            <p className="text-xs text-teal-800 leading-relaxed">
              Every booking includes automatic video consultation link generation with instant calendar synchronization (.ics & Google Calendar).
            </p>
          </div>
        </div>
      </div>

      {/* Calendar Export & Video Modals */}
      {bookingSuccess && (
        <>
          <CalendarExportModal
            isOpen={calendarModalOpen}
            onClose={() => setCalendarModalOpen(false)}
            appointment={bookingSuccess}
          />
          <VideoCallModal
            isOpen={videoModalOpen}
            onClose={() => setVideoModalOpen(false)}
            meetingLink={bookingSuccess.video_meeting_link}
            appointment={bookingSuccess}
          />
        </>
      )}
    </div>
  );
};
