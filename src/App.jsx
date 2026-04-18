import { useEffect, useState } from "react";
import axios from "axios";
import { AnimatePresence } from "framer-motion";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import AuthPage from "./components/AuthPage";
import HomePage from "./components/HomePage";
import CarDetailsPage from "./components/CarDetailsPage";
import BookingsPage from "./components/BookingsPage";
import AdminPage from "./components/AdminPage";

const api = axios.create({
   baseURL: import.meta.env.VITE_API_BASE_URL,
  withCredentials: true
});

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.55 } }
};

const staggerParent = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.08
    }
  }
};

function ProtectedRoute({ user, role, children }) {
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  if (role && user.role !== role) {
    return <Navigate to="/home" replace />;
  }
  return children;
}

export default function App() {
  const [user, setUser] = useState(null);
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [appError, setAppError] = useState("");
  const location = useLocation();

  const refreshCars = () => api.get("/cars").then((response) => setCars(response.data));

  useEffect(() => {
    Promise.all([
      api.get("/cars"),
      api.get("/auth/me").catch(() => ({ data: null }))
    ])
      .then(([carsRes, userRes]) => {
        setCars(carsRes.data);
        setUser(userRes.data);
      })
      .catch((error) => {
        setAppError(error.response?.data?.message || "Unable to load the application right now.");
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="loader-shell">
        <div className="loader" />
      </div>
    );
  }

  if (appError) {
    return (
      <div className="loader-shell">
        <div className="status-card">
          <h2>Backend connection needed</h2>
          <p>{appError}</p>
          <p>Start Spring Boot on `{import.meta.env.VITE_API_BASE_URL}` and reload the page.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<Navigate to={user ? "/home" : "/login"} replace />} />
          <Route path="/login" element={<AuthPage user={user} setUser={setUser} api={api} fadeUp={fadeUp} />} />
          <Route path="/home" element={<ProtectedRoute user={user}><HomePage user={user} cars={cars} api={api} fadeUp={fadeUp} staggerParent={staggerParent} /></ProtectedRoute>} />
          <Route path="/cars/:id" element={<ProtectedRoute user={user}><CarDetailsPage user={user} cars={cars} api={api} fadeUp={fadeUp} /></ProtectedRoute>} />
          <Route path="/bookings" element={<ProtectedRoute user={user}><BookingsPage user={user} api={api} fadeUp={fadeUp} /></ProtectedRoute>} />
          <Route path="/admin" element={<ProtectedRoute user={user} role="ADMIN"><AdminPage user={user} cars={cars} refreshCars={refreshCars} api={api} fadeUp={fadeUp} /></ProtectedRoute>} />
        </Routes>
      </AnimatePresence>
    </div>
  );
}
