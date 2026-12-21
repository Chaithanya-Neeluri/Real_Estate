// Arranges owner pages within the sidebar, page header, and account navigation shell.
import { useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import OwnerSidebar from "./OwnerSidebar";
import OwnerNavbar from "./OwnerNavbar";

const getPageTitle = (pathname) => {
  if (pathname === "/owner/dashboard") return "Dashboard";
  if (pathname === "/owner/properties") return "My Properties";
  if (pathname === "/owner/properties/add") return "Add Property";
  if (pathname.startsWith("/owner/properties/edit/")) return "Edit Property";
  if (pathname === "/owner/enquiries") return "My Enquiries";
  if (pathname === "/owner/inspections") return "Inspection Requests";
  if (pathname === "/owner/profile") return "Owner Profile";
  return "Owner Portal";
};

function OwnerLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { owner, logoutOwner } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const pageTitle = getPageTitle(location.pathname);

  const handleLogout = async () => {
    await logoutOwner();
    navigate("/owner/login", { replace: true });
  };

  return (
    <div className="min-h-screen bg-white flex">
      <OwnerSidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onLogout={handleLogout}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <OwnerNavbar
          pageTitle={pageTitle}
          owner={owner}
          onMenuClick={() => setSidebarOpen(true)}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default OwnerLayout;
