import React, { useState, useEffect } from 'react';
import { applicantAPI } from '../shared/api';

export default function BrowseJobsPage() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedJob, setSelectedJob] = useState(null);
  const [applyingJob, setApplyingJob] = useState(null);

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const response = await applicantAPI.getJobs();
      setJobs(response.data);
    } catch (err) {
      console.error('Error fetching jobs:', err);
      setError('Could not load job listings. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const handleApplyClick = (job) => {
    setApplyingJob(job);
  };

  if (loading) {
    return (
      <div className="min-h-screen p-8 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-5xl mx-auto">
        <header className="mb-10 flex justify-between items-end">
          <div>
            <h1 className="text-3xl font-black text-slate-800 tracking-tight">Browse Opportunities</h1>
            <p className="text-slate-500 font-medium mt-1">Discover roles that match your skills and experience.</p>
          </div>
          <div className="bg-indigo-50 px-4 py-2 rounded-2xl border border-indigo-100 flex items-center gap-2">
            <span className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse"></span>
            <span className="text-indigo-700 text-sm font-bold">{jobs.length} Active Positions</span>
          </div>
        </header>

        {error ? (
          <div className="bg-red-50 text-red-600 p-8 rounded-[2rem] border border-red-100 text-center shadow-sm">
            <p className="font-bold">{error}</p>
          </div>
        ) : jobs.length === 0 ? (
          <div className="bg-white rounded-[2.5rem] p-16 shadow-sm border border-slate-100 text-center">
            <div className="w-20 h-20 bg-slate-50 rounded-3xl flex items-center justify-center mx-auto mb-6 border border-slate-100">
              <svg className="w-10 h-10 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-slate-800 mb-2">No jobs found</h2>
            <p className="text-slate-500 font-medium max-w-sm mx-auto">Check back later for new opportunities or refine your profile to get better matches.</p>
          </div>
        ) : (
          <div className="grid gap-6">
            {jobs.map((job) => (
              <div key={job.id} className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-slate-100 hover:border-indigo-200 transition-all hover:shadow-xl group">
                <div className="flex justify-between items-start gap-6">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <span className="px-4 py-1.5 bg-emerald-50 text-emerald-600 rounded-full text-[10px] font-black uppercase tracking-widest border border-emerald-100">
                        New Opening
                      </span>
                      <span className="text-slate-300 font-medium text-sm">• {new Date(job.created_at).toLocaleDateString()}</span>
                    </div>
                    <h3 className="text-2xl font-bold text-slate-800 group-hover:text-indigo-600 transition-colors mb-2">{job.title}</h3>
                    <div className="flex items-center gap-2 text-slate-600 font-bold mb-6">
                      {job.company}
                    </div>
                    
                    <div className="flex flex-wrap gap-2 mb-8">
                      {job.required_skills?.map(skill => (
                        <span key={skill} className="px-4 py-2 bg-slate-50 text-slate-600 rounded-xl text-xs font-bold border border-slate-100">
                          {skill}
                        </span>
                      ))}
                    </div>

                    <div className="flex gap-4">
                      <button 
                        onClick={() => setSelectedJob(job)}
                        className="px-8 py-3 bg-slate-100 text-slate-700 font-black rounded-2xl hover:bg-slate-200 transition-all"
                      >
                        View Description
                      </button>
                      <button 
                        onClick={() => handleApplyClick(job)}
                        className="px-10 py-3 bg-indigo-600 text-white font-black rounded-2xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100"
                      >
                        Apply Now
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Description Modal */}
      {selectedJob && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[60] flex items-center justify-center p-6 animate-fade-in">
          <div className="bg-white rounded-[2.5rem] w-full max-w-2xl max-h-[80vh] overflow-y-auto shadow-2xl relative animate-slide-up border border-slate-100">
            <button 
              onClick={() => setSelectedJob(null)}
              className="absolute top-6 right-6 p-3 bg-slate-50 text-slate-400 hover:text-slate-600 rounded-2xl hover:bg-slate-100 transition-all border border-slate-100"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12"></path></svg>
            </button>

            <div className="p-10">
              <h2 className="text-3xl font-black text-slate-800 mb-2 tracking-tight">{selectedJob.title}</h2>
              <p className="text-indigo-600 font-bold uppercase tracking-widest text-sm mb-8">{selectedJob.company}</p>
              
              <div className="space-y-8">
                <section>
                  <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-4">Job Description</h3>
                  <div className="text-slate-600 whitespace-pre-wrap leading-relaxed font-medium">
                    {selectedJob.description}
                  </div>
                </section>

                <section>
                  <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-4">Required Skills</h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedJob.required_skills?.map(skill => (
                      <span key={skill} className="px-4 py-2 bg-indigo-50 text-indigo-700 rounded-xl text-sm font-bold border border-indigo-100">
                        {skill}
                      </span>
                    ))}
                  </div>
                </section>
              </div>

              <div className="mt-12 pt-8 border-t border-slate-100 flex gap-4">
                <button 
                  onClick={() => {
                    setApplyingJob(selectedJob);
                    setSelectedJob(null);
                  }}
                  className="flex-1 bg-indigo-600 text-white font-black py-4 rounded-2xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100"
                >
                  Confirm & Apply
                </button>
                <button 
                  onClick={() => setSelectedJob(null)}
                  className="px-8 py-4 bg-slate-100 text-slate-600 font-black rounded-2xl hover:bg-slate-200 transition-all"
                >
                  Back
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Application Modal */}
      {applyingJob && (
        <ApplyModal job={applyingJob} onClose={() => setApplyingJob(null)} />
      )}
    </div>
  );
}

function ApplyModal({ job, onClose }) {
  const [file, setFile] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [optimizing, setOptimizing] = useState(false);
  const [optimizedText, setOptimizedText] = useState('');
  const [parsedText, setParsedText] = useState('');

  const handleFileChange = async (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setAnalysis(null);
      setOptimizedText('');
      
      // Parse resume text immediately
      const formData = new FormData();
      formData.append('file', selectedFile);
      try {
        const res = await applicantAPI.parseResume(formData);
        setParsedText(res.data.parsed_text);
      } catch (err) {
        console.error("Failed to parse resume", err);
      }
    }
  };

  const handleAnalyze = async () => {
    if (!parsedText) return;
    setAnalyzing(true);
    try {
      const res = await applicantAPI.analyzeMatch(job._id || job.id, parsedText);
      setAnalysis(res.data);
    } catch (err) {
      console.error("Analysis failed", err);
      alert("AI Analysis failed. Please try again.");
    } finally {
      setAnalyzing(false);
    }
  };

  const handleOptimize = async () => {
    if (!parsedText) return;
    setOptimizing(true);
    try {
      const res = await applicantAPI.optimizeResume(job._id || job.id, parsedText);
      setOptimizedText(res.data.optimized_text);
    } catch (err) {
      console.error("Optimization failed", err);
    } finally {
      setOptimizing(false);
    }
  };

  const handleSubmit = async () => {
    if (!file) {
      alert("Please upload a resume first.");
      return;
    }
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('job_id', job._id || job.id);
      formData.append('file', file);
      // In a real app, if optimized, we might generate a new PDF or send the text
      // For now, we'll just send the original file as per user request
      await applicantAPI.applyToJob(formData);
      alert("Application submitted successfully!");
      onClose();
    } catch (err) {
      console.error("Submission failed", err);
      alert("Submission failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[70] flex items-center justify-center p-6">
      <div className="bg-white rounded-[2.5rem] w-full max-w-3xl max-h-[90vh] overflow-y-auto shadow-2xl relative border border-slate-100 flex flex-col">
        <div className="p-8 border-b border-slate-100 sticky top-0 bg-white z-10 flex justify-between items-center">
            <div>
                <h2 className="text-2xl font-black text-slate-800 tracking-tight">Apply for {job.title}</h2>
                <p className="text-slate-500 font-medium">{job.company}</p>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-xl transition-all">
                <svg className="w-6 h-6 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12"></path></svg>
            </button>
        </div>

        <div className="p-8 space-y-8">
            {/* Step 1: Upload */}
            <section>
                <label className="block text-sm font-black text-slate-400 uppercase tracking-widest mb-4">Upload Resume (PDF only)</label>
                <div className="relative group">
                    <input 
                        type="file" 
                        accept=".pdf" 
                        onChange={handleFileChange}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                    />
                    <div className={`p-8 border-2 border-dashed rounded-[2rem] transition-all flex flex-col items-center justify-center gap-4 ${file ? 'border-emerald-200 bg-emerald-50' : 'border-slate-200 bg-slate-50 group-hover:bg-slate-100 group-hover:border-indigo-300'}`}>
                        <div className={`w-16 h-16 rounded-2xl flex items-center justify-center border ${file ? 'bg-emerald-100 border-emerald-200' : 'bg-white border-slate-100'}`}>
                            <svg className={`w-8 h-8 ${file ? 'text-emerald-500' : 'text-slate-300'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"></path></svg>
                        </div>
                        <div className="text-center">
                            <p className={`font-bold ${file ? 'text-emerald-700' : 'text-slate-600'}`}>{file ? file.name : "Drop resume here or click to browse"}</p>
                            <p className="text-xs text-slate-400 mt-1 font-medium">Standard PDF format recommended</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Step 2: AI Analysis */}
            {file && (
                <section className="bg-slate-50 rounded-[2rem] p-8 border border-slate-100">
                    <div className="flex justify-between items-center mb-6">
                        <div>
                            <h3 className="text-lg font-bold text-slate-800">AI Matcher</h3>
                            <p className="text-sm text-slate-500 font-medium">Check how well you align with this role</p>
                        </div>
                        {!analysis && (
                            <button 
                                onClick={handleAnalyze}
                                disabled={analyzing}
                                className="px-6 py-2 bg-indigo-600 text-white rounded-xl text-sm font-bold shadow-lg shadow-indigo-100 flex items-center gap-2 hover:bg-indigo-700 disabled:opacity-50"
                            >
                                {analyzing ? 'Analyzing...' : 'Analyze Now'}
                                {!analyzing && <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>}
                            </button>
                        )}
                    </div>

                    {analysis && (
                        <div className="space-y-6">
                            <div className="flex items-center gap-6 p-6 bg-white rounded-2xl border border-slate-100 shadow-sm">
                                <div className="relative w-20 h-20">
                                    <svg className="w-20 h-20 transform -rotate-90">
                                        <circle cx="40" cy="40" r="36" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-slate-100" />
                                        <circle cx="40" cy="40" r="36" stroke="currentColor" strokeWidth="8" fill="transparent" strokeDasharray={226} strokeDashoffset={226 - (226 * analysis.score) / 100} className="text-indigo-500 transition-all duration-1000" />
                                    </svg>
                                    <div className="absolute inset-0 flex items-center justify-center font-black text-slate-800">{Math.round(analysis.score)}%</div>
                                </div>
                                <div>
                                    <div className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">ATS Score</div>
                                    <div className="text-lg font-bold text-slate-800">
                                        {analysis.score >= 70 ? 'Excellent Match!' : analysis.score >= 40 ? 'Moderate Match' : 'Weak Match'}
                                    </div>
                                </div>
                            </div>
                            
                            <div className="space-y-3">
                                {analysis.feedback.map((f, i) => (
                                    <div key={i} className="flex gap-3 p-4 bg-indigo-50/50 rounded-xl border border-indigo-100 text-sm text-indigo-700 font-medium">
                                        <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                                        {f}
                                    </div>
                                ))}
                            </div>

                            <button 
                                onClick={handleOptimize}
                                disabled={optimizing}
                                className="w-full py-4 bg-emerald-600 text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-100"
                            >
                                {optimizing ? 'Optimizing...' : 'Optimize Resume with AI'}
                                {!optimizing && <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"></path></svg>}
                            </button>
                        </div>
                    )}
                </section>
            )}

            {/* Step 3: Optimized Preview */}
            {optimizedText && (
                <section>
                    <label className="block text-sm font-black text-slate-400 uppercase tracking-widest mb-4">Optimized Version Preview</label>
                    <div className="p-6 bg-slate-900 text-slate-300 rounded-[2rem] font-mono text-xs whitespace-pre-wrap max-h-60 overflow-y-auto border border-slate-800 shadow-inner">
                        {optimizedText}
                    </div>
                    <p className="text-xs text-indigo-500 mt-4 font-bold flex items-center gap-2">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                        Note: The optimization ensures your key skills are highlighted for the JD.
                    </p>
                </section>
            )}
        </div>

        <div className="p-8 border-t border-slate-100 mt-auto bg-white flex gap-4">
            <button 
                onClick={handleSubmit}
                disabled={!file || submitting}
                className="flex-1 bg-indigo-600 text-white font-black py-4 rounded-2xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 disabled:opacity-50"
            >
                {submitting ? 'Submitting...' : 'Confirm & Submit Application'}
            </button>
            <button 
                onClick={onClose}
                className="px-8 py-4 bg-slate-100 text-slate-600 font-black rounded-2xl hover:bg-slate-200 transition-all"
            >
                Cancel
            </button>
        </div>
      </div>
    </div>
  );
}
