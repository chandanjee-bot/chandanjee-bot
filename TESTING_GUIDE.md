# Sasta Bazar - Testing Guide

## 🚀 Quick Start Testing

### Step 1: Access the App
Open your browser and go to:
**https://instant-basket-1.preview.emergentagent.com**

### Step 2: Login Process

1. **Enter Phone Number**
   - Enter any 10-digit phone number (e.g., `9876543210`)
   - Click "Send OTP"

2. **View OTP**
   - ✅ **NEW:** OTP is now displayed in a **GREEN BOX** on screen
   - The 6-digit OTP will be shown prominently like: **518444**
   - Also shown in browser alert (if supported)
   - Also logged in backend console

3. **Enter OTP**
   - Copy the 6-digit OTP from the green box
   - Paste it in the OTP input field
   - Click "Verify & Continue"

4. **Success!**
   - You'll be automatically logged in
   - Redirected to the Home screen

### Step 3: Browse Products

1. **View Categories**
   - You'll see 4 category chips: 🍎 Fruits, 🥬 Vegetables, 🥛 Dairy, 🍿 Snacks
   - Tap any category to filter products

2. **Search Products**
   - Use the search bar at the top
   - Type product name (e.g., "apple", "milk")

3. **View Products**
   - 16 products displayed in a 2-column grid
   - Each shows: image placeholder, name, price, unit

### Step 4: Add to Cart

1. **Add Items**
   - Click "ADD" button on any product
   - Button changes to quantity controls (+/-)

2. **Adjust Quantity**
   - Use + to increase
   - Use - to decrease
   - Quantity 0 removes item

3. **View Cart Badge**
   - Cart tab shows total items count in red badge

### Step 5: Checkout

1. **Open Cart**
   - Tap "Cart" tab at bottom
   - View all items with total

2. **Proceed to Checkout**
   - Click "Proceed to Checkout" button

3. **Enter Address**
   - House/Street: `123 Main Street`
   - City: `Mumbai`
   - Pincode: `400001` (must be 6 digits)

4. **Select Payment**
   - Choose "Cash on Delivery" or "UPI Payment"
   - Visual radio button selection

5. **Place Order**
   - Review total
   - Click "Place Order"
   - Success message appears

### Step 6: View Orders

1. **Orders Tab**
   - Tap "Orders" tab at bottom
   - See all your orders

2. **Order Details**
   - Order ID (last 6 characters)
   - Date
   - Status badge (color-coded):
     - 🔵 Confirmed
     - 🟠 Packed  
     - 🟣 Out for Delivery
     - 🟢 Delivered
   - Items list
   - Total amount
   - Payment method

### Step 7: Profile

1. **Profile Tab**
   - View your phone number
   - Avatar with initial
   - Menu options

2. **Logout**
   - Tap "Logout"
   - Confirm logout
   - Returns to login screen

## 🧪 Test Scenarios

### Scenario 1: First Time User
```
1. Open app
2. Enter phone: 9876543210
3. Click "Send OTP"
4. Copy OTP from green box
5. Enter OTP and verify
6. Browse products
7. Add 3-4 items to cart
8. Checkout with address
9. Place order
10. View in Orders tab
```

### Scenario 2: Returning User
```
1. Open app
2. Already logged in (session persisted)
3. Continue shopping
4. Previous cart items may be cleared
```

### Scenario 3: Search & Filter
```
1. Login
2. Click "Fruits" category
3. See only fruit products
4. Click again to show all
5. Search "milk" in search bar
6. See filtered results
```

### Scenario 4: Cart Management
```
1. Add 5 products
2. Increase quantity of some
3. Decrease quantity of others
4. Remove some items
5. View updated total
6. Clear all cart
```

## 🐛 Common Issues & Solutions

### Issue: OTP Not Visible
**Solution:** 
- ✅ Fixed! OTP now shows in a green box on screen
- Check console logs if needed
- Backend also logs OTP

### Issue: Can't Login
**Solution:**
- Ensure phone number is exactly 10 digits
- OTP is exactly 6 digits
- Copy OTP carefully from green box

### Issue: Products Not Loading
**Solution:**
- Pull down to refresh
- Check internet connection
- Ensure backend is running

### Issue: Order Not Placed
**Solution:**
- Fill all address fields
- Pincode must be 6 digits
- Select a payment method

### Issue: Cart Empty After Logout
**Solution:**
- This is expected behavior
- Cart clears on logout for security

## 📱 Mobile Testing

### Using Expo Go App (Optional)

1. Install Expo Go from:
   - iOS: App Store
   - Android: Play Store

2. Scan QR code (if tunnel is working)

3. Test on real device

## 🔍 Backend API Testing

### Manual API Tests

```bash
# Send OTP
curl -X POST https://instant-basket-1.preview.emergentagent.com/api/auth/send-otp \
  -H "Content-Type: application/json" \
  -d '{"phone":"9876543210"}'

# Get Products
curl https://instant-basket-1.preview.emergentagent.com/api/products

# Get Categories  
curl https://instant-basket-1.preview.emergentagent.com/api/categories

# Search Products
curl "https://instant-basket-1.preview.emergentagent.com/api/products?search=apple"
```

## ✅ Feature Checklist

Use this to verify all features work:

- [ ] Login with OTP (OTP visible in green box)
- [ ] OTP verification
- [ ] View all products
- [ ] Filter by category
- [ ] Search products
- [ ] Add to cart
- [ ] Update cart quantities
- [ ] Remove from cart
- [ ] Cart badge shows correct count
- [ ] View cart total
- [ ] Proceed to checkout
- [ ] Enter delivery address
- [ ] Select payment method
- [ ] Place order
- [ ] View order history
- [ ] See order status
- [ ] View profile
- [ ] Logout
- [ ] Login persists on refresh

## 🎯 Expected Behavior

### On Login
- OTP appears in green box within 1-2 seconds
- Can copy/paste OTP easily
- Verification takes < 1 second
- Auto-redirect to home

### On Home Screen
- Products load within 1-2 seconds
- Categories are interactive
- Search is instant
- Add to cart is immediate

### On Cart
- Badge updates instantly
- Total calculates correctly
- Quantity changes reflect immediately

### On Checkout
- Validation on all fields
- Clear error messages
- Success confirmation
- Cart clears after order

### On Orders
- Latest orders at top
- Status badges color-coded
- Pull to refresh works

## 📊 Sample Data

### Test Phone Numbers
Any 10-digit number works:
- 9876543210
- 8765432109
- 7654321098

### Sample Addresses
```
Address: 123 MG Road
City: Mumbai
Pincode: 400001

Address: 45 Park Street
City: Kolkata  
Pincode: 700016

Address: 78 Brigade Road
City: Bangalore
Pincode: 560001
```

## 🎉 Success Indicators

You know it's working when:
1. ✅ OTP shows in green box clearly
2. ✅ Products grid loads quickly
3. ✅ Cart badge updates in real-time
4. ✅ Order appears in Orders tab immediately
5. ✅ All navigation is smooth
6. ✅ No errors in console

## 🆘 Need Help?

If something doesn't work:
1. Check browser console for errors
2. Refresh the page
3. Clear browser cache
4. Try a different browser
5. Report the specific issue with steps to reproduce

## 📝 Notes

- **OTP Display:** Now prominently shown in green box on screen for easy copying
- **Payment:** UPI is mocked for MVP (will show as selected but won't charge)
- **Images:** Products show placeholders (actual images coming in next phase)
- **Delivery:** 3KM radius check not implemented yet (coming in Delivery Boy app)
- **Notifications:** Push notifications coming in future phase

---

**Last Updated:** 2025
**Version:** 1.0.1 (OTP Display Fix)
