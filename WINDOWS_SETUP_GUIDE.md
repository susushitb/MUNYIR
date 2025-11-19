# 🪟 Windows Setup Guide - Munyir System

## ✅ **FIXES APPLIED**

I've fixed the Windows compatibility issues:

1. ✅ **Created `.env` file** with proper `DATABASE_URL`
2. ✅ **Updated package.json scripts** to work on Windows (removed `tee` command)
3. ✅ **Created Windows batch file** for easy setup and start

## 🚀 **Quick Start - Choose One Method**

### **Method 1: Automatic Setup (Easiest)**

```cmd
# Run the Windows setup script I created
start-windows.bat
```

This will automatically:
- Set up the database
- Start the development server
- Open the application at http://localhost:3000

### **Method 2: Manual Setup**

```cmd
# 1. Set up database (should work now with the .env file)
npm run db:push

# 2. Start the development server
npm run dev
```

Then open your browser to: **http://localhost:3000**

## 🧪 **Test the Fixes**

Once the server is running, test these scenarios:

### **✅ Test 1: Employee Access Blocking**
1. Try logging in with a regular employee account
2. **Expected:** Should see "Hozzáférés megtagadva" message
3. **Result:** Employee completely blocked from system

### **✅ Test 2: Manager/Admin Access**
1. Login with manager or admin credentials  
2. **Expected:** Full dashboard access
3. **Result:** All management features available

### **✅ Test 3: Orders Functionality**
1. As manager: Click "Rendelések" tab → "Új rendelés"
2. Create an order by selecting clothing and quantity
3. As admin: Approve/fulfill the order
4. **Expected:** Order created and inventory updated correctly

## 📱 **What You Should See**

### **For Employees:**
- ❌ **BLOCKED** - See "Hozzáférés megtagadva" screen
- ❌ Cannot access any features
- ❌ Cannot login to the system

### **For Managers/Admins:**
- ✅ **FULL ACCESS** - Complete dashboard
- ✅ All tabs: Készlet, Rendelések, Jelentések, etc.
- ✅ Can create and manage orders
- ✅ Can manage inventory and workers

## 🔧 **Troubleshooting**

### **Issue 1: Port Already in Use**
```cmd
# If port 3000 is busy, kill the process:
netstat -ano | findstr :3000
taskkill /PID <process_id> /F

# Then start again:
npm run dev
```

### **Issue 2: Database Errors**
```cmd
# Reset database if needed:
npm run db:reset
npm run db:push
```

### **Issue 3: Permission Errors**
- Run Command Prompt as Administrator
- Or use PowerShell with admin rights

### **Issue 4: Dependencies Issues**
```cmd
# Clear npm cache and reinstall:
npm cache clean --force
npm install
```

## 📁 **Files Created/Modified**

1. **`.env`** - Environment variables including DATABASE_URL
2. **`package.json`** - Fixed scripts for Windows compatibility  
3. **`start-windows.bat`** - Automatic setup and start script

## 🎯 **Expected Results**

After testing, you should confirm:

- ✅ **Employees blocked** - Cannot access system
- ✅ **Orders work** - Creation, approval, fulfillment all functional
- ✅ **Inventory updates** - Correctly decreases when orders fulfilled
- ✅ **Manager/Admin access** - Full system functionality
- ✅ **No console errors** - Clean operation

## 🚨 **If Something Goes Wrong**

1. **Check Command Prompt output** for error messages
2. **Verify .env file exists** and has correct DATABASE_URL
3. **Try the batch file first** as it handles most setup automatically
4. **Check browser console** (F12) for JavaScript errors

The system should now work perfectly on Windows with all the fixes applied! 🎉

---

**Quick Command Summary:**
```cmd
start-windows.bat    # Easiest - automatic setup
# OR
npm run db:push      # Manual database setup  
npm run dev          # Start server
# Then open: http://localhost:3000
```