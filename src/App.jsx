import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Sidebar } from './components/Sidebar';
import { TopHeader } from './components/TopHeader';
import { InterviewPage } from './pages/InterviewPage';
import { ReportPage } from './pages/ReportPage';

export default function App() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <BrowserRouter>
      <div className="bg-background text-on-background min-h-screen flex overflow-hidden">
        {/* Sidebar Navigation */}
        <Sidebar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />

        {/* Main Content Area */}
        <main className="flex-1 md:ml-64 relative flex flex-col h-screen overflow-y-auto">
          <TopHeader setMobileOpen={setMobileOpen} />

          <div className="flex-1">
            <Routes>
              <Route path="/interview" element={<InterviewPage />} />
              <Route path="/report/:id" element={<ReportPage />} />
              <Route path="/" element={<Navigate to="/interview" replace />} />
              <Route path="*" element={<Navigate to="/interview" replace />} />
            </Routes>
          </div>
        </main>
      </div>
    </BrowserRouter>
  );
}
