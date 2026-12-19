import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, ArrowRight } from 'lucide-react';
import { doctorApi } from '../api/client';
import { DoctorCard } from '../components/DoctorCard';

export const Home = () => {
  const [doctors, setDoctors] = useState([]);
  const [specialties, setSpecialties] = useState([]);
  const [selectedSpecialty, setSelectedSpecialty] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([doctorApi.getDoctors({ approved: 'true' }), doctorApi.getSpecialties()])
      .then(([docRes, specRes]) => {
        setDoctors(docRes.data.slice(0, 3));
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
    <div className="space-y-14 pb-16">
      {/* Hero */}
      <section className="bg-gradient-to-b from-teal-50 to-white pt-14 pb-16 border-b border-slate-100">
        <div className="max-w-4xl mx-auto px-4 text-center space-y-6">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 leading-tight">
            Trusted Healthcare Across{' '}
            <span className="text-teal-600">Indian Cities &amp; Villages</span>
          </h1>
          <p className="text-base text-slate-600 max-w-2xl mx-auto">
            Find verified doctors near you, check open time slots, and book appointments easily in Indian Rupees (₹).
          </p>

          <form
            onSubmit={handleSearch}
            className="max-w-2xl mx-auto bg-white p-2 rounded-2xl shadow-md border border-slate-200 flex flex-col sm:flex-row gap-2"
          >
            <div className="flex-1 flex items-center px-3">
              <Search className="w-4 h-4 text-slate-400 mr-2" />
              <input
                type="text"
                placeholder="Search doctor, specialty, city, or village..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full text-sm text-slate-800 focus:outline-none py-2"
              />
            </div>

            <select
              value={selectedSpecialty}
              onChange={(e) => setSelectedSpecialty(e.target.value)}
              className="sm:w-44 px-3 py-2 text-sm text-slate-700 bg-slate-50 rounded-xl focus:outline-none"
            >
              <option value="">All Specialties</option>
              {specialties.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>

            <button
              type="submit"
              className="px-5 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-sm font-semibold flex items-center justify-center space-x-1.5"
            >
              <span>Find Doctors</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>
      </section>

      {/* Featured Doctors */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Available Doctors</h2>
            <p className="text-xs text-slate-500">Select a doctor from your city or nearby village to book a slot</p>
          </div>
          <Link to="/doctors" className="text-xs font-semibold text-teal-600 hover:text-teal-700 flex items-center">
            <span>View All</span>
            <ArrowRight className="w-3.5 h-3.5 ml-1" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-56 bg-slate-100 rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : doctors.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-sm text-slate-500">
            No approved doctors available yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {doctors.map((doc) => (
              <DoctorCard key={doc.id} doctor={doc} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
