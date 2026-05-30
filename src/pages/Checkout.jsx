import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';
import { toast } from 'react-toastify';

export default function Checkout() {
  const { cartItems, clearCart } = useContext(CartContext);
  const { user } = useContext(AuthContext); // Context standard matching instance
  const navigate = useNavigate();

  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [country, setCountry] = useState('');
  const [phone, setPhone] = useState(''); // 🔥 ADDED: Phone number state
  const [loading, setLoading] = useState(false);

  const totalPrice = cartItems.reduce((acc, item) => acc + item.qty * item.price, 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    // Context check with safe validation wrapper
    if (!user || !user.token) {
      toast.error('Your session has expired. Please login again 🔑');
      setLoading(false);
      navigate('/login');
      return;
    }

    const orderData = {
      orderItems: cartItems,
      shippingAddress: { 
        address, 
        city, 
        postalCode, 
        country,
        phone // 🔥 ADDED: Phone variable inside shippingAddress payload object
      },
      paymentMethod: 'COD',
      itemsPrice: totalPrice,
      taxPrice: 0,
      shippingPrice: 0, 
      totalPrice: totalPrice,
    };

    try {
      const config = {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user.token.trim()}`, // Pure runtime token
        },
      };

      await axios.post(`${import.meta.env.VITE_API_URL}/api/orders`, orderData, config);
      
      toast.success('Order Placed Successfully! 🎉');
      clearCart(); // Cart clear execution
      navigate('/orders'); // Order history screen navigation redirect
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to place order ❌');
    } finally {
      setLoading(false);
    }
  };

  if (cartItems.length === 0) {
    return <p className="text-center mt-10 text-gray-500">No items in cart to checkout.</p>;
  }

  return (
    <div className="max-w-2xl mx-auto bg-white p-6 rounded-2xl shadow-md border border-gray-100">
      <h2 className="text-3xl font-extrabold text-gray-800 mb-6">Shipping Address</h2>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-semibold mb-1">Address</label>
          <input type="text" className="w-full p-2.5 border rounded-lg focus:outline-blue-500" value={address} onChange={(e) => setAddress(e.target.value)} required />
        </div>

        {/* Updated grid spacing layout structure */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold mb-1">City</label>
            <input type="text" className="w-full p-2.5 border rounded-lg focus:outline-blue-500" value={city} onChange={(e) => setCity(e.target.value)} required />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1">Postal Code</label>
            <input type="text" className="w-full p-2.5 border rounded-lg focus:outline-blue-500" value={postalCode} onChange={(e) => setPostalCode(e.target.value)} required />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold mb-1">Country</label>
            <input type="text" className="w-full p-2.5 border rounded-lg focus:outline-blue-500" value={country} onChange={(e) => setCountry(e.target.value)} required />
          </div>
          {/* 🔥 ADDED: Phone number responsive Tailwind input field layout UI component */}
          <div>
            <label className="block text-sm font-semibold mb-1">Phone Number</label>
            <input 
              type="tel" 
              placeholder="e.g., +923331234567" 
              className="w-full p-2.5 border rounded-lg focus:outline-blue-500" 
              value={phone} 
              onChange={(e) => setPhone(e.target.value)} 
              required 
            />
          </div>
        </div>

        <div className="bg-blue-50 p-4 rounded-xl border border-blue-100 mt-6 flex justify-between items-center">
          <div>
            <p className="text-sm text-blue-700 font-medium">Payment Method:</p>
            <p className="text-lg font-bold text-blue-900">Cash on Delivery (COD)</p>
          </div>
          <div className="text-right">
            <p className="text-sm text-blue-700 font-medium">Total Bill:</p>
            <p className="text-xl font-extrabold text-blue-900">${totalPrice.toFixed(2)}</p>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl transition duration-200 shadow-md mt-4"
        >
          {loading ? 'Processing Order...' : 'Place Order & Pay on Delivery 📦'}
        </button>
      </form>
    </div>
  );
}