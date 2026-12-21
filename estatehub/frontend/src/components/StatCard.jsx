// Displays one labeled dashboard metric with its matching icon and accent color.
function StatCard({ title, value, icon: Icon, color = "primary" }) {
  const colorStyles = {
    primary: "bg-[#eaf4ed] text-[#183f32]",
    blue: "bg-[#edf4f0] text-[#37805d]",
    success: "bg-green-50 text-[#25825b]",
    warning: "bg-amber-50 text-[#d99a31]",
    error: "bg-red-50 text-[#c94f4a]",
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
