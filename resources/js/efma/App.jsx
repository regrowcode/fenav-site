import React, { useCallback, useEffect, useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { fetchCatalog } from './lib/api';
import { FALLBACK_SCHOOLS, FALLBACK_COURSES } from './lib/curriculumFallback';
import CampusLayout from './components/CampusLayout';
import ProtectedRoute from './components/ProtectedRoute';
import CatalogPage from './pages/CatalogPage';
import CourseDetailPage from './pages/CourseDetailPage';
import ClassroomPage from './pages/ClassroomPage';
import DashboardPage from './pages/DashboardPage';
import AuthPage from './pages/AuthPage';
import ApplicationPage from './pages/ApplicationPage';
import MentorAdminPage from './pages/MentorAdminPage';
import CertificateVerifyPage from './pages/CertificateVerifyPage';
import ChurchPortalPage from './pages/ChurchPortalPage';
import PracticalWorkPage from './pages/PracticalWorkPage';
import ContributionsPage from './pages/ContributionsPage';
import QuizPage from './pages/QuizPage';

export default function App() {
    const [schools, setSchools] = useState(FALLBACK_SCHOOLS);
    const [courses, setCourses] = useState(FALLBACK_COURSES);

    const loadCatalog = useCallback(async () => {
        try {
            const data = await fetchCatalog();
            setSchools(data.schools);
            setCourses(data.courses);
        } catch {
            // Mantener catálogo de respaldo
        }
    }, []);

    useEffect(() => {
        loadCatalog();
    }, [loadCatalog]);

    return (
        <ThemeProvider>
            <AuthProvider>
                <CampusLayout>
                    <Routes>
                        <Route path="/" element={<CatalogPage schools={schools} courses={courses} />} />
                        <Route
                            path="/curso/:courseSlug"
                            element={<CourseDetailPage schools={schools} courses={courses} />}
                        />
                        <Route
                            path="/aula/:courseSlug/:lessonSlug"
                            element={<ClassroomPage schools={schools} courses={courses} />}
                        />
                        <Route
                            path="/examen/:courseSlug"
                            element={
                                <ProtectedRoute>
                                    <QuizPage schools={schools} courses={courses} />
                                </ProtectedRoute>
                            }
                        />
                        <Route path="/login" element={<AuthPage mode="login" />} />
                        <Route path="/registro" element={<AuthPage mode="register" />} />
                        <Route path="/postulacion" element={<ApplicationPage schools={schools} />} />
                        <Route path="/certificados" element={<CertificateVerifyPage />} />
                        <Route path="/certificados/:code" element={<CertificateVerifyPage />} />

                        <Route
                            path="/mi-aprendizaje"
                            element={
                                <ProtectedRoute>
                                    <DashboardPage schools={schools} courses={courses} />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/iglesia"
                            element={
                                <ProtectedRoute>
                                    <ChurchPortalPage />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/practicas"
                            element={
                                <ProtectedRoute>
                                    <PracticalWorkPage courses={courses} />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/aportes"
                            element={
                                <ProtectedRoute>
                                    <ContributionsPage />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/admin"
                            element={
                                <ProtectedRoute requireStaff>
                                    <MentorAdminPage
                                        schools={schools}
                                        courses={courses}
                                        onCatalogUpdated={loadCatalog}
                                    />
                                </ProtectedRoute>
                            }
                        />

                        <Route path="*" element={<Navigate to="/" replace />} />
                    </Routes>
                </CampusLayout>
            </AuthProvider>
        </ThemeProvider>
    );
}
