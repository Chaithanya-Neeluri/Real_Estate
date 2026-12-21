// Lists owner dashboard destinations and exposes responsive sidebar controls.
import { NavLink } from "react-router-dom";
import {
  Building2,
  LayoutDashboard,
  Home,
  PlusCircle,
  MessageSquare,
  CalendarCheck,
  User,
  LogOut,
  X,
} from "lucide-react";

const navItems = [
  { to: "/owner/dashboard", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/owner/properties", label: "My Properties", icon: Home, end: true },
  { to: "/owner/properties/add", label: "Add Property", icon: PlusCircle, end: true },
  { to: "/owner/enquiries", label: "My Enquiries", icon: MessageSquare, end: true },
  {
    to: "/owner/inspections",
    label: "Inspection Requests",
    icon: CalendarCheck,
    end: true,
  },
  { to: "/owner/profile", label: "Profile", icon: User, end: true },
];

function OwnerSidebar({ isOpen, onClose, onLogout }) {
  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 w-60 bg-white text-slate-700 border-r border-slate-200 flex flex-col transition-transform duration-200 lg:static lg:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand header */}
        <div className="h-16 px-5 flex items-center justify-between border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded-lg bg-[#183f32]">
              <Building2 className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-bold text-lg tracking-tight block leading-none text-[#183f32]">
                EstateHub
              </span>
              <span className="text-[11px] text-slate-500">Owner Portal</span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="lg:hidden text-slate-400 hover:text-slate-800"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation links */}
        <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-[#eaf4ed] text-[#183f32]"
                      : "text-slate-600 hover:bg-slate-50 hover:text-[#183f32]"
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Logout button */}
        <div className="p-3 border-t border-slate-100">
          <button
            type="button"
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium text-slate-600 hover:bg-red-50 hover:text-[#b9423d] cursor-pointer"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}

export default OwnerSidebar;
