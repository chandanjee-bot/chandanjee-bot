export interface User {
  id: string;
  phone: string;
  name?: string;
  email?: string;
}

export interface Category {
  id: string;
  name: string;
  icon?: string;
  image?: string;
}

export interface Product {
  id: string;
  name: string;
  category_id: string;
  category_name?: string;
  price: number;
  unit: string;
  image?: string;
  stock: number;
  description?: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Address {
  id: string;
  user_id: string;
  address_line: string;
  city: string;
  pincode: string;
  latitude?: number;
  longitude?: number;
  is_default: boolean;
}

export interface OrderItem {
  product_id: string;
  product_name: string;
  price: number;
  quantity: number;
  image?: string;
}

export interface Order {
  id: string;
  user_id: string;
  items: OrderItem[];
  total_amount: number;
  delivery_address: any;
  payment_method: string;
  status: string;
  created_at: string;
  updated_at: string;
}
