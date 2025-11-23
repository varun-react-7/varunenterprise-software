// ============================================
// Category Form Component
// ============================================

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useCreateCategory, useUpdateCategory, useCategory } from '../hooks/useCategories';
import { useEffect } from 'react';
import { Input, Textarea, Button } from './ui';

const categorySchema = z.object({
  name: z.string().min(1, 'Name is required'),
  description: z.string().optional(),
});

type FormData = z.infer<typeof categorySchema>;

export function CategoryForm({
  categoryId,
  onSuccess,
  onCancel,
}: {
  categoryId: number | null;
  onSuccess: () => void;
  onCancel: () => void;
}) {
  const { data: category } = useCategory(categoryId || 0);
  const createCategory = useCreateCategory();
  const updateCategory = useUpdateCategory();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(categorySchema),
  });

  useEffect(() => {
    if (category) {
      reset({
        name: category.name,
        description: category.description || '',
      });
    }
  }, [category, reset]);

  const onSubmit = async (data: FormData) => {
    try {
      if (categoryId) {
        await updateCategory.mutateAsync({ id: categoryId, ...data });
      } else {
        await createCategory.mutateAsync(data);
      }
      onSuccess();
    } catch (error: any) {
      alert(error.message || 'Failed to save category');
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

      <Textarea
        label="Description"
        {...register('description')}
        rows={3}
      />

      <div className="flex flex-col sm:flex-row gap-4">
        <Button
          type="submit"
          className="w-full sm:flex-1"
          isLoading={createCategory.isPending || updateCategory.isPending}
        >
          {categoryId ? 'Update Category' : 'Create Category'}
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

