// ============================================
// TypeScript Types for Database Tables
// ============================================

export type UserRole = 'owner' | 'manager';
export type UnitType = 'quantity' | 'weight';

export interface User {
  id: number;
  email: string;
  full_name: string | null;
  role: UserRole;
  created_at: string;
  updated_at: string;
}

export interface Profile {
  id: number;
  auth_user_id: string; // UUID
  user_id: number;
  created_at: string;
}

export interface Category {
  id: number;
  user_id: number;
  name: string;
  description: string | null;
  created_at: string;
  updated_at: string;
}

export interface Product {
  id: number;
  user_id: number;
  category_id: number | null;
  name: string;
  description: string | null;
  price_per_unit: number;
  price_per_kg: number | null;
  stock_quantity: number;
  stock_weight_kg: number;
  unit_type: UnitType;
  barcode: string | null;
  image_url: string | null;
  low_stock_threshold: number;
  low_stock_threshold_kg: number;
  created_at: string;
  updated_at: string;
}

export interface Customer {
  id: number;
  user_id: number;
  name: string;
  email: string | null;
  phone: string | null;
  address: string | null;
  created_at: string;
  updated_at: string;
}

export interface Sale {
  id: number;
  user_id: number;
  customer_id: number | null;
  product_id: number;
  quantity: number | null;
  weight_kg: number | null;
  unit_price: number;
  total_amount: number;
  sale_date: string;
  notes: string | null;
}

export interface Expense {
  id: number;
  user_id: number;
  category_name: string;
  amount: number;
  description: string | null;
  expense_date: string;
  created_at: string;
  updated_at: string;
}

// ============================================
// RPC Payload Types
// ============================================

export interface CreateSaleParams {
  customer_id: number | null;
  product_id: number;
  quantity?: number;
  weight_kg?: number;
  unit_price?: number; // Optional - calculated internally by useCreateSale hook
  notes?: string;
}

export interface CreateSaleResponse {
  success: boolean;
  sale_id?: number;
  total_amount?: number;
  error?: string;
}

export interface DashboardStats {
  total_revenue: number;
  total_sales_today: number;
  total_expenses: number;
  low_stock_count: number;
}

export interface BulkInsertProductsParams {
  products: Array<{
    category_id?: number;
    name: string;
    description?: string;
    price_per_unit: number;
    price_per_kg?: number;
    stock_quantity?: number;
    stock_weight_kg?: number;
    unit_type?: UnitType;
    barcode?: string;
  }>;
}

export interface BulkInsertCustomersParams {
  customers: Array<{
    name: string;
    email?: string;
    phone?: string;
    address?: string;
  }>;
}

// ============================================
// Form Types
// ============================================

export interface ProductFormData {
  name: string;
  description?: string;
  category_id?: number | null;
  price_per_unit: number;
  price_per_kg?: number | null;
  stock_quantity?: number;
  stock_weight_kg?: number;
  unit_type: UnitType;
  barcode?: string;
  low_stock_threshold?: number;
  low_stock_threshold_kg?: number;
  image_url?: string | null;
}

export interface CustomerFormData {
  name: string;
  email?: string;
  phone?: string;
  address?: string;
}

export interface SaleFormData {
  customer_id?: number;
  product_id: number;
  quantity?: number;
  weight_kg?: number;
  notes?: string;
}

export interface ExpenseFormData {
  category_name: string;
  amount: number;
  description?: string;
  expense_date: string;
}

export interface CategoryFormData {
  name: string;
  description?: string;
}

