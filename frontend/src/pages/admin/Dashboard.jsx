import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement,
  BarElement, ArcElement, Title, Tooltip, Legend, Filler
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import { UsersIcon, ShoppingBagIcon, CurrencyDollarIcon, CubeIcon, ArrowTrendingUpIcon, ExclamationTriangleIcon } from '@heroicons/react/24/outline';
import api from '../../utils/api';
import { formatKES, formatRelative, getOrderStatusColor } from '../../utils/format';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Legend, Filler);

const CHART_COLORS = { primary: 'rgb(249, 115, 22)', primaryAlpha: 'rgba(249, 115, 22, 0.15)', dark: 'rgb(14, 14, 14)', green: 'rgb(34, 197, 94)', greenAlpha: 'rgba(34, 197, 94, 0.15)' };

const tooltipStyle = { backgroundColor: '#0e0e0e', titleColor: '#a8a8a8', bodyColor: '#fff', borderColor: '#383838', borderWidth: 1, padding: 12, cornerRadius: 10 };
const baseOptions = { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false }, tooltip: tooltipStyle }, scales: { x: { grid: { display: false }, ticks: { color: '#787878', font: { size: 11 } } }, y: { grid: { color: '#f0f0f0' }, ticks: { color: '#787878', font: { size: 11 } } } } };

function StatCard({ icon: Icon, label, value, sub, color = 'primary', delay = 0 }) {
  const colors = { primary: 'bg-primary-50 text-primary-600', green: 'bg-green-50 text-green-600', blue: 'bg-blue-50 text-blue-600', amber: 'bg-amber-50 text-amber-600' };
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay }} className="stat-card">
      <div className="flex items-start justify-between mb-4">
        <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${colors[color]}`}><Icon className="w-6 h-6" /></div>
        {sub && <span className="badge badge-success text-[10px]">{sub}</span>}
      </div>
      <p className="text-2xl font-bold text-dark-900 mb-1">{value}</p>
      <p className="text-sm text-dark-400 font-medium">{label}</p>
    </motion.div>
  );
}

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/dashboard').then(r => setData(r.data.data)).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="space-y-6"><div className="grid grid-cols-2 lg:grid-cols-4 gap-5">{[...Array(4)].map((_, i) => <div key={i} className="h-32 skeleton rounded-2xl" />)}</div><div className="grid lg:grid-cols-3 gap-5"><div className="lg:col-span-2 h-80 skeleton rounded-2xl" /><div className="h-80 skeleton rounded-2xl" /></div></div>;

  const summary = data?.summary || {};
  const salesChart = data?.sales_chart || [];
  const topProducts = data?.top_products || [];
  const recentOrders = data?.recent_orders || [];
  const userGrowth = data?.user_growth || [];

  const salesData = { labels: salesChart.map(d => d.period?.slice(5)), datasets: [{ label: 'Revenue', data: salesChart.map(d => parseFloat(d.total_revenue) || 0), borderColor: CHART_COLORS.primary, backgroundColor: CHART_COLORS.primaryAlpha, borderWidth: 2.5, tension: 0.4, fill: true, pointRadius: 4, pointBackgroundColor: CHART_COLORS.primary, pointBorderColor: '#fff', pointBorderWidth: 2 }] };
  const ordersData = { labels: salesChart.map(d => d.period?.slice(5)), datasets: [{ label: 'Orders', data: salesChart.map(d => parseInt(d.total_orders) || 0), backgroundColor: CHART_COLORS.dark, borderRadius: 6, borderSkipped: false }] };
  const userGrowthData = { labels: userGrowth.map(d => d.date?.slice(5)), datasets: [{ label: 'New Users', data: userGrowth.map(d => parseInt(d.count) || 0), borderColor: CHART_COLORS.green, backgroundColor: CHART_COLORS.greenAlpha, borderWidth: 2, tension: 0.4, fill: true, pointRadius: 3, pointBackgroundColor: CHART_COLORS.green }] };
  
  const catMap = topProducts.reduce((a, p) => { const c = p.category_name || 'Other'; a[c] = (a[c] || 0) + (parseInt(p.total_sold) || 0); return a; }, {});
  const categoryData = { labels: Object.keys(catMap).slice(0, 6), datasets: [{ data: Object.values(catMap).slice(0, 6), backgroundColor: ['#f97316','#0e0e0e','#22c55e','#3b82f6','#a855f7','#ec4899'], borderWidth: 0, hoverOffset: 6 }] };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="font-display text-2xl font-bold text-dark-900">Analytics Overview</h1><p className="text-dark-400 text-sm mt-0.5">Real-time metrics for your store</p></div>
        <span className="badge badge-success text-xs flex items-center gap-1"><ArrowTrendingUpIcon className="w-3 h-3" /> Live Data</span>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard icon={UsersIcon} label="Total Customers" value={summary.total_users?.toLocaleString() || '0'} sub={`+${summary.new_users_today || 0} today`} color="blue" delay={0} />
        <StatCard icon={CubeIcon} label="Active Products" value={summary.total_products?.toLocaleString() || '0'} sub={summary.low_stock_products > 0 ? `${summary.low_stock_products} low stock` : null} color="amber" delay={0.05} />
        <StatCard icon={ShoppingBagIcon} label="Total Orders" value={summary.total_orders?.toLocaleString() || '0'} sub={`${summary.pending_orders || 0} pending`} color="primary" delay={0.1} />
        <StatCard icon={CurrencyDollarIcon} label="Total Revenue" value={formatKES(summary.revenue_total)} sub={`${formatKES(summary.revenue_today)} today`} color="green" delay={0.15} />
      </div>

      <div className="grid lg:grid-cols-3 gap-5">
        <div className="card p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-5">
            <div><h3 className="font-bold text-dark-900">Revenue Trend</h3><p className="text-xs text-dark-400 mt-0.5">Daily revenue (last 30 days)</p></div>
          </div>
          <div className="h-64"><Line data={salesData} options={baseOptions} /></div>
        </div>
        <div className="card p-5">
          <h3 className="font-bold text-dark-900 mb-1">Sales by Category</h3>
          <p className="text-xs text-dark-400 mb-5">Units sold per category</p>
          <div className="h-48"><Doughnut data={categoryData} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { padding: 10, font: { size: 10 }, color: '#585858' } }, tooltip: tooltipStyle }, cutout: '65%' }} /></div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-5">
        <div className="card p-5"><h3 className="font-bold text-dark-900 mb-1">Daily Orders</h3><p className="text-xs text-dark-400 mb-5">Number of orders placed</p><div className="h-52"><Bar data={ordersData} options={baseOptions} /></div></div>
        <div className="card p-5"><h3 className="font-bold text-dark-900 mb-1">User Growth</h3><p className="text-xs text-dark-400 mb-5">New customer registrations</p><div className="h-52"><Line data={userGrowthData} options={baseOptions} /></div></div>
      </div>

      <div className="grid lg:grid-cols-2 gap-5">
        <div className="card p-5">
          <h3 className="font-bold text-dark-900 mb-5">Recent Orders</h3>
          <div className="space-y-3">
            {recentOrders.slice(0, 6).map(order => (
              <div key={order.id} className="flex items-center justify-between py-2 border-b border-dark-50 last:border-0">
                <div className="flex-1 min-w-0"><p className="text-sm font-semibold text-dark-900 truncate">{order.order_number}</p><p className="text-xs text-dark-400">{order.first_name} {order.last_name} · {formatRelative(order.created_at)}</p></div>
                <div className="flex items-center gap-3 ml-4 shrink-0"><span className={getOrderStatusColor(order.status)}>{order.status}</span><span className="text-sm font-bold">{formatKES(order.total_amount)}</span></div>
              </div>
            ))}
            {recentOrders.length === 0 && <p className="text-sm text-dark-400 text-center py-8">No orders yet</p>}
          </div>
        </div>

        <div className="card p-5">
          <h3 className="font-bold text-dark-900 mb-5">Top Selling Products</h3>
          <div className="space-y-3">
            {topProducts.slice(0, 6).map((product, i) => (
              <div key={product.product_id} className="flex items-center gap-4">
                <span className="w-6 h-6 rounded-full bg-dark-100 text-dark-500 text-xs font-bold flex items-center justify-center shrink-0">{i + 1}</span>
                <div className="flex-1 min-w-0"><p className="text-sm font-semibold text-dark-900 truncate">{product.product_name}</p>
                  <div className="flex items-center gap-2 mt-0.5"><div className="flex-1 h-1.5 bg-dark-100 rounded-full overflow-hidden"><div className="h-full bg-primary-500 rounded-full" style={{ width: `${Math.min(100, (product.total_sold / (topProducts[0]?.total_sold || 1)) * 100)}%` }} /></div><span className="text-xs text-dark-400 shrink-0">{product.total_sold} sold</span></div>
                </div>
                <span className="text-sm font-bold shrink-0">{formatKES(product.total_revenue)}</span>
              </div>
            ))}
            {topProducts.length === 0 && <p className="text-sm text-dark-400 text-center py-8">No sales data yet</p>}
          </div>
        </div>
      </div>

      {summary.low_stock_products > 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card p-4 border border-amber-200 bg-amber-50 flex items-center gap-4">
          <ExclamationTriangleIcon className="w-8 h-8 text-amber-500 shrink-0" />
          <div><p className="font-bold text-amber-800">{summary.low_stock_products} products running low on stock</p><p className="text-sm text-amber-600">Restock soon to avoid losing sales.</p></div>
        </motion.div>
      )}
    </div>
  );
}
