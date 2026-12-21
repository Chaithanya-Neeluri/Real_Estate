// Renders the owner dashboard header with profile access and mobile menu control.
import { useState } from "react";
import { Link } from "react-router-dom";
import { Bell, Menu, User } from "lucide-react";

function OwnerNavbar({ pageTitle, owner, onMenuClick }) {
  const [showNotifications, setShowNotifications] = useState(false);

  return (
    <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-20">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div>
          <p className="hidden text-[10px] font-medium uppercase tracking-[0.16em] text-slate-400 sm:block">
            Owner workspace / {pageTitle}
          </p>
          <h1 className="text-base sm:text-lg font-semibold text-[#183f32]">{pageTitle}</h1>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {/* Notification shortcut */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setShowNotifications((prev) => !prev)}
            className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
            aria-label="View quick notifications"
          >
            <Bell className="w-5 h-5" />
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-64 bg-white rounded-xl border border-slate-200 shadow-lg p-3 z-30">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                Quick Links
              </p>
              <div className="space-y-1 text-sm">
                <Link
                  to="/owner/properties"
                  onClick={() => setShowNotifications(false)}
                  className="block px-2.5 py-1.5 rounded-md text-slate-700 hover:bg-slate-100"
                >
                  Check Property Approvals
                </Link>
                <Link
                  to="/owner/enquiries"
                  onClick={() => setShowNotifications(false)}
                  className="block px-2.5 py-1.5 rounded-md text-slate-700 hover:bg-slate-100"
                >
                  View Customer Enquiries
                </Link>
                <Link
                  to="/owner/inspections"
                  onClick={() => setShowNotifications(false)}
                  className="block px-2.5 py-1.5 rounded-md text-slate-700 hover:bg-slate-100"
                >
                  View Inspection Requests
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Owner profile link */}
        <Link
          to="/owner/profile"
          className="flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50"
        >
          <div className="w-7 h-7 rounded-full bg-[#183f32] text-white flex items-center justify-center text-xs font-semibold">
            {owner?.name ? owner.name.charAt(0).toUpperCase() : <User className="w-4 h-4" />}
          </div>
          <span className="hidden sm:inline text-sm font-medium text-slate-700">
            {owner?.name || "Owner"}
          </span>
        </Link>
      </div>
    </header>
  );
}

export default OwnerNavbar;
