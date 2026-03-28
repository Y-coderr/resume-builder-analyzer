import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './shared/Login';
import ApplicantApp from './Applicant/ApplicantApp';
import HRApp from './HR-Team/HRApp';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/applicant/*" element={<ApplicantApp />} />
        <Route path="/hr/*" element={<HRApp />} />
        <Route path="/" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
