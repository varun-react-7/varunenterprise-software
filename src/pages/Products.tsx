// ============================================
// Products List Page
// ============================================

import { useProducts } from '../hooks/useProducts';
import { useDeleteProduct } from '../hooks/useProducts';
import { useCategories } from '../hooks/useCategories';
import { useUserRole } from '../hooks/useAuth';
import { useState, useMemo } from 'react';
import { Button, Card, CardContent, LoadingSpinner, Modal, Select } from '../components/ui';
import { ProductFormModal } from '../components/ProductFormModal';

export function Products() {
  const { data: products, isLoading } = useProducts();
  const { data: categories, isLoading: categoriesLoading } = useCategories();
  const { data: role } = useUserRole();
  const deleteProduct = useDeleteProduct();
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingProductId, setEditingProductId] = useState<number | null>(null);
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null);

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    setDeletingId(id);
    try {
      await deleteProduct.mutateAsync(id);
    } finally {
      setDeletingId(null);
    }
  };

  // Filter products based on selected category
  const filteredProducts = useMemo(() => {
    if (!products) return [];
    if (selectedCategoryId === null) return products;
    return products.filter(product => product.category_id === selectedCategoryId);
  }, [products, selectedCategoryId]);

  // Prepare category options for the filter dropdown
  const categoryOptions = useMemo(() => {
    const options = [{ value: '', label: 'All Categories' }];
    if (categories) {
      categories.forEach(category => {
        options.push({ value: category.id.toString(), label: category.name });
      });
    }
    return options;
  }, [categories]);

  if (isLoading || categoriesLoading) {
    return (
      <div className="flex justify-center items-center py-12">
        <LoadingSpinner text="Loading products..." />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Products</h1>
        <Button 
          className="w-full sm:w-auto"
          onClick={() => {
            setEditingProductId(null);
            setShowForm(true);
          }}
        >
          + Add Product
        </Button>
      </div>

      {/* Category Filter */}
      {categories && categories.length > 0 && (
        <div className="max-w-xs">
          <Select
            label="Filter by Category"
            options={categoryOptions}
            placeholder="All Categories"
            value={selectedCategoryId === null ? '' : selectedCategoryId.toString()}
            onChange={(e) => {
              const value = e.target.value;
              setSelectedCategoryId(value === '' ? null : parseInt(value, 10));
            }}
            className="w-full"
          />
        </div>
      )}

      <Modal
        isOpen={showForm}
        onClose={() => {
          setShowForm(false);
          setEditingProductId(null);
        }}
        title={editingProductId ? 'Edit Product' : 'Add Product'}
        size="xl"
      >
        <ProductFormModal
          productId={editingProductId}
          onSuccess={() => {
            setShowForm(false);
            setEditingProductId(null);
          }}
          onCancel={() => {
            setShowForm(false);
            setEditingProductId(null);
          }}
        />
      </Modal>

      {!products || products.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <p className="text-gray-600">No products yet. Add your first product!</p>
          </CardContent>
        </Card>
      ) : filteredProducts.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <p className="text-gray-600">
              {selectedCategoryId === null 
                ? 'No products yet. Add your first product!' 
                : 'No products found in this category.'}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredProducts.map((product) => (
            <Card key={product.id} className="hover:shadow-md transition-shadow" padding="sm">
              <CardContent>
              {product.image_url && product.image_url.trim() !== '' && (
                <img
                  src={product.image_url}
                  alt={product.name}
                  className="w-full h-48 object-cover rounded-lg mb-4"
                />
              )}
              <h3 className="text-lg font-semibold text-gray-900">{product.name}</h3>
              <p className="text-sm text-gray-600 mt-1">{product.description}</p>
              <div className="mt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Price:</span>
                  <span className="font-semibold">
                    ₹{product.unit_type === 'weight' 
                      ? (product.price_per_kg || 0).toFixed(2) + '/kg'
                      : product.price_per_unit.toFixed(2) + '/unit'}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Stock:</span>
                  <span className={`font-semibold ${
                    (product.unit_type === 'quantity' && product.stock_quantity <= product.low_stock_threshold) ||
                    (product.unit_type === 'weight' && product.stock_weight_kg <= product.low_stock_threshold_kg)
                      ? 'text-red-600'
                      : 'text-gray-900'
                  }`}>
                    {product.unit_type === 'quantity'
                      ? `${product.stock_quantity} units`
                      : `${product.stock_weight_kg} kg`}
                  </span>
                </div>
              </div>
                <div className="mt-4 flex flex-col sm:flex-row gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    className="w-full sm:flex-1"
                    onClick={() => {
                      setEditingProductId(product.id);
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
                      onClick={() => handleDelete(product.id)}
                      disabled={deletingId === product.id}
                      isLoading={deletingId === product.id}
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

