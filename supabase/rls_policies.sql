-- ============================================
-- Row-Level Security (RLS) Policies
-- ============================================
-- Run this after creating tables and functions
-- These policies enforce owner vs manager access

-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE sales ENABLE ROW LEVEL SECURITY;
ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;

-- ============================================
-- Helper function to get current user_id from auth
-- ============================================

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

-- ============================================
-- Helper function to check if user is owner
-- ============================================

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

-- ============================================
-- PROFILES POLICIES
-- ============================================

-- Users can view their own profile
CREATE POLICY "Users can view own profile"
    ON profiles FOR SELECT
    USING (auth_user_id = auth.uid());

-- Users can insert their own profile (for initial setup)
CREATE POLICY "Users can insert own profile"
    ON profiles FOR INSERT
    WITH CHECK (auth_user_id = auth.uid());

-- ============================================
-- USERS POLICIES
-- ============================================

-- Users can view their own user record
CREATE POLICY "Users can view own user record"
    ON users FOR SELECT
    USING (id = get_current_user_id());

-- Owners can view all users
CREATE POLICY "Owners can view all users"
    ON users FOR SELECT
    USING (is_owner());

-- Owners can update users
CREATE POLICY "Owners can update users"
    ON users FOR UPDATE
    USING (is_owner());

-- Owners can insert users
CREATE POLICY "Owners can insert users"
    ON users FOR INSERT
    WITH CHECK (is_owner());

-- Owners can delete users
CREATE POLICY "Owners can delete users"
    ON users FOR DELETE
    USING (is_owner());

-- ============================================
-- CATEGORIES POLICIES
-- ============================================

-- Users can view their own categories
CREATE POLICY "Users can view own categories"
    ON categories FOR SELECT
    USING (user_id = get_current_user_id());

-- Users can insert their own categories
CREATE POLICY "Users can insert own categories"
    ON categories FOR INSERT
    WITH CHECK (user_id = get_current_user_id());

-- Users can update their own categories
CREATE POLICY "Users can update own categories"
    ON categories FOR UPDATE
    USING (user_id = get_current_user_id());

-- Owners can delete their own categories
CREATE POLICY "Owners can delete own categories"
    ON categories FOR DELETE
    USING (user_id = get_current_user_id() AND is_owner());

-- ============================================
-- PRODUCTS POLICIES
-- ============================================

-- Users can view their own products
CREATE POLICY "Users can view own products"
    ON products FOR SELECT
    USING (user_id = get_current_user_id());

-- Users can insert their own products
CREATE POLICY "Users can insert own products"
    ON products FOR INSERT
    WITH CHECK (user_id = get_current_user_id());

-- Users can update their own products
CREATE POLICY "Users can update own products"
    ON products FOR UPDATE
    USING (user_id = get_current_user_id());

-- Owners can delete their own products
CREATE POLICY "Owners can delete own products"
    ON products FOR DELETE
    USING (user_id = get_current_user_id() AND is_owner());

-- ============================================
-- CUSTOMERS POLICIES
-- ============================================

-- Users can view their own customers
CREATE POLICY "Users can view own customers"
    ON customers FOR SELECT
    USING (user_id = get_current_user_id());

-- Users can insert their own customers
CREATE POLICY "Users can insert own customers"
    ON customers FOR INSERT
    WITH CHECK (user_id = get_current_user_id());

-- Users can update their own customers
CREATE POLICY "Users can update own customers"
    ON customers FOR UPDATE
    USING (user_id = get_current_user_id());

-- Users can delete their own customers
CREATE POLICY "Users can delete own customers"
    ON customers FOR DELETE
    USING (user_id = get_current_user_id());

-- ============================================
-- SALES POLICIES
-- ============================================

-- Users can view their own sales
CREATE POLICY "Users can view own sales"
    ON sales FOR SELECT
    USING (user_id = get_current_user_id());

-- Users can insert their own sales (via RPC function)
CREATE POLICY "Users can insert own sales"
    ON sales FOR INSERT
    WITH CHECK (user_id = get_current_user_id());

-- Owners can update their own sales
CREATE POLICY "Owners can update own sales"
    ON sales FOR UPDATE
    USING (user_id = get_current_user_id() AND is_owner());

-- Owners can delete their own sales
CREATE POLICY "Owners can delete own sales"
    ON sales FOR DELETE
    USING (user_id = get_current_user_id() AND is_owner());

-- ============================================
-- EXPENSES POLICIES (OWNER ONLY)
-- ============================================

-- Owners can view their own expenses
CREATE POLICY "Owners can view own expenses"
    ON expenses FOR SELECT
    USING (user_id = get_current_user_id() AND is_owner());

-- Owners can insert their own expenses
CREATE POLICY "Owners can insert own expenses"
    ON expenses FOR INSERT
    WITH CHECK (user_id = get_current_user_id() AND is_owner());

-- Owners can update their own expenses
CREATE POLICY "Owners can update own expenses"
    ON expenses FOR UPDATE
    USING (user_id = get_current_user_id() AND is_owner());

-- Owners can delete their own expenses
CREATE POLICY "Owners can delete own expenses"
    ON expenses FOR DELETE
    USING (user_id = get_current_user_id() AND is_owner());

