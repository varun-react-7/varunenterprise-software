// ============================================
// Sales Hooks (TanStack Query)
// ============================================

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { getCurrentUserId } from '../lib/supabase';
import type { Sale, CreateSaleParams, CreateSaleResponse } from '../types/database';

export function useSales() {
  return useQuery({
    queryKey: ['sales'],
    queryFn: async () => {
      const userId = await getCurrentUserId();
      if (!userId) throw new Error('Not authenticated');

      const { data, error } = await supabase
        .from('sales')
        .select('*, products(name, unit_type), customers(name)')
        .eq('user_id', userId)
        .order('sale_date', { ascending: false });

      if (error) throw error;
      return data as Sale[];
    },
  });
}

export function useCreateSale() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: CreateSaleParams) => {
      const userId = await getCurrentUserId();
      if (!userId) throw new Error('Not authenticated');

      // Get product to determine unit price
      const { data: product, error: productError } = await supabase
        .from('products')
        .select('price_per_unit, price_per_kg, unit_type')
        .eq('id', params.product_id)
        .eq('user_id', userId)
        .single();

      if (productError || !product) throw new Error('Product not found');

      const unitPrice = product.unit_type === 'weight' 
        ? (product.price_per_kg ?? 0)
        : product.price_per_unit;

      // Call RPC function
      const { data: result, error } = await supabase.rpc('create_sale_and_update_stock', {
        p_user_id: userId,
        p_customer_id: params.customer_id ?? null,
        p_product_id: params.product_id,
        p_unit_price: unitPrice,
        p_quantity: params.quantity ?? null,
        p_weight_kg: params.weight_kg ?? null,
        p_notes: params.notes ?? null,
      });

      if (error) throw error;
      return result as CreateSaleResponse;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sales'] });
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}

export function useDashboardStats() {
  return useQuery({
    queryKey: ['dashboard'],
    queryFn: async () => {
      const userId = await getCurrentUserId();
      if (!userId) throw new Error('Not authenticated');

      const { data, error } = await supabase.rpc('get_dashboard_stats', {
        p_user_id: userId,
      });

      if (error) throw error;
      return data;
    },
  });
}

