import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import useAuthStore from "./store/authStore";
import { Toaster } from "react-hot-toast";
import Layout from "./components/Layout";

// Temporary placeholders while we build out the pages
const LoginScreen = React.lazy(() => import("./pages/Login"));
const DashboardScreen = React.lazy(() => import("./pages/Dashboard"));
const ChatScreen = React.lazy(() => import("./pages/Chat"));
const ProgressScreen = React.lazy(() => import("./pages/Progress"));
const ProfileSetupScreen = React.lazy(() => import("./pages/ProfileSetup"));
const SettingsScreen = React.lazy(() => import("./pages/Settings"));
const WorkoutHistoryScreen = React.lazy(() => import("./pages/WorkoutHistory"));

function App() {
  const token = useAuthStore(state => state.token);

  return (
    <BrowserRouter>
      <Toaster position="top-center" toastOptions={{ style: { background: '#0F1623', color: '#F1F5F9', border: '1px solid rgba(255,255,255,0.06)' } }} />
      <React.Suspense fallback={<div className="h-screen flex items-center justify-center bg-darkBg text-primaryAccent tracking-widest font-semibold text-lg">Loading...</div>}>
        <Routes>
          {/* Public Route */}
          <Route path="/login" element={!token ? <LoginScreen /> : <Navigate to="/" />} />
          
          {/* Protected Routes inside Layout */}
          {token ? (
            <Route element={<Layout />}>
              <Route path="/" element={<DashboardScreen />} />
              <Route path="/onboarding" element={<ProfileSetupScreen />} />
              <Route path="/coach" element={<ChatScreen />} />
              <Route path="/progress" element={<ProgressScreen />} />
              <Route path="/history" element={<WorkoutHistoryScreen />} />
              <Route path="/settings" element={<SettingsScreen />} />
            </Route>
          ) : (
             <Route path="*" element={<Navigate to="/login" />} />
          )}

          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </React.Suspense>
    </BrowserRouter>
  );
}

export default App;