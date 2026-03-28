import React, { useState } from 'react';

export default function ResumeUploader() {
  const [isDragging, setIsDragging] = useState(false);
  const [file, setFile] = useState(null);
  const [parsing, setParsing] = useState(false);

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      setFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      setFile(e.target.files[0]);
    }
  };

  const parseResume = () => {
    if (!file) return;
    setParsing(true);
    // Simulate API call to parse resume
    setTimeout(() => {
      setParsing(false);
      alert('Resume parsed successfully! Skills and Experience have been updated.');
      setFile(null);
    }, 2000);
  };

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-all">
      <h2 className="text-xl font-bold text-slate-800 mb-4 flex items-center">
        <span className="bg-indigo-100 text-indigo-600 p-2 rounded-lg mr-3">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"></path></svg>
        </span>
        Upload & Improve Resume
      </h2>
      
      <div 
        className={`mt-4 w-full h-48 rounded-xl border-2 border-dashed flex flex-col items-center justify-center cursor-pointer transition-colors ${isDragging ? 'border-blue-500 bg-blue-50' : 'border-slate-300 bg-slate-50 hover:bg-slate-100'}`}
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => document.getElementById('fileUpload').click()}
      >
        <input 
          id="fileUpload" 
          type="file" 
          className="hidden" 
          accept=".pdf,.doc,.docx" 
          onChange={handleFileChange}
        />
        
        {file ? (
          <div className="flex flex-col items-center text-center px-4">
            <svg className="w-10 h-10 text-indigo-500 mb-2" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clipRule="evenodd"></path></svg>
            <span className="font-semibold text-slate-700">{file.name}</span>
            <span className="text-sm text-slate-500 mt-1">{(file.size / 1024).toFixed(2)} KB</span>
          </div>
        ) : (
          <div className="flex flex-col items-center text-center px-4">
            <svg className="w-12 h-12 text-slate-400 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 13h6m-3-3v6m5 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
            <p className="font-medium text-slate-600">Drag & drop your resume</p>
            <p className="text-sm text-slate-400 mt-1">Supports PDF, DOCX</p>
          </div>
        )}
      </div>

      {file && (
        <div className="mt-6 flex justify-end">
          <button 
            onClick={parseResume}
            disabled={parsing}
            className={`flex items-center px-6 py-2.5 rounded-full font-medium text-white transition-all shadow-md ${parsing ? 'bg-slate-400 cursor-not-allowed' : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:shadow-lg transform hover:-translate-y-0.5'}`}
          >
            {parsing ? (
              <>
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                Parsing...
              </>
            ) : "Parse & Analyze Result"}
          </button>
        </div>
      )}
    </div>
  );
}
