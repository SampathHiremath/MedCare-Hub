import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  ShieldCheck, 
  Clock, 
  Video, 
  Sparkles, 
  Search, 
  ArrowRight, 
  Star, 
  Calendar,
  Lock,
  BellRing,
  HeartPulse
} from 'lucide-react';
import { doctorApi } from '../api/client';
import { DoctorCard } from '../components/DoctorCard';
import { SymptomCheckerModal } from '../components/SymptomCheckerModal';

export const Home = () => {
  const [doctors, setDoctors] = useState([]);
  const [specialties, setSpecialties] = useState([]);
  const [selectedSpecialty, setSelectedSpecialty] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [symptomModalOpen, setSymptomModalOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([
      doctorApi.getDoctors({ approved: 'true' }),
      doctorApi.getSpecialties(),
    ])
      .then(([docRes, specRes]) => {
        setDoctors(docRes.data.slice(0, 4));
        setSpecialties(specRes.data);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (selectedSpecialty) params.append('specialty', selectedSpecialty);
    if (searchQuery) params.append('search', searchQuery);
    navigate(`/doctors?${params.toString()}`);
  };

  return (
    <div className="space-y-16 pb-20">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-teal-50/60 via-white to-white pt-12 pb-16 lg:pt-20 lg:pb-24 border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-6">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-teal-100/70 border border-teal-200 text-teal-800 text-xs font-semibold uppercase tracking-wider">
              <ShieldCheck className="w-4 h-4 text-teal-600" />
              <span>Full-Stack Healthcare Engine</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-tight">
              Smarter Healthcare Booking. <br />
              <span className="bg-gradient-to-r from-teal-600 to-cyan-600 bg-clip-text text-transparent">
                Guaranteed Zero Overlaps.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
              Connect with top certified medical specialists. Experience concurrency-safe slot allocation, automated 24h & 1h email reminders, and AI clinical triage.
            </p>

            {/* Search Box */}
            <form onSubmit={handleSearch} className="max-w-2xl mx-auto bg-white p-2.5 rounded-2xl shadow-lg border border-slate-200/80 flex flex-col sm:flex-row gap-2">
              <div className="flex-1 flex items-center px-3 border-b sm:border-b-0 sm:border-r border-slate-200 py-1 sm:py-0">
                <Search className="w-5 h-5 text-slate-400 mr-2 flex-shrink-0" />
                <input
                  type="text"
                  placeholder="Doctor name, condition, or hospital..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full text-sm text-slate-800 placeholder-slate-400 focus:outline-none"
                />
              </div>

              <div className="sm:w-48 px-2 py-1 sm:py-0">
                <select
                  value={selectedSpecialty}
                  onChange={(e) => setSelectedSpecialty(e.target.value)}
                  className="w-full text-sm text-slate-700 bg-transparent focus:outline-none py-1.5"
                >
                  <option value="">All Specialties</option>
                  {specialties.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                className="py-3 px-6 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-sm font-semibold shadow-sm hover:shadow transition-all flex items-center justify-center space-x-2"
              >
                <span>Find Doctors</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            {/* AI Triage Quick Trigger */}
            <div className="pt-2">
              <button
                type="button"
                onClick={() => setSymptomModalOpen(true)}
                className="inline-flex items-center space-x-2 text-xs font-semibold text-purple-700 bg-purple-50 hover:bg-purple-100 border border-purple-200 px-4 py-2 rounded-full transition-all shadow-xs hover:shadow"
              >
                <Sparkles className="w-3.5 h-3.5 text-purple-600 animate-spin" />
                <span>Not sure which specialist to see? Try AI Symptom Triage</span>
                <ArrowRight className="w-3 h-3 text-purple-600" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Specialty Quick Filter Tiles */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Browse by Medical Specialty</h2>
            <p className="text-xs text-slate-500">Find licensed doctors across 12+ clinical disciplines</p>
          </div>
          <Link to="/doctors" className="text-xs font-semibold text-teal-600 hover:text-teal-700 flex items-center">
            <span>View All Specialties</span>
            <ArrowRight className="w-3.5 h-3.5 ml-1" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {[
            { name: 'Cardiology', icon: '❤️', desc: 'Heart & Vascular' },
            { name: 'General Medicine', icon: '🩺', desc: 'Primary Care' },
            { name: 'Dermatology', icon: '✨', desc: 'Skin & Hair' },
            { name: 'Neurology', icon: '🧠', desc: 'Brain & Nerves' },
            { name: 'Pediatrics', icon: '👶', desc: 'Child Health' },
            { name: 'Orthopedics', icon: '🦴', desc: 'Bones & Joints' },
          ].map((spec) => (
            <Link
              key={spec.name}
              to={`/doctors?specialty=${encodeURIComponent(spec.name)}`}
              className="p-4 bg-white hover:bg-teal-50/50 rounded-2xl border border-slate-200/80 hover:border-teal-300 transition-all text-center group"
            >
              <div className="text-3xl mb-2 group-hover:scale-110 transition-transform">{spec.icon}</div>
              <h4 className="text-sm font-bold text-slate-800 group-hover:text-teal-700 transition-colors">
                {spec.name}
              </h4>
              <p className="text-[11px] text-slate-400 mt-0.5">{spec.desc}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Doctors Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Top-Rated Specialists</h2>
            <p className="text-xs text-slate-500">Verified clinicians ready for in-clinic or telehealth visits</p>
          </div>
          <Link to="/doctors" className="text-xs font-semibold text-teal-600 hover:text-teal-700 flex items-center">
            <span>Explore All Doctors</span>
            <ArrowRight className="w-3.5 h-3.5 ml-1" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-64 bg-slate-100 rounded-2xl animate-pulse"></div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {doctors.map((doc) => (
              <DoctorCard key={doc.id} doctor={doc} />
            ))}
          </div>
        )}
      </section>

      {/* Standout System Engineering Architecture */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-teal-950 rounded-3xl p-8 sm:p-12 text-white shadow-xl">
          <div className="max-w-2xl mb-10">
            <span className="text-teal-400 text-xs font-semibold uppercase tracking-wider">
              Engineering Excellence
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold mt-1">
              Built for Enterprise Reliability & Concurrency
            </h2>
            <p className="text-slate-300 text-sm mt-2 leading-relaxed">
              Unlike simplistic CRUD apps, MedCare incorporates enterprise-grade database row-locking, background tasks, and clinical AI triage.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-sm">
              <div className="w-10 h-10 rounded-xl bg-teal-500/20 text-teal-300 flex items-center justify-center mb-4">
                <Lock className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white mb-2">Concurrency-Safe Locking</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Atomic database transactions using <code className="text-teal-300 font-mono text-[11px]">select_for_update()</code> and unique constraints strictly prevent race condition double-bookings when multiple patients click simultaneously.
              </p>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-sm">
              <div className="w-10 h-10 rounded-xl bg-teal-500/20 text-teal-300 flex items-center justify-center mb-4">
                <BellRing className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white mb-2">Automated Celery Reminders</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Asynchronous Redis + Celery workers dispatch automated email reminders at 24-hour and 1-hour intervals prior to consultations, minimizing clinic no-show rates.
              </p>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-sm">
              <div className="w-10 h-10 rounded-xl bg-purple-500/20 text-purple-300 flex items-center justify-center mb-4">
                <Sparkles className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white mb-2">AI Clinical Triage</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Natural-language symptom analysis identifies clinical clusters, classifies triage urgency (Emergency vs Routine), and prepares personalized questions for the doctor.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Symptom Checker Modal */}
      <SymptomCheckerModal
        isOpen={symptomModalOpen}
        onClose={() => setSymptomModalOpen(false)}
      />
    </div>
  );
};
