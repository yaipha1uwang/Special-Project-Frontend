export default function StatsCard({
  title,
  value,
  icon: Icon,
  color = "#8B70F6",
  trend,
}) {
  return (
    <div className="bg-white dark:bg-[#1E1E1E] rounded-3xl p-6 border border-[#E0E0E0] dark:border-[#404040]">
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <p className="text-sm text-[#6F6E6B] dark:text-[#B0B0B0] mb-1">
            {title}
          </p>
          <p className="text-3xl font-bold text-[#0D0D0D] dark:text-white">
            {value}
          </p>
        </div>
        {Icon && (
          <div
            className="w-12 h-12 rounded-2xl flex items-center justify-center"
            style={{ backgroundColor: color + "20" }}
          >
            <Icon size={24} style={{ color }} />
          </div>
        )}
      </div>
      {trend && (
        <div className="flex items-center gap-2">
          <span
            className={`text-sm font-medium ${trend > 0 ? "text-green-600" : "text-red-600"}`}
          >
            {trend > 0 ? "+" : ""}
            {trend}%
          </span>
          <span className="text-xs text-[#6F6E6B] dark:text-[#B0B0B0]">
            from last week
          </span>
        </div>
      )}
    </div>
  );
}
