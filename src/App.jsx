import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import AuthContext from './features/auth/AuthContext';
import AdminDashboardPage from './pages/AdminDashboardPage';

const mockUser = {
  id: 'mock-admin',
  name: 'Admin Demo',
  email: 'admin@demo.com',
  role: 'ADMIN',
  isMainAdmin: true
};

export default function App() {
  return (
    <AuthContext.Provider value={{ user: mockUser, logout: () => {} }}>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<AdminDashboardPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthContext.Provider>
  );
}
