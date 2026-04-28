const StatCard = ({ label, value, accent = 'from-slate-900 to-slate-700' }) => (
  <div className="panel overflow-hidden p-6">
    <div className={`h-1 w-20 rounded-full bg-gradient-to-r ${accent}`} />
    <p className="mt-5 text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">{label}</p>
    <p className="mt-3 text-3xl font-semibold text-slate-900">{value}</p>
  </div>
);

export default StatCard;

