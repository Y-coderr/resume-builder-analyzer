import React, { useState, useRef, useEffect } from 'react';
import { applicantAPI } from '../shared/api';

function Toast({ message, type, onClose }) {
  return (
    <div
      className={`fixed top-6 right-6 z-50 flex items-center gap-3 px-5 py-4 rounded-2xl shadow-xl text-white text-sm font-medium transition-all animate-fade-in ${
        type === 'success'
          ? 'bg-gradient-to-r from-emerald-500 to-green-500'
          : 'bg-gradient-to-r from-red-500 to-rose-500'
      }`}
    >
      {type === 'success' ? (
        <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
      ) : (
        <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      )}
      {message}
      <button onClick={onClose} className="ml-2 hover:opacity-70">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  );
}

export default function ProfilePage() {
  const [profile, setProfile] = useState({
    name: '',
    email: '',
    phone: '',
    linkedin: '',
    experience_text: '',
    education_text: '',
  });
  const [skills, setSkills] = useState([]);
  const [skillInput, setSkillInput] = useState('');
  const [resumeFile, setResumeFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await applicantAPI.getProfile();
        const data = response.data;
        setProfile({
          name: data.name || '',
          email: data.email || '',
          phone: data.phone || '',
          linkedin: data.linkedin || '',
          experience_text: data.experience_text || '',
          education_text: data.education_text || '',
        });
        setSkills(data.skills || []);
      } catch (err) {
        console.error('Error fetching profile:', err);
        if (err.response?.status !== 404) {
          showToast('Failed to load profile data.', 'error');
        }
      }
    };
    fetchProfile();
  }, []);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  // --- Skills ---
  const handleAddSkill = (e) => {
    if ((e.key === 'Enter' || e.key === ',') && skillInput.trim()) {
      e.preventDefault();
      const newSkill = skillInput.trim().replace(/,$/, '');
      if (newSkill && !skills.includes(newSkill)) {
        setSkills([...skills, newSkill]);
      }
      setSkillInput('');
    }
  };

  const handleRemoveSkill = (skill) => {
    setSkills(skills.filter((s) => s !== skill));
  };

  // --- Resume Upload ---
  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped && dropped.type === 'application/pdf') {
      setResumeFile(dropped);
    } else {
      showToast('Please upload a PDF file.', 'error');
    }
  };

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (selected) setResumeFile(selected);
  };

  const handleParseResume = async () => {
    if (!resumeFile) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', resumeFile);
      const response = await applicantAPI.parseResume(formData);
      const { parsed_text, filename } = response.data;
      setProfile((p) => ({ 
        ...p, 
        experience_text: parsed_text || p.experience_text,
        resume_url: filename || p.resume_url 
      }));
      showToast('Resume uploaded and parsed! Save profile to finalize.');
    } catch (err) {
      console.error('Error parsing resume:', err);
      showToast('Could not parse resume. Please try again.', 'error');
    } finally {
      setUploading(false);
    }
  };

  // --- Save Profile ---
  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...profile, skills };
      await applicantAPI.updateProfile(payload);
      showToast('Profile saved successfully!');
    } catch (err) {
      console.error('Error saving profile:', err);
      showToast('Could not save profile. Please check your connection.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const completionPercent = () => {
    const fields = [
      profile.name, 
      profile.email, 
      profile.phone, 
      profile.linkedin,
      profile.experience_text, 
      profile.education_text, 
      skills.length > 0 ? 'ok' : '',
      profile.resume_url
    ];
    const filled = fields.filter(Boolean).length;
    return Math.round((filled / fields.length) * 100);
  };

  const pct = completionPercent();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/40 p-8">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <div className="max-w-4xl mx-auto space-y-6">

        {/* Page Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-800">My Profile</h1>
            <p className="text-slate-500 mt-1 text-sm">Fill in your details so employers can find you.</p>
          </div>
          <button
            form="profile-form"
            type="submit"
            disabled={saving}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-full text-white font-semibold shadow-md transition-all ${
              saving
                ? 'bg-slate-400 cursor-not-allowed'
                : 'bg-gradient-to-r from-blue-500 to-indigo-600 hover:shadow-lg hover:-translate-y-0.5'
            }`}
          >
            {saving ? (
              <>
                <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Saving...
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Save Profile
              </>
            )}
          </button>
        </div>

        {/* Completion Banner */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 flex items-center gap-5">
          <div className="relative w-16 h-16 flex-shrink-0">
            <svg className="w-16 h-16 -rotate-90" viewBox="0 0 36 36">
              <circle cx="18" cy="18" r="15.9" fill="none" stroke="#e2e8f0" strokeWidth="3" />
              <circle
                cx="18" cy="18" r="15.9" fill="none"
                stroke="url(#grad)" strokeWidth="3"
                strokeDasharray={`${pct} ${100 - pct}`}
                strokeLinecap="round"
              />
              <defs>
                <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#3b82f6" />
                  <stop offset="100%" stopColor="#6366f1" />
                </linearGradient>
              </defs>
            </svg>
            <span className="absolute inset-0 flex items-center justify-center text-sm font-bold text-slate-700">
              {pct}%
            </span>
          </div>
          <div className="flex-1">
            <p className="font-semibold text-slate-800">
              {pct < 50 ? 'Get started on your profile!' : pct < 100 ? 'Almost there — keep going!' : '🎉 Profile complete!'}
            </p>
            <p className="text-sm text-slate-500 mt-0.5">
              Complete all sections to stand out to recruiters.
            </p>
          </div>
        </div>

        <form id="profile-form" onSubmit={handleSave} className="space-y-6">

          {/* Avatar + Basic Info */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 space-y-5">
            <div className="flex items-center gap-5 pb-4 border-b border-slate-100">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-400 to-indigo-600 flex items-center justify-center text-white text-2xl font-bold shadow-md">
                {profile.name ? profile.name[0].toUpperCase() : '?'}
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-800">Personal Details</h2>
                <p className="text-sm text-slate-400">Your basic information visible to employers.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {[
                { label: 'Full Name', key: 'name', placeholder: 'e.g. Alex Developer', type: 'text', required: true },
                { label: 'Email Address', key: 'email', placeholder: 'alex@example.com', type: 'email', required: true },
                { label: 'Phone Number', key: 'phone', placeholder: '+91 98765 43210', type: 'tel' },
                { label: 'LinkedIn URL', key: 'linkedin', placeholder: 'https://linkedin.com/in/yourname', type: 'url' },
              ].map(({ label, key, placeholder, type, required }) => (
                <div key={key}>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">
                    {label} {required && <span className="text-red-400">*</span>}
                  </label>
                  <input
                    type={type}
                    value={profile[key]}
                    onChange={(e) => setProfile({ ...profile, [key]: e.target.value })}
                    placeholder={placeholder}
                    required={required}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-800 placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300 focus:border-blue-400 transition"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Skills */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 space-y-4">
            <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
              <span className="p-2 bg-purple-100 text-purple-600 rounded-lg">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
              </span>
              <div>
                <h2 className="text-lg font-bold text-slate-800">Skills</h2>
                <p className="text-sm text-slate-400">Press Enter or comma to add a skill.</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 min-h-[40px]">
              {skills.map((skill) => (
                <span
                  key={skill}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-blue-50 to-indigo-50 text-indigo-700 border border-indigo-100 rounded-full text-sm font-medium"
                >
                  {skill}
                  <button
                    type="button"
                    onClick={() => handleRemoveSkill(skill)}
                    className="text-indigo-400 hover:text-red-500 transition-colors"
                  >
                    <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                  </button>
                </span>
              ))}
              <input
                type="text"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={handleAddSkill}
                placeholder={skills.length === 0 ? 'Type a skill and press Enter…' : 'Add more…'}
                className="flex-1 min-w-[180px] px-3 py-1.5 text-sm border border-dashed border-slate-300 rounded-full bg-slate-50 text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-300"
              />
            </div>
          </div>

          {/* Experience & Education */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {[
              {
                key: 'experience_text',
                label: 'Work Experience',
                icon: 'M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z',
                iconBg: 'bg-blue-100 text-blue-600',
                placeholder: 'Describe your work history, roles, responsibilities, and achievements…',
              },
              {
                key: 'education_text',
                label: 'Education',
                icon: 'M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z',
                iconBg: 'bg-emerald-100 text-emerald-600',
                placeholder: 'e.g. B.Tech Computer Science, XYZ University, 2020–2024…',
              },
            ].map(({ key, label, icon, iconBg, placeholder }) => (
              <div key={key} className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
                <div className="flex items-center gap-3 mb-4">
                  <span className={`p-2 rounded-lg ${iconBg}`}>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={icon} />
                    </svg>
                  </span>
                  <h2 className="text-lg font-bold text-slate-800">{label}</h2>
                </div>
                <textarea
                  value={profile[key]}
                  onChange={(e) => setProfile({ ...profile, [key]: e.target.value })}
                  placeholder={placeholder}
                  rows={6}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-300 focus:border-blue-400 transition resize-y"
                />
              </div>
            ))}
          </div>

          {/* Resume Upload */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
            <div className="flex items-center gap-3 mb-5 pb-4 border-b border-slate-100">
              <span className="p-2 bg-indigo-100 text-indigo-600 rounded-lg">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
              </span>
              <div>
                <h2 className="text-lg font-bold text-slate-800">Upload Resume</h2>
                <p className="text-sm text-slate-400">PDF only. We'll auto-extract your experience.</p>
              </div>
            </div>

            <div
              className={`relative w-full rounded-2xl border-2 border-dashed flex flex-col items-center justify-center cursor-pointer p-10 transition-all ${
                isDragging
                  ? 'border-blue-400 bg-blue-50'
                  : resumeFile
                  ? 'border-emerald-300 bg-emerald-50'
                  : 'border-slate-300 bg-slate-50 hover:bg-slate-100 hover:border-slate-400'
              }`}
              onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf"
                className="hidden"
                onChange={handleFileChange}
              />
              {resumeFile ? (
                <div className="flex flex-col items-center text-center">
                  <div className="w-14 h-14 rounded-2xl bg-emerald-100 flex items-center justify-center mb-3">
                    <svg className="w-7 h-7 text-emerald-600" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <p className="font-semibold text-slate-800">{resumeFile.name}</p>
                  <p className="text-sm text-slate-500 mt-1">{(resumeFile.size / 1024).toFixed(1)} KB · PDF</p>
                  <p className="text-xs text-slate-400 mt-2">Click to replace</p>
                </div>
              ) : (
                <div className="flex flex-col items-center text-center">
                  <div className="w-14 h-14 rounded-2xl bg-slate-200 flex items-center justify-center mb-3">
                    <svg className="w-7 h-7 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                        d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                    </svg>
                  </div>
                  <p className="font-semibold text-slate-700">Drag & drop your resume</p>
                  <p className="text-sm text-slate-400 mt-1">or click to browse · PDF only</p>
                </div>
              )}
            </div>

            {resumeFile && (
              <div className="mt-4 flex gap-3 justify-end">
                <button
                  type="button"
                  onClick={() => setResumeFile(null)}
                  className="px-5 py-2 text-sm text-slate-500 hover:text-red-500 border border-slate-200 hover:border-red-200 rounded-full transition-all"
                >
                  Remove
                </button>
                <button
                  type="button"
                  onClick={handleParseResume}
                  disabled={uploading}
                  className={`flex items-center gap-2 px-6 py-2 rounded-full text-sm font-semibold text-white shadow-md transition-all ${
                    uploading
                      ? 'bg-slate-400 cursor-not-allowed'
                      : 'bg-gradient-to-r from-blue-500 to-indigo-600 hover:shadow-lg hover:-translate-y-0.5'
                  }`}
                >
                  {uploading ? (
                    <>
                      <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                      Parsing...
                    </>
                  ) : (
                    <>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                      </svg>
                      Parse & Extract
                    </>
                  )}
                </button>
              </div>
            )}
          </div>

        </form>
      </div>
    </div>
  );
}
