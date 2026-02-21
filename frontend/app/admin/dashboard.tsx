import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  TextInput,
  Alert,
  ActivityIndicator,
  Modal,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as api from '../../src/services/api';

export default function AdminDashboard() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'products' | 'categories' | 'orders' | 'sales'>('products');
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [adminName, setAdminName] = useState('Admin');

  // Form states for products
  const [formData, setFormData] = useState({
    name: '',
    category_id: '',
    category_name: '',
    price: '',
    unit: '',
    stock: '100',
    description: '',
  });

  // Form states for categories
  const [categoryForm, setCategoryForm] = useState({
    name: '',
    icon: '',
  });

  useEffect(() => {
    checkAuth();
    loadData();
    loadAdminName();
  }, [activeTab]);

  const loadAdminName = async () => {
    const name = await AsyncStorage.getItem('admin_name');
    if (name) {
      setAdminName(name);
    }
  };

  const checkAuth = async () => {
    const isLoggedIn = await AsyncStorage.getItem('admin_logged_in');
    if (!isLoggedIn) {
      router.replace('/admin/login');
    }
  };

  const loadData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'products') {
        const data = await api.getProducts();
        setProducts(data);
      } else if (activeTab === 'categories') {
        const data = await api.getCategories();
        setCategories(data);
      } else if (activeTab === 'orders') {
        const response = await api.default.get('/orders');
        setOrders(response.data);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            try {
              await AsyncStorage.removeItem('admin_logged_in');
              router.push('/admin/login');
            } catch (error) {
              console.error('Logout error:', error);
            }
          },
        },
      ]
    );
  };

  const handleAddProduct = async () => {
    if (!formData.name || !formData.category_id || !formData.price) {
      Alert.alert('Error', 'Please fill all required fields');
      return;
    }

    try {
      await api.default.post('/products', {
        name: formData.name,
        category_id: formData.category_id,
        category_name: formData.category_name,
        price: parseFloat(formData.price),
        unit: formData.unit,
        stock: parseInt(formData.stock),
        description: formData.description,
      });
      Alert.alert('Success', 'Product added successfully');
      setShowAddModal(false);
      resetForm();
      loadData();
    } catch (error: any) {
      Alert.alert('Error', 'Failed to add product');
    }
  };

  const handleEditProduct = async () => {
    if (!selectedItem) return;

    try {
      await api.default.put(`/products/${selectedItem.id}`, {
        name: formData.name,
        category_id: formData.category_id,
        category_name: formData.category_name,
        price: parseFloat(formData.price),
        unit: formData.unit,
        stock: parseInt(formData.stock),
        description: formData.description,
      });
      Alert.alert('Success', 'Product updated successfully');
      setShowEditModal(false);
      resetForm();
      loadData();
    } catch (error: any) {
      Alert.alert('Error', 'Failed to update product');
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    Alert.alert(
      'Confirm Delete',
      'Are you sure you want to delete this product?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await api.default.delete(`/products/${productId}`);
              Alert.alert('Success', 'Product deleted successfully');
              loadData();
            } catch (error) {
              Alert.alert('Error', 'Failed to delete product');
            }
          },
        },
      ]
    );
  };

  const handleAddCategory = async () => {
    if (!categoryForm.name) {
      Alert.alert('Error', 'Please enter category name');
      return;
    }

    try {
      await api.default.post('/categories', categoryForm);
      Alert.alert('Success', 'Category added successfully');
      setShowAddModal(false);
      setCategoryForm({ name: '', icon: '' });
      loadData();
    } catch (error) {
      Alert.alert('Error', 'Failed to add category');
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, newStatus: string) => {
    try {
      await api.default.put(`/orders/${orderId}/status?status=${newStatus}`);
      Alert.alert('Success', 'Order status updated');
      loadData();
    } catch (error) {
      Alert.alert('Error', 'Failed to update order status');
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      category_id: '',
      category_name: '',
      price: '',
      unit: '',
      stock: '100',
      description: '',
    });
    setSelectedItem(null);
  };

  const openEditModal = (product: any) => {
    setSelectedItem(product);
    setFormData({
      name: product.name,
      category_id: product.category_id,
      category_name: product.category_name || '',
      price: product.price.toString(),
      unit: product.unit,
      stock: product.stock.toString(),
      description: product.description || '',
    });
    setShowEditModal(true);
  };

  const calculateTotalSales = () => {
    return orders.reduce((sum: number, order: any) => sum + order.total_amount, 0);
  };

  const renderProducts = () => (
    <View>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Products ({products.length})</Text>
        <TouchableOpacity style={styles.addButton} onPress={() => setShowAddModal(true)}>
          <Ionicons name="add" size={20} color="#fff" />
          <Text style={styles.addButtonText}>Add Product</Text>
        </TouchableOpacity>
      </View>

      {products.map((product: any) => (
        <View key={product.id} style={styles.card}>
          <View style={styles.cardHeader}>
            <View>
              <Text style={styles.productName}>{product.name}</Text>
              <Text style={styles.productCategory}>{product.category_name}</Text>
            </View>
            <View style={styles.actions}>
              <TouchableOpacity onPress={() => openEditModal(product)} style={styles.iconButton}>
                <Ionicons name="create-outline" size={20} color="#2e7d32" />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => handleDeleteProduct(product.id)} style={styles.iconButton}>
                <Ionicons name="trash-outline" size={20} color="#d32f2f" />
              </TouchableOpacity>
            </View>
          </View>
          <View style={styles.productDetails}>
            <Text style={styles.productPrice}>₹{product.price}</Text>
            <Text style={styles.productUnit}>{product.unit}</Text>
            <Text style={styles.productStock}>Stock: {product.stock}</Text>
          </View>
        </View>
      ))}
    </View>
  );

  const renderCategories = () => (
    <View>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Categories ({categories.length})</Text>
        <TouchableOpacity style={styles.addButton} onPress={() => setShowAddModal(true)}>
          <Ionicons name="add" size={20} color="#fff" />
          <Text style={styles.addButtonText}>Add Category</Text>
        </TouchableOpacity>
      </View>

      {categories.map((category: any) => (
        <View key={category.id} style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.categoryRow}>
              {category.icon && <Text style={styles.categoryIcon}>{category.icon}</Text>}
              <Text style={styles.categoryName}>{category.name}</Text>
            </View>
          </View>
        </View>
      ))}
    </View>
  );

  const renderOrders = () => (
    <View>
      <Text style={styles.headerTitle}>Orders ({orders.length})</Text>

      {orders.map((order: any) => (
        <View key={order.id} style={styles.card}>
          <View style={styles.cardHeader}>
            <View>
              <Text style={styles.orderId}>Order #{order.id?.slice(-6)}</Text>
              <Text style={styles.orderDate}>
                {new Date(order.created_at).toLocaleDateString()}
              </Text>
            </View>
            <Text style={styles.orderAmount}>₹{order.total_amount}</Text>
          </View>
          <Text style={styles.orderItems}>{order.items?.length} items</Text>
          <Text style={styles.orderStatus}>Status: {order.status}</Text>
          <View style={styles.statusButtons}>
            {['Confirmed', 'Packed', 'Out for Delivery', 'Delivered'].map((status) => (
              <TouchableOpacity
                key={status}
                style={[
                  styles.statusButton,
                  order.status === status && styles.statusButtonActive,
                ]}
                onPress={() => handleUpdateOrderStatus(order.id, status)}
              >
                <Text
                  style={[
                    styles.statusButtonText,
                    order.status === status && styles.statusButtonTextActive,
                  ]}
                >
                  {status}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      ))}
    </View>
  );

  const renderSales = () => {
    const totalSales = calculateTotalSales();
    const totalOrders = orders.length;
    const deliveredOrders = orders.filter((o: any) => o.status === 'Delivered').length;

    return (
      <View>
        <Text style={styles.headerTitle}>Sales Report</Text>
        
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>₹{totalSales}</Text>
            <Text style={styles.statLabel}>Total Sales</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{totalOrders}</Text>
            <Text style={styles.statLabel}>Total Orders</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{deliveredOrders}</Text>
            <Text style={styles.statLabel}>Delivered</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{products.length}</Text>
            <Text style={styles.statLabel}>Products</Text>
          </View>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.topBar}>
        <View>
          <Text style={styles.title}>Admin Dashboard</Text>
          <Text style={styles.subtitle}>Welcome, {adminName}</Text>
        </View>
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={20} color="#d32f2f" />
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'products' && styles.tabActive]}
          onPress={() => setActiveTab('products')}
        >
          <Ionicons name="cube" size={20} color={activeTab === 'products' ? '#2e7d32' : '#888'} />
          <Text style={[styles.tabText, activeTab === 'products' && styles.tabTextActive]}>
            Products
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'categories' && styles.tabActive]}
          onPress={() => setActiveTab('categories')}
        >
          <Ionicons name="apps" size={20} color={activeTab === 'categories' ? '#2e7d32' : '#888'} />
          <Text style={[styles.tabText, activeTab === 'categories' && styles.tabTextActive]}>
            Categories
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'orders' && styles.tabActive]}
          onPress={() => setActiveTab('orders')}
        >
          <Ionicons name="receipt" size={20} color={activeTab === 'orders' ? '#2e7d32' : '#888'} />
          <Text style={[styles.tabText, activeTab === 'orders' && styles.tabTextActive]}>
            Orders
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'sales' && styles.tabActive]}
          onPress={() => setActiveTab('sales')}
        >
          <Ionicons name="stats-chart" size={20} color={activeTab === 'sales' ? '#2e7d32' : '#888'} />
          <Text style={[styles.tabText, activeTab === 'sales' && styles.tabTextActive]}>
            Sales
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content}>
        {loading ? (
          <ActivityIndicator size="large" color="#2e7d32" style={{ marginTop: 50 }} />
        ) : (
          <>
            {activeTab === 'products' && renderProducts()}
            {activeTab === 'categories' && renderCategories()}
            {activeTab === 'orders' && renderOrders()}
            {activeTab === 'sales' && renderSales()}
          </>
        )}
      </ScrollView>

      {/* Add/Edit Product Modal */}
      <Modal visible={showAddModal || showEditModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {activeTab === 'categories' ? 'Add Category' : showEditModal ? 'Edit Product' : 'Add Product'}
              </Text>
              <TouchableOpacity
                onPress={() => {
                  setShowAddModal(false);
                  setShowEditModal(false);
                  resetForm();
                  setCategoryForm({ name: '', icon: '' });
                }}
              >
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>

            <ScrollView>
              {activeTab === 'categories' ? (
                <>
                  <TextInput
                    style={styles.input}
                    placeholder="Category Name *"
                    value={categoryForm.name}
                    onChangeText={(text) => setCategoryForm({ ...categoryForm, name: text })}
                  />
                  <TextInput
                    style={styles.input}
                    placeholder="Icon (emoji)"
                    value={categoryForm.icon}
                    onChangeText={(text) => setCategoryForm({ ...categoryForm, icon: text })}
                  />
                  <TouchableOpacity style={styles.submitButton} onPress={handleAddCategory}>
                    <Text style={styles.submitButtonText}>Add Category</Text>
                  </TouchableOpacity>
                </>
              ) : (
                <>
                  <TextInput
                    style={styles.input}
                    placeholder="Product Name *"
                    value={formData.name}
                    onChangeText={(text) => setFormData({ ...formData, name: text })}
                  />
                  <View style={styles.pickerContainer}>
                    <Text style={styles.pickerLabel}>Category:</Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                      {categories.map((cat: any) => (
                        <TouchableOpacity
                          key={cat.id}
                          style={[
                            styles.categoryChip,
                            formData.category_id === cat.id && styles.categoryChipActive,
                          ]}
                          onPress={() =>
                            setFormData({
                              ...formData,
                              category_id: cat.id,
                              category_name: cat.name,
                            })
                          }
                        >
                          <Text>{cat.icon} {cat.name}</Text>
                        </TouchableOpacity>
                      ))}
                    </ScrollView>
                  </View>
                  <View style={styles.row}>
                    <TextInput
                      style={[styles.input, styles.halfInput]}
                      placeholder="Price *"
                      value={formData.price}
                      onChangeText={(text) => setFormData({ ...formData, price: text })}
                      keyboardType="numeric"
                    />
                    <TextInput
                      style={[styles.input, styles.halfInput]}
                      placeholder="Unit (kg/ltr) *"
                      value={formData.unit}
                      onChangeText={(text) => setFormData({ ...formData, unit: text })}
                    />
                  </View>
                  <TextInput
                    style={styles.input}
                    placeholder="Stock"
                    value={formData.stock}
                    onChangeText={(text) => setFormData({ ...formData, stock: text })}
                    keyboardType="numeric"
                  />
                  <TextInput
                    style={[styles.input, styles.textArea]}
                    placeholder="Description"
                    value={formData.description}
                    onChangeText={(text) => setFormData({ ...formData, description: text })}
                    multiline
                    numberOfLines={3}
                  />
                  <TouchableOpacity
                    style={styles.submitButton}
                    onPress={showEditModal ? handleEditProduct : handleAddProduct}
                  >
                    <Text style={styles.submitButtonText}>
                      {showEditModal ? 'Update Product' : 'Add Product'}
                    </Text>
                  </TouchableOpacity>
                </>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2e7d32',
  },
  subtitle: {
    fontSize: 12,
    color: '#666',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#ffebee',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  logoutText: {
    color: '#d32f2f',
    fontSize: 14,
    fontWeight: '600',
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    gap: 6,
  },
  tabActive: {
    borderBottomWidth: 2,
    borderBottomColor: '#2e7d32',
  },
  tabText: {
    fontSize: 12,
    color: '#888',
  },
  tabTextActive: {
    color: '#2e7d32',
    fontWeight: '600',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2e7d32',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 6,
  },
  addButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  productName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  productCategory: {
    fontSize: 12,
    color: '#888',
    marginTop: 2,
  },
  productDetails: {
    flexDirection: 'row',
    gap: 16,
  },
  productPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2e7d32',
  },
  productUnit: {
    fontSize: 14,
    color: '#666',
  },
  productStock: {
    fontSize: 14,
    color: '#666',
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
  },
  iconButton: {
    padding: 4,
  },
  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  categoryIcon: {
    fontSize: 24,
  },
  categoryName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  orderId: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  orderDate: {
    fontSize: 12,
    color: '#888',
  },
  orderAmount: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2e7d32',
  },
  orderItems: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  orderStatus: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
  },
  statusButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  statusButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#f5f5f5',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  statusButtonActive: {
    backgroundColor: '#2e7d32',
    borderColor: '#2e7d32',
  },
  statusButtonText: {
    fontSize: 12,
    color: '#666',
  },
  statusButtonTextActive: {
    color: '#fff',
    fontWeight: '600',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  statCard: {
    flex: 1,
    minWidth: 150,
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  statValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#2e7d32',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 14,
    color: '#666',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 12,
    backgroundColor: '#fff',
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  halfInput: {
    flex: 1,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  pickerContainer: {
    marginBottom: 12,
  },
  pickerLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  categoryChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    backgroundColor: '#f5f5f5',
    borderWidth: 1,
    borderColor: '#ddd',
    marginRight: 8,
  },
  categoryChipActive: {
    backgroundColor: '#2e7d32',
    borderColor: '#2e7d32',
  },
  submitButton: {
    backgroundColor: '#2e7d32',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
