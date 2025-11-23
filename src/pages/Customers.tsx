// ============================================
// Customers List Page
// ============================================

import { Link } from 'react-router-dom';
import { useCustomers } from '../hooks/useCustomers';
import { useDeleteCustomer } from '../hooks/useCustomers';
import { useState } from 'react';
import { Button, Card, CardContent, LoadingSpinner, Modal } from '../components/ui';
import { CustomerFormModal } from '../components/CustomerFormModal';

export function Customers() {
  const { data: customers, isLoading } = useCustomers();
  const deleteCustomer = useDeleteCustomer();
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingCustomerId, setEditingCustomerId] = useState<number | null>(null);

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this customer?')) return;
    setDeletingId(id);
    try {
      await deleteCustomer.mutateAsync(id);
    } finally {
      setDeletingId(null);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-12">
        <LoadingSpinner text="Loading customers..." />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Customers</h1>
        <Button 
          className="w-full sm:w-auto"
          onClick={() => {
            setEditingCustomerId(null);
            setShowForm(true);
          }}
        >
          + Add Customer
        </Button>
      </div>

      <Modal
        isOpen={showForm}
        onClose={() => {
          setShowForm(false);
          setEditingCustomerId(null);
        }}
        title={editingCustomerId ? 'Edit Customer' : 'Add Customer'}
        size="lg"
      >
        <CustomerFormModal
          customerId={editingCustomerId}
          onSuccess={() => {
            setShowForm(false);
            setEditingCustomerId(null);
          }}
          onCancel={() => {
            setShowForm(false);
            setEditingCustomerId(null);
          }}
        />
      </Modal>

      {!customers || customers.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <p className="text-gray-600">No customers yet. Add your first customer!</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {customers.map((customer) => (
            <Card key={customer.id} className="hover:shadow-md transition-shadow">
              <CardContent>
                <h3 className="text-lg font-semibold text-gray-900">{customer.name}</h3>
                <div className="mt-4 space-y-2 text-sm">
                  {customer.email && (
                    <div className="flex items-center text-gray-600">
                      <span className="mr-2">📧</span>
                      {customer.email}
                    </div>
                  )}
                  {customer.phone && (
                    <div className="flex items-center text-gray-600">
                      <span className="mr-2">📞</span>
                      {customer.phone}
                    </div>
                  )}
                  {customer.address && (
                    <div className="flex items-start text-gray-600">
                      <span className="mr-2">📍</span>
                      <span>{customer.address}</span>
                    </div>
                  )}
                </div>
                <div className="mt-6 flex flex-col sm:flex-row gap-2">
                  <Link
                    to={`/customers/${customer.id}`}
                    className="w-full sm:flex-1"
                  >
                    <Button variant="ghost" size="sm" className="w-full">
                      View History
                    </Button>
                  </Link>
                  <Button
                    variant="secondary"
                    size="sm"
                    className="w-full sm:flex-1"
                    onClick={() => {
                      setEditingCustomerId(customer.id);
                      setShowForm(true);
                    }}
                  >
                    Edit
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    className="w-full sm:flex-1"
                    onClick={() => handleDelete(customer.id)}
                    disabled={deletingId === customer.id}
                    isLoading={deletingId === customer.id}
                  >
                    Delete
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

