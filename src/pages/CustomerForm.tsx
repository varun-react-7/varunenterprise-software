// ============================================
// Customer Form Page (Create/Edit)
// ============================================

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate, useParams } from 'react-router-dom';
import { useCreateCustomer, useUpdateCustomer, useCustomer } from '../hooks/useCustomers';
import { Input, Textarea, Button, Card, CardContent } from '../components/ui';

const customerSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Invalid email').optional().or(z.literal('')),
  phone: z.string().optional(),
  address: z.string().optional(),
});

type FormData = z.infer<typeof customerSchema>;

export function CustomerForm() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEdit = !!id;
  const { data: customer } = useCustomer(id ? parseInt(id) : 0);
  const createCustomer = useCreateCustomer();
  const updateCustomer = useUpdateCustomer();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(customerSchema),
    defaultValues: customer
      ? {
          name: customer.name,
          email: customer.email || '',
          phone: customer.phone || '',
          address: customer.address || '',
        }
      : {},
  });

  const onSubmit = async (data: FormData) => {
    try {
      if (isEdit && id) {
        await updateCustomer.mutateAsync({
          id: parseInt(id),
          ...data,
        });
      } else {
        await createCustomer.mutateAsync(data);
      }
      navigate('/customers');
    } catch (error: any) {
      alert(error.message || 'Failed to save customer');
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 px-4">
      <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
        {isEdit ? 'Edit Customer' : 'Add Customer'}
      </h1>

      <Card>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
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
                {isEdit ? 'Update Customer' : 'Create Customer'}
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => navigate('/customers')}
                className="w-full sm:w-auto"
              >
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

