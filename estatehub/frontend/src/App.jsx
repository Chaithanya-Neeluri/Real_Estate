// Defines the application's public, buyer, owner, and admin routes and shared layouts.
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import BuyerLayout from "./components/BuyerLayout";
import OwnerLayout from "./components/OwnerLayout";
import OwnerRegister from "./pages/OwnerRegister";
import OwnerLogin from "./pages/OwnerLogin";
import HomePage from "./pages/HomePage";
import OwnerDashboard from "./pages/OwnerDashboard";
import MyProperties from "./pages/MyProperties";
import AddProperty from "./pages/AddProperty";
import EditProperty from "./pages/EditProperty";
import MyEnquiries from "./pages/MyEnquiries";
import OwnerProfile from "./pages/OwnerProfile";
import AdminDashboard from "./pages/AdminDashboard";
import Login from "./pages/Login";
import Register from "./pages/Register";
import BuyerDashboard from "./pages/BuyerDashboard";
import PropertyDetails from "./pages/PropertyDetails";
import BuyerWishlist from "./pages/BuyerWishlist";
import BuyerInspections from "./pages/BuyerInspections";
import BuyerProfile from "./pages/BuyerProfile";
import SellerInspections from "./pages/SellerInspections";

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public buyer routes */}
          <Route element={<BuyerLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/explore" element={<BuyerDashboard />} />
            <Route path="/properties/:id" element={<PropertyDetails />} />

            {/* Protected buyer routes */}
            <Route element={<ProtectedRoute allowedRole="buyer" />}>
              <Route path="/buyer/wishlist" element={<BuyerWishlist />} />
              <Route path="/buyer/inspections" element={<BuyerInspections />} />
              <Route path="/buyer/profile" element={<BuyerProfile />} />
            </Route>
          </Route>

          {/* Shared role-aware login and registration */}
          <Route path="/login" element={<Login defaultRole="buyer" />} />
          <Route path="/register" element={<Register defaultRole="buyer" />} />

          {/* Existing owner routes */}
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
              <Route
                path="/owner/inspections"
                element={<SellerInspections />}
              />
              <Route path="/owner/profile" element={<OwnerProfile />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
