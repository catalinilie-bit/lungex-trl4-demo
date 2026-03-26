import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import WSIViewer from './modules/M1_WSIViewer';
import TranscriptomicDashboard from './modules/M2_TranscriptomicDashboard';
import AIPrediction from './modules/M3_AIPrediction';
import ClinicalReport from './modules/M4_ClinicalReport';
import AdminDashboard from './modules/M5_AdminDashboard';

export default function App() {
  return (
    <HashRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/wsi" element={<WSIViewer />} />
          <Route path="/transcriptomic" element={<TranscriptomicDashboard />} />
          <Route path="/prediction" element={<AIPrediction />} />
          <Route path="/report" element={<ClinicalReport />} />
          <Route path="/dashboard" element={<AdminDashboard />} />
        </Routes>
      </Layout>
    </HashRouter>
  );
}
