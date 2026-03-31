import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, Filler } from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';
import { ArrowDownTrayIcon } from '@heroicons/react/24/outline';
import api from '../../utils/api';
import { formatKES, formatDate } from '../../utils/format';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, Filler);

const baseOptions = {
  responsive: true, maintainAspectRatio: false,
  plugins: { legend: { display: false }, tooltip: { backgroundColor: '#0e0e0e', titleColor: '#a8a8a8', bodyColor: '#fff', borderColor: '#383838', borderWidth: 1, padding: 12, cornerRadius: 10 } },
  scales: { x: { grid: { display: false }, ticks: { color: '#787878', font: { size: 11 } } }, y: { grid: { color: '#f0f0f0' }, ticks: { color: '#787878', font: { size: 11 }, callback: (v) => `KES ${(v / 1000).toFixed(0)}k` } } }
};

export default function AdminReports() {
  const [report, setReport] = useState([]);
  const [productAnalytics, setProductAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [groupBy, setGroupBy] = useState('day');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });

  const fetchReport = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ group_by: groupBy });
      if (dateRange.start) params.set('start_date', dateRange.start);
      if (dateRange.end) params.set('end_date', dateRange.end);
      const [salesRes, analyticsRes] = await Promise.all([
        api.get(`/admin/sales-report?${params}`),
        api.get('/admin/product-analytics'),
      ]);
      setReport(salesRes.data.data || []);
      setProductAnalytics(analyticsRes.data.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchReport(); }, [groupBy]);

  const exportCSV = () => {
    const headers = ['Period', 'Orders', 'Revenue (KES)', 'Avg Order Value', 'Items Sold'];
    const rows = report.map(r => [r.period, r.total_orders, r.total_revenue, r.avg_order_value, r.total_items_sold]);
    const csv = [headers, ...rows].map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `shopease-report-${Date.now()}.csv`; a.click();
    URL.revokeObjectURL(url);
  };

  const summaryTotals = report.reduce((acc, r) => ({
    orders: acc.orders + (parseInt(r.total_orders) || 0),
    revenue: acc.revenue + (parseFloat(r.total_revenue) || 0),
    items: acc.items + (parseInt(r.total_items_sold) || 0),
  }), { orders: 0, revenue: 0, items: 0 });

  const revenueChartData = {
    labels: report.map(r => r.period?.length > 10 ? r.period.slice(5) : r.period),
    datasets: [{ label: 'Revenue', data: report.map(r => parseFloat(r.total_revenue) || 0), borderColor: 'rgb(249,115,22)', backgroundColor: 'rgba(249,115,22,0.1)', borderWidth: 2.5, tension: 0.4, fill: true, pointRadius: 3, pointBackgroundColor: 'rgb(249,115,22)', pointBorderColor: '#fff', pointBorderWidth: 2 }]
  };

  const ordersChartData = {
    labels: report.map(r => r.period?.length > 10 ? r.period.slice(5) : r.period),
    datasets: [{ label: 'Orders', data: report.map(r => parseInt(r.total_orders) || 0), backgroundColor: '#0e0e0e', borderRadius: 5, borderSkipped: false }]
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="font-display text-2xl font-bold text-dark-900">Sales Reports</h1><p className="text-dark-400 text-sm">Detailed analytics and performance metrics</p></div>
        <button onClick={exportCSV} className="btn-outline text-sm flex items-center gap-2 py-2"><ArrowDownTrayIcon className="w-4 h-4" /> Export CSV</button>
      </div>

      {/* Filters */}
      <div className="card p-4 flex flex-wrap gap-4 items-center">
        <div className="flex items-center gap-2">
          <label className="text-sm font-semibold text-dark-700">Group by:</label>
          {['day','week','month','year'].map(g => (
            <button key={g} onClick={() => setGroupBy(g)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors capitalize ${groupBy === g ? 'bg-dark-900 text-white' : 'bg-dark-100 text-dark-600 hover:bg-dark-200'}`}>
              {g}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 ml-auto">
          <input type="date" value={dateRange.start} onChange={e => setDateRange(d => ({ ...d, start: e.target.value }))} className="input text-sm py-1.5 w-auto" />
          <span className="text-dark-400 text-sm">to</span>
          <input type="date" value={dateRange.end} onChange={e => setDateRange(d => ({ ...d, end: e.target.value }))} className="input text-sm py-1.5 w-auto" />
          <button onClick={fetchReport} className="btn-primary text-sm py-2 px-4">Apply</button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-5">
        {[
          { label: 'Total Revenue', value: formatKES(summaryTotals.revenue), sub: `${report.length} periods` },
          { label: 'Total Orders', value: summaryTotals.orders.toLocaleString(), sub: `Avg ${formatKES(summaryTotals.revenue / (summaryTotals.orders || 1))} per order` },
          { label: 'Items Sold', value: summaryTotals.items.toLocaleString(), sub: `Avg ${(summaryTotals.items / (summaryTotals.orders || 1)).toFixed(1)} items/order` },
        ].map((stat, i) => (
          <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="stat-card">
            <p className="text-2xl font-bold text-dark-900 mb-1">{loading ? '—' : stat.value}</p>
            <p className="text-sm font-semibold text-dark-700">{stat.label}</p>
            <p className="text-xs text-dark-400 mt-0.5">{stat.sub}</p>
          </motion.div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-5">
        <div className="card p-5"><h3 className="font-bold text-dark-900 mb-4">Revenue Over Time</h3><div className="h-64">{loading ? <div className="h-full skeleton rounded-xl" /> : <Line data={revenueChartData} options={baseOptions} />}</div></div>
        <div className="card p-5"><h3 className="font-bold text-dark-900 mb-4">Orders Over Time</h3><div className="h-64">{loading ? <div className="h-full skeleton rounded-xl" /> : <Bar data={ordersChartData} options={{ ...baseOptions, scales: { ...baseOptions.scales, y: { ...baseOptions.scales.y, ticks: { color: '#787878', font: { size: 11 } } } } }} />}</div></div>
      </div>

      {/* Data Table */}
      <div className="card p-5">
        <h3 className="font-bold text-dark-900 mb-5">Detailed Report</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-dark-100">
                {['Period', 'Orders', 'Revenue', 'Avg Order Value', 'Items Sold'].map(h => (
                  <th key={h} className="text-left py-3 px-4 text-xs font-bold text-dark-400 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-dark-50">
              {loading ? [...Array(5)].map((_, i) => (
                <tr key={i}><td colSpan={5} className="py-3 px-4"><div className="h-4 skeleton rounded" /></td></tr>
              )) : report.map((row, i) => (
                <tr key={i} className="hover:bg-dark-50/50 transition-colors">
                  <td className="py-3 px-4 font-mono text-sm font-semibold text-dark-700">{row.period}</td>
                  <td className="py-3 px-4 font-semibold text-dark-900">{row.total_orders}</td>
                  <td className="py-3 px-4 font-bold text-dark-900">{formatKES(row.total_revenue)}</td>
                  <td className="py-3 px-4 text-dark-600">{formatKES(row.avg_order_value)}</td>
                  <td className="py-3 px-4 text-dark-600">{row.total_items_sold}</td>
                </tr>
              ))}
            </tbody>
            {!loading && report.length > 0 && (
              <tfoot className="border-t-2 border-dark-200">
                <tr className="bg-dark-50">
                  <td className="py-3 px-4 font-bold text-dark-900">TOTAL</td>
                  <td className="py-3 px-4 font-bold text-dark-900">{summaryTotals.orders}</td>
                  <td className="py-3 px-4 font-bold text-dark-900">{formatKES(summaryTotals.revenue)}</td>
                  <td className="py-3 px-4 font-bold text-dark-600">{formatKES(summaryTotals.revenue / (summaryTotals.orders || 1))}</td>
                  <td className="py-3 px-4 font-bold text-dark-600">{summaryTotals.items}</td>
                </tr>
              </tfoot>
            )}
          </table>
          {!loading && report.length === 0 && (
            <div className="text-center py-16 text-dark-400"><p className="font-medium">No data for selected period</p></div>
          )}
        </div>
      </div>

      {/* Category Analytics */}
      {productAnalytics?.category_stats && (
        <div className="card p-5">
          <h3 className="font-bold text-dark-900 mb-5">Category Performance</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {productAnalytics.category_stats.map(cat => (
              <div key={cat.slug} className="bg-dark-50 rounded-xl p-4">
                <p className="font-semibold text-dark-900 text-sm">{cat.name}</p>
                <p className="text-2xl font-bold text-dark-900 mt-2">{cat.product_count}</p>
                <p className="text-xs text-dark-400">products</p>
                <p className="text-sm font-semibold text-primary-600 mt-1">{cat.total_sold || 0} sold</p>
                <p className="text-xs text-dark-400">Avg {formatKES(cat.avg_price)}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
