// Provides buyer navigation, account actions, and responsive menu behavior.
import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  Building2,
  Heart,
  CalendarCheck,
  User,
  LogOut,
  Menu,
  X,
  Search,
  ChevronDown,
  LayoutDashboard,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

function BuyerNavbar() {
  const { user, buyer, owner, wishlistCount, logoutUser } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = async () => {
    setMenuOpen(false);
    setMobileOpen(false);
    await logoutUser();
    navigate("/login", { replace: true });
  };

  const navLinkClass = ({ isActive }) =>
    `inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
      isActive
        ? "bg-[#eaf4ed] text-[#183f32]"
        : "text-slate-600 hover:text-[#183f32] hover:bg-slate-100"
    }`;

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-2.5 shrink-0">
          <div className="p-2 rounded-lg bg-[#183f32] text-white">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <span className="text-lg font-bold text-[#183f32] leading-none block">
              EstateHub
            </span>
            <span className="text-[11px] text-slate-500">Property Marketplace</span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-1">
          <NavLink to="/explore" className={navLinkClass}>
            <Search className="w-4 h-4" />
            Explore
          </NavLink>

          <NavLink to="/buyer/wishlist" className={navLinkClass}>
            <Heart className="w-4 h-4" />
            <span>Wishlist</span>
            {buyer && wishlistCount > 0 && (
              <span className="ml-0.5 px-1.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#37805d] text-white">
                {wishlistCount}
              </span>
            )}
          </NavLink>

          <NavLink to="/buyer/inspections" className={navLinkClass}>
            <CalendarCheck className="w-4 h-4" />
            My Inspections
          </NavLink>
        </nav>

        {/* Desktop Right Actions / Profile Menu */}
        <div className="hidden md:flex items-center gap-3">
          {!user ? (
            <>
              <Link
                to="/login"
                className="px-4 py-2 rounded-lg border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="px-4 py-2 rounded-lg bg-[#183f32] text-white text-sm font-semibold hover:bg-[#245b45]"
              >
                Register
              </Link>
            </>
          ) : owner ? (
            <div className="flex items-center gap-2">
              <Link
                to="/owner/dashboard"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1d5b41] text-white text-xs font-semibold hover:bg-[#287653]"
              >
                <LayoutDashboard className="w-4 h-4" />
                Owner Portal
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="px-3 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-50 cursor-pointer"
              >
                Logout
              </button>
            </div>
          ) : (
            <div className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer"
              >
                <div className="w-7 h-7 rounded-full bg-[#183f32] text-white flex items-center justify-center text-xs font-semibold">
                  {buyer?.name ? buyer.name.charAt(0).toUpperCase() : <User className="w-4 h-4" />}
                </div>
                <span className="text-sm font-medium text-slate-700 max-w-32 truncate">
                  {buyer?.name || "Buyer"}
                </span>
                <ChevronDown className="w-4 h-4 text-slate-400" />
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl border border-slate-200 shadow-lg py-2 z-40">
                  <div className="px-4 py-2 border-b border-slate-100">
                    <p className="text-sm font-semibold text-slate-900 truncate">
                      {buyer?.name}
                    </p>
                    <p className="text-xs text-slate-500 truncate">{buyer?.email}</p>
                  </div>
                  <Link
                    to="/buyer/profile"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                  >
                    <User className="w-4 h-4 text-slate-400" />
                    My Profile
                  </Link>
                  <Link
                    to="/buyer/wishlist"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                  >
                    <Heart className="w-4 h-4 text-slate-400" />
                    Wishlist ({wishlistCount})
                  </Link>
                  <Link
                    to="/buyer/inspections"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                  >
                    <CalendarCheck className="w-4 h-4 text-slate-400" />
                    My Inspection Requests
                  </Link>
                  <div className="my-1 border-t border-slate-100" />
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2 px-4 py-2 text-sm text-[#DC2626] hover:bg-red-50 cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    Logout
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="md:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-2">
          <NavLink
            to="/explore"
            onClick={() => setMobileOpen(false)}
            className={navLinkClass}
          >
            <Search className="w-4 h-4" />
            Explore Properties
          </NavLink>
          <NavLink
            to="/buyer/wishlist"
            onClick={() => setMobileOpen(false)}
            className={navLinkClass}
          >
            <Heart className="w-4 h-4" />
            Wishlist {buyer && wishlistCount > 0 ? `(${wishlistCount})` : ""}
          </NavLink>
          <NavLink
            to="/buyer/inspections"
            onClick={() => setMobileOpen(false)}
            className={navLinkClass}
          >
            <CalendarCheck className="w-4 h-4" />
            My Inspections
          </NavLink>

          <div className="pt-2 border-t border-slate-100 flex flex-col gap-2">
            {!user ? (
              <div className="flex gap-2">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center py-2 rounded-lg border border-slate-300 text-sm font-medium text-slate-700"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center py-2 rounded-lg bg-[#183f32] text-white text-sm font-semibold"
                >
                  Register
                </Link>
              </div>
            ) : owner ? (
              <Link
                to="/owner/dashboard"
                onClick={() => setMobileOpen(false)}
                className="w-full text-center py-2 rounded-lg bg-[#1d5b41] text-white text-sm font-semibold"
              >
                Go to Owner Portal
              </Link>
            ) : (
              <>
                <Link
                  to="/buyer/profile"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  <User className="w-4 h-4" />
                  Profile ({buyer?.name})
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-[#DC2626] hover:bg-red-50 cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

export default BuyerNavbar;
