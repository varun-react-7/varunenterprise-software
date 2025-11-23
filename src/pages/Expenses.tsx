// ============================================
// Expenses Page (Owner Only)
// ============================================

import { useState } from 'react';
import { useExpenses, useDeleteExpense } from '../hooks/useExpenses';
import { ExpenseForm } from '../components/ExpenseForm';
import { useUserRole } from '../hooks/useAuth';
import { Button, Card, CardContent, LoadingSpinner, Modal } from '../components/ui';

export function Expenses() {
  const { data: expenses, isLoading } = useExpenses();
  const { data: role } = useUserRole();
  const deleteExpense = useDeleteExpense();
  const [showForm, setShowForm] = useState(false);
  const [editingExpense, setEditingExpense] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this expense?')) return;
    setDeletingId(id);
    try {
      await deleteExpense.mutateAsync(id);
    } finally {
      setDeletingId(null);
    }
  };

  if (role !== 'owner') {
    return (
      <Card>
        <CardContent className="text-center py-12">
          <p className="text-gray-600">You don't have permission to view expenses.</p>
        </CardContent>
      </Card>
    );
  }

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-12">
        <LoadingSpinner text="Loading expenses..." />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Expenses</h1>
        <Button
          onClick={() => {
            setEditingExpense(null);
            setShowForm(true);
          }}
          className="w-full sm:w-auto"
        >
          + Add Expense
        </Button>
      </div>

      <Modal
        isOpen={showForm}
        onClose={() => {
          setShowForm(false);
          setEditingExpense(null);
        }}
        title={editingExpense ? 'Edit Expense' : 'Add Expense'}
        size="md"
      >
        <ExpenseForm
          expenseId={editingExpense}
          onSuccess={() => {
            setShowForm(false);
            setEditingExpense(null);
          }}
          onCancel={() => {
            setShowForm(false);
            setEditingExpense(null);
          }}
        />
      </Modal>

      {!expenses || expenses.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <p className="text-gray-600">No expenses yet. Add your first expense!</p>
          </CardContent>
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto scrollbar-hide">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-2 sm:px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                  <th className="px-2 sm:px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Category</th>
                  <th className="px-2 sm:px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
                  <th className="px-2 sm:px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase hidden sm:table-cell">Description</th>
                  <th className="px-2 sm:px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {expenses.map((expense) => (
                  <tr key={expense.id} className="hover:bg-gray-50">
                    <td className="px-2 sm:px-4 py-3 text-sm">
                      {new Date(expense.expense_date).toLocaleDateString()}
                    </td>
                    <td className="px-2 sm:px-4 py-3 text-sm font-medium">{expense.category_name}</td>
                    <td className="px-2 sm:px-4 py-3 text-sm font-semibold">
                      ₹{expense.amount.toLocaleString('en-IN')}
                    </td>
                    <td className="px-2 sm:px-4 py-3 text-sm text-gray-600 hidden sm:table-cell">
                      {expense.description || '-'}
                    </td>
                    <td className="px-2 sm:px-4 py-3 text-sm">
                      <div className="flex flex-col sm:flex-row gap-2">
                        <Button
                          variant="secondary"
                          size="sm"
                          className="w-full sm:w-auto"
                          onClick={() => {
                            setEditingExpense(expense.id);
                            setShowForm(true);
                          }}
                        >
                          Edit
                        </Button>
                        <Button
                          variant="danger"
                          size="sm"
                          className="w-full sm:w-auto"
                          onClick={() => handleDelete(expense.id)}
                          disabled={deletingId === expense.id}
                          isLoading={deletingId === expense.id}
                        >
                          Delete
                        </Button>
                      </div>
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

