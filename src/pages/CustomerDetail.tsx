// ============================================
// Customer Detail Page with Purchase History
// ============================================

import { useParams, Link } from 'react-router-dom';
import { useCustomer, useCustomerSales } from '../hooks/useCustomers';

export function CustomerDetail() {
  const { id } = useParams<{ id: string }>();
  const customerId = id ? parseInt(id) : 0;
  const { data: customer, isLoading: customerLoading } = useCustomer(customerId);
  const { data: sales, isLoading: salesLoading } = useCustomerSales(customerId);

  if (customerLoading) {
    return <div className="text-center py-8">Loading...</div>;
  }

  if (!customer) {
    return <div className="text-center py-8">Customer not found</div>;
  }

  const totalSpent = sales?.reduce((sum, sale) => sum + (sale.total_amount || 0), 0) || 0;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">{customer.name}</h1>
        <Link
          to={`/customers/${customer.id}/edit`}
          className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700"
        >
          Edit
        </Link>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="text-xl font-semibold mb-4">Customer Information</h2>
        <div className="space-y-2">
          {customer.email && (
            <div className="flex">
              <span className="w-24 text-gray-600">Email:</span>
              <span>{customer.email}</span>
            </div>
          )}
          {customer.phone && (
            <div className="flex">
              <span className="w-24 text-gray-600">Phone:</span>
              <span>{customer.phone}</span>
            </div>
          )}
          {customer.address && (
            <div className="flex">
              <span className="w-24 text-gray-600">Address:</span>
              <span>{customer.address}</span>
            </div>
          )}
        </div>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold">Purchase History</h2>
          <div className="text-lg font-semibold">
            Total Spent: ₹{totalSpent.toLocaleString('en-IN')}
          </div>
        </div>

        {salesLoading ? (
          <div className="text-center py-4">Loading sales...</div>
        ) : !sales || sales.length === 0 ? (
          <p className="text-gray-600">No purchases yet.</p>
        ) : (
          <div className="overflow-x-auto scrollbar-hide">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Quantity</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {sales.map((sale: any) => (
                  <tr key={sale.id}>
                    <td className="px-4 py-3 text-sm">
                      {new Date(sale.sale_date).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-sm">{sale.products?.name || 'N/A'}</td>
                    <td className="px-4 py-3 text-sm">
                      {sale.quantity
                        ? `${sale.quantity} units`
                        : sale.weight_kg
                        ? `${sale.weight_kg} kg`
                        : 'N/A'}
                    </td>
                    <td className="px-4 py-3 text-sm font-semibold">
                      ₹{sale.total_amount.toLocaleString('en-IN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

