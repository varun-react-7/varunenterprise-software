// ============================================
// Dashboard Page
// ============================================

import { useDashboardStats, useSales } from '../hooks/useSales';
import { useCustomers } from '../hooks/useCustomers';
import { Link } from 'react-router-dom';
import {  BoxIcon, TruckIcon, UsersIcon, MoneyIcon, ChartPieIcon } from '../components/Icons';
import { LoadingSpinner } from '../components/ui';

export function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useDashboardStats();
  const { data: customers, isLoading: customersLoading } = useCustomers();
  const { data: sales, isLoading: salesLoading } = useSales();

  const totalCustomers = customers?.length || 0;
  const recentSales = sales?.slice(0, 5) || [];

  return (
    <div className="space-y-8">
      {/* Header Section */}
      <div className="space-y-4">
        {/* <div className="flex items-center gap-3 text-gray-500">
          <BuildingIcon className="w-4 h-4 sm:w-5 sm:h-5" />
          <h1 className="text-base sm:text-lg font-medium">Company Dashboard</h1>
        </div> */}
        <div className="flex items-center gap-3 sm:gap-4">
          <div className="w-10 h-10 sm:w-12 sm:h-12 bg-orange-900 rounded-lg flex items-center justify-center flex-shrink-0">
            <ChartPieIcon className="w-6 h-6 sm:w-7 sm:h-7 text-white" />
          </div>
          <div className="min-w-0">
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 truncate">Dashboard</h2>
            {/* <p className="text-sm sm:text-base text-gray-600 mt-1">Manage your business operations</p> */}
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-4 sm:gap-6 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard
          title="Total Revenue"
          value={stats?.total_revenue || 0}
          subtext="All time"
          icon={<MoneyIcon className="w-12 h-12 text-green-500" />}
          loading={statsLoading}
          isCurrency={true}
        />
        <StatCard
          title="Total Expense"
          value={stats?.total_expenses || 0}
          subtext="All time"
          icon={<MoneyIcon className="w-12 h-12 text-red-500" />}
          loading={statsLoading}
          isCurrency={true}
        />
        <StatCard
          title="Today's Sales"
          value={stats?.total_sales_today || 0}
          subtext={`${stats?.total_sales_today || 0} this week`}
          icon={<BoxIcon className="w-12 h-12 text-orange-500" />}
          loading={statsLoading}
        />
        <StatCard
          title="Active Orders"
          value={stats?.total_sales_today || 0}
          subtext={`${stats?.total_sales_today || 0} completed`}
          icon={<TruckIcon className="w-12 h-12 text-orange-500" />}
          loading={statsLoading}
        />
        <StatCard
          title="Total Customers"
          value={totalCustomers}
          subtext={`${totalCustomers} total`}
          icon={<UsersIcon className="w-12 h-12 text-orange-500" />}
          loading={customersLoading}
        />
      </div>

      {/* Lower Sections */}
      <div className="grid grid-cols-1 gap-6">
        {/* Recent Orders */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center gap-3 mb-4">
            <BoxIcon className="w-6 h-6 text-orange-500" />
            <h3 className="text-xl font-bold text-gray-900">Recent Sales</h3>
          </div>
          <p className="text-gray-600 text-sm mb-4">Latest customer sales and their status</p>
          <div className="space-y-3">
            {salesLoading ? (
              <div className="flex justify-center py-8">
                <LoadingSpinner size="md" />
              </div>
            ) : recentSales.length === 0 ? (
              <div className="text-center py-8 text-gray-400">
                No recent sales to display
              </div>
            ) : (
              <>
                {recentSales.map((sale: any) => (
                  <div
                    key={sale.id}
                    className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-gray-900 truncate">
                            {sale.products?.name || 'Unknown Product'}
                          </p>
                          <p className="text-xs text-gray-600 mt-1">
                            {sale.customers?.name || 'Walk-in Customer'} • {new Date(sale.sale_date).toLocaleDateString('en-IN', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric'
                            })}
                          </p>
                        </div>
                        <div className="text-right flex-shrink-0">
                          <p className="text-sm font-bold text-gray-900">
                            ₹{sale.total_amount.toLocaleString('en-IN')}
                          </p>
                          <p className="text-xs text-gray-600">
                            {sale.quantity
                              ? `${sale.quantity} units`
                              : sale.weight_kg
                              ? `${sale.weight_kg} kg`
                              : 'N/A'}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
                {sales && sales.length > 5 && (
                  <Link
                    to="/sales"
                    className="block mt-4 text-center text-sm text-orange-600 hover:text-orange-700 font-medium"
                  >
                    View all sales →
                  </Link>
                )}
              </>
            )}
          </div>
        </div>

        {/* Stock Status - Commented Out */}
        {/* <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center gap-3 mb-4">
            <WaterDropIcon className="w-6 h-6 text-blue-500" />
            <h3 className="text-xl font-bold text-gray-900">Stock Status</h3>
          </div>
          {!lowStockLoading && lowStockProducts && lowStockProducts.length > 0 ? (
            <>
              <p className="text-gray-600 text-sm mb-4">
                Low stock: {lowStockProducts.length} product{lowStockProducts.length !== 1 ? 's' : ''} need attention
              </p>
              <div className="space-y-2">
                {lowStockProducts.slice(0, 5).map((product) => (
                  <div key={product.id} className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
                    <span className="text-sm font-medium text-gray-900">{product.name}</span>
                    <span className="text-xs text-gray-600">
                      {product.unit_type === 'quantity'
                        ? `${product.stock_quantity} units`
                        : `${product.stock_weight_kg} kg`}
                    </span>
                  </div>
                ))}
              </div>
              <Link
                to="/products"
                className="mt-4 inline-block text-sm text-blue-600 hover:text-blue-700 font-medium"
              >
                View all products →
              </Link>
            </>
          ) : (
            <>
              <p className="text-gray-600 text-sm mb-4">Overall stock: Good</p>
              <div className="flex items-center justify-center py-8">
                <div className="relative w-32 h-48">
                  <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-20 h-40 bg-gray-100 rounded-t-lg border-2 border-gray-300">
                    <div className="absolute bottom-0 left-0 right-0 h-3/4 bg-blue-400 rounded-t-lg"></div>
                  </div>
                  <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-16 h-6 bg-orange-400 rounded-full"></div>
                </div>
              </div>
              <p className="text-center text-gray-600 text-sm">Stock levels are healthy</p>
            </>
          )}
        </div> */}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Link
          to="/sales/new"
          className="p-6 bg-white rounded-xl shadow-sm border border-gray-200 hover:shadow-md hover:border-orange-300 transition-all"
        >
          <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mb-3">
            <MoneyIcon className="w-6 h-6 text-orange-600" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900">Create Sale</h3>
          <p className="text-sm text-gray-600 mt-1">Record a new sale</p>
        </Link>
        <Link
          to="/products/new"
          className="p-6 bg-white rounded-xl shadow-sm border border-gray-200 hover:shadow-md hover:border-orange-300 transition-all"
        >
          <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mb-3">
            <BoxIcon className="w-6 h-6 text-orange-600" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900">Add Product</h3>
          <p className="text-sm text-gray-600 mt-1">Add a new product</p>
        </Link>
        <Link
          to="/customers/new"
          className="p-6 bg-white rounded-xl shadow-sm border border-gray-200 hover:shadow-md hover:border-orange-300 transition-all"
        >
          <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mb-3">
            <UsersIcon className="w-6 h-6 text-orange-600" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900">Add Customer</h3>
          <p className="text-sm text-gray-600 mt-1">Add a new customer</p>
        </Link>
      </div>
    </div>
  );
}

function StatCard({
  title,
  value,
  subtext,
  icon,
  loading,
  isCurrency = false,
}: {
  title: string;  
  value: number;
  subtext?: string;
  icon: React.ReactNode;
  loading: boolean;
  isCurrency?: boolean;
}) {
  const formatValue = (val: number) => {
    if (isCurrency) {
      return `₹${val.toLocaleString('en-IN')}`;
    }
    return val.toLocaleString('en-IN');
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-6">
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <p className="text-xs sm:text-sm font-medium text-gray-600 mb-2">{title}</p>
          <p className="text-2xl sm:text-3xl font-bold text-orange-900 mb-1">
            {loading ? '...' : formatValue(value)}
          </p>
          {subtext && (
            <p className="text-xs sm:text-sm text-gray-500">{subtext}</p>
          )}
        </div>
        <div className="flex-shrink-0 ml-2">
          <div className="w-8 h-8 sm:w-12 sm:h-12">
            {icon}
          </div>
        </div>
      </div>
    </div>
  );
}


