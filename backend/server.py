from fastapi import FastAPI, APIRouter, HTTPException, status
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from bson import ObjectId
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional
import uuid
from datetime import datetime
import random
import bcrypt

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# ============= MODELS =============

class User(BaseModel):
    id: Optional[str] = None
    phone: str
    name: Optional[str] = None
    email: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)

class UserCreate(BaseModel):
    phone: str
    name: Optional[str] = None

class Address(BaseModel):
    id: Optional[str] = None
    user_id: str
    address_line: str
    city: str
    pincode: str
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    is_default: bool = False

class AddressCreate(BaseModel):
    user_id: str
    address_line: str
    city: str
    pincode: str
    latitude: Optional[float] = None
    longitude: Optional[float] = None

class Category(BaseModel):
    id: Optional[str] = None
    name: str
    icon: Optional[str] = None
    image: Optional[str] = None

class Product(BaseModel):
    id: Optional[str] = None
    name: str
    category_id: str
    category_name: Optional[str] = None
    price: float
    unit: str  # kg, ltr, piece
    image: Optional[str] = None  # base64
    stock: int = 100
    description: Optional[str] = None

class CartItem(BaseModel):
    product_id: str
    quantity: int

class OrderItem(BaseModel):
    product_id: str
    product_name: str
    price: float
    quantity: int
    image: Optional[str] = None

class Order(BaseModel):
    id: Optional[str] = None
    user_id: str
    items: List[OrderItem]
    total_amount: float
    delivery_address: dict
    payment_method: str  # COD or UPI
    status: str = "Confirmed"  # Confirmed, Packed, Out for Delivery, Delivered
    delivery_boy_id: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

class OrderCreate(BaseModel):
    user_id: str
    items: List[OrderItem]
    total_amount: float
    delivery_address: dict
    payment_method: str

class OTPRequest(BaseModel):
    phone: str

class OTPVerify(BaseModel):
    phone: str
    otp: str
    name: Optional[str] = None
    email: Optional[str] = None

class DeliveryBoy(BaseModel):
    id: Optional[str] = None
    name: str
    phone: str
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    is_available: bool = True

# ============= HELPER FUNCTIONS =============

# In-memory OTP storage (for MVP - use Redis in production)
otp_storage = {}

def generate_otp():
    return str(random.randint(100000, 999999))

def serialize_doc(doc):
    """Convert MongoDB document to JSON serializable format"""
    if doc is None:
        return None
    if isinstance(doc, list):
        return [serialize_doc(d) for d in doc]
    if isinstance(doc, dict):
        if '_id' in doc:
            doc['id'] = str(doc['_id'])
            del doc['_id']
        return doc
    return doc

# ============= AUTH ROUTES =============

@api_router.post("/auth/send-otp")
async def send_otp(request: OTPRequest):
    """Send OTP to phone number"""
    otp = generate_otp()
    otp_storage[request.phone] = otp
    
    # Check if user exists
    user = await db.users.find_one({"phone": request.phone})
    is_new_user = user is None
    
    # In production, send SMS here
    logging.info(f"OTP for {request.phone}: {otp}")
    
    return {
        "message": "OTP sent successfully",
        "otp": otp,  # Remove otp in production
        "is_new_user": is_new_user
    }

@api_router.post("/auth/verify-otp")
async def verify_otp(request: OTPVerify):
    """Verify OTP and create/login user"""
    if request.phone not in otp_storage:
        raise HTTPException(status_code=400, detail="OTP not sent or expired")
    
    if otp_storage[request.phone] != request.otp:
        raise HTTPException(status_code=400, detail="Invalid OTP")
    
    # Remove OTP after verification
    del otp_storage[request.phone]
    
    # Check if user exists
    user = await db.users.find_one({"phone": request.phone})
    
    if not user:
        # Create new user with provided details
        new_user = {
            "phone": request.phone,
            "name": request.name if request.name else None,
            "email": request.email if request.email else None,
            "created_at": datetime.utcnow()
        }
        result = await db.users.insert_one(new_user)
        user = await db.users.find_one({"_id": result.inserted_id})
    else:
        # Update existing user if name/email provided
        if request.name or request.email:
            update_data = {}
            if request.name:
                update_data['name'] = request.name
            if request.email:
                update_data['email'] = request.email
            
            if update_data:
                await db.users.update_one(
                    {"_id": user["_id"]},
                    {"$set": update_data}
                )
                user = await db.users.find_one({"_id": user["_id"]})
    
    return {"message": "Login successful", "user": serialize_doc(user)}

# ============= CATEGORY ROUTES =============

@api_router.get("/categories", response_model=List[Category])
async def get_categories():
    """Get all categories"""
    categories = await db.categories.find().to_list(100)
    return [serialize_doc(cat) for cat in categories]

@api_router.post("/categories")
async def create_category(category: Category):
    """Create a new category (Admin only)"""
    cat_dict = category.dict(exclude={'id'})
    result = await db.categories.insert_one(cat_dict)
    cat_dict['id'] = str(result.inserted_id)
    return serialize_doc(cat_dict)

# ============= PRODUCT ROUTES =============

@api_router.get("/products")
async def get_products(category_id: Optional[str] = None, search: Optional[str] = None):
    """Get all products with optional filtering"""
    query = {}
    if category_id:
        query['category_id'] = category_id
    if search:
        query['name'] = {'$regex': search, '$options': 'i'}
    
    products = await db.products.find(query).to_list(1000)
    return [serialize_doc(prod) for prod in products]

@api_router.get("/products/{product_id}")
async def get_product(product_id: str):
    """Get a single product"""
    product = await db.products.find_one({"_id": ObjectId(product_id)})
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return serialize_doc(product)

@api_router.post("/products")
async def create_product(product: Product):
    """Create a new product (Admin only)"""
    prod_dict = product.dict(exclude={'id'})
    result = await db.products.insert_one(prod_dict)
    prod_dict['id'] = str(result.inserted_id)
    return serialize_doc(prod_dict)

@api_router.put("/products/{product_id}")
async def update_product(product_id: str, product: Product):
    """Update a product (Admin only)"""
    prod_dict = product.dict(exclude={'id'})
    await db.products.update_one(
        {"_id": ObjectId(product_id)},
        {"$set": prod_dict}
    )
    return {"message": "Product updated successfully"}

@api_router.delete("/products/{product_id}")
async def delete_product(product_id: str):
    """Delete a product (Admin only)"""
    await db.products.delete_one({"_id": ObjectId(product_id)})
    return {"message": "Product deleted successfully"}

# ============= ADDRESS ROUTES =============

@api_router.get("/addresses/{user_id}")
async def get_addresses(user_id: str):
    """Get all addresses for a user"""
    addresses = await db.addresses.find({"user_id": user_id}).to_list(100)
    return [serialize_doc(addr) for addr in addresses]

@api_router.post("/addresses")
async def create_address(address: AddressCreate):
    """Create a new address"""
    addr_dict = address.dict()
    
    # If this is the first address, make it default
    existing_count = await db.addresses.count_documents({"user_id": address.user_id})
    addr_dict['is_default'] = existing_count == 0
    
    result = await db.addresses.insert_one(addr_dict)
    addr_dict['id'] = str(result.inserted_id)
    return serialize_doc(addr_dict)

@api_router.put("/addresses/{address_id}/set-default")
async def set_default_address(address_id: str, user_id: str):
    """Set an address as default"""
    # Remove default from all addresses
    await db.addresses.update_many(
        {"user_id": user_id},
        {"$set": {"is_default": False}}
    )
    
    # Set this address as default
    await db.addresses.update_one(
        {"_id": ObjectId(address_id)},
        {"$set": {"is_default": True}}
    )
    return {"message": "Default address updated"}

# ============= ORDER ROUTES =============

@api_router.post("/orders")
async def create_order(order: OrderCreate):
    """Create a new order"""
    order_dict = order.dict()
    order_dict['status'] = "Confirmed"
    order_dict['created_at'] = datetime.utcnow()
    order_dict['updated_at'] = datetime.utcnow()
    
    result = await db.orders.insert_one(order_dict)
    order_dict['id'] = str(result.inserted_id)
    return serialize_doc(order_dict)

@api_router.get("/orders/user/{user_id}")
async def get_user_orders(user_id: str):
    """Get all orders for a user"""
    orders = await db.orders.find({"user_id": user_id}).sort("created_at", -1).to_list(1000)
    return [serialize_doc(order) for order in orders]

@api_router.get("/orders/{order_id}")
async def get_order(order_id: str):
    """Get a single order"""
    order = await db.orders.find_one({"_id": ObjectId(order_id)})
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    return serialize_doc(order)

@api_router.put("/orders/{order_id}/status")
async def update_order_status(order_id: str, status: str):
    """Update order status"""
    await db.orders.update_one(
        {"_id": ObjectId(order_id)},
        {"$set": {"status": status, "updated_at": datetime.utcnow()}}
    )
    return {"message": "Order status updated"}

@api_router.get("/orders")
async def get_all_orders(status: Optional[str] = None):
    """Get all orders (Admin only)"""
    query = {}
    if status:
        query['status'] = status
    orders = await db.orders.find(query).sort("created_at", -1).to_list(1000)
    return [serialize_doc(order) for order in orders]

# ============= USER ROUTES =============

@api_router.put("/users/{user_id}")
async def update_user(user_id: str, name: str = None, email: str = None):
    """Update user profile"""
    update_data = {}
    if name:
        update_data['name'] = name
    if email:
        update_data['email'] = email
    
    await db.users.update_one(
        {"_id": ObjectId(user_id)},
        {"$set": update_data}
    )
    
    user = await db.users.find_one({"_id": ObjectId(user_id)})
    return serialize_doc(user)

@api_router.get("/users/{user_id}")
async def get_user(user_id: str):
    """Get user profile"""
    user = await db.users.find_one({"_id": ObjectId(user_id)})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return serialize_doc(user)

# ============= DELIVERY BOY ROUTES =============

@api_router.get("/delivery-boys")
async def get_delivery_boys():
    """Get all delivery boys"""
    boys = await db.delivery_boys.find().to_list(100)
    return [serialize_doc(boy) for boy in boys]

@api_router.post("/delivery-boys")
async def create_delivery_boy(delivery_boy: DeliveryBoy):
    """Create a new delivery boy (Admin only)"""
    boy_dict = delivery_boy.dict(exclude={'id'})
    result = await db.delivery_boys.insert_one(boy_dict)
    boy_dict['id'] = str(result.inserted_id)
    return serialize_doc(boy_dict)

# ============= SEED DATA =============

@api_router.post("/seed-data")
async def seed_database():
    """Seed the database with sample data"""
    
    # Clear existing data
    await db.categories.delete_many({})
    await db.products.delete_many({})
    
    # Create categories
    categories = [
        {"name": "Fruits", "icon": "🍎"},
        {"name": "Vegetables", "icon": "🥬"},
        {"name": "Dairy", "icon": "🥛"},
        {"name": "Snacks", "icon": "🍿"}
    ]
    
    cat_result = await db.categories.insert_many(categories)
    cat_ids = {cat['name']: str(cat_result.inserted_ids[i]) for i, cat in enumerate(categories)}
    
    # Create sample products
    products = [
        # Fruits
        {"name": "Apple", "category_id": cat_ids["Fruits"], "category_name": "Fruits", "price": 120, "unit": "kg", "stock": 100, "description": "Fresh red apples"},
        {"name": "Banana", "category_id": cat_ids["Fruits"], "category_name": "Fruits", "price": 40, "unit": "dozen", "stock": 100, "description": "Ripe yellow bananas"},
        {"name": "Orange", "category_id": cat_ids["Fruits"], "category_name": "Fruits", "price": 80, "unit": "kg", "stock": 100, "description": "Juicy oranges"},
        {"name": "Mango", "category_id": cat_ids["Fruits"], "category_name": "Fruits", "price": 150, "unit": "kg", "stock": 100, "description": "Sweet mangoes"},
        
        # Vegetables
        {"name": "Tomato", "category_id": cat_ids["Vegetables"], "category_name": "Vegetables", "price": 30, "unit": "kg", "stock": 100, "description": "Fresh tomatoes"},
        {"name": "Potato", "category_id": cat_ids["Vegetables"], "category_name": "Vegetables", "price": 25, "unit": "kg", "stock": 100, "description": "Farm fresh potatoes"},
        {"name": "Onion", "category_id": cat_ids["Vegetables"], "category_name": "Vegetables", "price": 35, "unit": "kg", "stock": 100, "description": "Red onions"},
        {"name": "Carrot", "category_id": cat_ids["Vegetables"], "category_name": "Vegetables", "price": 40, "unit": "kg", "stock": 100, "description": "Crunchy carrots"},
        
        # Dairy
        {"name": "Milk", "category_id": cat_ids["Dairy"], "category_name": "Dairy", "price": 60, "unit": "ltr", "stock": 100, "description": "Full cream milk"},
        {"name": "Curd", "category_id": cat_ids["Dairy"], "category_name": "Dairy", "price": 50, "unit": "500g", "stock": 100, "description": "Fresh curd"},
        {"name": "Butter", "category_id": cat_ids["Dairy"], "category_name": "Dairy", "price": 80, "unit": "500g", "stock": 100, "description": "Creamy butter"},
        {"name": "Cheese", "category_id": cat_ids["Dairy"], "category_name": "Dairy", "price": 120, "unit": "200g", "stock": 100, "description": "Cheese slices"},
        
        # Snacks
        {"name": "Chips", "category_id": cat_ids["Snacks"], "category_name": "Snacks", "price": 20, "unit": "pack", "stock": 100, "description": "Crispy potato chips"},
        {"name": "Biscuits", "category_id": cat_ids["Snacks"], "category_name": "Snacks", "price": 30, "unit": "pack", "stock": 100, "description": "Sweet biscuits"},
        {"name": "Namkeen", "category_id": cat_ids["Snacks"], "category_name": "Snacks", "price": 40, "unit": "pack", "stock": 100, "description": "Spicy namkeen"},
        {"name": "Cookies", "category_id": cat_ids["Snacks"], "category_name": "Snacks", "price": 50, "unit": "pack", "stock": 100, "description": "Chocolate cookies"}
    ]
    
    await db.products.insert_many(products)
    
    return {"message": "Database seeded successfully", "categories": len(categories), "products": len(products)}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
