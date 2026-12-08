import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { AppShell } from './components/layout/AppShell';
import { HomePage } from './pages/HomePage';
import { SignInPage } from './pages/SignInPage';
import { SignUpPage } from './pages/SignUpPage';
import { UnauthorizedPage } from './pages/UnauthorizedPage';
import { DashboardPage } from './pages/DashboardPage';
import { CoursesPage } from './pages/CoursesPage';
import { MaterialsPage } from './pages/MaterialsPage';
import { KaiChatPage } from './pages/KaiChatPage';
import { GenerateQuestionsPage } from './pages/GenerateQuestionsPage';
import { ReviewQuestionsPage } from './pages/ReviewQuestionsPage';
import { QuestionBankPage } from './pages/QuestionBankPage';
import { PatternsPage } from './pages/PatternsPage';
import { GeneratePaperPage } from './pages/GeneratePaperPage';
import { PapersPage } from './pages/PapersPage';
import { PaperDetailsPage } from './pages/PaperDetailsPage';
import { UsersPage } from './pages/UsersPage';
import type { Role } from './types';

function ProtectedRoute({
  children,
  roles
}: {
  children: React.ReactNode;
  roles?: Role[];
}) {
  const { user, loading } = useAuth();
  if (loading) {
    return <div style={{ padding: 40, textAlign: 'center' }}>Loading workspace…</div>;
  }
  if (!user) {
    return <Navigate to="/sign-in" replace />;
  }
  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />;
  }
  return <AppShell>{children}</AppShell>;
}

export function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/sign-in" element={<SignInPage />} />
            <Route path="/sign-up" element={<SignUpPage />} />
            <Route path="/unauthorized" element={<UnauthorizedPage />} />

            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <DashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/courses"
              element={
                <ProtectedRoute>
                  <CoursesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/materials"
              element={
                <ProtectedRoute>
                  <MaterialsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/kai"
              element={
                <ProtectedRoute>
                  <KaiChatPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/questions/generate"
              element={
                <ProtectedRoute>
                  <GenerateQuestionsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/questions/review"
              element={
                <ProtectedRoute roles={['CC', 'MC', 'PC', 'ADMIN']}>
                  <ReviewQuestionsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/questions/bank"
              element={
                <ProtectedRoute>
                  <QuestionBankPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/patterns"
              element={
                <ProtectedRoute>
                  <PatternsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/papers/generate"
              element={
                <ProtectedRoute>
                  <GeneratePaperPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/papers"
              element={
                <ProtectedRoute>
                  <PapersPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/papers/:id"
              element={
                <ProtectedRoute>
                  <PaperDetailsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/users"
              element={
                <ProtectedRoute roles={['ADMIN']}>
                  <UsersPage />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </BrowserRouter>
      </ToastProvider>
    </AuthProvider>
  );
}
