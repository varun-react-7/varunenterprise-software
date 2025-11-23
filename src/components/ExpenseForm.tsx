// ============================================
// Expense Form Component
// ============================================

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useCreateExpense, useUpdateExpense, useExpenses } from '../hooks/useExpenses';
import { useEffect } from 'react';
import { Input, Textarea, Button } from './ui';

const expenseSchema = z.object({
  category_name: z.string().min(1, 'Category is required'),
  amount: z.number().min(0.01, 'Amount must be positive'),
  description: z.string().optional(),
  expense_date: z.string().min(1, 'Date is required'),
});

type FormData = z.infer<typeof expenseSchema>;

export function ExpenseForm({
  expenseId,
  onSuccess,
  onCancel,
}: {
  expenseId: number | null;
  onSuccess: () => void;
  onCancel: () => void;
}) {
  const { data: expenses } = useExpenses();
  const expense = expenses?.find((e) => e.id === expenseId);
  const createExpense = useCreateExpense();
  const updateExpense = useUpdateExpense();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(expenseSchema),
    defaultValues: {
      expense_date: new Date().toISOString().split('T')[0],
    },
  });

  useEffect(() => {
    if (expense) {
      reset({
        category_name: expense.category_name,
        amount: expense.amount,
        description: expense.description || '',
        expense_date: expense.expense_date.split('T')[0],
      });
    }
  }, [expense, reset]);

  const onSubmit = async (data: FormData) => {
    try {
      if (expenseId) {
        await updateExpense.mutateAsync({ id: expenseId, ...data });
      } else {
        await createExpense.mutateAsync(data);
      }
      onSuccess();
    } catch (error: any) {
      alert(error.message || 'Failed to save expense');
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Input
        label="Category"
        {...register('category_name')}
        type="text"
        placeholder="e.g., Rent, Utilities, Supplies"
        required
        error={errors.category_name?.message}
      />

      <Input
        label="Amount (₹)"
        {...register('amount', { valueAsNumber: true })}
        type="number"
        step="0.01"
        min="0.01"
        required
        error={errors.amount?.message}
      />

      <Input
        label="Date"
        {...register('expense_date')}
        type="date"
        required
        error={errors.expense_date?.message}
      />

      <Textarea
        label="Description"
        {...register('description')}
        rows={3}
      />

      <div className="flex flex-col sm:flex-row gap-4">
        <Button
          type="submit"
          className="w-full sm:flex-1"
          isLoading={createExpense.isPending || updateExpense.isPending}
        >
          {expenseId ? 'Update Expense' : 'Create Expense'}
        </Button>
        <Button
          type="button"
          variant="secondary"
          onClick={onCancel}
          className="w-full sm:w-auto"
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}

