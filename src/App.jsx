import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import CookbookPage from './pages/CookbookPage';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route
            path="/cookbook"
            element={
              <ProtectedRoute>
                <CookbookPage />
              </ProtectedRoute>
            }
          />
          <Route path="/" element={<Navigate to="/cookbook" replace />} />
          <Route path="*" element={<Navigate to="/cookbook" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
