// ============================================
// Sale Form Page
// ============================================

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate } from 'react-router-dom';
import { useCreateSale } from '../hooks/useSales';
import { useProducts } from '../hooks/useProducts';
import { useCustomers } from '../hooks/useCustomers';
import { Select, Input, Textarea, Button, Card, CardContent } from '../components/ui';

const saleSchema = z.object({
  customer_id: z.number().optional().nullable(),
  product_id: z.number().min(1, 'Product is required'),
  quantity: z.number().min(0.001).optional(),
  weight_kg: z.number().min(0.001).optional(),
  notes: z.string().optional(),
}).refine((data) => {
  return data.quantity !== undefined || data.weight_kg !== undefined;
}, {
  message: 'Either quantity or weight must be provided',
  path: ['quantity'],
});

type FormData = z.infer<typeof saleSchema>;

export function SaleForm() {
  const navigate = useNavigate();
  const createSale = useCreateSale();
  const { data: products } = useProducts();
  const { data: customers } = useCustomers();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(saleSchema),
  });

  const productId = watch('product_id');
  const selectedProduct = products?.find((p) => p.id === productId);

  const productOptions = products?.map((product) => ({
    value: product.id,
    label: `${product.name} - Stock: ${
      product.unit_type === 'quantity'
        ? `${product.stock_quantity} units`
        : `${product.stock_weight_kg} kg`
    }`,
  })) || [];

  const customerOptions = [
    { value: '', label: 'Walk-in Customer' },
    ...(customers?.map((customer) => ({
      value: customer.id,
      label: customer.name,
    })) || []),
  ];

  const onSubmit = async (data: FormData) => {
    try {
      const result = await createSale.mutateAsync({
        customer_id: data.customer_id || null,
        product_id: data.product_id,
        quantity: data.quantity,
        weight_kg: data.weight_kg,
        notes: data.notes,
      });

      if (result.success) {
        alert(`Sale created successfully! Total: ₹${result.total_amount?.toLocaleString('en-IN')}`);
        navigate('/sales');
      } else {
        alert(result.error || 'Failed to create sale');
      }
    } catch (error: any) {
      alert(error.message || 'Failed to create sale');
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 px-4">
      <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Take Sale</h1>

      <Card>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div>
              <Select
                label="Product"
                {...register('product_id', { valueAsNumber: true })}
                options={productOptions}
                placeholder="Select a product"
                required
                error={errors.product_id?.message}
              />
              {selectedProduct && (
                <p className="mt-2 text-sm text-gray-600">
                  Price: ₹
                  {selectedProduct.unit_type === 'weight'
                    ? (selectedProduct.price_per_kg || 0).toFixed(2) + '/kg'
                    : selectedProduct.price_per_unit.toFixed(2) + '/unit'}
                </p>
              )}
            </div>

            <Select
              label="Customer (Optional)"
              {...register('customer_id', { valueAsNumber: true })}
              options={customerOptions}
            />

            {selectedProduct?.unit_type === 'quantity' ? (
              <div>
                <Input
                  label="Quantity"
                  {...register('quantity', { valueAsNumber: true })}
                  type="number"
                  min="1"
                  step="1"
                  required
                  error={errors.quantity?.message}
                  helperText={selectedProduct ? `Available: ${selectedProduct.stock_quantity} units` : undefined}
                />
              </div>
            ) : (
              <div>
                <Input
                  label="Weight (kg)"
                  {...register('weight_kg', { valueAsNumber: true })}
                  type="number"
                  min="0.001"
                  step="0.001"
                  required
                  error={errors.weight_kg?.message}
                  helperText={selectedProduct ? `Available: ${selectedProduct.stock_weight_kg} kg` : undefined}
                />
              </div>
            )}

            <Textarea
              label="Notes"
              {...register('notes')}
              rows={3}
            />

            <div className="flex flex-col sm:flex-row gap-4">
              <Button
                type="submit"
                className="w-full sm:flex-1"
                isLoading={createSale.isPending}
              >
                Create Sale
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => navigate('/sales')}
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

