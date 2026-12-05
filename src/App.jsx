import { lazy } from "react";
import { Route, Routes } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

// Auth
import AuthProvider from "@/components/AuthProvider/AuthProvider";
import { AuthContextProvider } from "@/hooks/useAuth";

// Routes
import Main from "./pages/Main.jsx";
const Profile = lazy(() => import("./pages/Profile.jsx"));
const Calendar = lazy(() => import("./pages/Calendar.jsx"));
const StatsOverview = lazy(() => import("./pages/StatsOverview.jsx"));

function App() {
  return (
    <AuthContextProvider>
      <AuthProvider>
        <>
          <Routes>
            <Route path="/Inforgiy_Web/" element={<Main />} />
            <Route path="/Inforgiy_Web/profile" element={<Profile />} />
            <Route path="/Inforgiy_Web/calendar" element={<Calendar />} />
            <Route path="/Inforgiy_Web/stats/overview" element={<StatsOverview />} />
          </Routes>

          <ToastContainer
            position="bottom-center"
            newestOnTop
            closeOnClick
            pauseOnFocusLoss={false}
            draggable={false}
            theme={window.Telegram.WebApp.colorScheme}
            limit={4}
          />
        </>
      </AuthProvider>
    </AuthContextProvider>
  );
}

export default App;
