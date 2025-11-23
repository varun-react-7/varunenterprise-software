// ============================================
// Product Form Component (for Modal)
// ============================================

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useCreateProduct, useUpdateProduct, useProduct } from '../hooks/useProducts';
import { useCategories } from '../hooks/useCategories';
import { uploadProductImage } from '../lib/storage';
import { useState, useEffect } from 'react';
import type { ProductFormData } from '../types/database';
import { Input, Textarea, Select, Button, Label } from './ui';

const productSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  description: z.string().optional(),
  category_id: z.number().optional().nullable(),
  price_per_unit: z.number().min(0, 'Price must be positive'),
  price_per_kg: z.number().min(0).optional().nullable(),
  stock_quantity: z.number().min(0).optional(),
  stock_weight_kg: z.number().min(0).optional(),
  unit_type: z.enum(['quantity', 'weight']),
  barcode: z.string().optional(),
  low_stock_threshold: z.number().min(0).optional(),
  low_stock_threshold_kg: z.number().min(0).optional(),
}).refine((data) => {
  if (data.unit_type === 'weight') {
    return data.price_per_kg !== null && data.price_per_kg !== undefined;
  }
  return true;
}, {
  message: 'Price per kg is required for weight-based products',
  path: ['price_per_kg'],
});

type FormData = z.infer<typeof productSchema>;

export function ProductFormModal({
  productId,
  onSuccess,
  onCancel,
}: {
  productId: number | null;
  onSuccess: () => void;
  onCancel: () => void;
}) {
  const { data: product } = useProduct(productId || 0);
  const { data: categories } = useCategories();
  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      unit_type: 'quantity',
    },
  });

  useEffect(() => {
    if (product) {
      reset({
        name: product.name,
        description: product.description || '',
        category_id: product.category_id,
        price_per_unit: product.price_per_unit,
        price_per_kg: product.price_per_kg,
        stock_quantity: product.stock_quantity,
        stock_weight_kg: product.stock_weight_kg,
        unit_type: product.unit_type,
        barcode: product.barcode || '',
        low_stock_threshold: product.low_stock_threshold,
        low_stock_threshold_kg: product.low_stock_threshold_kg,
      });
      setImagePreview(product.image_url && product.image_url.trim() !== '' ? product.image_url : null);
    } else {
      reset({
        unit_type: 'quantity',
      });
      setImagePreview(null);
    }
  }, [product, reset]);

  const unitType = watch('unit_type');

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const onSubmit = async (data: FormData) => {
    try {
      setUploading(true);
      let imageUrl = product?.image_url || null;

      if (imageFile) {
        if (productId && product) {
          imageUrl = await uploadProductImage(imageFile, product.id);
        } else {
          // For new products, create first then upload
        }
      }

      if (productId) {
        await updateProduct.mutateAsync({
          id: productId,
          ...data,
          image_url: imageUrl || null,
        });
      } else {
        const newProduct = await createProduct.mutateAsync({
          ...data,
          image_url: null,
        } as ProductFormData);
        
        if (imageFile && newProduct) {
          imageUrl = await uploadProductImage(imageFile, newProduct.id);
          await updateProduct.mutateAsync({
            id: newProduct.id,
            image_url: imageUrl || null,
          });
        }
      }

      onSuccess();
    } catch (error: any) {
      alert(error.message || 'Failed to save product');
    } finally {
      setUploading(false);
    }
  };

  const categoryOptions = [
    { value: '', label: 'None' },
    ...(categories?.map((cat) => ({
      value: cat.id,
      label: cat.name,
    })) || []),
  ];

  const unitTypeOptions = [
    { value: 'quantity', label: 'Quantity (units)' },
    { value: 'weight', label: 'Weight (kg)' },
  ];

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Input
        label="Product Name"
        {...register('name')}
        type="text"
        required
        error={errors.name?.message}
      />

      <Textarea
        label="Description"
        {...register('description')}
        rows={3}
      />

      <Select
        label="Category"
        {...register('category_id', { valueAsNumber: true })}
        options={categoryOptions}
      />

      <Select
        label="Unit Type"
        {...register('unit_type')}
        options={unitTypeOptions}
        required
      />

      {unitType === 'quantity' ? (
        <>
          <Input
            label="Price per Unit (₹)"
            {...register('price_per_unit', { valueAsNumber: true })}
            type="number"
            step="0.01"
            required
            error={errors.price_per_unit?.message}
          />
          <Input
            label="Stock Quantity"
            {...register('stock_quantity', { valueAsNumber: true })}
            type="number"
          />
          <Input
            label="Low Stock Threshold"
            {...register('low_stock_threshold', { valueAsNumber: true })}
            type="number"
          />
        </>
      ) : (
        <>
          <Input
            label="Price per kg (₹)"
            {...register('price_per_kg', { valueAsNumber: true })}
            type="number"
            step="0.01"
            required
            error={errors.price_per_kg?.message}
          />
          <Input
            label="Stock Weight (kg)"
            {...register('stock_weight_kg', { valueAsNumber: true })}
            type="number"
            step="0.001"
          />
          <Input
            label="Low Stock Threshold (kg)"
            {...register('low_stock_threshold_kg', { valueAsNumber: true })}
            type="number"
            step="0.001"
          />
        </>
      )}

      <Input
        label="Barcode"
        {...register('barcode')}
        type="text"
      />

      <div>
        <Label htmlFor="image">Product Image</Label>
        <input
          id="image"
          type="file"
          accept="image/*"
          onChange={handleImageChange}
          className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
        />
        {imagePreview && (
          <img
            src={imagePreview}
            alt="Preview"
            className="mt-4 w-32 h-32 sm:w-48 sm:h-48 object-cover rounded-lg"
          />
        )}
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <Button
          type="submit"
          className="w-full sm:flex-1"
          disabled={uploading}
          isLoading={uploading}
        >
          {productId ? 'Update Product' : 'Create Product'}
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

