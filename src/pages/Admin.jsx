import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { AuthContext } from '../context/AuthContext';

export default function Admin() {
  const { user } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState('orders');
  
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [productData, setProductData] = useState({ 
    name: '', price: '', image: '', category: '', countInStock: '', description: '' 
  });

  // --- Logic remains identical as per your request ---
  const fetchAllOrders = async () => {
    try {
      const { data } = await axios.get(`${import.meta.env.VITE_API_URL}/api/orders`, { 
        headers: { Authorization: `Bearer ${user.token}` } 
      });
      setOrders(data);
    } catch (e) { toast.error('Failed to load orders'); }
  };

  const updateStatus = async (id, status) => {
    try {
      await axios.put(`${import.meta.env.VITE_API_URL}/api/orders/${id}/status`, { status }, { 
        headers: { Authorization: `Bearer ${user.token}` } 
      });
      toast.success('Status Updated!');
      setOrders(orders.map(o => o._id === id ? { ...o, status } : o));
    } catch (e) { toast.error('Update failed'); }
  };

  const fetchProducts = async () => {
    try {
      const { data } = await axios.get(`${import.meta.env.VITE_API_URL}/api/products`);
      setProducts(data);
    } catch (e) { toast.error('Failed to load products'); }
  };

  const handleProductSubmit = async (e) => {
    e.preventDefault();
    const formattedData = {
      ...productData,
      price: Number(productData.price),
      countInStock: Number(productData.countInStock)
    };

    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      if (editingId) {
        await axios.put(`${import.meta.env.VITE_API_URL}/api/products/${editingId}`, formattedData, config);
        toast.success('Product Updated Successfully!');
      } else {
        await axios.post(`${import.meta.env.VITE_API_URL}/api/products`, formattedData, config);
        toast.success('Product Added Successfully!');
      }
      setProductData({ name: '', price: '', image: '', category: '', countInStock: '', description: '' });
      setEditingId(null);
      fetchProducts();
    } catch (e) { toast.error(e.response?.data?.message || 'Action Failed'); }
  };

  const deleteProduct = async (id) => {
    if(window.confirm('Are you sure you want to delete this product?')) {
      try {
        await axios.delete(`${import.meta.env.VITE_API_URL}/api/products/${id}`, { 
          headers: { Authorization: `Bearer ${user.token}` } 
        });
        fetchProducts();
        toast.success('Product Deleted');
      } catch (e) { toast.error('Delete failed'); }
    }
  };

  useEffect(() => { 
    if (user?.isAdmin) { 
      fetchAllOrders(); 
      fetchProducts(); 
    } 
  }, [user]);

  return (
    <div className="max-w-5xl mx-auto p-6 md:p-8">
      <h1 className="text-3xl font-extrabold text-gray-900 mb-8 tracking-tight">Admin Dashboard</h1>
      
      <div className="flex gap-2 mb-8 bg-gray-100 p-1 rounded-lg w-fit">
        <button 
          onClick={() => setActiveTab('orders')} 
          className={`px-6 py-2 rounded-md font-medium transition-all ${activeTab === 'orders' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
        >
          Orders
        </button>
        <button 
          onClick={() => setActiveTab('products')} 
          className={`px-6 py-2 rounded-md font-medium transition-all ${activeTab === 'products' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
        >
          Products
        </button>
      </div>

      {activeTab === 'orders' ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
              <tr>
                <th className="px-6 py-4">ID</th>
                <th className="px-6 py-4">User</th>
                <th className="px-6 py-4">Total</th>
                <th className="px-6 py-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {orders.map(o => (
                <tr key={o._id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 font-mono text-gray-500">#{o._id.slice(-6)}</td>
                  <td className="px-6 py-4 font-medium">{o.user?.name}</td>
                  <td className="px-6 py-4">${o.totalPrice}</td>
                  <td className="px-6 py-4">
                    <select className="border-gray-300 border rounded-md p-1 bg-white" value={o.status || 'Processing'} onChange={(e) => updateStatus(o._id, e.target.value)}>
                      <option value="Processing">Processing</option>
                      <option value="Dispatched">Dispatched</option>
                      <option value="Delivered">Delivered</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="space-y-8">
          <form onSubmit={handleProductSubmit} className="bg-white p-8 rounded-xl shadow-sm border border-gray-200 space-y-4">
            <h2 className="text-xl font-bold mb-4">{editingId ? 'Edit Product' : 'Add New Product'}</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input className="border border-gray-300 rounded-lg p-2.5 outline-blue-500" placeholder="Name" value={productData.name} onChange={e => setProductData({...productData, name: e.target.value})} required />
                <input className="border border-gray-300 rounded-lg p-2.5 outline-blue-500" placeholder="Price" type="number" value={productData.price} onChange={e => setProductData({...productData, price: e.target.value})} required />
                <input className="border border-gray-300 rounded-lg p-2.5 outline-blue-500" placeholder="Image URL" value={productData.image} onChange={e => setProductData({...productData, image: e.target.value})} required />
                <input className="border border-gray-300 rounded-lg p-2.5 outline-blue-500" placeholder="Category" value={productData.category} onChange={e => setProductData({...productData, category: e.target.value})} required />
                <input className="col-span-full border border-gray-300 rounded-lg p-2.5 outline-blue-500" placeholder="Stock" type="number" value={productData.countInStock} onChange={e => setProductData({...productData, countInStock: e.target.value})} required />
                <textarea className="col-span-full border border-gray-300 rounded-lg p-2.5 outline-blue-500" placeholder="Description" value={productData.description} onChange={e => setProductData({...productData, description: e.target.value})} required />
            </div>
            <div className="flex items-center gap-4">
                <button type="submit" className="bg-blue-600 text-white px-8 py-2.5 rounded-lg font-semibold hover:bg-blue-700">
                    {editingId ? 'Update Product' : 'Add Product'}
                </button>
                {editingId && <button type="button" onClick={() => { setEditingId(null); setProductData({ name: '', price: '', image: '', category: '', countInStock: '', description: '' }); }} className="text-gray-500 font-medium">Cancel</button>}
            </div>
          </form>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <h2 className="text-xl font-bold mb-6">Inventory List</h2>
            <div className="space-y-3">
              {products.map(p => (
                <div key={p._id} className="flex justify-between items-center border border-gray-100 p-4 rounded-lg bg-gray-50/50">
                  <span className="font-medium text-gray-700">{p.name} <span className="text-blue-600 font-bold ml-2">${p.price}</span></span>
                  <div className="flex gap-3">
                    <button onClick={() => { setEditingId(p._id); setProductData(p); window.scrollTo(0, 0); }} className="text-sm text-blue-600 font-semibold hover:underline">Edit</button>
                    <button onClick={() => deleteProduct(p._id)} className="text-sm text-red-600 font-semibold hover:underline">Delete</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}