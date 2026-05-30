import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';
import { FiTrash2 } from 'react-icons/fi';
import { toast } from 'react-toastify';

export default function Cart() {
  const { cartItems, addToCart, removeFromCart } = useContext(CartContext);
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  // Subtotal aur Total items calculate karein
  const totalItems = cartItems.reduce((acc, item) => acc + item.qty, 0);
  const totalPrice = cartItems.reduce((acc, item) => acc + item.qty * item.price, 0).toFixed(2);

  const handleCheckout = () => {
    if (!user) {
      toast.info('Please login first to checkout! 🔑');
      navigate('/login?redirect=checkout'); // Login page pr bhej do
    } else {
      navigate('/checkout');
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="text-center py-16 bg-white rounded-2xl shadow-sm border border-gray-100 max-w-xl mx-auto mt-10">
        <h2 className="text-2xl font-bold text-gray-700 mb-2">Your Cart is Empty 🛒</h2>
        <p className="text-gray-500 mb-6">Looks like you haven't added anything to your cart yet.</p>
        <Link to="/" className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-6 py-3 rounded-xl transition">
          Go Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Left Column: Cart Items List */}
      <div className="lg:col-span-2 space-y-4">
        <h1 className="text-3xl font-extrabold text-gray-800 mb-6">Shopping Cart</h1>
        
        {cartItems.map((item) => (
          <div key={item.product} className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex items-center justify-between gap-4">
            {/* Item Image */}
            <img src={item.image || 'https://via.placeholder.com/150'} alt={item.name} className="w-20 h-20 object-cover rounded-lg bg-gray-50 flex-shrink-0" />
            
            {/* Item Info */}
            <div className="flex-grow min-w-0">
              <Link to={`/product/${item.product}`} className="text-lg font-bold text-gray-800 hover:text-blue-600 truncate block">
                {item.name}
              </Link>
              <p className="text-gray-900 font-extrabold mt-1">${item.price}</p>
            </div>

            {/* Quantity Selector */}
            <div className="flex items-center">
              <select
                value={item.qty}
                onChange={(e) => addToCart({ _id: item.product, ...item }, e.target.value)}
                className="p-1.5 border rounded bg-white text-gray-800 font-medium text-center focus:outline-blue-500"
              >
                {[...Array(item.countInStock).keys()].map((x) => (
                  <option key={x + 1} value={x + 1}>
                    {x + 1}
                  </option>
                ))}
              </select>
            </div>

            {/* Remove Button */}
            <button
              onClick={() => {
                removeFromCart(item.product);
                toast.error(`${item.name} removed from cart 🗑️`);
              }}
              className="text-red-500 hover:text-red-700 p-2 rounded-lg hover:bg-red-50 transition flex-shrink-0"
            >
              <FiTrash2 size={20} />
            </button>
          </div>
        ))}
      </div>

      {/* Right Column: Order Summary Card */}
      <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm h-fit space-y-6">
        <h2 className="text-xl font-bold text-gray-800 border-b pb-3">Order Summary</h2>
        
        <div className="flex justify-between text-gray-600">
          <span>Total Items:</span>
          <span className="font-semibold text-gray-800">{totalItems}</span>
        </div>
        
        <div className="flex justify-between items-center text-lg font-bold text-gray-900 pt-2 border-t">
          <span>Total Price:</span>
          <span className="text-2xl text-blue-600">${totalPrice}</span>
        </div>

        <button
          onClick={handleCheckout}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl shadow-md hover:shadow-lg transition duration-200 block text-center"
        >
          Proceed to Checkout 🚀
        </button>
      </div>
    </div>
  );
}