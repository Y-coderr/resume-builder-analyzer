import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { applicantAPI } from '../shared/api';

export default function ApplicantDashboard() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const response = await applicantAPI.getProfile();
        setProfile(response.data);
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
        // If 404, it might mean profile isn't created yet, which is fine
        if (err.response?.status === 404) {
          setProfile({ name: 'New User', skills: [] });
        } else {
          setError('Failed to load dashboard data. Please try again later.');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 text-center">
        <div className="bg-red-50 text-red-600 p-6 rounded-2xl border border-red-100 max-w-lg mx-auto">
          <h2 className="text-xl font-bold mb-2">Error</h2>
          <p>{error}</p>
          <button 
            onClick={() => window.location.reload()}
            className="mt-4 bg-indigo-600 text-white px-6 py-2 rounded-xl font-medium"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 pb-12 max-w-6xl mx-auto animate-fade-in">
      {/* Header */}
      <header className="mb-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">
            Welcome back, <span className="text-indigo-600">{profile?.name || 'Applicant'}</span>! 👋
          </h1>
          <p className="text-slate-500 mt-1 font-medium italic">Ready to find your next dream job?</p>
        </div>
        <div className="flex items-center gap-3 bg-white p-2 rounded-2xl shadow-sm border border-slate-100">
          <div className="px-4 py-2 bg-indigo-50 rounded-xl text-indigo-700 font-bold text-sm">
            Profile Strength: <span className="text-indigo-900">{profile?.skills?.length > 0 ? 'Good' : 'Needs Work'}</span>
          </div>
          <button 
            onClick={() => navigate('/applicant/profile')}
            className="p-2.5 bg-slate-900 text-white rounded-xl hover:bg-slate-800 transition-colors shadow-md"
            title="Edit Profile"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Stats & Profile Summary */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Stats Bar */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'Applications', value: '0', color: 'bg-blue-500' },
              { label: 'Interviews', value: '0', color: 'bg-indigo-500' },
              { label: 'Profile Views', value: '0', color: 'bg-emerald-500' },
              { label: 'Offers', value: '0', color: 'bg-amber-500' },
            ].map((stat, i) => (
              <div key={i} className="bg-white p-5 rounded-3xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
                <div className={`w-2 h-2 rounded-full ${stat.color} mb-3`} />
                <p className="text-2xl font-black text-slate-800">{stat.value}</p>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">{stat.label}</p>
              </div>
            ))}
          </div>

          {/* Featured Jobs CTA */}
          <div className="bg-indigo-600 rounded-[2.5rem] p-8 text-white shadow-xl shadow-indigo-200 relative overflow-hidden group">
            <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
              <div className="text-center md:text-left">
                <h2 className="text-2xl font-bold mb-2">Enhance your visibility!</h2>
                <p className="text-indigo-100 mb-6 max-w-sm">Complete your profile to unlock AI matching and get discovered by top employers.</p>
                <button 
                  onClick={() => navigate('/applicant/profile')}
                  className="bg-white text-indigo-600 px-8 py-3 rounded-2xl font-bold hover:bg-slate-50 transition-colors shadow-lg"
                >
                  Complete Profile
                </button>
              </div>
              <div className="w-32 h-32 md:w-48 md:h-48 bg-white/10 rounded-full flex items-center justify-center backdrop-blur-sm border border-white/20">
                <svg className="w-16 h-16 md:w-24 md:h-24 text-white/80" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
              </div>
            </div>
            <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-white/10 rounded-full blur-3xl" />
          </div>

          {/* Recent Applications Preview */}
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-slate-800">Your Recent Applications</h2>
              <button 
                onClick={() => navigate('/applicant/applications')} 
                className="text-sm font-bold text-indigo-600 hover:text-indigo-700"
              >
                View All
              </button>
            </div>
            <div className="bg-white p-10 rounded-3xl border border-slate-100 text-center shadow-sm">
              <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-slate-100">
                <svg className="w-8 h-8 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
              </div>
              <p className="text-slate-500 font-medium">No applications yet.</p>
              <button 
                onClick={() => navigate('/applicant/jobs')}
                className="mt-4 text-sm font-bold text-indigo-600 hover:underline"
              >
                Browse available jobs →
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Skills */}
        <div className="space-y-8">
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 flex flex-col">
            <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-indigo-500 inline-block" />
              Your Skills
            </h3>
            <div className="flex flex-wrap gap-2 flex-1">
              {profile?.skills && profile.skills.length > 0 ? profile.skills.map((skill, i) => (
                <span key={i} className="px-3 py-1 bg-indigo-50 text-indigo-700 rounded-full text-sm font-medium border border-indigo-100">
                  {skill}
                </span>
              )) : (
                <p className="text-sm text-slate-400 italic py-4">No skills added yet. Add them in your profile.</p>
              )}
            </div>
            <button
              onClick={() => navigate('/applicant/profile')}
              className="mt-6 text-sm text-indigo-600 hover:text-indigo-800 font-bold flex items-center justify-center gap-2 py-3 bg-indigo-50 rounded-xl transition-colors"
            >
              Update Skills
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
