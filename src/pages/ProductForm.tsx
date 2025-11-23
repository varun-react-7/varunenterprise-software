// ============================================
// Product Form Page (Create/Edit)
// ============================================

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate, useParams } from 'react-router-dom';
import { useCreateProduct, useUpdateProduct, useProduct } from '../hooks/useProducts';
import { useCategories } from '../hooks/useCategories';
import { uploadProductImage } from '../lib/storage';
import { useState } from 'react';
import type { ProductFormData } from '../types/database';
import { Input, Textarea, Select, Button, Card, CardContent, Label } from '../components/ui';

const productSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  description: z.string().optional(),
  category_id: z.number().optional().nullable(),
  price_per_unit: z.number().min(0).optional().nullable(),
  price_per_kg: z.number().min(0).optional().nullable(),
  stock_quantity: z.number().min(0).optional(),
  stock_weight_kg: z.number().min(0).optional(),
  unit_type: z.enum(['quantity', 'weight']),
  barcode: z.string().optional(),
  low_stock_threshold: z.number().min(0).optional(),
  low_stock_threshold_kg: z.number().min(0).optional(),
}).refine((data) => {
  if (data.unit_type === 'quantity') {
    return data.price_per_unit !== null && data.price_per_unit !== undefined;
  }
  return true;
}, {
  message: 'Price per unit is required for quantity-based products',
  path: ['price_per_unit'],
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

export function ProductForm() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEdit = !!id;
  const { data: product } = useProduct(id ? parseInt(id) : 0);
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
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(productSchema),
    defaultValues: product
      ? {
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
        }
      : {
          unit_type: 'quantity',
        },
  });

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
        if (isEdit && product) {
          imageUrl = await uploadProductImage(imageFile, product.id);
        } else {
          // For new products, we'll upload after creation
          // For now, create product first
        }
      }

      // Ensure price_per_unit is set for weight-based products (database requires NOT NULL)
      // Clean up undefined values and ensure proper number conversion
      const formData: ProductFormData = {
        name: data.name,
        description: data.description || undefined,
        category_id: data.category_id || null,
        unit_type: data.unit_type,
        barcode: data.barcode || undefined,
        price_per_unit: data.unit_type === 'weight' 
          ? (data.price_per_kg ?? 0) 
          : (data.price_per_unit ?? 0),
        price_per_kg: data.unit_type === 'weight' ? data.price_per_kg : undefined,
        stock_quantity: data.unit_type === 'quantity' ? (data.stock_quantity ?? 0) : undefined,
        stock_weight_kg: data.unit_type === 'weight' ? (data.stock_weight_kg ?? 0) : undefined,
        low_stock_threshold: data.unit_type === 'quantity' ? data.low_stock_threshold : undefined,
        low_stock_threshold_kg: data.unit_type === 'weight' ? data.low_stock_threshold_kg : undefined,
      };

      console.log('Submitting product data:', formData);

      if (isEdit && id) {
        await updateProduct.mutateAsync({
          id: parseInt(id),
          ...formData,
          image_url: imageUrl || null,
        });
      } else {
        const newProduct = await createProduct.mutateAsync({
          ...formData,
          image_url: null,
        });
        
        if (imageFile && newProduct) {
          imageUrl = await uploadProductImage(imageFile, newProduct.id);
          await updateProduct.mutateAsync({
            id: newProduct.id,
            image_url: imageUrl || null,
          });
        }
      }

      navigate('/products');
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
    <div className="max-w-2xl mx-auto space-y-6 px-4">
      <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
        {isEdit ? 'Edit Product' : 'Add Product'}
      </h1>

      <Card>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit, (errors) => {
            console.error('Form validation errors:', errors);
            const firstError = Object.values(errors)[0] as any;
            if (firstError?.message) {
              alert(`Validation Error: ${firstError.message}`);
            }
          })} className="space-y-6">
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
              {...register('category_id', { 
                setValueAs: (value) => value === '' ? null : Number(value)
              })}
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
                  {...register('price_per_unit', { 
                    setValueAs: (value) => value === '' || value === undefined ? undefined : Number(value)
                  })}
                  type="number"
                  step="0.01"
                  required
                  error={errors.price_per_unit?.message}
                />
                <Input
                  label="Stock Quantity"
                  {...register('stock_quantity', { 
                    setValueAs: (value) => value === '' || value === undefined ? undefined : Number(value)
                  })}
                  type="number"
                />
                <Input
                  label="Low Stock Threshold"
                  {...register('low_stock_threshold', { 
                    setValueAs: (value) => value === '' || value === undefined ? undefined : Number(value)
                  })}
                  type="number"
                />
              </>
            ) : (
              <>
                <Input
                  label="Price per kg (₹)"
                  {...register('price_per_kg', { 
                    setValueAs: (value) => value === '' || value === undefined ? undefined : Number(value)
                  })}
                  type="number"
                  step="0.01"
                  required
                  error={errors.price_per_kg?.message}
                />
                <Input
                  label="Stock Weight (kg)"
                  {...register('stock_weight_kg', { 
                    setValueAs: (value) => value === '' || value === undefined ? undefined : Number(value)
                  })}
                  type="number"
                  step="0.001"
                />
                <Input
                  label="Low Stock Threshold (kg)"
                  {...register('low_stock_threshold_kg', { 
                    setValueAs: (value) => value === '' || value === undefined ? undefined : Number(value)
                  })}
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
                className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-orange-50 file:text-orange-700 hover:file:bg-orange-100"
              />
              {imagePreview && (
                <img
                  src={imagePreview}
                  alt="Preview"
                  className="mt-4 w-48 h-48 object-cover rounded-lg"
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
                {isEdit ? 'Update Product' : 'Create Product'}
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => navigate('/products')}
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

