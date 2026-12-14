import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import OwnerLayout from "./components/OwnerLayout";
import OwnerRegister from "./pages/OwnerRegister";
import OwnerLogin from "./pages/OwnerLogin";
import OwnerDashboard from "./pages/OwnerDashboard";
import MyProperties from "./pages/MyProperties";
import AddProperty from "./pages/AddProperty";
import EditProperty from "./pages/EditProperty";
import MyEnquiries from "./pages/MyEnquiries";
import OwnerProfile from "./pages/OwnerProfile";
import AdminDashboard from "./pages/AdminDashboard";

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Owner Routes */}
          <Route path="/owner/register" element={<OwnerRegister />} />
          <Route path="/owner/login" element={<OwnerLogin />} />

          {/* Simple Admin Review Route */}
          <Route path="/admin" element={<AdminDashboard />} />

          {/* Protected Owner Routes with Shared Dashboard Layout */}
          <Route element={<ProtectedRoute />}>
            <Route element={<OwnerLayout />}>
              <Route path="/owner/dashboard" element={<OwnerDashboard />} />
              <Route path="/owner/properties" element={<MyProperties />} />
              <Route path="/owner/properties/add" element={<AddProperty />} />
              <Route path="/owner/properties/edit/:id" element={<EditProperty />} />
              <Route path="/owner/enquiries" element={<MyEnquiries />} />
              <Route path="/owner/profile" element={<OwnerProfile />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/owner/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
