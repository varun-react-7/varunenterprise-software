// ============================================
// Customer Form Component (for Modal)
// ============================================

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useCreateCustomer, useUpdateCustomer, useCustomer } from '../hooks/useCustomers';
import { Input, Textarea, Button } from './ui';
import { useEffect } from 'react';

const customerSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Invalid email').optional().or(z.literal('')),
  phone: z.string().optional(),
  address: z.string().optional(),
});

type FormData = z.infer<typeof customerSchema>;

export function CustomerFormModal({
  customerId,
  onSuccess,
  onCancel,
}: {
  customerId: number | null;
  onSuccess: () => void;
  onCancel: () => void;
}) {
  const { data: customer } = useCustomer(customerId || 0);
  const createCustomer = useCreateCustomer();
  const updateCustomer = useUpdateCustomer();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(customerSchema),
  });

  useEffect(() => {
    if (customer) {
      reset({
        name: customer.name,
        email: customer.email || '',
        phone: customer.phone || '',
        address: customer.address || '',
      });
    } else {
      reset({
        name: '',
        email: '',
        phone: '',
        address: '',
      });
    }
  }, [customer, reset]);

  const onSubmit = async (data: FormData) => {
    try {
      if (customerId) {
        await updateCustomer.mutateAsync({
          id: customerId,
          ...data,
        });
      } else {
        await createCustomer.mutateAsync(data);
      }
      onSuccess();
    } catch (error: any) {
      alert(error.message || 'Failed to save customer');
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Input
        label="Name"
        {...register('name')}
        type="text"
        required
        error={errors.name?.message}
      />

      <Input
        label="Email"
        {...register('email')}
        type="email"
        error={errors.email?.message}
      />

      <Input
        label="Phone"
        {...register('phone')}
        type="tel"
      />

      <Textarea
        label="Address"
        {...register('address')}
        rows={3}
      />

      <div className="flex flex-col sm:flex-row gap-4">
        <Button
          type="submit"
          className="w-full sm:flex-1"
          isLoading={createCustomer.isPending || updateCustomer.isPending}
        >
          {customerId ? 'Update Customer' : 'Create Customer'}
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

