import React from 'react';
import { Navigate } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';

const ProtectedRoute = ({ children }) => {
    const token = localStorage.getItem('access');

    if (!token) {
        return <Navigate to="/login" replace />;
    }

    try {
        const decoded = jwtDecode(token);
        const currentTime = Date.now() / 1000;
        if (decoded.exp < currentTime) {
            localStorage.removeItem('access');
            localStorage.removeItem('refresh');
            return <Navigate to="/login" replace />;
        }
    } catch (error) {
        localStorage.removeItem('access');
        return <Navigate to="/login" replace />;
    }

    return children;
};

export default ProtectedRoute;
