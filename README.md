# Varun Enterprise - Retail Management System

A complete production-ready retail management web application built with React + TypeScript + Tailwind CSS, using Supabase as the backend (authentication, database, storage, and server-side logic via Postgres functions).

## Features

- ✅ **Supabase Auth** - Email/password authentication with role-based access (Owner/Manager)
- ✅ **Product Management** - CRUD operations with category assignment, image upload, and dual pricing modes (quantity-based and weight-based)
- ✅ **Customer Management** - CRUD operations with per-customer purchase history
- ✅ **Sales Creation** - Atomic sale creation with automatic stock decrement via Postgres RPC
- ✅ **Dashboard** - Revenue, profit, expenses, sales today, and low stock alerts
- ✅ **Role System** - Owner (full access) and Manager (limited access)
- ✅ **Expenses Tracking** - Owner-only expense management
- ✅ **Category Management** - Organize products with category counts
- ✅ **Mobile-First Design** - Responsive UI optimized for mobile devices

## Tech Stack

- **Frontend**: React 19 + TypeScript + Tailwind CSS
- **Routing**: React Router v6
- **State Management**: TanStack Query (React Query)
- **Forms**: React Hook Form + Zod validation
- **Backend**: Supabase (PostgreSQL + Auth + Storage)
- **Build Tool**: Vite

## Prerequisites

- Node.js 18+ and npm/yarn
- A Supabase account (free tier works)
- Git

## Setup Instructions

### 1. Clone and Install Dependencies

```bash
# Install dependencies
npm install
```

### 2. Create Supabase Project

1. Go to [https://app.supabase.com](https://app.supabase.com)
2. Click "New Project"
3. Fill in project details (name, database password, region)
4. Wait for project to be created (2-3 minutes)

### 3. Set Up Database Schema

1. In Supabase Dashboard, go to **SQL Editor**
2. Open and run `supabase/schema.sql` - This creates all tables, functions, and indices
3. Open and run `supabase/rls_policies.sql` - This sets up Row-Level Security policies
4. Open and run `supabase/storage_setup.sql` - This configures the product-images storage bucket

### 4. Configure Environment Variables

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```

2. Get your Supabase credentials:
   - Go to **Settings** → **API** in Supabase Dashboard
   - Copy **Project URL** → `VITE_SUPABASE_URL`
   - Copy **anon/public key** → `VITE_SUPABASE_ANON_KEY`

3. Update `.env` with your credentials:
   ```env
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key-here
   ```

### 5. Configure Storage Bucket (if not done via SQL)

1. Go to **Storage** in Supabase Dashboard
2. Ensure `product-images` bucket exists (created by `storage_setup.sql`)
3. If needed, create bucket manually:
   - Name: `product-images`
   - Public: Yes
   - File size limit: 5MB
   - Allowed MIME types: `image/jpeg`, `image/png`, `image/webp`, `image/gif`

### 6. Create First Owner User

**Important**: You need to create the first owner user manually. Follow these steps:

#### Option A: Using Supabase Dashboard (Recommended)

1. Go to **Authentication** → **Users** in Supabase Dashboard
2. Click **Add User** → **Create New User**
3. Enter email and password (temporary password)
4. Copy the **User UUID** (you'll need this)

5. Go to **SQL Editor** and run:
   ```sql
   -- Replace 'user-uuid-here' with the UUID from step 4
   -- Replace 'owner@example.com' with the actual email
   -- Replace 'Owner Name' with the actual name

   INSERT INTO users (email, full_name, role)
   VALUES ('owner@example.com', 'Owner Name', 'owner')
   RETURNING id;

   -- Note the returned id, then run:
   INSERT INTO profiles (auth_user_id, user_id)
   VALUES ('user-uuid-here', <id-from-above>);
   ```

#### Option B: Using Client-Side Script (After First Login)

1. Sign up/login via the app UI
2. Open browser console (F12)
3. Run this script (replace values):
   ```javascript
   // Get current auth user
   const { data: { user } } = await supabase.auth.getUser();
   
   // Create user record
   const { data: userData } = await supabase
     .from('users')
     .insert({
       email: 'your-email@example.com',
       full_name: 'Your Name',
       role: 'owner'
     })
     .select()
     .single();
   
   // Link profile
   await supabase
     .from('profiles')
     .insert({
       auth_user_id: user.id,
       user_id: userData.id
     });
   ```

### 7. Run the Application

```bash
# Development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

The app will be available at `http://localhost:5173` (or the port shown in terminal).

## Deployment

### Deploy to Vercel (Recommended)

1. Push your code to GitHub
2. Go to [vercel.com](https://vercel.com) and import your repository
3. Add environment variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Deploy!

### Deploy to Netlify

1. Push your code to GitHub
2. Go to [netlify.com](https://netlify.com) and import your repository
3. Build command: `npm run build`
4. Publish directory: `dist`
5. Add environment variables in **Site Settings** → **Environment Variables**

## Project Structure

```
varunenterprise-software/
├── supabase/
│   ├── schema.sql          # Database schema (tables, functions, indices)
│   ├── rls_policies.sql    # Row-Level Security policies
│   └── storage_setup.sql   # Storage bucket configuration
├── src/
│   ├── components/         # Reusable React components
│   ├── hooks/              # Custom hooks (TanStack Query, Auth)
│   ├── lib/                # Utilities (Supabase client, storage)
│   ├── pages/              # Page components
│   ├── types/              # TypeScript type definitions
│   ├── App.tsx             # Main app component with routing
│   └── main.tsx            # Entry point
├── .env.example            # Environment variables template
└── README.md               # This file
```

## Key Database Functions

### `create_sale_and_update_stock`
Atomic function that:
- Validates stock availability
- Decrements stock (quantity or weight)
- Creates sale record
- Returns success/failure

**Usage** (called automatically by frontend):
```sql
SELECT create_sale_and_update_stock(
  p_user_id := 1,
  p_customer_id := 2,
  p_product_id := 3,
  p_quantity := 5,
  p_unit_price := 100.00
);
```

### `get_dashboard_stats`
Returns aggregated dashboard statistics:
- Total revenue
- Total sales today
- Total expenses
- Low stock count

## Role-Based Access Control

### Owner
- Full access to all features
- Can manage expenses
- Can delete products/categories
- Can manage users

### Manager
- Can add/edit customers
- Can create sales
- Can view products
- **Cannot** delete products
- **Cannot** manage expenses
- **Cannot** delete categories

## Testing RLS Policies

1. Create two test users (one owner, one manager)
2. Sign in as manager
3. Try to access `/expenses` - should be blocked
4. Try to delete a product - should fail
5. Sign in as owner - should have full access

## Troubleshooting

### "Missing Supabase environment variables"
- Ensure `.env` file exists with correct values
- Restart dev server after changing `.env`

### "Not authenticated" errors
- Check if user is logged in
- Verify `profiles` table has correct mapping
- Check RLS policies are enabled

### Image upload fails
- Verify `product-images` bucket exists
- Check bucket is public
- Verify storage policies are set correctly

### RPC function errors
- Ensure `schema.sql` ran successfully
- Check function exists in Supabase Dashboard → Database → Functions
- Verify user has correct permissions

## Support

For issues or questions:
1. Check Supabase Dashboard logs
2. Check browser console for errors
3. Verify all SQL scripts ran successfully
4. Ensure environment variables are correct

## License

This project is proprietary software for Varun Enterprise.
