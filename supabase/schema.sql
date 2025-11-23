-- ============================================
-- Varun Enterprise Database Schema
-- ============================================
-- This file contains all tables, functions, and indices
-- Run this in Supabase SQL Editor after creating your project

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- TABLES
-- ============================================

-- Users table (integer ID for internal use)
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    full_name VARCHAR(255),
    role VARCHAR(20) NOT NULL DEFAULT 'manager' CHECK (role IN ('owner', 'manager')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Profiles table (links Supabase Auth UUID to users.id)
CREATE TABLE profiles (
    id SERIAL PRIMARY KEY,
    auth_user_id UUID UNIQUE NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    user_id INTEGER UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Categories table
CREATE TABLE categories (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Products table
CREATE TABLE products (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    price_per_unit DECIMAL(10, 2) NOT NULL,
    price_per_kg DECIMAL(10, 2), -- NULL if quantity-based, set value if weight-based
    stock_quantity INTEGER DEFAULT 0, -- For quantity-based products
    stock_weight_kg DECIMAL(10, 3) DEFAULT 0, -- For weight-based products
    unit_type VARCHAR(20) NOT NULL DEFAULT 'quantity' CHECK (unit_type IN ('quantity', 'weight')),
    barcode VARCHAR(255),
    image_url TEXT,
    low_stock_threshold INTEGER DEFAULT 10, -- For quantity-based
    low_stock_threshold_kg DECIMAL(10, 3) DEFAULT 1.0, -- For weight-based
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Customers table
CREATE TABLE customers (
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
CREATE TABLE sales (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    customer_id INTEGER REFERENCES customers(id) ON DELETE SET NULL,
    product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
    quantity INTEGER, -- For quantity-based products
    weight_kg DECIMAL(10, 3), -- For weight-based products
    unit_price DECIMAL(10, 2) NOT NULL,
    total_amount DECIMAL(10, 2) NOT NULL,
    sale_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    notes TEXT
);

-- Expenses table
CREATE TABLE expenses (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    category_name VARCHAR(255) NOT NULL, -- e.g., "Rent", "Utilities", "Supplies"
    amount DECIMAL(10, 2) NOT NULL,
    description TEXT,
    expense_date DATE NOT NULL DEFAULT CURRENT_DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- INDICES
-- ============================================

CREATE INDEX idx_profiles_auth_user_id ON profiles(auth_user_id);
CREATE INDEX idx_profiles_user_id ON profiles(user_id);
CREATE INDEX idx_categories_user_id ON categories(user_id);
CREATE INDEX idx_products_user_id ON products(user_id);
CREATE INDEX idx_products_category_id ON products(category_id);
CREATE INDEX idx_products_barcode ON products(barcode);
CREATE INDEX idx_customers_user_id ON customers(user_id);
CREATE INDEX idx_sales_user_id ON sales(user_id);
CREATE INDEX idx_sales_customer_id ON sales(customer_id);
CREATE INDEX idx_sales_product_id ON sales(product_id);
CREATE INDEX idx_sales_sale_date ON sales(sale_date);
CREATE INDEX idx_expenses_user_id ON expenses(user_id);
CREATE INDEX idx_expenses_expense_date ON expenses(expense_date);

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
    -- Get product details
    SELECT * INTO v_product
    FROM products
    WHERE id = p_product_id AND user_id = p_user_id;
    
    IF NOT FOUND THEN
        RETURN json_build_object(
            'success', false,
            'error', 'Product not found'
        );
    END IF;
    
    -- Validate stock based on unit type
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
        
        -- Update stock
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
        
        -- Update stock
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
    
    -- Create sale record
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

-- Update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_categories_updated_at BEFORE UPDATE ON categories
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_products_updated_at BEFORE UPDATE ON products
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_customers_updated_at BEFORE UPDATE ON customers
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_expenses_updated_at BEFORE UPDATE ON expenses
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

