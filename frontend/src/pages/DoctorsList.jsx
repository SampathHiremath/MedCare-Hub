import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { doctorApi } from '../api/client';
import { DoctorCard } from '../components/DoctorCard';
import { Search, Filter, Stethoscope, RefreshCw, AlertCircle, Sparkles } from 'lucide-react';
import { SymptomCheckerModal } from '../components/SymptomCheckerModal';

export const DoctorsList = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [doctors, setDoctors] = useState([]);
  const [specialties, setSpecialties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [symptomModalOpen, setSymptomModalOpen] = useState(false);

  const currentSpecialty = searchParams.get('specialty') || '';
  const currentSearch = searchParams.get('search') || '';
  const currentOrdering = searchParams.get('ordering') || '';

  const [searchInput, setSearchInput] = useState(currentSearch);

  useEffect(() => {
    doctorApi.getSpecialties().then((res) => setSpecialties(res.data));
  }, []);

  useEffect(() => {
    fetchDoctors();
  }, [currentSpecialty, currentSearch, currentOrdering]);

  const fetchDoctors = () => {
    setLoading(true);
    const params = { approved: 'true' };
    if (currentSpecialty) params.specialty = currentSpecialty;
    if (currentSearch) params.search = currentSearch;
    if (currentOrdering) params.ordering = currentOrdering;

    doctorApi.getDoctors(params)
      .then((res) => setDoctors(res.data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  const handleSpecialtyChange = (spec) => {
    const next = new URLSearchParams(searchParams);
    if (spec) next.set('specialty', spec);
    else next.delete('specialty');
    setSearchParams(next);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const next = new URLSearchParams(searchParams);
    if (searchInput) next.set('search', searchInput);
    else next.delete('search');
    setSearchParams(next);
  };

  const handleOrderingChange = (order) => {
    const next = new URLSearchParams(searchParams);
    if (order) next.set('ordering', order);
    else next.delete('ordering');
    setSearchParams(next);
  };

  const handleClearFilters = () => {
    setSearchInput('');
    setSearchParams({});
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Verified Medical Specialists</h1>
          <p className="text-xs text-slate-500 mt-1">
            Book certified doctors with real-time slot checking and guaranteed instant confirmation.
          </p>
        </div>

        <button
          onClick={() => setSymptomModalOpen(true)}
          className="self-start md:self-auto px-4 py-2 bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 rounded-xl text-xs font-semibold flex items-center space-x-2 transition-all shadow-xs"
        >
          <Sparkles className="w-4 h-4 text-purple-600 animate-pulse" />
          <span>Launch AI Symptom Triage</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          {/* Search box */}
          <form onSubmit={handleSearchSubmit} className="md:col-span-2 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search doctor name, hospital, or keywords..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="w-full pl-9 pr-20 py-2.5 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500 outline-none"
            />
            <button
              type="submit"
              className="absolute right-1.5 top-1.5 px-3 py-1 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-xs font-medium"
            >
              Search
            </button>
          </form>

          {/* Specialty Dropdown */}
          <div>
            <select
              value={currentSpecialty}
              onChange={(e) => handleSpecialtyChange(e.target.value)}
              className="w-full px-3 py-2.5 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500 outline-none bg-white text-slate-700"
            >
              <option value="">All Specialties ({specialties.length})</option>
              {specialties.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          {/* Sort By Dropdown */}
          <div>
            <select
              value={currentOrdering}
              onChange={(e) => handleOrderingChange(e.target.value)}
              className="w-full px-3 py-2.5 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500 outline-none bg-white text-slate-700"
            >
              <option value="">Sort: Featured Rating</option>
              <option value="fee_asc">Price: Low to High</option>
              <option value="fee_desc">Price: High to Low</option>
              <option value="experience">Most Experienced</option>
            </select>
          </div>
        </div>

        {/* Active filter pills */}
        {(currentSpecialty || currentSearch || currentOrdering) && (
          <div className="flex items-center space-x-2 pt-2 border-t border-slate-100 text-xs">
            <span className="text-slate-400">Active filters:</span>
            {currentSpecialty && (
              <span className="px-2.5 py-1 bg-teal-50 text-teal-700 rounded-full border border-teal-200 flex items-center">
                Specialty: {currentSpecialty}
              </span>
            )}
            {currentSearch && (
              <span className="px-2.5 py-1 bg-teal-50 text-teal-700 rounded-full border border-teal-200 flex items-center">
                Search: "{currentSearch}"
              </span>
            )}
            <button
              onClick={handleClearFilters}
              className="text-red-600 hover:underline text-xs font-semibold ml-2"
            >
              Clear All
            </button>
          </div>
        )}
      </div>

      {/* Results Section */}
      <div>
        <div className="flex items-center justify-between mb-4 text-xs text-slate-500">
          <span>Found <strong>{doctors.length}</strong> available doctor{doctors.length !== 1 ? 's' : ''}</span>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-64 bg-slate-100 rounded-2xl animate-pulse"></div>
            ))}
          </div>
        ) : doctors.length === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center max-w-lg mx-auto space-y-4">
            <div className="w-12 h-12 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mx-auto">
              <Stethoscope className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-800">No Doctors Found</h3>
            <p className="text-xs text-slate-500">
              No doctors matched your current filter criteria. Try adjusting your specialty or search term.
            </p>
            <button
              onClick={handleClearFilters}
              className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-semibold"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {doctors.map((doctor) => (
              <DoctorCard key={doctor.id} doctor={doctor} />
            ))}
          </div>
        )}
      </div>

      <SymptomCheckerModal
        isOpen={symptomModalOpen}
        onClose={() => setSymptomModalOpen(false)}
      />
    </div>
  );
};
