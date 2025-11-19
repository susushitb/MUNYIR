# 🧪 Munyir System - Testing Setup Guide

## 🚀 **How to Test the System**

### **Step 1: Install Dependencies**

```bash
# Navigate to project directory
cd /workspace

# Install dependencies
npm install
```

### **Step 2: Set Up Database**

```bash
# Generate Prisma client
npm run db:generate

# Push database schema (create/update tables)
npm run db:push

# (Optional) Seed the database with sample data
npm run db:migrate
```

### **Step 3: Start the Development Server**

```bash
# Start the development server
npm run dev
```

The application will be available at: **http://localhost:3000**

### **Step 4: Test the Fixes**

#### **Test 1: Employee Access Blocking**
1. Try logging in with a regular employee account
2. **Expected Result**: Should see "Hozzáférés megtagadva" message
3. The employee should be completely blocked from accessing the system

#### **Test 2: Manager/Admin Access**
1. Try logging in with a manager or admin account
2. **Expected Result**: Should access the full dashboard
3. Should see all management tabs (Inventory, Orders, Reports, etc.)

#### **Test 3: Orders Functionality**
1. As a manager, click on "Rendelések" tab
2. Click "Új rendelés" to create a new order
3. Select clothing and quantity, then create the order
4. **Expected Result**: Order should be created successfully
5. As an admin, try approving/fulfilling the order
6. **Expected Result**: Inventory should be updated correctly

## 🔧 **Alternative Testing Methods**

### **Method 1: Direct API Testing**

You can also test the API endpoints directly:

```bash
# Test login (should block employees)
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"felhasznaloNev": "employee_username", "jelszo": "password"}'

# Test orders API (should require manager/admin permissions)
curl -X GET http://localhost:3000/api/rendelesek \
  -H "Cookie: auth-token=your_token_here"
```

### **Method 2: Database Management**

To check the database content:

```bash
# Install sqlite3 if not available
sudo apt-get install sqlite3

# Connect to database
sqlite3 db/custom.db

# Check users
SELECT DID, DNev, Munkakor, Admin FROM dolgozok;

# Check orders
SELECT * FROM rendelesek;

# Check inventory
SELECT * FROM ruhak;
```

## 📱 **What to Look For**

### **✅ Success Indicators**
- Employee login attempts show "Hozzáférés megtagadva"
- Manager/admin users access full dashboard
- Orders can be created and managed
- Inventory updates correctly when orders are fulfilled
- All tabs and features work for authorized users

### **❌ Failure Indicators**
- Employees can still access the system
- Orders creation fails with authorization errors
- Inventory updates don't work correctly
- API calls return unexpected errors

## 🛠️ **Troubleshooting**

### **Common Issues:**

1. **Database Connection Error**
   - Make sure `npm run db:push` was executed successfully
   - Check that `db/custom.db` file exists

2. **Module Not Found Error**
   - Run `npm install` again to ensure all dependencies are installed
   - Try `npm install --force` if there are version conflicts

3. **Port Already in Use**
   - Another process might be using port 3000
   - Kill existing processes or change the port in `next.config.ts`

4. **Permission Errors**
   - Make sure you have write permissions in the project directory
   - Run with `sudo` if necessary for file system operations

## 🎯 **Quick Test Commands**

Here's a quick script to test everything:

```bash
#!/bin/bash
cd /workspace

# Install dependencies
npm install

# Set up database
npm run db:generate
npm run db:push

# Start server
npm run dev &
SERVER_PID=$!

echo "Server starting at http://localhost:3000"
echo "Server PID: $SERVER_PID"
echo "Press Ctrl+C to stop the server"

# Wait for server to start
sleep 5

# You can now test the application in your browser
# Open http://localhost:3000

# To stop the server later:
# kill $SERVER_PID
```

## 📞 **Need Help?**

If you encounter any issues during testing:

1. **Check the console output** from `npm run dev`
2. **Verify database setup** by running the SQLite commands above
3. **Test API endpoints** using curl commands
4. **Check browser console** for any JavaScript errors

The system should work exactly as specified:
- ✅ Employees completely blocked
- ✅ Orders functionality working
- ✅ Proper authorization and inventory management
