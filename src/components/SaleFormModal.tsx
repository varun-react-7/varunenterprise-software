// ============================================
// Sale Form Component (for Modal)
// ============================================

import { useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useCreateSale } from '../hooks/useSales';
import { useProducts } from '../hooks/useProducts';
import { useCustomers } from '../hooks/useCustomers';
import { useCategories } from '../hooks/useCategories';
import { Select, Input, Textarea, Button } from './ui';

const saleSchema = z.object({
  category_id: z.number().optional().nullable(),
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

export function SaleFormModal({
  onSuccess,
  onCancel,
}: {
  onSuccess: () => void;
  onCancel: () => void;
}) {
  const createSale = useCreateSale();
  const { data: products } = useProducts();
  const { data: customers } = useCustomers();
  const { data: categories } = useCategories();

  const {
    register,
    handleSubmit,
    watch,
    reset,
    setValue,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(saleSchema),
  });

  const categoryId = watch('category_id');
  const productId = watch('product_id');
  
  // Filter products by selected category
  const filteredProducts = useMemo(() => {
    if (!products) return [];
    if (!categoryId) return products;
    return products.filter((p) => p.category_id === categoryId);
  }, [products, categoryId]);

  const selectedProduct = filteredProducts.find((p) => p.id === productId);

  // Reset product and quantity/weight when category changes
  useEffect(() => {
    if (categoryId !== undefined) {
      setValue('product_id', undefined as any);
      setValue('quantity', undefined);
      setValue('weight_kg', undefined);
    }
  }, [categoryId, setValue]);

  // Reset quantity/weight when product changes
  useEffect(() => {
    if (productId) {
      setValue('quantity', undefined);
      setValue('weight_kg', undefined);
    }
  }, [productId, setValue]);

  const categoryOptions = [
    { value: '', label: 'All Categories' },
    ...(categories?.map((category) => ({
      value: category.id,
      label: category.name,
    })) || []),
  ];

  const productOptions = filteredProducts.map((product) => ({
    value: product.id,
    label: `${product.name} - Stock: ${
      product.unit_type === 'quantity'
        ? `${product.stock_quantity} units`
        : `${product.stock_weight_kg} kg`
    }`,
  }));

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
        reset();
        onSuccess();
      } else {
        alert(result.error || 'Failed to create sale');
      }
    } catch (error: any) {
      alert(error.message || 'Failed to create sale');
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Select
        label="Category (Optional)"
        {...register('category_id', { valueAsNumber: true })}
        options={categoryOptions}
        placeholder="Select a category"
      />

      <div>
        <Select
          label="Product"
          {...register('product_id', { valueAsNumber: true })}
          options={productOptions}
          placeholder={
            categoryId && categoryId !== null && filteredProducts.length === 0
              ? "No products in this category"
              : categoryId && categoryId !== null
              ? "Select a product from this category"
              : "Select a product"
          }
          required
          error={errors.product_id?.message}
          disabled={categoryId !== undefined && categoryId !== null && filteredProducts.length === 0}
        />
        {categoryId && categoryId !== null && filteredProducts.length === 0 && (
          <p className="mt-1 text-sm text-amber-600">
            No products found in this category. Please select a different category or "All Categories".
          </p>
        )}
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

      {!selectedProduct ? (
        <div className="text-sm text-gray-500 text-center py-4">
          Please select a product to continue
        </div>
      ) : selectedProduct.unit_type === 'quantity' ? (
        <div>
          <Input
            label="Quantity"
            {...register('quantity', { valueAsNumber: true })}
            type="number"
            min="1"
            step="1"
            required
            error={errors.quantity?.message}
            helperText={`Available: ${selectedProduct.stock_quantity} units`}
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
            helperText={`Available: ${selectedProduct.stock_weight_kg} kg`}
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
          onClick={onCancel}
          className="w-full sm:w-auto"
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}

