-- ============================================
-- Varun Enterprise - Complete Supabase Setup
-- ============================================
-- Run this file in Supabase SQL Editor to set up everything at once
-- This combines schema, RLS policies, and storage setup

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- TABLES
-- ============================================

-- Users table (integer ID for internal use)
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    full_name VARCHAR(255),
    role VARCHAR(20) NOT NULL DEFAULT 'manager' CHECK (role IN ('owner', 'manager')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Profiles table (links Supabase Auth UUID to users.id)
CREATE TABLE IF NOT EXISTS profiles (
    id SERIAL PRIMARY KEY,
    auth_user_id UUID UNIQUE NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    user_id INTEGER UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Categories table
CREATE TABLE IF NOT EXISTS categories (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Products table
CREATE TABLE IF NOT EXISTS products (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    price_per_unit DECIMAL(10, 2) NOT NULL,
    price_per_kg DECIMAL(10, 2),
    stock_quantity INTEGER DEFAULT 0,
    stock_weight_kg DECIMAL(10, 3) DEFAULT 0,
    unit_type VARCHAR(20) NOT NULL DEFAULT 'quantity' CHECK (unit_type IN ('quantity', 'weight')),
    barcode VARCHAR(255),
    image_url TEXT,
    low_stock_threshold INTEGER DEFAULT 10,
    low_stock_threshold_kg DECIMAL(10, 3) DEFAULT 1.0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Customers table
CREATE TABLE IF NOT EXISTS customers (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255),
    phone VARCHAR(50),
    address TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Sales table
CREATE TABLE IF NOT EXISTS sales (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    customer_id INTEGER REFERENCES customers(id) ON DELETE SET NULL,
    product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
    quantity INTEGER,
    weight_kg DECIMAL(10, 3),
    unit_price DECIMAL(10, 2) NOT NULL,
    total_amount DECIMAL(10, 2) NOT NULL,
    sale_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    notes TEXT
);

-- Expenses table
CREATE TABLE IF NOT EXISTS expenses (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    category_name VARCHAR(255) NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    description TEXT,
    expense_date DATE NOT NULL DEFAULT CURRENT_DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- INDICES
-- ============================================

CREATE INDEX IF NOT EXISTS idx_profiles_auth_user_id ON profiles(auth_user_id);
CREATE INDEX IF NOT EXISTS idx_profiles_user_id ON profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_categories_user_id ON categories(user_id);
CREATE INDEX IF NOT EXISTS idx_products_user_id ON products(user_id);
CREATE INDEX IF NOT EXISTS idx_products_category_id ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_barcode ON products(barcode);
CREATE INDEX IF NOT EXISTS idx_customers_user_id ON customers(user_id);
CREATE INDEX IF NOT EXISTS idx_sales_user_id ON sales(user_id);
CREATE INDEX IF NOT EXISTS idx_sales_customer_id ON sales(customer_id);
CREATE INDEX IF NOT EXISTS idx_sales_product_id ON sales(product_id);
CREATE INDEX IF NOT EXISTS idx_sales_sale_date ON sales(sale_date);
CREATE INDEX IF NOT EXISTS idx_expenses_user_id ON expenses(user_id);
CREATE INDEX IF NOT EXISTS idx_expenses_expense_date ON expenses(expense_date);

-- ============================================
-- FUNCTIONS
-- ============================================

-- Function to create sale and atomically update stock
CREATE OR REPLACE FUNCTION create_sale_and_update_stock(
    p_user_id INTEGER,
    p_customer_id INTEGER,
    p_product_id INTEGER,
    p_unit_price DECIMAL,
    p_quantity INTEGER DEFAULT NULL,
    p_weight_kg DECIMAL DEFAULT NULL,
    p_notes TEXT DEFAULT NULL
)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_product products%ROWTYPE;
    v_total_amount DECIMAL(10, 2);
    v_sale_id INTEGER;
    v_result JSON;
BEGIN
    SELECT * INTO v_product
    FROM products
    WHERE id = p_product_id AND user_id = p_user_id;
    
    IF NOT FOUND THEN
        RETURN json_build_object(
            'success', false,
            'error', 'Product not found'
        );
    END IF;
    
    IF v_product.unit_type = 'quantity' THEN
        IF p_quantity IS NULL OR p_quantity <= 0 THEN
            RETURN json_build_object(
                'success', false,
                'error', 'Invalid quantity'
            );
        END IF;
        
        IF v_product.stock_quantity < p_quantity THEN
            RETURN json_build_object(
                'success', false,
                'error', 'Insufficient stock quantity'
            );
        END IF;
        
        v_total_amount := p_unit_price * p_quantity;
        
        UPDATE products
        SET stock_quantity = stock_quantity - p_quantity,
            updated_at = NOW()
        WHERE id = p_product_id;
        
    ELSIF v_product.unit_type = 'weight' THEN
        IF p_weight_kg IS NULL OR p_weight_kg <= 0 THEN
            RETURN json_build_object(
                'success', false,
                'error', 'Invalid weight'
            );
        END IF;
        
        IF v_product.stock_weight_kg < p_weight_kg THEN
            RETURN json_build_object(
                'success', false,
                'error', 'Insufficient stock weight'
            );
        END IF;
        
        v_total_amount := p_unit_price * p_weight_kg;
        
        UPDATE products
        SET stock_weight_kg = stock_weight_kg - p_weight_kg,
            updated_at = NOW()
        WHERE id = p_product_id;
    ELSE
        RETURN json_build_object(
            'success', false,
            'error', 'Invalid product unit type'
        );
    END IF;
    
    INSERT INTO sales (
        user_id,
        customer_id,
        product_id,
        quantity,
        weight_kg,
        unit_price,
        total_amount,
        notes
    ) VALUES (
        p_user_id,
        p_customer_id,
        p_product_id,
        p_quantity,
        p_weight_kg,
        p_unit_price,
        v_total_amount,
        p_notes
    ) RETURNING id INTO v_sale_id;
    
    RETURN json_build_object(
        'success', true,
        'sale_id', v_sale_id,
        'total_amount', v_total_amount
    );
END;
$$;

-- Function to get dashboard stats
CREATE OR REPLACE FUNCTION get_dashboard_stats(p_user_id INTEGER)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_result JSON;
BEGIN
    SELECT json_build_object(
        'total_revenue', COALESCE(SUM(total_amount), 0),
        'total_sales_today', COUNT(*) FILTER (WHERE sale_date::date = CURRENT_DATE),
        'total_expenses', (
            SELECT COALESCE(SUM(amount), 0)
            FROM expenses
            WHERE user_id = p_user_id
        ),
        'low_stock_count', (
            SELECT COUNT(*)
            FROM products
            WHERE user_id = p_user_id
            AND (
                (unit_type = 'quantity' AND stock_quantity <= low_stock_threshold)
                OR (unit_type = 'weight' AND stock_weight_kg <= low_stock_threshold_kg)
            )
        )
    ) INTO v_result
    FROM sales
    WHERE user_id = p_user_id;
    
    RETURN v_result;
END;
$$;

-- Function to bulk insert products
CREATE OR REPLACE FUNCTION bulk_insert_products(
    p_user_id INTEGER,
    p_products JSONB
)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_product JSONB;
    v_product_id INTEGER;
    v_inserted INTEGER := 0;
    v_errors TEXT[] := ARRAY[]::TEXT[];
BEGIN
    FOR v_product IN SELECT * FROM jsonb_array_elements(p_products)
    LOOP
        BEGIN
            INSERT INTO products (
                user_id,
                category_id,
                name,
                description,
                price_per_unit,
                price_per_kg,
                stock_quantity,
                stock_weight_kg,
                unit_type,
                barcode
            ) VALUES (
                p_user_id,
                (v_product->>'category_id')::INTEGER,
                v_product->>'name',
                v_product->>'description',
                (v_product->>'price_per_unit')::DECIMAL,
                CASE WHEN v_product->>'price_per_kg' IS NOT NULL 
                     THEN (v_product->>'price_per_kg')::DECIMAL 
                     ELSE NULL END,
                COALESCE((v_product->>'stock_quantity')::INTEGER, 0),
                COALESCE((v_product->>'stock_weight_kg')::DECIMAL, 0),
                COALESCE(v_product->>'unit_type', 'quantity'),
                v_product->>'barcode'
            ) RETURNING id INTO v_product_id;
            
            v_inserted := v_inserted + 1;
        EXCEPTION WHEN OTHERS THEN
            v_errors := array_append(v_errors, 
                format('Product %s: %s', v_product->>'name', SQLERRM));
        END;
    END LOOP;
    
    RETURN json_build_object(
        'success', true,
        'inserted', v_inserted,
        'errors', v_errors
    );
END;
$$;

-- Function to bulk insert customers
CREATE OR REPLACE FUNCTION bulk_insert_customers(
    p_user_id INTEGER,
    p_customers JSONB
)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_customer JSONB;
    v_inserted INTEGER := 0;
    v_errors TEXT[] := ARRAY[]::TEXT[];
BEGIN
    FOR v_customer IN SELECT * FROM jsonb_array_elements(p_customers)
    LOOP
        BEGIN
            INSERT INTO customers (
                user_id,
                name,
                email,
                phone,
                address
            ) VALUES (
                p_user_id,
                v_customer->>'name',
                v_customer->>'email',
                v_customer->>'phone',
                v_customer->>'address'
            );
            
            v_inserted := v_inserted + 1;
        EXCEPTION WHEN OTHERS THEN
            v_errors := array_append(v_errors, 
                format('Customer %s: %s', v_customer->>'name', SQLERRM));
        END;
    END LOOP;
    
    RETURN json_build_object(
        'success', true,
        'inserted', v_inserted,
        'errors', v_errors
    );
END;
$$;

-- ============================================
-- TRIGGERS
-- ============================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_users_updated_at ON users;
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_categories_updated_at ON categories;
CREATE TRIGGER update_categories_updated_at BEFORE UPDATE ON categories
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_products_updated_at ON products;
CREATE TRIGGER update_products_updated_at BEFORE UPDATE ON products
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_customers_updated_at ON customers;
CREATE TRIGGER update_customers_updated_at BEFORE UPDATE ON customers
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_expenses_updated_at ON expenses;
CREATE TRIGGER update_expenses_updated_at BEFORE UPDATE ON expenses
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- ROW-LEVEL SECURITY (RLS)
-- ============================================

ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE sales ENABLE ROW LEVEL SECURITY;
ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;

-- Helper function to get current user_id from auth
CREATE OR REPLACE FUNCTION get_current_user_id()
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_user_id INTEGER;
BEGIN
    SELECT user_id INTO v_user_id
    FROM profiles
    WHERE auth_user_id = auth.uid();
    
    RETURN v_user_id;
END;
$$;

-- Helper function to check if user is owner
CREATE OR REPLACE FUNCTION is_owner()
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_role VARCHAR(20);
BEGIN
    SELECT role INTO v_role
    FROM users
    WHERE id = get_current_user_id();
    
    RETURN v_role = 'owner';
END;
$$;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON profiles;
DROP POLICY IF EXISTS "Users can view own user record" ON users;
DROP POLICY IF EXISTS "Owners can view all users" ON users;
DROP POLICY IF EXISTS "Owners can update users" ON users;
DROP POLICY IF EXISTS "Owners can insert users" ON users;
DROP POLICY IF EXISTS "Owners can delete users" ON users;
DROP POLICY IF EXISTS "Users can view own categories" ON categories;
DROP POLICY IF EXISTS "Users can insert own categories" ON categories;
DROP POLICY IF EXISTS "Users can update own categories" ON categories;
DROP POLICY IF EXISTS "Owners can delete own categories" ON categories;
DROP POLICY IF EXISTS "Users can view own products" ON products;
DROP POLICY IF EXISTS "Users can insert own products" ON products;
DROP POLICY IF EXISTS "Users can update own products" ON products;
DROP POLICY IF EXISTS "Owners can delete own products" ON products;
DROP POLICY IF EXISTS "Users can view own customers" ON customers;
DROP POLICY IF EXISTS "Users can insert own customers" ON customers;
DROP POLICY IF EXISTS "Users can update own customers" ON customers;
DROP POLICY IF EXISTS "Users can delete own customers" ON customers;
DROP POLICY IF EXISTS "Users can view own sales" ON sales;
DROP POLICY IF EXISTS "Users can insert own sales" ON sales;
DROP POLICY IF EXISTS "Owners can update own sales" ON sales;
DROP POLICY IF EXISTS "Owners can delete own sales" ON sales;
DROP POLICY IF EXISTS "Owners can view own expenses" ON expenses;
DROP POLICY IF EXISTS "Owners can insert own expenses" ON expenses;
DROP POLICY IF EXISTS "Owners can update own expenses" ON expenses;
DROP POLICY IF EXISTS "Owners can delete own expenses" ON expenses;

-- PROFILES POLICIES
CREATE POLICY "Users can view own profile"
    ON profiles FOR SELECT
    USING (auth_user_id = auth.uid());

CREATE POLICY "Users can insert own profile"
    ON profiles FOR INSERT
    WITH CHECK (auth_user_id = auth.uid());

-- USERS POLICIES
CREATE POLICY "Users can view own user record"
    ON users FOR SELECT
    USING (id = get_current_user_id());

CREATE POLICY "Owners can view all users"
    ON users FOR SELECT
    USING (is_owner());

CREATE POLICY "Owners can update users"
    ON users FOR UPDATE
    USING (is_owner());

CREATE POLICY "Owners can insert users"
    ON users FOR INSERT
    WITH CHECK (is_owner());

CREATE POLICY "Owners can delete users"
    ON users FOR DELETE
    USING (is_owner());

-- CATEGORIES POLICIES
CREATE POLICY "Users can view own categories"
    ON categories FOR SELECT
    USING (user_id = get_current_user_id());

CREATE POLICY "Users can insert own categories"
    ON categories FOR INSERT
    WITH CHECK (user_id = get_current_user_id());

CREATE POLICY "Users can update own categories"
    ON categories FOR UPDATE
    USING (user_id = get_current_user_id());

CREATE POLICY "Owners can delete own categories"
    ON categories FOR DELETE
    USING (user_id = get_current_user_id() AND is_owner());

-- PRODUCTS POLICIES
CREATE POLICY "Users can view own products"
    ON products FOR SELECT
    USING (user_id = get_current_user_id());

CREATE POLICY "Users can insert own products"
    ON products FOR INSERT
    WITH CHECK (user_id = get_current_user_id());

CREATE POLICY "Users can update own products"
    ON products FOR UPDATE
    USING (user_id = get_current_user_id());

CREATE POLICY "Owners can delete own products"
    ON products FOR DELETE
    USING (user_id = get_current_user_id() AND is_owner());

-- CUSTOMERS POLICIES
CREATE POLICY "Users can view own customers"
    ON customers FOR SELECT
    USING (user_id = get_current_user_id());

CREATE POLICY "Users can insert own customers"
    ON customers FOR INSERT
    WITH CHECK (user_id = get_current_user_id());

CREATE POLICY "Users can update own customers"
    ON customers FOR UPDATE
    USING (user_id = get_current_user_id());

CREATE POLICY "Users can delete own customers"
    ON customers FOR DELETE
    USING (user_id = get_current_user_id());

-- SALES POLICIES
CREATE POLICY "Users can view own sales"
    ON sales FOR SELECT
    USING (user_id = get_current_user_id());

CREATE POLICY "Users can insert own sales"
    ON sales FOR INSERT
    WITH CHECK (user_id = get_current_user_id());

CREATE POLICY "Owners can update own sales"
    ON sales FOR UPDATE
    USING (user_id = get_current_user_id() AND is_owner());

CREATE POLICY "Owners can delete own sales"
    ON sales FOR DELETE
    USING (user_id = get_current_user_id() AND is_owner());

-- EXPENSES POLICIES (OWNER ONLY)
CREATE POLICY "Owners can view own expenses"
    ON expenses FOR SELECT
    USING (user_id = get_current_user_id() AND is_owner());

CREATE POLICY "Owners can insert own expenses"
    ON expenses FOR INSERT
    WITH CHECK (user_id = get_current_user_id() AND is_owner());

CREATE POLICY "Owners can update own expenses"
    ON expenses FOR UPDATE
    USING (user_id = get_current_user_id() AND is_owner());

CREATE POLICY "Owners can delete own expenses"
    ON expenses FOR DELETE
    USING (user_id = get_current_user_id() AND is_owner());

-- ============================================
-- STORAGE SETUP
-- ============================================

-- Create product-images bucket (if not exists)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'product-images',
    'product-images',
    true,
    5242880,
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
ON CONFLICT (id) DO NOTHING;

-- Storage Policies
DROP POLICY IF EXISTS "Users can upload own product images" ON storage.objects;
DROP POLICY IF EXISTS "Users can update own product images" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete own product images" ON storage.objects;
DROP POLICY IF EXISTS "Public can view product images" ON storage.objects;

CREATE POLICY "Users can upload own product images"
ON storage.objects FOR INSERT
WITH CHECK (
    bucket_id = 'product-images' AND
    auth.role() = 'authenticated' AND
    (string_to_array(name, '/'))[1] = get_current_user_id()::TEXT
);

CREATE POLICY "Users can update own product images"
ON storage.objects FOR UPDATE
USING (
    bucket_id = 'product-images' AND
    auth.role() = 'authenticated' AND
    (string_to_array(name, '/'))[1] = get_current_user_id()::TEXT
);

CREATE POLICY "Users can delete own product images"
ON storage.objects FOR DELETE
USING (
    bucket_id = 'product-images' AND
    auth.role() = 'authenticated' AND
    (string_to_array(name, '/'))[1] = get_current_user_id()::TEXT
);

CREATE POLICY "Public can view product images"
ON storage.objects FOR SELECT
USING (bucket_id = 'product-images');

