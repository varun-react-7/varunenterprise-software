// ============================================
// Sales List Page
// ============================================

import { useState } from 'react';
import { useSales } from '../hooks/useSales';
import { Button, Card, CardContent, LoadingSpinner, Modal } from '../components/ui';
import { SaleFormModal } from '../components/SaleFormModal';

export function Sales() {
  const { data: sales, isLoading } = useSales();
  const [showForm, setShowForm] = useState(false);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-12">
        <LoadingSpinner text="Loading sales..." />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Sales</h1>
        <Button 
          className="w-full sm:w-auto"
          onClick={() => setShowForm(true)}
        >
          + Take Sale
        </Button>
      </div>

      <Modal
        isOpen={showForm}
        onClose={() => setShowForm(false)}
        title="Take Sale"
        size="lg"
      >
        <SaleFormModal
          onSuccess={() => setShowForm(false)}
          onCancel={() => setShowForm(false)}
        />
      </Modal>

      {!sales || sales.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <p className="text-gray-600">No sales yet. Create your first sale!</p>
          </CardContent>
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto scrollbar-hide">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-2 sm:px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                  <th className="px-2 sm:px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
                  <th className="px-2 sm:px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase hidden sm:table-cell">Customer</th>
                  <th className="px-2 sm:px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Quantity</th>
                  <th className="px-2 sm:px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {sales.map((sale: any) => (
                  <tr key={sale.id} className="hover:bg-gray-50">
                    <td className="px-2 sm:px-4 py-3 text-sm">
                      {new Date(sale.sale_date).toLocaleDateString()}
                    </td>
                    <td className="px-2 sm:px-4 py-3 text-sm">{sale.products?.name || 'N/A'}</td>
                    <td className="px-2 sm:px-4 py-3 text-sm hidden sm:table-cell">{sale.customers?.name || 'Walk-in'}</td>
                    <td className="px-2 sm:px-4 py-3 text-sm">
                      {sale.quantity
                        ? `${sale.quantity} units`
                        : sale.weight_kg
                        ? `${sale.weight_kg} kg`
                        : 'N/A'}
                    </td>
                    <td className="px-2 sm:px-4 py-3 text-sm font-semibold">
                      ₹{sale.total_amount.toLocaleString('en-IN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}

