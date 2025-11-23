# Welcome to Varun Enterprise! 🎉

## Quick Start Guide for Owners

Congratulations! You're setting up your retail management system. Follow these steps to get started:

### Step 1: Create Your Owner Account

After setting up your Supabase project and running the SQL scripts, you need to create your first owner user:

#### Method 1: Via Supabase Dashboard (Recommended)

1. **Create Auth User**:
   - Go to Supabase Dashboard → **Authentication** → **Users**
   - Click **"Add User"** → **"Create New User"**
   - Enter your email and a secure password
   - **Copy the User UUID** (you'll need this in the next step)

2. **Create User Record**:
   - Go to **SQL Editor** in Supabase Dashboard
   - Run this SQL (replace the values):
   ```sql
   -- Step 1: Create user record
   INSERT INTO users (email, full_name, role)
   VALUES ('your-email@example.com', 'Your Full Name', 'owner')
   RETURNING id;
   ```
   - **Note the `id` returned** (e.g., `1`)

3. **Link Profile**:
   - Run this SQL (replace `user-uuid-here` with UUID from step 1, and `1` with the id from step 2):
   ```sql
   -- Step 2: Link auth user to user record
   INSERT INTO profiles (auth_user_id, user_id)
   VALUES ('user-uuid-here', 1);
   ```

#### Method 2: Via App UI (After Initial Setup)

1. Sign up/login through the app UI
2. Open browser console (F12)
3. Run this script:
   ```javascript
   // Replace with your actual values
   const email = 'your-email@example.com';
   const fullName = 'Your Full Name';
   
   // Get current auth user
   const { data: { user } } = await supabase.auth.getUser();
   
   // Create user record
   const { data: userData, error } = await supabase
     .from('users')
     .insert({
       email: email,
       full_name: fullName,
       role: 'owner'
     })
     .select()
     .single();
   
   if (error) {
     console.error('Error:', error);
   } else {
     // Link profile
     await supabase
       .from('profiles')
       .insert({
         auth_user_id: user.id,
         user_id: userData.id
       });
     console.log('Owner account created!');
   }
   ```

### Step 2: Verify Your Setup

1. **Login** to the app with your owner credentials
2. You should see **"Owner"** badge in the top-right
3. Navigate to **Dashboard** - you should see all sections
4. Try accessing **Expenses** - you should have access (managers cannot)

### Step 3: Create Manager Users (Optional)

To create manager users:

1. **Create Auth User** (same as owner, via Dashboard)
2. **Create User Record** with `role = 'manager'`:
   ```sql
   INSERT INTO users (email, full_name, role)
   VALUES ('manager@example.com', 'Manager Name', 'manager')
   RETURNING id;
   ```
3. **Link Profile** (same as owner)

### Step 4: Configure RLS Policies

The RLS policies are already set up via `supabase/rls_policies.sql` or `supabase/setup.sql`. 

**To verify RLS is working:**

1. Sign in as a **manager** user
2. Try to access `/expenses` - should be blocked
3. Try to delete a product - should fail
4. Sign in as **owner** - should have full access

### Step 5: Set Up Storage

The storage bucket is created automatically via `supabase/storage_setup.sql`. 

**To verify:**

1. Go to **Storage** in Supabase Dashboard
2. You should see `product-images` bucket
3. It should be **Public**
4. Try uploading a product image in the app

### Common Issues

**"Not authenticated" errors:**
- Check that `profiles` table has correct mapping
- Verify you're logged in
- Check browser console for errors

**Cannot access certain features:**
- Verify your role in `users` table: `SELECT * FROM users WHERE email = 'your-email@example.com';`
- Check RLS policies are enabled: `SELECT tablename, rowsecurity FROM pg_tables WHERE schemaname = 'public';`

**Image upload fails:**
- Verify `product-images` bucket exists and is public
- Check storage policies in Supabase Dashboard → Storage → Policies

### Next Steps

1. ✅ Create your first category
2. ✅ Add your first product
3. ✅ Add your first customer
4. ✅ Create your first sale
5. ✅ View your dashboard

### Need Help?

- Check the main `README.md` for detailed setup instructions
- Review Supabase Dashboard logs for errors
- Check browser console for frontend errors

---

**Welcome aboard! Your retail management system is ready to use.** 🚀

