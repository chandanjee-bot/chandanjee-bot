#!/usr/bin/env python3
"""
Backend Testing Suite for Sasta Bazar Grocery Delivery App
Tests all API endpoints in the correct sequence as per requirements
"""

import requests
import json
import sys
from datetime import datetime

# Backend URL from environment
BACKEND_URL = "https://instant-basket-1.preview.emergentagent.com/api"

class TestResults:
    def __init__(self):
        self.tests = []
        self.failed_tests = []
        self.passed_tests = []
    
    def add_test(self, name, status, details, response_data=None):
        test = {
            'name': name,
            'status': status,
            'details': details,
            'response_data': response_data,
            'timestamp': datetime.utcnow().isoformat()
        }
        self.tests.append(test)
        if status == 'PASS':
            self.passed_tests.append(test)
        else:
            self.failed_tests.append(test)
    
    def print_summary(self):
        print(f"\n{'='*60}")
        print(f"TEST SUMMARY")
        print(f"{'='*60}")
        print(f"Total Tests: {len(self.tests)}")
        print(f"Passed: {len(self.passed_tests)}")
        print(f"Failed: {len(self.failed_tests)}")
        print(f"{'='*60}")
        
        if self.failed_tests:
            print(f"\nFAILED TESTS:")
            for test in self.failed_tests:
                print(f"❌ {test['name']}: {test['details']}")
        
        if self.passed_tests:
            print(f"\nPASSED TESTS:")
            for test in self.passed_tests:
                print(f"✅ {test['name']}")

def make_request(method, url, data=None, params=None):
    """Helper function to make HTTP requests"""
    try:
        headers = {'Content-Type': 'application/json'}
        if method.upper() == 'GET':
            response = requests.get(url, params=params, headers=headers, timeout=45)
        elif method.upper() == 'POST':
            response = requests.post(url, json=data, headers=headers, timeout=45)
        elif method.upper() == 'PUT':
            response = requests.put(url, json=data, headers=headers, timeout=45)
        else:
            return None, f"Unsupported method: {method}"
        
        return response, None
    except requests.exceptions.ConnectionError as e:
        return None, f"Connection failed: {str(e)}"
    except requests.exceptions.Timeout as e:
        return None, f"Request timed out: {str(e)}"
    except requests.exceptions.HTTPError as e:
        return None, f"HTTP error: {str(e)}"
    except Exception as e:
        return None, f"Request failed: {str(e)}"

def test_seed_database(results):
    """Test 1: Seed Database"""
    print("Testing: Seed Database")
    
    response, error = make_request('POST', f"{BACKEND_URL}/seed-data")
    
    if error:
        results.add_test("Seed Database", "FAIL", f"Request failed: {error}")
        return None
    
    if response.status_code == 200:
        data = response.json()
        if data.get('categories') == 4 and data.get('products') == 16:
            results.add_test("Seed Database", "PASS", "Database seeded with 4 categories and 16 products", data)
            return data
        else:
            results.add_test("Seed Database", "FAIL", f"Unexpected seed results: {data}")
            return None
    else:
        results.add_test("Seed Database", "FAIL", f"Status {response.status_code}: {response.text}")
        return None

def test_auth_flow(results):
    """Test 2: Authentication Flow"""
    print("Testing: Authentication Flow")
    
    # Step 1: Send OTP
    otp_request = {"phone": "9876543210"}
    response, error = make_request('POST', f"{BACKEND_URL}/auth/send-otp", otp_request)
    
    if error:
        results.add_test("Send OTP", "FAIL", f"Request failed: {error}")
        return None
    
    if response.status_code == 200:
        otp_data = response.json()
        otp = otp_data.get('otp')
        if otp:
            results.add_test("Send OTP", "PASS", f"OTP sent successfully: {otp}", otp_data)
        else:
            results.add_test("Send OTP", "FAIL", "No OTP received in response")
            return None
    else:
        results.add_test("Send OTP", "FAIL", f"Status {response.status_code}: {response.text}")
        return None
    
    # Step 2: Verify OTP
    verify_request = {"phone": "9876543210", "otp": otp}
    response, error = make_request('POST', f"{BACKEND_URL}/auth/verify-otp", verify_request)
    
    if error:
        results.add_test("Verify OTP", "FAIL", f"Request failed: {error}")
        return None
    
    if response.status_code == 200:
        verify_data = response.json()
        user = verify_data.get('user')
        if user and user.get('id'):
            results.add_test("Verify OTP", "PASS", f"User authenticated: {user['id']}", verify_data)
            return user
        else:
            results.add_test("Verify OTP", "FAIL", "No user returned after verification")
            return None
    else:
        results.add_test("Verify OTP", "FAIL", f"Status {response.status_code}: {response.text}")
        return None

def test_invalid_otp(results):
    """Test: Invalid OTP error case"""
    print("Testing: Invalid OTP")
    
    # First send OTP
    otp_request = {"phone": "9876543210"}
    response, error = make_request('POST', f"{BACKEND_URL}/auth/send-otp", otp_request)
    
    if response and response.status_code == 200:
        # Try with invalid OTP
        verify_request = {"phone": "9876543210", "otp": "000000"}
        response, error = make_request('POST', f"{BACKEND_URL}/auth/verify-otp", verify_request)
        
        if response and response.status_code == 400:
            results.add_test("Invalid OTP Error", "PASS", "Correctly rejected invalid OTP")
        else:
            results.add_test("Invalid OTP Error", "FAIL", f"Should have returned 400, got {response.status_code if response else 'no response'}")
    else:
        results.add_test("Invalid OTP Error", "FAIL", "Could not send OTP for test")

def test_categories_and_products(results, user_id):
    """Test 3: Categories and Products"""
    print("Testing: Categories and Products")
    
    # Test 1: Get Categories
    response, error = make_request('GET', f"{BACKEND_URL}/categories")
    
    if error:
        results.add_test("Get Categories", "FAIL", f"Request failed: {error}")
        return None, None
    
    categories = None
    if response.status_code == 200:
        categories = response.json()
        if len(categories) == 4:
            category_names = [cat['name'] for cat in categories]
            expected_names = ['Fruits', 'Vegetables', 'Dairy', 'Snacks']
            if all(name in category_names for name in expected_names):
                results.add_test("Get Categories", "PASS", f"Retrieved 4 categories: {category_names}", categories)
            else:
                results.add_test("Get Categories", "FAIL", f"Missing expected categories. Got: {category_names}")
        else:
            results.add_test("Get Categories", "FAIL", f"Expected 4 categories, got {len(categories)}")
    else:
        results.add_test("Get Categories", "FAIL", f"Status {response.status_code}: {response.text}")
    
    # Test 2: Get Products
    response, error = make_request('GET', f"{BACKEND_URL}/products")
    
    if error:
        results.add_test("Get Products", "FAIL", f"Request failed: {error}")
        return categories, None
    
    products = None
    if response.status_code == 200:
        products = response.json()
        if len(products) == 16:
            results.add_test("Get Products", "PASS", f"Retrieved 16 products", products)
        else:
            results.add_test("Get Products", "FAIL", f"Expected 16 products, got {len(products)}")
    else:
        results.add_test("Get Products", "FAIL", f"Status {response.status_code}: {response.text}")
    
    # Test 3: Filter products by category
    if categories and products:
        fruits_category = next((cat for cat in categories if cat['name'] == 'Fruits'), None)
        if fruits_category:
            response, error = make_request('GET', f"{BACKEND_URL}/products", params={'category_id': fruits_category['id']})
            
            if response and response.status_code == 200:
                filtered_products = response.json()
                if all(prod['category_name'] == 'Fruits' for prod in filtered_products):
                    results.add_test("Filter Products by Category", "PASS", f"Retrieved {len(filtered_products)} fruit products")
                else:
                    results.add_test("Filter Products by Category", "FAIL", "Some products don't match category filter")
            else:
                results.add_test("Filter Products by Category", "FAIL", f"Status {response.status_code if response else 'no response'}")
    
    # Test 4: Search products
    response, error = make_request('GET', f"{BACKEND_URL}/products", params={'search': 'apple'})
    
    if error:
        results.add_test("Search Products", "FAIL", f"Request failed: {error}")
    elif response.status_code == 200:
        search_results = response.json()
        if any('apple' in prod['name'].lower() for prod in search_results):
            results.add_test("Search Products", "PASS", f"Found {len(search_results)} products matching 'apple'")
        else:
            results.add_test("Search Products", "FAIL", "No apple products found in search")
    else:
        results.add_test("Search Products", "FAIL", f"Status {response.status_code}: {response.text}")
    
    return categories, products

def test_order_flow(results, user_id, products):
    """Test 4: Order Flow"""
    print("Testing: Order Flow")
    
    if not user_id or not products:
        results.add_test("Create Order", "FAIL", "Missing user_id or products for order test")
        return None
    
    # Create order with sample products
    sample_items = [
        {
            "product_id": products[0]['id'],
            "product_name": products[0]['name'],
            "price": products[0]['price'],
            "quantity": 2,
            "image": products[0].get('image')
        },
        {
            "product_id": products[1]['id'],
            "product_name": products[1]['name'],
            "price": products[1]['price'],
            "quantity": 1,
            "image": products[1].get('image')
        }
    ]
    
    total_amount = sum(item['price'] * item['quantity'] for item in sample_items)
    
    order_data = {
        "user_id": user_id,
        "items": sample_items,
        "total_amount": total_amount,
        "delivery_address": {
            "address_line": "123 Test Street",
            "city": "Mumbai",
            "pincode": "400001",
            "latitude": 19.0760,
            "longitude": 72.8777
        },
        "payment_method": "COD"
    }
    
    response, error = make_request('POST', f"{BACKEND_URL}/orders", order_data)
    
    if error:
        results.add_test("Create Order", "FAIL", f"Request failed: {error}")
        return None
    
    order = None
    if response.status_code == 200:
        order = response.json()
        if order.get('id') and order.get('status') == 'Confirmed':
            results.add_test("Create Order", "PASS", f"Order created with ID: {order['id']}", order)
        else:
            results.add_test("Create Order", "FAIL", f"Order creation issue: {order}")
    else:
        results.add_test("Create Order", "FAIL", f"Status {response.status_code}: {response.text}")
        return None
    
    # Test: Get user orders
    response, error = make_request('GET', f"{BACKEND_URL}/orders/user/{user_id}")
    
    if error:
        results.add_test("Get User Orders", "FAIL", f"Request failed: {error}")
    elif response.status_code == 200:
        user_orders = response.json()
        if any(ord.get('id') == order.get('id') for ord in user_orders):
            results.add_test("Get User Orders", "PASS", f"Found {len(user_orders)} orders for user")
        else:
            results.add_test("Get User Orders", "FAIL", "Created order not found in user orders")
    else:
        results.add_test("Get User Orders", "FAIL", f"Status {response.status_code}: {response.text}")
    
    # Test: Get single order
    if order and order.get('id'):
        response, error = make_request('GET', f"{BACKEND_URL}/orders/{order['id']}")
        
        if error:
            results.add_test("Get Single Order", "FAIL", f"Request failed: {error}")
        elif response.status_code == 200:
            single_order = response.json()
            if single_order.get('id') == order['id']:
                results.add_test("Get Single Order", "PASS", "Successfully retrieved single order")
            else:
                results.add_test("Get Single Order", "FAIL", "Order ID mismatch")
        else:
            results.add_test("Get Single Order", "FAIL", f"Status {response.status_code}: {response.text}")
    
    return order

def test_address_management(results, user_id):
    """Test 5: Address Management"""
    print("Testing: Address Management")
    
    if not user_id:
        results.add_test("Create Address", "FAIL", "Missing user_id for address test")
        return
    
    # Create address
    address_data = {
        "user_id": user_id,
        "address_line": "456 Test Avenue",
        "city": "Delhi",
        "pincode": "110001",
        "latitude": 28.6139,
        "longitude": 77.2090
    }
    
    response, error = make_request('POST', f"{BACKEND_URL}/addresses", address_data)
    
    if error:
        results.add_test("Create Address", "FAIL", f"Request failed: {error}")
        return
    
    if response.status_code == 200:
        address = response.json()
        if address.get('id') and address.get('is_default') == True:
            results.add_test("Create Address", "PASS", f"Address created with ID: {address['id']}, Default: {address['is_default']}")
        else:
            results.add_test("Create Address", "FAIL", f"Address creation issue: {address}")
            return
    else:
        results.add_test("Create Address", "FAIL", f"Status {response.status_code}: {response.text}")
        return
    
    # Get user addresses
    response, error = make_request('GET', f"{BACKEND_URL}/addresses/{user_id}")
    
    if error:
        results.add_test("Get User Addresses", "FAIL", f"Request failed: {error}")
    elif response.status_code == 200:
        addresses = response.json()
        if len(addresses) >= 1 and any(addr.get('is_default') for addr in addresses):
            results.add_test("Get User Addresses", "PASS", f"Retrieved {len(addresses)} addresses, first is default")
        else:
            results.add_test("Get User Addresses", "FAIL", "No default address found or no addresses returned")
    else:
        results.add_test("Get User Addresses", "FAIL", f"Status {response.status_code}: {response.text}")

def test_missing_fields_error(results):
    """Test: Missing required fields error cases"""
    print("Testing: Missing Fields Error Cases")
    
    # Test missing phone in OTP request
    response, error = make_request('POST', f"{BACKEND_URL}/auth/send-otp", {})
    if response and response.status_code == 422:  # FastAPI validation error
        results.add_test("Missing Phone Error", "PASS", "Correctly rejected request with missing phone")
    else:
        results.add_test("Missing Phone Error", "FAIL", f"Should have returned 422, got {response.status_code if response else 'no response'}")
    
    # Test missing user_id in order creation
    invalid_order = {
        "items": [{"product_id": "test", "product_name": "test", "price": 10, "quantity": 1}],
        "total_amount": 10,
        "delivery_address": {"address_line": "test", "city": "test", "pincode": "123456"},
        "payment_method": "COD"
    }
    response, error = make_request('POST', f"{BACKEND_URL}/orders", invalid_order)
    if response and response.status_code == 422:
        results.add_test("Missing Order Fields Error", "PASS", "Correctly rejected order with missing user_id")
    else:
        results.add_test("Missing Order Fields Error", "FAIL", f"Should have returned 422, got {response.status_code if response else 'no response'}")

def main():
    """Main test execution"""
    print("Starting Sasta Bazar Backend API Tests")
    print(f"Backend URL: {BACKEND_URL}")
    print(f"{'='*60}")
    
    results = TestResults()
    
    # Test 1: Seed Database (prerequisite)
    seed_result = test_seed_database(results)
    if not seed_result:
        print("❌ Seed database failed - cannot continue with other tests")
        results.print_summary()
        return
    
    # Test 2: Authentication Flow
    user = test_auth_flow(results)
    user_id = user.get('id') if user else None
    
    # Test 3: Error case - Invalid OTP
    test_invalid_otp(results)
    
    # Test 4: Categories and Products
    categories, products = test_categories_and_products(results, user_id)
    
    # Test 5: Order Flow
    order = test_order_flow(results, user_id, products)
    
    # Test 6: Address Management
    test_address_management(results, user_id)
    
    # Test 7: Error cases - Missing fields
    test_missing_fields_error(results)
    
    # Print final summary
    results.print_summary()
    
    # Return exit code based on test results
    if results.failed_tests:
        print(f"\n❌ Some tests failed. Check the details above.")
        sys.exit(1)
    else:
        print(f"\n✅ All tests passed successfully!")
        sys.exit(0)

if __name__ == "__main__":
    main()