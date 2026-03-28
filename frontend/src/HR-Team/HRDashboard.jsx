import React, { useState, useEffect } from 'react';
import JobPostForm from './JobPostForm';
import ApplicationsViewer from './ApplicationsViewer';
import { hrAPI } from '../shared/api';

export default function HRDashboard() {
  const [showJobForm, setShowJobForm] = useState(false);
  const [viewingJobId, setViewingJobId] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [activeTab, setActiveTab] = useState('jobs'); // 'jobs' or 'applications'
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const response = await hrAPI.getJobs();
      setJobs(response.data);
    } catch (err) {
      console.error('Error fetching jobs:', err);
      setError('Failed to load jobs.');
    } finally {
      setLoading(false);
    }
  };

  const fetchApplications = async () => {
    try {
      setLoading(true);
      const response = await hrAPI.getAllApplications();
      setApplications(response.data);
    } catch (err) {
      console.error('Error fetching applications:', err);
      setError('Failed to load applications.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'jobs') fetchJobs();
    else fetchApplications();
  }, [activeTab]);

  const handlePostSuccess = () => {
    setShowJobForm(false);
    fetchJobs();
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans p-8">
      <div className="max-w-6xl mx-auto space-y-8 animate-fade-in text-slate-800">
        
        {/* Header */}
        <header className="flex justify-between items-center bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <div className="flex items-center gap-8">
            <div>
                <h1 className="text-3xl font-extrabold">HR Dashboard</h1>
                <p className="text-slate-500 mt-1 font-medium">Manage job postings and review applicants.</p>
            </div>
            
            <nav className="flex bg-slate-50 p-1.5 rounded-2xl border border-slate-100 ml-4">
                <button 
                    onClick={() => setActiveTab('jobs')}
                    className={`px-6 py-2 rounded-xl text-sm font-black transition-all ${activeTab === 'jobs' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                >
                    Job Postings
                </button>
                <button 
                    onClick={() => setActiveTab('applications')}
                    className={`px-6 py-2 rounded-xl text-sm font-black transition-all ${activeTab === 'applications' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                >
                    All Applications
                </button>
            </nav>
          </div>
          <button 
            onClick={() => setShowJobForm(!showJobForm)}
            className={`px-6 py-2.5 rounded-full font-bold transition-all shadow-md ${
              showJobForm 
                ? 'bg-slate-100 text-slate-600 hover:bg-slate-200' 
                : 'bg-indigo-600 text-white hover:bg-indigo-700 hover:-translate-y-0.5'
            }`}
          >
            {showJobForm ? 'Cancel' : '+ Post New Job'}
          </button>
        </header>

        {showJobForm && (
          <div className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-slate-100 animate-slide-up relative">
            <button 
              onClick={() => setShowJobForm(false)}
              className="absolute top-6 right-6 p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-xl transition-all"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12"></path></svg>
            </button>
            <JobPostForm onPost={handlePostSuccess} />
          </div>
        )}

        {/* Jobs Grid */}
        {activeTab === 'jobs' ? (
          <div>
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
              Active Job Postings
              {jobs.length > 0 && (
                <span className="px-3 py-1 bg-indigo-50 text-indigo-600 text-xs font-black rounded-full border border-indigo-100 uppercase tracking-tighter">
                  {jobs.length} total
                </span>
              )}
            </h2>

            {loading ? (
              <div className="flex justify-center py-20">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
              </div>
            ) : error ? (
              <div className="bg-red-50 text-red-600 p-8 rounded-3xl border border-red-100 text-center max-w-lg mx-auto shadow-sm">
                <p className="font-bold mb-4">{error}</p>
                <button onClick={fetchJobs} className="bg-red-600 text-white px-6 py-2 rounded-xl font-bold">Retry</button>
              </div>
            ) : jobs.length === 0 ? (
              <div className="bg-white p-16 rounded-[2.5rem] border border-dashed border-slate-200 text-center shadow-sm">
                <div className="w-20 h-20 bg-slate-50 rounded-3xl flex items-center justify-center mx-auto mb-6 border border-slate-100">
                  <svg className="w-10 h-10 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"></path></svg>
                </div>
                <h3 className="text-xl font-bold mb-2">No jobs posted yet</h3>
                <p className="text-slate-500 mb-8 max-w-xs mx-auto">Create your first job posting to start receiving AI-scored applications.</p>
                <button 
                  onClick={() => setShowJobForm(true)}
                  className="bg-indigo-600 text-white px-8 py-3 rounded-2xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100"
                >
                  Post a Job Now
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {jobs.map(job => (
                  <div key={job.id || job._id} className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-slate-100 hover:shadow-xl hover:-translate-y-1 transition-all relative overflow-hidden flex flex-col group">
                    <div className="absolute top-0 left-0 w-2 h-full bg-indigo-500 group-hover:w-3 transition-all"></div>
                    
                    <div className="flex justify-between items-start mb-6">
                      <div>
                        <h3 className="text-xl font-bold group-hover:text-indigo-600 transition-colors leading-tight">{job.title}</h3>
                        <p className="text-indigo-500 text-sm font-bold mt-1 uppercase tracking-wider">{job.company}</p>
                      </div>
                      <span className="px-3 py-1 bg-emerald-50 text-emerald-600 text-xs font-black rounded-full border border-emerald-100 uppercase tracking-tighter">Active</span>
                    </div>
                    
                    <div className="flex-grow mb-8 text-slate-500">
                      <div className="flex items-center text-sm font-medium">
                        <span className="w-8 h-8 rounded-xl bg-slate-50 flex items-center justify-center mr-3 border border-slate-100 text-slate-400">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"></path></svg>
                        </span>
                        {job.applicants_count || 0} Applicants
                      </div>
                    </div>
                    
                    <div className="pt-6 border-t border-slate-50">
                      <button 
                        onClick={() => setViewingJobId(job.id || job._id)} 
                        className="w-full bg-indigo-50 text-indigo-600 font-bold py-4 rounded-2xl hover:bg-indigo-600 hover:text-white transition-all flex justify-between items-center px-6"
                      >
                        Review Candidates
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 7l5 5m0 0l-5 5m5-5H6"></path></svg>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div>
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
              All Job Applications
              {applications.length > 0 && (
                <span className="px-3 py-1 bg-indigo-50 text-indigo-600 text-xs font-black rounded-full border border-indigo-100 uppercase tracking-tighter">
                  {applications.length} total
                </span>
              )}
            </h2>
            <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 overflow-hidden">
                {/* Embedded Viewer logic or list */}
                {loading ? (
                    <div className="flex justify-center py-20">
                        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
                    </div>
                ) : applications.length === 0 ? (
                    <div className="text-center py-20">
                        <p className="text-slate-400 font-medium">No applications found.</p>
                    </div>
                ) : (
                    <ApplicationsViewer 
                        allMode={true} 
                        initialApplications={applications} 
                        onClose={() => setActiveTab('jobs')} 
                    />
                )}
            </div>
          </div>
        )}

        {viewingJobId && (
          <ApplicationsViewer 
            jobId={viewingJobId} 
            onClose={() => setViewingJobId(null)} 
          />
        )}
      </div>
    </div>
  );
}
