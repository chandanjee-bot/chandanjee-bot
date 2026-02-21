# Sasta Bazar - Grocery Delivery App

A full-stack on-demand grocery delivery application built with Expo (React Native), FastAPI, and MongoDB.

## 🚀 Features

### Customer Mobile App (Phase 1 - COMPLETED)

#### Authentication
- ✅ Phone OTP-based authentication
- ✅ Automatic user creation on first login
- ✅ Persistent login session

#### Home & Shopping
- ✅ Category-based product browsing (Fruits, Vegetables, Dairy, Snacks)
- ✅ Search products by name
- ✅ Filter products by category
- ✅ Add to cart with quantity controls
- ✅ Real-time cart badge showing total items

#### Cart & Checkout
- ✅ View cart items with quantity management
- ✅ Update quantities or remove items
- ✅ Clear entire cart
- ✅ Delivery address input
- ✅ Payment method selection (Cash on Delivery / UPI)
- ✅ Order placement

#### Orders
- ✅ View order history
- ✅ Order status tracking (Confirmed, Packed, Out for Delivery, Delivered)
- ✅ Order details with items and total amount
- ✅ Color-coded status badges

#### Profile
- ✅ User profile display
- ✅ Logout functionality
- ✅ Help & Support information

## 🛠 Tech Stack

### Frontend
- **Framework:** Expo (React Native)
- **Language:** TypeScript
- **Navigation:** Expo Router (file-based routing)
- **State Management:** Zustand
- **Storage:** AsyncStorage
- **HTTP Client:** Axios
- **UI Components:** React Native core components + Expo Vector Icons

### Backend
- **Framework:** FastAPI
- **Language:** Python
- **Database:** MongoDB with Motor (async driver)
- **Authentication:** OTP-based (in-memory for MVP)

## 📁 Project Structure

```
/app
├── backend/
│   ├── server.py          # FastAPI server with all routes
│   ├── requirements.txt   # Python dependencies
│   └── .env              # Environment variables
│
├── frontend/
│   ├── app/              # Expo Router screens
│   │   ├── _layout.tsx          # Root layout
│   │   ├── index.tsx            # Splash/redirect screen
│   │   ├── (auth)/
│   │   │   └── login.tsx        # Login screen
│   │   ├── (tabs)/
│   │   │   ├── _layout.tsx      # Tab navigation
│   │   │   ├── home.tsx         # Home/Products screen
│   │   │   ├── cart.tsx         # Shopping cart
│   │   │   ├── orders.tsx       # Order history
│   │   │   └── profile.tsx      # User profile
│   │   └── checkout.tsx         # Checkout screen
│   │
│   ├── src/
│   │   ├── components/
│   │   │   └── ProductCard.tsx  # Product display component
│   │   ├── services/
│   │   │   └── api.ts           # API service layer
│   │   ├── store/
│   │   │   ├── authStore.ts     # Auth state management
│   │   │   └── cartStore.ts     # Cart state management
│   │   └── types/
│   │       └── index.ts         # TypeScript interfaces
│   │
│   └── package.json      # Node dependencies
```

## 🗄 Database Schema

### Collections

#### users
```javascript
{
  _id: ObjectId,
  phone: String,
  name: String (optional),
  email: String (optional),
  created_at: DateTime
}
```

#### categories
```javascript
{
  _id: ObjectId,
  name: String,
  icon: String (emoji),
  image: String (base64, optional)
}
```

#### products
```javascript
{
  _id: ObjectId,
  name: String,
  category_id: String,
  category_name: String,
  price: Float,
  unit: String,  // "kg", "ltr", "piece", "dozen", etc.
  image: String (base64, optional),
  stock: Integer,
  description: String
}
```

#### orders
```javascript
{
  _id: ObjectId,
  user_id: String,
  items: [
    {
      product_id: String,
      product_name: String,
      price: Float,
      quantity: Integer,
      image: String (optional)
    }
  ],
  total_amount: Float,
  delivery_address: {
    address_line: String,
    city: String,
    pincode: String
  },
  payment_method: String,  // "COD" or "UPI"
  status: String,  // "Confirmed", "Packed", "Out for Delivery", "Delivered"
  delivery_boy_id: String (optional),
  created_at: DateTime,
  updated_at: DateTime
}
```

#### addresses
```javascript
{
  _id: ObjectId,
  user_id: String,
  address_line: String,
  city: String,
  pincode: String,
  latitude: Float (optional),
  longitude: Float (optional),
  is_default: Boolean
}
```

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/send-otp` - Send OTP to phone number
- `POST /api/auth/verify-otp` - Verify OTP and login

### Categories
- `GET /api/categories` - Get all categories
- `POST /api/categories` - Create category (Admin)

### Products
- `GET /api/products` - Get all products (with optional filters)
  - Query params: `category_id`, `search`
- `GET /api/products/{product_id}` - Get single product
- `POST /api/products` - Create product (Admin)
- `PUT /api/products/{product_id}` - Update product (Admin)
- `DELETE /api/products/{product_id}` - Delete product (Admin)

### Orders
- `POST /api/orders` - Create new order
- `GET /api/orders/user/{user_id}` - Get user orders
- `GET /api/orders/{order_id}` - Get single order
- `PUT /api/orders/{order_id}/status` - Update order status
- `GET /api/orders` - Get all orders (Admin)

### Addresses
- `GET /api/addresses/{user_id}` - Get user addresses
- `POST /api/addresses` - Create address
- `PUT /api/addresses/{address_id}/set-default` - Set default address

### Utility
- `POST /api/seed-data` - Seed database with sample data

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ and Yarn
- Python 3.11+
- MongoDB running on localhost:27017

### Backend Setup
```bash
cd backend
pip install -r requirements.txt
uvicorn server:app --reload --host 0.0.0.0 --port 8001
```

### Frontend Setup
```bash
cd frontend
yarn install
yarn start
```

### Seed Sample Data
```bash
curl -X POST http://localhost:8001/api/seed-data
```

This creates:
- 4 categories (Fruits, Vegetables, Dairy, Snacks)
- 16 sample products

## 📱 How to Use

### Customer Flow

1. **Login**
   - Enter 10-digit phone number
   - Receive OTP (displayed in alert for MVP)
   - Enter OTP to login

2. **Browse & Shop**
   - View products by category
   - Search for specific items
   - Add items to cart using + button
   - Adjust quantities in cart

3. **Checkout**
   - Review cart items
   - Enter delivery address (house number, city, pincode)
   - Select payment method (COD or UPI)
   - Place order

4. **Track Orders**
   - View all orders in Orders tab
   - See order status updates
   - View order details and items

## 🎨 UI/UX Features

- **Modern Design:** Clean interface inspired by Swiggy Instamart
- **Responsive:** Optimized for all mobile screen sizes
- **Native Feel:** Platform-specific components and interactions
- **Touch-Friendly:** 48px minimum touch targets
- **Real-time Updates:** Instant cart badge updates
- **Pull-to-Refresh:** All lists support refresh
- **Loading States:** Activity indicators during API calls
- **Error Handling:** User-friendly error messages

## 🔜 Future Enhancements (Phase 2 & 3)

### Delivery Boy App
- [ ] Login system for delivery personnel
- [ ] View assigned orders within 3KM radius
- [ ] Accept/Reject order functionality
- [ ] Google Maps navigation integration
- [ ] Mark orders as delivered
- [ ] Real-time location tracking

### Admin Web Panel
- [ ] Product management dashboard
- [ ] Category management
- [ ] Price updates
- [ ] Inventory tracking
- [ ] Order management
- [ ] Delivery boy assignment
- [ ] Sales reports and analytics
- [ ] User management

### Additional Features
- [ ] Real SMS OTP integration (Twilio/Firebase)
- [ ] Google Maps API integration with 3KM radius
- [ ] Push notifications for order updates
- [ ] Product images (upload/base64)
- [ ] Multiple delivery addresses
- [ ] Order rating and feedback
- [ ] Promotional offers and coupons
- [ ] Real-time order tracking on map
- [ ] Payment gateway integration (Razorpay/Stripe)
- [ ] In-app chat support

## 🔐 Security Notes (Production TODO)

- [ ] Implement proper JWT authentication
- [ ] Move OTP storage to Redis
- [ ] Add rate limiting for OTP requests
- [ ] Implement API key authentication for admin routes
- [ ] Add input validation and sanitization
- [ ] Use HTTPS for all API calls
- [ ] Implement Firestore security rules
- [ ] Add CORS restrictions
- [ ] Environment variable security

## 📊 Testing

Backend API testing completed with 100% success rate:
- ✅ Database seeding
- ✅ Authentication flow (OTP)
- ✅ Categories & Products CRUD
- ✅ Order management
- ✅ Address management
- ✅ Error handling

## 🌐 Deployment URLs

- **Frontend Preview:** https://instant-basket-1.preview.emergentagent.com
- **Backend API:** https://instant-basket-1.preview.emergentagent.com/api

## 📝 Environment Variables

### Backend (.env)
```
MONGO_URL=mongodb://localhost:27017
DB_NAME=sasta_bazar
```

### Frontend (.env)
```
EXPO_PUBLIC_BACKEND_URL=https://instant-basket-1.preview.emergentagent.com
```

## 👥 Contributing

This is an MVP. Future contributions welcome for:
- Delivery boy app
- Admin panel
- Enhanced features
- UI/UX improvements

## 📄 License

MIT License

## 🙏 Acknowledgments

Built with modern mobile-first development practices using Expo and FastAPI.

---

**Version:** 1.0.0 (Customer App MVP)
**Last Updated:** 2025
