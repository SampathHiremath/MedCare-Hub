import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doctorApi, appointmentApi, getApiErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { Clock, MapPin, Award, Calendar, CheckCircle, AlertCircle, ArrowRight } from 'lucide-react';

export const DoctorDetail = () => {
  const { id } = useParams();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const getTomorrow = () => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  };

  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedDate, setSelectedDate] = useState(getTomorrow());
  const [slotsData, setSlotsData] = useState(null);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState(null);

  const [symptoms, setSymptoms] = useState('');
  const [patientNotes, setPatientNotes] = useState('');
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingError, setBookingError] = useState('');
  const [bookingSuccess, setBookingSuccess] = useState(null);

  const dayNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  useEffect(() => {
    doctorApi
      .getDoctor(id)
      .then((res) => setDoctor(res.data))
      .catch(() => setError('Doctor not found.'))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (!doctor || !selectedDate) return;
    fetchSlots();
  }, [doctor, selectedDate]);

  const fetchSlots = () => {
    setSlotsLoading(true);
    setSelectedSlot(null);
    doctorApi
      .getSlots(id, selectedDate)
      .then((res) => setSlotsData(res.data))
      .catch(() => setSlotsData(null))
      .finally(() => setSlotsLoading(false));
  };

  const handleBook = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: `/doctors/${id}` } } });
      return;
    }
    if (!selectedSlot) return;

    try {
      setBookingLoading(true);
      setBookingError('');
      const res = await appointmentApi.book({
        doctor: parseInt(id, 10),
        date: selectedDate,
        start_time: selectedSlot.start_time,
        symptoms,
        patient_notes: patientNotes,
      });
      setBookingSuccess(res.data);
      setSymptoms('');
      setPatientNotes('');
      fetchSlots();
    } catch (err) {
      setBookingError(getApiErrorMessage(err, 'Failed to book appointment.'));
      fetchSlots();
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) return <div className="py-16 text-center text-sm text-slate-500">Loading doctor profile...</div>;
  if (error || !doctor) return <div className="py-16 text-center text-sm text-red-600">{error}</div>;

  const avatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(
    doctor.full_name
  )}&background=0d9488&color=fff&size=200`;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 flex flex-col md:flex-row gap-6 items-start">
        <img src={avatar} alt={doctor.full_name} className="w-24 h-24 rounded-2xl object-cover border-2 border-teal-100" />
        <div className="flex-1 space-y-2">
          <span className="inline-block px-3 py-0.5 text-xs font-semibold text-teal-700 bg-teal-50 rounded-full border border-teal-200">
            {doctor.specialty}
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">{doctor.full_name}</h1>
          <div className="flex flex-wrap gap-4 text-xs text-slate-600">
            <span className="flex items-center"><Award className="w-4 h-4 text-teal-600 mr-1" />{doctor.experience_years} yrs exp</span>
            <span className="flex items-center"><Clock className="w-4 h-4 text-teal-600 mr-1" />{doctor.slot_duration_minutes} min slots</span>
            {doctor.clinic_address && (
              <span className="flex items-center"><MapPin className="w-4 h-4 text-teal-600 mr-1" />{doctor.clinic_address}</span>
            )}
          </div>
          {doctor.bio && <p className="text-sm text-slate-600 pt-1">{doctor.bio}</p>}
          <p className="text-xs text-slate-500">License: {doctor.license_number}</p>
        </div>
        <div className="md:text-right">
          <span className="text-[11px] uppercase text-slate-400 block">Consultation Fee</span>
          <span className="text-2xl font-extrabold text-slate-900">₹{doctor.consultation_fee}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Booking Section */}
        <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-200 p-6 space-y-5">
          <h2 className="text-lg font-bold text-slate-900 flex items-center">
            <Calendar className="w-5 h-5 text-teal-600 mr-2" />
            Book an Appointment
          </h2>

          {bookingSuccess && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-center justify-between gap-4">
              <div className="flex items-start space-x-2">
                <CheckCircle className="w-5 h-5 text-emerald-600 mt-0.5 flex-shrink-0" />
                <div className="text-xs text-emerald-900">
                  <strong>Appointment Confirmed!</strong> {bookingSuccess.date} at {bookingSuccess.start_time.slice(0, 5)} with {doctor.full_name}.
                </div>
              </div>
              <button
                onClick={() => navigate('/patient/dashboard')}
                className="px-3 py-1.5 bg-emerald-600 text-white rounded-lg text-xs font-semibold whitespace-nowrap"
              >
                My Appointments
              </button>
            </div>
          )}

          {bookingError && (
            <div className="bg-red-50 border border-red-200 rounded-2xl p-3 flex items-center space-x-2 text-xs text-red-700">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{bookingError}</span>
            </div>
          )}

          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">Choose Date</label>
            <input
              type="date"
              min={new Date().toISOString().split('T')[0]}
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full sm:w-60 px-3 py-2 text-sm border border-slate-300 rounded-xl"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Time slots for {selectedDate}</span>
              {slotsData && <span>{slotsData.available_slots_count} / {slotsData.total_slots} open</span>}
            </div>

            {slotsLoading ? (
              <p className="text-xs text-slate-400 py-4">Loading slots...</p>
            ) : !slotsData || slotsData.slots.length === 0 ? (
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-600">
                Doctor has no working hours scheduled on this day. Check the weekly schedule on the right.
              </div>
            ) : (
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                {slotsData.slots.map((slot) => {
                  const selected = selectedSlot?.start_time === slot.start_time;
                  if (!slot.is_available) {
                    return (
                      <div
                        key={slot.start_time}
                        className="p-2 rounded-xl border border-slate-200 bg-slate-100 text-slate-400 text-center text-xs line-through"
                      >
                        <div className="font-mono">{slot.start_time}</div>
                        <div className="text-[10px]">{slot.is_booked ? 'Booked' : 'Past'}</div>
                      </div>
                    );
                  }
                  return (
                    <button
                      key={slot.start_time}
                      type="button"
                      onClick={() => setSelectedSlot(slot)}
                      className={`p-2 rounded-xl border text-xs font-semibold transition-all ${
                        selected
                          ? 'bg-teal-600 border-teal-600 text-white'
                          : 'bg-white hover:bg-teal-50 border-slate-200 text-slate-800'
                      }`}
                    >
                      <div className="font-mono">{slot.start_time}</div>
                      <div className={`text-[10px] ${selected ? 'text-teal-100' : 'text-teal-600'}`}>Open</div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {selectedSlot && (
            <form onSubmit={handleBook} className="pt-4 border-t border-slate-100 space-y-3">
              <div className="p-3 bg-teal-50 border border-teal-100 rounded-xl text-xs text-teal-900">
                Selected: <strong className="font-mono">{selectedDate} | {selectedSlot.start_time} - {selectedSlot.end_time}</strong>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Symptoms / Reason</label>
                <input
                  value={symptoms}
                  onChange={(e) => setSymptoms(e.target.value)}
                  placeholder="e.g. Fever, headache, routine checkup"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Notes for Doctor</label>
                <textarea
                  rows="2"
                  value={patientNotes}
                  onChange={(e) => setPatientNotes(e.target.value)}
                  placeholder="Any extra details..."
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl"
                />
              </div>
              <button
                type="submit"
                disabled={bookingLoading}
                className="w-full py-3 bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white rounded-xl text-sm font-bold flex items-center justify-center space-x-2"
              >
                <span>{bookingLoading ? 'Booking...' : 'Confirm Appointment'}</span>
                {!bookingLoading && <ArrowRight className="w-4 h-4" />}
              </button>
            </form>
          )}
        </div>

        {/* Weekly Schedule */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-3 h-fit">
          <h3 className="font-bold text-slate-900 text-sm flex items-center">
            <Clock className="w-4 h-4 text-teal-600 mr-2" />
            Weekly Working Hours
          </h3>
          <div className="space-y-2 text-xs">
            {dayNames.map((day, idx) => {
              const items = doctor.availabilities?.filter((a) => a.day_of_week === idx && a.is_active) || [];
              return (
                <div key={day} className="flex items-center justify-between py-1.5 border-b border-slate-100 last:border-0">
                  <span className="font-medium text-slate-700">{day}</span>
                  <span className={items.length ? 'font-mono text-teal-700' : 'text-slate-400 italic'}>
                    {items.length
                      ? items.map((a) => `${a.start_time.slice(0, 5)}-${a.end_time.slice(0, 5)}`).join(', ')
                      : 'Closed'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
