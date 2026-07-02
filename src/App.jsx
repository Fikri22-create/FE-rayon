import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './routes/ProtectedRoute.jsx';
import LandingPage from './pages/LandingPage.jsx';
import HomePage from './pages/Landing/HomePage.jsx';
import AboutPage from './pages/Landing/AboutPage.jsx';
import StructurePage from './pages/Landing/StructurePage.jsx';
import GalleryPage from './pages/Landing/GalleryPage.jsx';
import Login from './pages/Login.jsx';
import LandingLayout from './layouts/LandingLayout.jsx';
import PublicDirectory from './pages/Landing/PublicDirectory.jsx';

import DashboardLayout from './layouts/DashboardLayout.jsx';
import DashboardDispatcher from './pages/Dashboard/DashboardDispatcher.jsx';
import UserManagement from './pages/Users/UserManagement.jsx';
import MasterData from './pages/Master/MasterData.jsx';
import GuidancePanel from './pages/Guidance/GuidancePanel.jsx';
import DutyPanel from './pages/Duty/DutyPanel.jsx';
import DutyHistory from './pages/Duty/DutyHistory.jsx';
import ActivityPanel from './pages/Activities/ActivityPanel.jsx';
import PortfolioPanel from './pages/Portfolios/PortfolioPanel.jsx';
import ConsultationPanel from './pages/Consultations/ConsultationPanel.jsx';
import TracerPanel from './pages/Tracer/TracerPanel.jsx';
import AnnouncementPanel from './pages/Announcements/AnnouncementPanel.jsx';
import ProfilePanel from './pages/Profile/ProfilePanel.jsx';
import RayonProfile from './pages/Profile/RayonProfile.jsx';
import RayonGallery from './pages/Gallery/RayonGallery.jsx';
import CmsPanel from './pages/CMS/CmsPanel.jsx';
import DirectoryPanel from './pages/Directory/DirectoryPanel.jsx';

import PublicPortfolio from './pages/PublicPortfolio.jsx';

function App() {
  return (
    <Routes>
      {}
      <Route element={<LandingLayout />}>
        <Route path="/" element={<LandingPage />} />
        <Route path="/home" element={<HomePage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/structure" element={<StructurePage />} />
        <Route path="/landing-gallery" element={<GalleryPage />} />
        <Route path="/public-directory" element={<PublicDirectory />} />
      </Route>
      
      <Route path="/login" element={<Login />} />
      <Route path="/portfolio/:id" element={<PublicPortfolio />} />

      {}
      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route path="/dashboard" element={<DashboardDispatcher />} />
          <Route path="/profile" element={<ProfilePanel />} />
          <Route path="/rayon-profile" element={<RayonProfile />} />
          <Route path="/gallery" element={<RayonGallery />} />
          <Route path="/announcements" element={<AnnouncementPanel />} />
          
          {}
          <Route element={<ProtectedRoute allowedRoles={['Pembimbing Rayon']} />}>
            <Route path="/users" element={<UserManagement />} />
            <Route path="/master" element={<MasterData />} />
            <Route path="/cms" element={<CmsPanel />} />
          </Route>

          {}
          <Route path="/guidance" element={<GuidancePanel />} />
          <Route path="/duty" element={<DutyPanel />} />
          <Route path="/duty/history" element={<DutyHistory />} />
          <Route path="/activities" element={<ActivityPanel />} />
          <Route path="/portfolios" element={<PortfolioPanel />} />
          <Route path="/directory" element={<DirectoryPanel />} />
          <Route path="/consultations" element={<ConsultationPanel />} />
          <Route path="/tracers" element={<TracerPanel />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
