# Varun Enterprise - Complete Retail Management System

## [title]
**Varun Enterprise** - A production-ready retail management web application built with React + TypeScript + Tailwind CSS, using Supabase as the complete backend (Auth, Database, Storage, RPC functions). No external Node.js server required.

## [deliverables]

### SQL Files
- `supabase/schema.sql` - Complete database schema with tables, functions, indices, and triggers
- `supabase/rls_policies.sql` - Row-Level Security policies for owner/manager roles
- `supabase/storage_setup.sql` - Storage bucket configuration and policies
- `supabase/setup.sql` - Consolidated setup file (runs everything at once)

### Frontend Structure
- `src/types/database.ts` - TypeScript types for all database tables and RPC payloads
- `src/lib/supabase.ts` - Supabase client configuration and helper functions
- `src/lib/storage.ts` - Image upload/delete utilities for Supabase Storage
- `src/hooks/useAuth.ts` - Authentication hooks (login, signup, logout, user role)
- `src/hooks/useProducts.ts` - Product CRUD hooks with TanStack Query
- `src/hooks/useCustomers.ts` - Customer CRUD hooks with purchase history
- `src/hooks/useSales.ts` - Sales creation via RPC and dashboard stats
- `src/hooks/useCategories.ts` - Category management hooks
- `src/hooks/useExpenses.ts` - Expense management hooks (owner-only)
- `src/components/Layout.tsx` - Main layout with navigation
- `src/components/ProtectedRoute.tsx` - Route protection component
- `src/components/CategoryForm.tsx` - Reusable category form
- `src/components/ExpenseForm.tsx` - Reusable expense form
- `src/pages/Login.tsx` - Authentication page
- `src/pages/Dashboard.tsx` - Main dashboard with stats and quick actions
- `src/pages/Products.tsx` - Product list with image previews
- `src/pages/ProductForm.tsx` - Create/edit product with image upload
- `src/pages/Customers.tsx` - Customer list
- `src/pages/CustomerForm.tsx` - Create/edit customer
- `src/pages/CustomerDetail.tsx` - Customer detail with purchase history
- `src/pages/Sales.tsx` - Sales list
- `src/pages/SaleForm.tsx` - Create sale with atomic stock update
- `src/pages/Categories.tsx` - Category management
- `src/pages/Expenses.tsx` - Expense tracking (owner-only)
- `src/App.tsx` - Main app with React Router setup
- `tailwind.config.js` - Tailwind CSS configuration
- `postcss.config.js` - PostCSS configuration
- `.env.example` - Environment variables template
- `README.md` - Complete setup and deployment guide
- `ONBOARDING.md` - Quick start guide for owners

## [sql_schema]

### Tables Created
1. **users** - Integer ID users table (SERIAL primary key)
   - Links to Supabase Auth via `profiles` table
   - Role: 'owner' or 'manager'
   
2. **profiles** - Links auth.uid (UUID) to users.id (integer)
   - Foreign key to auth.users
   - Foreign key to users

3. **categories** - Product categories
   - user_id for multi-tenancy
   - name, description

4. **products** - Product inventory
   - Supports quantity-based (units) and weight-based (kg) products
   - price_per_unit and price_per_kg
   - stock_quantity and stock_weight_kg
   - barcode support
   - image_url for Supabase Storage
   - low_stock_threshold for alerts

5. **customers** - Customer database
   - name, email, phone, address

6. **sales** - Sales transactions
   - Links to products and customers
   - quantity or weight_kg based on product type
   - total_amount calculated atomically

7. **expenses** - Business expenses (owner-only)
   - category_name, amount, description, expense_date

### Functions Created
1. **create_sale_and_update_stock** - Atomic sale creation
   - Validates stock availability
   - Decrements stock (quantity or weight)
   - Creates sale record
   - Returns JSON with success/failure

2. **get_dashboard_stats** - Dashboard aggregations
   - Total revenue
   - Sales today
   - Total expenses
   - Low stock count

3. **bulk_insert_products** - CSV import support
   - Accepts JSONB array of products
   - Returns inserted count and errors

4. **bulk_insert_customers** - CSV import support
   - Accepts JSONB array of customers
   - Returns inserted count and errors

5. **get_current_user_id** - Helper for RLS
   - Returns integer user_id from auth.uid

6. **is_owner** - Helper for RLS
   - Returns boolean if current user is owner

### Indices Created
- All foreign keys indexed
- user_id columns indexed for multi-tenancy
- sale_date indexed for dashboard queries
- barcode indexed for product lookup

## [rls_and_policies]

### Row-Level Security Enabled On
- users, profiles, categories, products, customers, sales, expenses

### Policy Structure
- **Profiles**: Users can view/insert own profile
- **Users**: Users view own record; owners view all users
- **Categories**: Users manage own categories; owners can delete
- **Products**: Users manage own products; owners can delete
- **Customers**: All users can manage own customers
- **Sales**: Users create own sales; owners can update/delete
- **Expenses**: Owner-only access (view, insert, update, delete)

### Testing RLS
1. Create owner user and manager user
2. Sign in as manager → try accessing `/expenses` → should be blocked
3. Sign in as manager → try deleting product → should fail
4. Sign in as owner → should have full access

## [supabase_storage]

### Bucket Configuration
- **Bucket Name**: `product-images`
- **Public**: Yes (for direct image URLs)
- **File Size Limit**: 5MB
- **Allowed MIME Types**: image/jpeg, image/png, image/webp, image/gif

### Storage Path Structure
```
product-images/
  └── {user_id}/
      └── {product_id}/
          └── {timestamp}.{ext}
```

### Storage Policies
- Authenticated users can upload to own folder (`{user_id}/...`)
- Authenticated users can update/delete own images
- Public read access for all images

### Example Upload
```typescript
const filePath = `${userId}/${productId}/${Date.now()}.jpg`;
const { data } = supabase.storage
  .from('product-images')
  .getPublicUrl(filePath);
```

## [frontend_structure]

```
src/
├── components/          # Reusable components
│   ├── Layout.tsx       # Main layout with nav
│   ├── ProtectedRoute.tsx
│   ├── CategoryForm.tsx
│   └── ExpenseForm.tsx
├── hooks/              # Custom hooks
│   ├── useAuth.ts       # Authentication
│   ├── useProducts.ts   # Product CRUD
│   ├── useCustomers.ts  # Customer CRUD
│   ├── useSales.ts      # Sales & dashboard
│   ├── useCategories.ts # Categories
│   └── useExpenses.ts   # Expenses
├── lib/                # Utilities
│   ├── supabase.ts      # Supabase client
│   └── storage.ts       # Image upload
├── pages/              # Page components
│   ├── Login.tsx
│   ├── Dashboard.tsx
│   ├── Products.tsx
│   ├── ProductForm.tsx
│   ├── Customers.tsx
│   ├── CustomerForm.tsx
│   ├── CustomerDetail.tsx
│   ├── Sales.tsx
│   ├── SaleForm.tsx
│   ├── Categories.tsx
│   └── Expenses.tsx
├── types/              # TypeScript types
│   └── database.ts      # All DB types
├── App.tsx             # Router setup
└── main.tsx            # Entry point
```

## [core_components]

### Supabase Client (`src/lib/supabase.ts`)
```typescript
import { createClient } from '@supabase/supabase-js';

export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
);

export async function getCurrentUserId(): Promise<number | null> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data } = await supabase
    .from('profiles')
    .select('user_id')
    .eq('auth_user_id', user.id)
    .single();
  return data?.user_id || null;
}
```

### Product Form (`src/pages/ProductForm.tsx`)
- React Hook Form with Zod validation
- Supports quantity-based and weight-based products
- Image upload with preview
- Category selection
- Barcode input

### Image Upload (`src/lib/storage.ts`)
```typescript
export async function uploadProductImage(
  file: File,
  productId: number
): Promise<string> {
  const userId = await getCurrentUserId();
  const filePath = `${userId}/${productId}/${Date.now()}.${fileExt}`;
  await supabase.storage
    .from('product-images')
    .upload(filePath, file);
  return supabase.storage
    .from('product-images')
    .getPublicUrl(filePath).data.publicUrl;
}
```

### Sale RPC Call (`src/hooks/useSales.ts`)
```typescript
const { data } = await supabase.rpc('create_sale_and_update_stock', {
  p_user_id: userId,
  p_customer_id: customerId,
  p_product_id: productId,
  p_quantity: quantity,
  p_unit_price: unitPrice,
});
// Returns: { success: true, sale_id: 123, total_amount: 500.00 }
```

## [hooks_and_queries]

### TanStack Query Setup
```typescript
const queryClient = new QueryClient({
  defaultOptions: {
    queries: { refetchOnWindowFocus: false, retry: 1 }
  }
});
```

### Example Product Hook
```typescript
export function useProducts() {
  return useQuery({
    queryKey: ['products'],
    queryFn: async () => {
      const userId = await getCurrentUserId();
      const { data } = await supabase
        .from('products')
        .select('*, categories(name)')
        .eq('user_id', userId);
      return data;
    }
  });
}
```

### React Hook Form Integration
```typescript
const { register, handleSubmit, formState: { errors } } = useForm({
  resolver: zodResolver(productSchema),
});

<form onSubmit={handleSubmit(onSubmit)}>
  <input {...register('name')} />
  {errors.name && <p>{errors.name.message}</p>}
</form>
```

## [typescript_types]

### Database Types (`src/types/database.ts`)
```typescript
export interface Product {
  id: number;
  user_id: number;
  category_id: number | null;
  name: string;
  price_per_unit: number;
  price_per_kg: number | null;
  stock_quantity: number;
  stock_weight_kg: number;
  unit_type: 'quantity' | 'weight';
  barcode: string | null;
  image_url: string | null;
  // ... more fields
}

export interface CreateSaleParams {
  customer_id: number | null;
  product_id: number;
  quantity?: number;
  weight_kg?: number;
  unit_price: number;
}

export interface CreateSaleResponse {
  success: boolean;
  sale_id?: number;
  total_amount?: number;
  error?: string;
}
```

## [deployment_readme]

### Local Development
1. Install dependencies: `npm install`
2. Copy `.env.example` to `.env`
3. Add Supabase credentials to `.env`
4. Run SQL scripts in Supabase Dashboard
5. Create first owner user (see ONBOARDING.md)
6. Start dev server: `npm run dev`

### Environment Variables
```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

### Supabase Setup Steps
1. Create project at app.supabase.com
2. Run `supabase/setup.sql` in SQL Editor
3. Verify storage bucket exists
4. Create owner user via SQL or Dashboard
5. Test RLS policies

### Deploy to Vercel
1. Push to GitHub
2. Import repository in Vercel
3. Add environment variables
4. Deploy (auto-detects Vite)

### Deploy to Netlify
1. Push to GitHub
2. Import repository in Netlify
3. Build command: `npm run build`
4. Publish directory: `dist`
5. Add environment variables

## [notes_and_testing]

### Edge Cases Handled
- Stock validation before sale creation
- Insufficient stock error messages
- Image upload failures
- RLS policy enforcement
- Role-based UI rendering
- Null/undefined handling in forms

### Testing Steps
1. **Create Owner User**
   - Via Supabase Dashboard → Auth → Users
   - Create user record with `role = 'owner'`
   - Link profile via SQL

2. **Create Manager User**
   - Same process with `role = 'manager'`

3. **Test RLS**
   - Manager cannot access expenses
   - Manager cannot delete products
   - Owner has full access

4. **Test Sale Creation**
   - Create product with stock
   - Create sale via UI
   - Verify stock decremented
   - Verify sale record created

5. **Test Image Upload**
   - Upload product image
   - Verify URL stored
   - Verify image displays

6. **Test Dashboard**
   - Create sales and expenses
   - Verify stats update
   - Check low stock alerts

### RPC Function Testing
```sql
-- Test sale creation
SELECT create_sale_and_update_stock(
  p_user_id := 1,
  p_customer_id := 1,
  p_product_id := 1,
  p_quantity := 5,
  p_unit_price := 100.00
);

-- Test dashboard stats
SELECT get_dashboard_stats(1);
```

### Common Issues
- **"Not authenticated"**: Check profiles table mapping
- **RLS blocking**: Verify policies enabled and user role correct
- **Image upload fails**: Check bucket exists and is public
- **RPC errors**: Verify functions created successfully

---

## Welcome Output

**🎉 Welcome to Varun Enterprise!**

Your retail management system is ready. To get started:

1. **Create your first owner account**:
   - Go to Supabase Dashboard → Authentication → Users
   - Create a new user with email/password
   - Copy the User UUID
   - Run this SQL (replace values):
     ```sql
     INSERT INTO users (email, full_name, role)
     VALUES ('your-email@example.com', 'Your Name', 'owner')
     RETURNING id;
     
     INSERT INTO profiles (auth_user_id, user_id)
     VALUES ('user-uuid-from-auth', <id-from-above>);
     ```

2. **Configure RLS**: Already done via `supabase/setup.sql` - all policies are active

3. **Login** and start managing your store!

See `ONBOARDING.md` for detailed instructions.

