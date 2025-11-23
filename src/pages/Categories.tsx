// ============================================
// Categories List Page
// ============================================

import { useState } from 'react';
import { useCategories, useDeleteCategory } from '../hooks/useCategories';
import { useUserRole } from '../hooks/useAuth';
import { CategoryForm } from '../components/CategoryForm';
import { Button, Card, CardContent, LoadingSpinner, Modal } from '../components/ui';

export function Categories() {
  const { data: categories, isLoading } = useCategories();
  const { data: role } = useUserRole();
  const deleteCategory = useDeleteCategory();
  const [showForm, setShowForm] = useState(false);
  const [editingCategory, setEditingCategory] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this category?')) return;
    setDeletingId(id);
    try {
      await deleteCategory.mutateAsync(id);
    } finally {
      setDeletingId(null);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-12">
        <LoadingSpinner text="Loading categories..." />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Categories</h1>
        <Button
          onClick={() => {
            setEditingCategory(null);
            setShowForm(true);
          }}
          className="w-full sm:w-auto"
        >
          + Add Category
        </Button>
      </div>

      <Modal
        isOpen={showForm}
        onClose={() => {
          setShowForm(false);
          setEditingCategory(null);
        }}
        title={editingCategory ? 'Edit Category' : 'Add Category'}
        size="md"
      >
        <CategoryForm
          categoryId={editingCategory}
          onSuccess={() => {
            setShowForm(false);
            setEditingCategory(null);
          }}
          onCancel={() => {
            setShowForm(false);
            setEditingCategory(null);
          }}
        />
      </Modal>

      {!categories || categories.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <p className="text-gray-600">No categories yet. Add your first category!</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category: any) => (
            <Card key={category.id} className="hover:shadow-md transition-shadow">
              <CardContent>
              <h3 className="text-lg font-semibold text-gray-900">{category.name}</h3>
              {category.description && (
                <p className="text-sm text-gray-600 mt-2">{category.description}</p>
              )}
                <div className="mt-4 flex flex-col sm:flex-row gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    className="w-full sm:flex-1"
                    onClick={() => {
                      setEditingCategory(category.id);
                      setShowForm(true);
                    }}
                  >
                    Edit
                  </Button>
                  {role === 'owner' && (
                    <Button
                      variant="danger"
                      size="sm"
                      className="w-full sm:flex-1"
                      onClick={() => handleDelete(category.id)}
                      disabled={deletingId === category.id}
                      isLoading={deletingId === category.id}
                    >
                      Delete
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

