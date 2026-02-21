# Sasta Bazar - Admin Panel Guide

## 🔐 Admin Access

### Login Credentials
- **URL:** https://instant-basket-1.preview.emergentagent.com/admin/login
- **Username:** `admin`
- **Password:** `admin123`

## 📊 Admin Dashboard Features

The admin panel provides complete control over the Sasta Bazar grocery delivery platform.

### 1. Products Management 📦

**Features:**
- ✅ View all products with details
- ✅ Add new products
- ✅ Edit existing products
- ✅ Delete products
- ✅ Update prices in real-time
- ✅ Manage stock levels
- ✅ Organize by categories

**How to Add a Product:**
1. Click "Add Product" button
2. Fill in the form:
   - **Product Name** (required) - e.g., "Fresh Apples"
   - **Select Category** - Choose from existing categories
   - **Price** (required) - Enter price in ₹
   - **Unit** (required) - e.g., "kg", "ltr", "piece", "dozen"
   - **Stock** - Default is 100
   - **Description** - Product details
3. Click "Add Product"

**How to Edit a Product:**
1. Click the edit icon (✏️) on any product card
2. Update the desired fields
3. Click "Update Product"

**How to Delete a Product:**
1. Click the delete icon (🗑️) on any product card
2. Confirm deletion in the popup

**How to Change Price:**
1. Click edit icon on the product
2. Update the price field
3. Click "Update Product"
4. Price updates immediately for all customers

### 2. Categories Management 📑

**Features:**
- ✅ View all categories
- ✅ Add new categories
- ✅ Category icons (emoji support)

**How to Add a Category:**
1. Switch to "Categories" tab
2. Click "Add Category"
3. Enter:
   - **Category Name** (required) - e.g., "Beverages"
   - **Icon** - Enter emoji like 🥤
4. Click "Add Category"

**Current Categories:**
- 🍎 Fruits
- 🥬 Vegetables
- 🥛 Dairy
- 🍿 Snacks

### 3. Orders Management 📋

**Features:**
- ✅ View all orders
- ✅ See order details
- ✅ Update order status
- ✅ Track order timeline
- ✅ View customer information
- ✅ Manage deliveries

**Order Statuses:**
1. **Confirmed** 🔵 - Order received and confirmed
2. **Packed** 🟠 - Order is packed and ready
3. **Out for Delivery** 🟣 - Delivery boy is on the way
4. **Delivered** 🟢 - Order successfully delivered

**How to Update Order Status:**
1. Go to "Orders" tab
2. Find the order
3. Click on the desired status button
4. Status updates instantly
5. Customer sees the update in their app

**Order Information Displayed:**
- Order ID (last 6 characters)
- Order date
- Total amount
- Number of items
- Current status
- Customer details (in order object)

### 4. Sales Reports 📈

**Features:**
- ✅ Total sales revenue
- ✅ Total number of orders
- ✅ Delivered orders count
- ✅ Total products in catalog
- ✅ Real-time statistics

**Metrics Displayed:**
- **Total Sales** - Sum of all order amounts (₹)
- **Total Orders** - All orders placed
- **Delivered** - Successfully completed orders
- **Products** - Total products in inventory

**Future Enhancements:**
- Date range filters
- Category-wise sales
- Top selling products
- Customer analytics
- Revenue graphs

## 🎯 Common Admin Tasks

### Task 1: Adding Products for a New Category

```
1. Add Category First:
   - Categories tab → Add Category
   - Name: "Beverages" | Icon: 🥤
   
2. Add Products:
   - Products tab → Add Product
   - Name: "Coca Cola"
   - Category: Select "Beverages"
   - Price: 40
   - Unit: "500ml"
   - Stock: 100
```

### Task 2: Processing Orders

```
1. Customer places order → Status: "Confirmed"
2. Admin receives notification
3. Pack the order → Update status to "Packed"
4. Assign to delivery boy
5. Delivery boy picks up → Status: "Out for Delivery"
6. Delivery complete → Status: "Delivered"
```

### Task 3: Managing Inventory

```
1. Go to Products tab
2. Edit product
3. Update stock quantity
4. Save changes
5. Low stock items need restocking
```

### Task 4: Price Updates

```
1. Products tab → Find product
2. Click edit icon
3. Update price field
4. Save → Price reflects immediately for customers
```

## 🔒 Security Features

- **Login Required:** Only authenticated admins can access
- **Session Management:** Auto-logout on closing browser
- **Protected Routes:** Admin routes are separated from customer app

## 📱 Admin Panel UI Features

### Navigation Tabs
- **Products** 📦 - Product catalog management
- **Categories** 📑 - Category organization
- **Orders** 📋 - Order processing
- **Sales** 📈 - Business analytics

### Quick Actions
- Add buttons prominently displayed
- Edit/Delete icons for quick access
- One-click status updates
- Search functionality (coming soon)

### Responsive Design
- Works on desktop browsers
- Tablet compatible
- Clean, modern interface
- Easy navigation

## 🎨 Admin UI Components

### Product Card
```
┌─────────────────────────────┐
│ Apple                    ✏️ 🗑️│
│ Fruits                       │
│ ₹120  kg  Stock: 100        │
└─────────────────────────────┘
```

### Order Card
```
┌─────────────────────────────┐
│ Order #2d3a39        ₹450   │
│ 21 Feb 2025                  │
│ 3 items                      │
│ Status: Confirmed            │
│ [Confirmed] [Packed] [...]  │
└─────────────────────────────┘
```

### Stats Card
```
┌────────────────┐
│   ₹12,450      │
│  Total Sales   │
└────────────────┘
```

## 🚀 Getting Started

### First Time Setup

1. **Login to Admin Panel**
   ```
   URL: /admin/login
   Username: admin
   Password: admin123
   ```

2. **Verify Existing Data**
   - Check Products tab (should have 16 products)
   - Check Categories tab (should have 4 categories)
   - Check Orders tab (customer orders appear here)

3. **Add New Products**
   - Use "Add Product" button
   - Fill all required fields
   - Select appropriate category

4. **Monitor Orders**
   - New orders appear automatically
   - Update status as you process them
   - Track delivery progress

## 📊 Business Insights

### From Sales Dashboard:
- Monitor daily revenue
- Track order completion rate
- Identify popular products
- Plan inventory based on demand

### Order Processing Tips:
1. Update status promptly
2. Communicate with delivery team
3. Handle customer queries
4. Maintain stock levels

## 🔧 Troubleshooting

### Issue: Can't Login
- **Solution:** Check credentials (admin/admin123)
- Clear browser cache
- Try incognito mode

### Issue: Products Not Showing
- **Solution:** Reload the page
- Check if you're on Products tab
- Ensure backend is running

### Issue: Can't Update Order Status
- **Solution:** Refresh the page
- Check internet connection
- Try clicking again

### Issue: New Product Not Visible to Customers
- **Solution:** 
  - Ensure stock > 0
  - Check if price is set
  - Verify category is selected
  - Customer app should refresh automatically

## 📝 Best Practices

### Product Management
- ✅ Use clear, descriptive product names
- ✅ Set accurate prices
- ✅ Keep stock updated
- ✅ Add product descriptions
- ✅ Choose correct units

### Order Management
- ✅ Update status immediately after each step
- ✅ Process orders in sequence (oldest first)
- ✅ Communicate with delivery team
- ✅ Handle special requests

### Category Management
- ✅ Keep category names short
- ✅ Use relevant emojis
- ✅ Don't create duplicate categories
- ✅ Organize logically

## 🎯 Admin Workflow

### Daily Operations

**Morning:**
1. Login to admin panel
2. Check pending orders
3. Update "Confirmed" orders to "Packed"
4. Coordinate with delivery team

**Afternoon:**
5. Track "Out for Delivery" orders
6. Update delivered orders
7. Manage inventory
8. Add new products if needed

**Evening:**
9. Review sales report
10. Plan for next day
11. Update stock levels
12. Logout

## 🔜 Coming Soon

### Future Admin Features
- [ ] Delivery boy assignment interface
- [ ] Real-time notifications
- [ ] Advanced analytics
- [ ] Export reports (CSV/PDF)
- [ ] Customer management
- [ ] Bulk product upload
- [ ] Promotional offers
- [ ] Inventory alerts
- [ ] Order search and filters
- [ ] Role-based access control

## 💡 Tips & Tricks

1. **Quick Product Edit:** Click edit icon → Update → Save
2. **Fast Status Update:** Single click on status button
3. **View Details:** Expand order cards for full information
4. **Monitor Sales:** Check Sales tab for business overview
5. **Stay Updated:** Refresh periodically for latest orders

## 📱 Mobile Access

The admin panel works on mobile browsers too:
- Access via phone/tablet browser
- Same URL: /admin/login
- Responsive design adapts to screen size
- Touch-friendly interface

## 🆘 Support

### Contact Information
- Email: admin@sastabazar.com
- Phone: +91 XXXXXXXXXX

### Common Questions

**Q: How do I add multiple products at once?**
A: Currently one-by-one. Bulk upload coming soon.

**Q: Can I delete a category?**
A: Not yet, but feature is planned.

**Q: How do I assign delivery boys?**
A: This feature is under development for Phase 2.

**Q: Can I view customer details?**
A: Yes, in the order object (phone number, address).

**Q: How to handle order cancellations?**
A: Currently not supported. Coming in next update.

---

**Admin Panel Version:** 1.0.0
**Last Updated:** 2025
**Status:** Production Ready ✅
