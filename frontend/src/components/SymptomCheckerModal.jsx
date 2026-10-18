import React, { useState } from 'react';
import { Sparkles, AlertTriangle, ArrowRight, X, CheckCircle, HelpCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { aiApi } from '../api/client';

export const SymptomCheckerModal = ({ isOpen, onClose }) => {
  const [symptoms, setSymptoms] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const navigate = useNavigate();

  if (!isOpen) return null;

  const quickSymptoms = [
    "Severe chest pain and palpitations",
    "Itchy red skin rash with blisters",
    "Persistent migraine with light sensitivity",
    "Knee pain and swelling after running",
    "Stomach pain, bloating, and acid reflux",
    "Dry cough with wheezing and shortness of breath"
  ];

  const handleAnalyze = async (textToAnalyze) => {
    const text = textToAnalyze || symptoms;
    if (!text.trim()) return;

    try {
      setLoading(true);
      const res = await aiApi.checkSymptoms(text);
      setResult(res.data);
    } catch (e) {
      alert("Failed to analyze symptoms. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoToSpecialty = (specialty) => {
    onClose();
    navigate(`/doctors?specialty=${encodeURIComponent(specialty)}`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm animate-fade-in overflow-y-auto">
      <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full overflow-hidden my-8">
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-700 via-purple-800 to-indigo-900 text-white px-6 py-5 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-purple-200 animate-pulse" />
            </div>
            <div>
              <h3 className="text-lg font-bold">AI Clinical Symptom Triage</h3>
              <p className="text-xs text-purple-200">Intelligent specialty recommendation & patient preparation</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 text-white/70 hover:text-white rounded-lg hover:bg-white/10">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          {/* Quick presets */}
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2 block">
              Quick Test Prompts
            </label>
            <div className="flex flex-wrap gap-1.5">
              {quickSymptoms.map((qs, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => {
                    setSymptoms(qs);
                    handleAnalyze(qs);
                  }}
                  className="text-xs bg-slate-100 hover:bg-purple-50 hover:text-purple-700 hover:border-purple-200 border border-slate-200 text-slate-700 px-3 py-1.5 rounded-full transition-colors text-left"
                >
                  {qs}
                </button>
              ))}
            </div>
          </div>

          {/* Text Input */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-700 block">
              Describe what you are experiencing in your own words:
            </label>
            <textarea
              rows="3"
              value={symptoms}
              onChange={(e) => setSymptoms(e.target.value)}
              placeholder="e.g., I've had a throbbing pain behind my left eye with dizziness for the past 2 days..."
              className="w-full text-sm p-3.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
            />
            <button
              onClick={() => handleAnalyze()}
              disabled={loading || !symptoms.trim()}
              className="w-full py-3 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white rounded-xl font-semibold text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center space-x-2"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Analyzing Clinical Patterns...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Analyze Symptoms & Suggest Doctors</span>
                </>
              )}
            </button>
          </div>

          {/* Results Display */}
          {result && (
            <div className="space-y-4 pt-4 border-t border-slate-100 animate-fade-in">
              {/* Urgency Badge */}
              <div
                className={`p-4 rounded-2xl flex items-start space-x-3 ${
                  result.urgency_level === 'EMERGENCY'
                    ? 'bg-red-50 border border-red-200 text-red-900'
                    : result.urgency_level === 'URGENT'
                    ? 'bg-amber-50 border border-amber-200 text-amber-900'
                    : 'bg-teal-50 border border-teal-200 text-teal-900'
                }`}
              >
                <AlertTriangle className={`w-5 h-5 flex-shrink-0 mt-0.5 ${
                  result.urgency_level === 'EMERGENCY' ? 'text-red-600' : result.urgency_level === 'URGENT' ? 'text-amber-600' : 'text-teal-600'
                }`} />
                <div>
                  <div className="font-bold text-sm">{result.urgency_title}</div>
                  <div className="text-xs mt-0.5 leading-relaxed">{result.urgency_description}</div>
                </div>
              </div>

              {/* Primary match card */}
              <div className="bg-gradient-to-br from-slate-50 to-purple-50/30 p-5 rounded-2xl border border-purple-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="text-xs uppercase font-semibold tracking-wider text-purple-700">
                    Recommended Specialty Match
                  </div>
                  <h4 className="text-xl font-bold text-slate-900 mt-1">{result.primary_specialty}</h4>
                  <div className="flex items-center space-x-2 mt-1.5 text-xs text-slate-500">
                    <span className="font-medium text-emerald-600">
                      {result.confidence}% Match Confidence
                    </span>
                    <span>•</span>
                    <span>Identified: {result.matched_symptoms.join(', ')}</span>
                  </div>
                </div>

                <button
                  onClick={() => handleGoToSpecialty(result.primary_specialty)}
                  className="px-5 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-semibold shadow-sm hover:shadow transition-all flex items-center space-x-2 whitespace-nowrap self-start sm:self-center"
                >
                  <span>Book {result.primary_specialty} Doctor</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              {/* Suggested Questions */}
              {result.suggested_questions?.length > 0 && (
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2">
                  <div className="flex items-center text-xs font-semibold text-slate-700">
                    <HelpCircle className="w-4 h-4 mr-1.5 text-purple-600" />
                    Recommended Questions to Ask Your Doctor:
                  </div>
                  <ul className="text-xs text-slate-600 space-y-1.5 pl-6 list-disc">
                    {result.suggested_questions.map((q, idx) => (
                      <li key={idx}>{q}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Medical Disclaimer */}
              <div className="p-3 bg-slate-100 rounded-xl text-[11px] text-slate-500 leading-relaxed border border-slate-200">
                <span className="font-semibold text-slate-700">Official Disclaimer: </span>
                {result.disclaimer}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
