function StatCard({ title, value, icon: Icon, color = "primary" }) {
  const colorStyles = {
    primary: "bg-slate-100 text-[#172554]",
    blue: "bg-blue-50 text-[#2563EB]",
    success: "bg-green-50 text-[#16A34A]",
    warning: "bg-amber-50 text-[#F59E0B]",
    error: "bg-red-50 text-[#DC2626]",
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex items-center justify-between gap-4">
      <div>
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <p className="text-2xl font-bold text-slate-900 mt-1">{value}</p>
      </div>
      {Icon && (
        <div
          className={`w-11 h-11 rounded-lg flex items-center justify-center shrink-0 ${
            colorStyles[color] || colorStyles.primary
          }`}
        >
          <Icon className="w-5 h-5" />
        </div>
      )}
    </div>
  );
}

export default StatCard;
