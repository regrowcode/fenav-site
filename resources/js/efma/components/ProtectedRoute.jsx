import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, requireStaff = false }) {
    const { user, isStaff, loading } = useAuth();
    const location = useLocation();

    if (loading) {
        return (
            <div className="min-h-[60vh] flex items-center justify-center text-zinc-400 text-sm">
                Verificando sesión EFMA...
            </div>
        );
    }

    if (!user) {
        return <Navigate to="/login" state={{ from: location.pathname }} replace />;
    }

    if (requireStaff && !isStaff) {
        return <Navigate to="/mi-aprendizaje" replace />;
    }

    return children;
}
