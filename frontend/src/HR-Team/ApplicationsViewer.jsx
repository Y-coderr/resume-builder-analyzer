import React, { useState, useEffect } from 'react';
import { hrAPI } from '../shared/api';

function CandidateProfileModal({ applicant, application, onClose, onDownload, onViewPDF }) {
  if (!applicant) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[60] flex items-center justify-center p-6 animate-fade-in">
      <div className="bg-white rounded-[2.5rem] w-full max-w-3xl max-h-[85vh] overflow-y-auto shadow-2xl relative animate-slide-up border border-slate-100">
        <button 
          onClick={onClose}
          className="absolute top-6 right-6 p-3 bg-slate-50 text-slate-400 hover:text-slate-600 rounded-2xl hover:bg-slate-100 transition-all border border-slate-100"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12"></path></svg>
        </button>

        <div className="p-10">
          <div className="flex items-center gap-6 mb-10">
            <div className="w-24 h-24 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-[2rem] flex items-center justify-center text-white text-3xl font-black shadow-lg">
              {applicant.name?.charAt(0) || 'A'}
            </div>
            <div>
              <h2 className="text-3xl font-black text-slate-800 tracking-tight">{applicant.name}</h2>
              <p className="text-indigo-600 font-bold uppercase tracking-widest text-sm">{applicant.email}</p>
              <div className="flex gap-4 mt-3">
                {applicant.linkedin && (
                  <a href={applicant.linkedin} target="_blank" rel="noreferrer" className="text-slate-400 hover:text-blue-600 transition-colors">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg>
                  </a>
                )}
                {applicant.phone && (
                  <span className="text-slate-400 flex items-center gap-1 text-sm font-medium">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/></svg>
                    {applicant.phone}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-8">
            <section>
              <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-4">Skills & Core Competencies</h3>
              <div className="flex flex-wrap gap-2">
                {applicant.skills?.map(skill => (
                  <span key={skill} className="px-4 py-2 bg-indigo-50 text-indigo-700 rounded-xl text-sm font-bold border border-indigo-100">
                    {skill}
                  </span>
                ))}
              </div>
            </section>

            <section>
              <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-4">Experience Highlights</h3>
              <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100 text-slate-600 whitespace-pre-wrap leading-relaxed text-sm font-medium">
                {applicant.experience_text || "No experience details provided."}
              </div>
            </section>

            <section>
              <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-4">Education</h3>
              <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100 text-slate-600 whitespace-pre-wrap font-medium text-sm">
                {applicant.education_text || "No education details provided."}
              </div>
            </section>

            {application?.resume_text && (
              <section>
                <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-4">Uploaded Resume Content (AI Parsed)</h3>
                <div className="bg-slate-900 p-6 rounded-3xl border border-slate-800 text-slate-300 whitespace-pre-wrap font-mono text-xs max-h-60 overflow-y-auto shadow-inner">
                  {application.resume_text}
                </div>
              </section>
            )}
          </div>

          <div className="mt-12 pt-8 border-t border-slate-100 flex gap-4">
            <button 
              onClick={onDownload}
              className="flex-1 bg-indigo-600 text-white font-black py-4 rounded-2xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 flex items-center justify-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
              Download PDF Resume
            </button>
            <button 
              onClick={onViewPDF}
              className="flex-1 bg-slate-900 text-white font-black py-4 rounded-2xl hover:bg-black transition-all shadow-lg flex items-center justify-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path></svg>
              View PDF Document
            </button>
            <button 
              onClick={onClose}
              className="px-8 py-4 bg-slate-100 text-slate-600 font-black rounded-2xl hover:bg-slate-200 transition-all"
            >
              Close Profile
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function ResumePDFViewer({ filename, onClose }) {
  const [blobUrl, setBlobUrl] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let currentUrl = null;
    const loadPdf = async () => {
      try {
        setLoading(true);
        currentUrl = await hrAPI.fetchResumeBlob(filename);
        setBlobUrl(currentUrl);
      } catch (err) {
        console.error('Error loading PDF blob:', err);
        setError('Failed to load PDF. You might not have permission or the file is missing.');
      } finally {
        setLoading(false);
      }
    };

    loadPdf();

    return () => {
      if (currentUrl) {
        window.URL.revokeObjectURL(currentUrl);
      }
    };
  }, [filename]);

  return (
    <div className="fixed inset-0 bg-slate-900/90 backdrop-blur-xl z-[100] flex flex-col p-8 animate-fade-in text-white">
      <div className="flex justify-between items-center mb-6 max-w-7xl mx-auto w-full">
        <div>
            <h2 className="text-white text-2xl font-black tracking-tight">Resume Document</h2>
            <p className="text-slate-400 font-medium tracking-tight">Original file: {filename}</p>
        </div>
        <div className="flex gap-4">
            <button 
                onClick={() => hrAPI.downloadResume(filename)} 
                className="bg-white/10 hover:bg-white/20 text-white px-8 py-3 rounded-2xl font-bold transition-all border border-white/10 flex items-center gap-2"
            >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
                Download PDF
            </button>
            <button 
                onClick={onClose} 
                className="p-3 bg-white text-slate-900 hover:bg-slate-100 rounded-2xl transition-all shadow-xl"
            >
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12"></path></svg>
            </button>
        </div>
      </div>
      <div className="flex-1 bg-slate-800 rounded-[2.5rem] overflow-hidden shadow-2xl border border-white/5 max-w-7xl mx-auto w-full relative">
        {loading ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400 space-y-4">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
                <p className="font-bold">Authenticating & Loading PDF...</p>
            </div>
        ) : error ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-rose-400 p-8 text-center">
                <svg className="w-16 h-16 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
                <p className="font-black text-xl">{error}</p>
                <button onClick={onClose} className="mt-6 bg-white text-slate-900 px-8 py-2 rounded-xl font-bold">Close Viewer</button>
            </div>
        ) : (
            <iframe 
                src={blobUrl} 
                title="Resume PDF Viewer" 
                className="w-full h-full border-none"
            />
        )}
      </div>
    </div>
  );
}

export default function ApplicationsViewer({ jobId, onClose, allMode = false, initialApplications = null }) {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedProfile, setSelectedProfile] = useState(null);
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [viewingResume, setViewingResume] = useState(null);

  const sortApplications = (apps) => {
    return [...apps].sort((a, b) => (b.ats_score || 0) - (a.ats_score || 0));
  };

  useEffect(() => {
    const fetchApplicants = async () => {
      if (!jobId) {
        console.error('No jobId provided to ApplicationsViewer');
        setError('Invalid Job ID');
        setLoading(false);
        return;
      }
      try {
        setLoading(true);
        const response = await hrAPI.getApplicants(jobId);
        setApplications(sortApplications(response.data));
        setError('');
      } catch (err) {
        console.error('Error fetching applicants:', err);
        setError('Failed to load applicants.');
      } finally {
        setLoading(false);
      }
    };

    if (initialApplications && Array.isArray(initialApplications)) {
      console.log('Using initial applications:', initialApplications.length);
      setApplications(sortApplications(initialApplications));
      setLoading(false);
    } else if (jobId || allMode) {
      if (!allMode) {
        console.log('Fetching applicants for jobId:', jobId);
        fetchApplicants();
      } else {
          setLoading(false); // allMode without initialApps shouldn't happen but be safe
      }
    } else {
        setLoading(false);
    }
  }, [jobId, allMode, initialApplications]);

  const handleViewProfile = async (app) => {
    try {
      const response = await hrAPI.getApplicantProfile(app.applicant_id);
      setSelectedProfile(response.data);
      setSelectedApplication(app);
    } catch (err) {
      console.error('Error loading profile:', err);
      alert('Could not load applicant profile.');
    }
  };

  const handleDownload = (filename) => {
    if (!filename) {
      alert('No resume file associated with this applicant.');
      return;
    }
    hrAPI.downloadResume(filename);
  };

  const content = (
    <>
        <div className={`${allMode ? '' : 'bg-white rounded-[2.5rem] w-full max-w-5xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden border border-slate-100'}`}>
            
            {/* Header - only in modal mode */}
            {!allMode && (
              <div className="px-10 py-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                <div>
                  <h2 className="text-2xl font-bold text-slate-800 tracking-tight">AI Scored Candidates</h2>
                  <p className="text-indigo-600 text-xs font-black mt-1 uppercase tracking-widest flex items-center gap-2">
                    <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                    Analysis for Job #{String(jobId).substring(0, 8)}...
                  </p>
                </div>
                <button 
                  onClick={onClose}
                  className="p-3 bg-white text-slate-400 hover:text-slate-600 rounded-2xl hover:bg-slate-100 transition-all shadow-sm border border-slate-200"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12"></path></svg>
                </button>
              </div>
            )}

            {/* Content */}
            <div className={`flex-1 overflow-y-auto ${allMode ? 'p-0' : 'p-10'} bg-white`}>
              {loading ? (
                <div className="flex flex-col items-center justify-center py-20">
                  <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500 mb-4"></div>
                  <p className="text-slate-500 font-medium">Ranking candidates...</p>
                </div>
              ) : error ? (
                <div className="bg-red-50 text-red-600 p-8 rounded-3xl border border-red-100 text-center max-w-lg mx-auto shadow-sm">
                  <p className="font-bold">{error}</p>
                </div>
              ) : applications.length === 0 ? (
                <div className="text-center py-20 bg-slate-50 rounded-[2rem] border border-dashed border-slate-200">
                  <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-sm border border-slate-100">
                    <svg className="w-8 h-8 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"></path></svg>
                  </div>
                  <p className="text-slate-500 font-bold">No candidates have applied yet.</p>
                  <p className="text-slate-400 text-sm mt-1 font-medium">Wait for applicants or share the job link.</p>
                </div>
              ) : (
                <div className="rounded-3xl border border-slate-100 overflow-hidden shadow-sm">
                  <table className="min-w-full divide-y divide-slate-100">
                    <thead className="bg-slate-50">
                      <tr>
                        <th className="px-8 py-5 text-left text-xs font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">Rank & Candidate</th>
                        <th className="px-8 py-5 text-left text-xs font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">ATS Match Score</th>
                        <th className="px-8 py-5 text-left text-xs font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">Status</th>
                        <th className="px-8 py-5 text-right text-xs font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-slate-50">
                      {applications.map((app, index) => (
                        <tr key={app.id || app._id} className="hover:bg-slate-50/50 transition-colors group">
                          <td className="px-8 py-6 whitespace-nowrap">
                            <div className="flex items-center">
                              <span className="text-sm font-black text-slate-300 w-8">{index + 1}</span>
                              <div className="h-12 w-12 flex-shrink-0 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-2xl flex items-center justify-center text-white font-bold shadow-sm group-hover:scale-110 transition-transform">
                                {app.applicant_name?.charAt(0) || 'A'}
                              </div>
                              <div className="ml-4">
                                <div className="text-sm font-bold text-slate-800">{app.applicant_name || 'Anonymous'}</div>
                                <div className="text-xs text-slate-400 font-medium">Applied {app.applied_at ? new Date(app.applied_at).toLocaleDateString() : 'recently'}</div>
                              </div>
                            </div>
                          </td>
                          <td className="px-8 py-6 whitespace-nowrap">
                            <div className="flex items-center gap-3">
                              <div className="w-32 h-2.5 bg-slate-100 rounded-full overflow-hidden">
                                <div 
                                  className={`h-full transition-all duration-1000 ${app.ats_score > 80 ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.3)]' : app.ats_score > 60 ? 'bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.3)]' : 'bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.3)]'}`} 
                                  style={{ width: `${app.ats_score || 0}%` }}>
                                </div>
                              </div>
                              <span className={`text-sm font-black ${app.ats_score > 80 ? 'text-emerald-500' : app.ats_score > 60 ? 'text-amber-500' : 'text-rose-500'}`}>
                                {app.ats_score || 0}%
                              </span>
                            </div>
                          </td>
                          <td className="px-8 py-6 whitespace-nowrap">
                            <span className={`px-4 py-1.5 inline-flex text-[10px] font-black rounded-full border-2 uppercase tracking-tighter
                              ${app.status === 'pending' ? 'bg-amber-50 text-amber-500 border-amber-100' : 
                                app.status === 'shortlisted' ? 'bg-emerald-50 text-emerald-500 border-emerald-100' : 
                                'bg-slate-50 text-slate-400 border-slate-100'}`}>
                              {app.status}
                            </span>
                          </td>
                          <td className="px-8 py-6 whitespace-nowrap text-right space-x-2">
                            <button 
                              onClick={() => handleViewProfile(app)}
                              className="bg-white border-2 border-slate-100 hover:border-indigo-600 hover:text-indigo-600 text-slate-500 text-xs font-black py-2.5 px-5 rounded-xl transition-all uppercase tracking-widest shadow-sm"
                            >
                              Details
                            </button>
                            <button 
                              onClick={() => setViewingResume(app.resume_filename)}
                              className="bg-indigo-50 text-indigo-600 border-2 border-indigo-50 hover:bg-indigo-100 text-xs font-black py-2.5 px-5 rounded-xl transition-all uppercase tracking-widest shadow-sm"
                            >
                              View PDF
                            </button>
                            <button 
                              onClick={() => handleDownload(app.resume_filename || app.resume_url)}
                              className="bg-slate-50 text-slate-400 hover:bg-slate-100 hover:text-slate-600 text-xs font-black p-2.5 rounded-xl transition-all shadow-sm"
                              title="Download Resume"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
        </div>

        {selectedProfile && (
            <CandidateProfileModal 
              applicant={selectedProfile} 
              application={selectedApplication}
              onClose={() => {
                setSelectedProfile(null);
                setSelectedApplication(null);
              }}
              onDownload={() => handleDownload(selectedApplication?.resume_filename || selectedApplication?.resume_url)}
              onViewPDF={() => setViewingResume(selectedApplication?.resume_filename)}
            />
        )}

        {viewingResume && (
            <ResumePDFViewer 
                filename={viewingResume} 
                onClose={() => setViewingResume(null)} 
            />
        )}
    </>
  );

  if (allMode) return content;

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
        {content}
    </div>
  );
}
