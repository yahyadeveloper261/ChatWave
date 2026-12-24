import { Routes, Route } from "react-router-dom";
import Login from "../pages/Login";
import Register from "../pages/Register";
import ChatLayout from "../pages/ChatLayout";
import ProtectedRoute from "../components/ProtectedRotue";
import Profile from "../pages/Profile";
export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/profile" element={<Profile />} />
      {/* Protected Routes */}
      <Route element={<ProtectedRoute />}>
        <Route path="/chat" element={<ChatLayout />} />
      </Route>
    </Routes>
  );
}