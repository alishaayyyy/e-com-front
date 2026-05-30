import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { AuthContext } from '../context/AuthContext';

export default function OrderHistory() {
  const { user, loading: authLoading } = useContext(AuthContext);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMyOrders = async () => {
      // 1. Jab tak auth context load ho raha hy, tab tak wait karein
      if (authLoading) return;

      // 2. Safe Fallback: Agar context state delay kare, to localStorage se fetch karein
      const localUser = localStorage.getItem('userInfo') ? JSON.parse(localStorage.getItem('userInfo')) : null;
      const currentUser = user || localUser;

      if (!currentUser || !currentUser.token) {
        toast.error('Please login to view your orders 🔑');
        setLoading(false);
        return;
      }

      try {
        const config = {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${currentUser.token.trim()}`, // Added .trim() to ensure absolute clean string
          },
        };

        const { data } = await axios.get(`${import.meta.env.VITE_API_URL}/api/orders/myorders`, config);
        setOrders(data);
      } catch (error) {
        console.error("Axios Error Details:", error.response);
        toast.error(error.response?.data?.message || 'Failed to load orders ❌');
      } finally {
        setLoading(false);
      }
    };

    fetchMyOrders();
  }, [user, authLoading]); // Dependencies binded properly

  if (authLoading || loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-4">
      <h1 className="text-3xl font-extrabold text-gray-800 mb-6">My Order History</h1>

      {orders.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-2xl border shadow-sm">
          <p className="text-gray-500 text-lg">You haven't placed any orders yet. 📦</p>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => (
            <div key={order._id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              {/* Order Header */}
              <div className="bg-gray-50 p-4 border-b border-gray-100 flex flex-wrap justify-between items-center gap-2 text-sm text-gray-600">
                <div>
                  <span className="font-semibold text-gray-800">Order ID:</span> #{order._id}
                </div>
                <div>
                  <span className="font-semibold text-gray-800">Date:</span> {new Date(order.createdAt).toLocaleDateString()}
                </div>
                <div>
                  <span className="font-semibold text-gray-800">Total:</span>{' '}
                  <span className="text-base font-bold text-gray-900">${order.totalPrice ? order.totalPrice.toFixed(2) : '0.00'}</span>
                </div>
              </div>

              {/* Order Items & Status */}
              <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
                <div className="md:col-span-2 space-y-3">
                  {order.orderItems?.map((item, index) => (
                    <div key={index} className="flex items-center gap-3">
                      <img 
                        src={item.image || 'https://via.placeholder.com/50'} 
                        alt={item.name} 
                        className="w-12 h-12 object-cover rounded bg-gray-50 flex-shrink-0" 
                        onError={(e) => { e.target.src = 'https://via.placeholder.com/50'; }} // Image error handler placeholder fallback
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-gray-800 truncate">{item.name}</p>
                        <p className="text-xs text-gray-500">
                          {item.qty} x ${item.price}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex flex-col sm:flex-row md:flex-col gap-3 justify-end text-sm text-right">
                  <div>
                    <span className="text-gray-500">Method:</span>{' '}
                    <span className="bg-amber-100 text-amber-800 px-2.5 py-1 rounded-full font-semibold text-xs uppercase ml-1">
                      {order.paymentMethod || 'COD'}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-500">Status:</span>{' '}
                    <span className={`px-2.5 py-1 rounded-full font-semibold text-xs uppercase ml-1 ${
                      order.isDelivered ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'
                    }`}>
                      {order.isDelivered ? 'Delivered' : 'Processing'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}