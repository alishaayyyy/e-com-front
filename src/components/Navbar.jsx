import React, { useContext, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiShoppingCart, FiUser, FiLogOut, FiMenu, FiX, FiPlusCircle, FiPackage } from 'react-icons/fi';
import { AuthContext } from '../context/AuthContext';
import { CartContext } from '../context/CartContext';

export default function Navbar() {
  const { user, logout } = useContext(AuthContext);
  const { cartItems } = useContext(CartContext);
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);

  const cartCount = cartItems.reduce((acc, item) => acc + item.qty, 0);

  const handleLogout = () => {
    setIsOpen(false);
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-white shadow-sm sticky top-0 z-50 border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          
          {/* Logo */}
          <Link to="/" className="text-2xl font-black text-blue-600 tracking-tighter">E-SHOP</Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-8">
            {!user?.isAdmin && (
              <Link to="/cart" className="relative text-gray-600 hover:text-blue-600 transition">
                <FiShoppingCart size={22} />
                {cartCount > 0 && (
                  <span className="absolute -top-2 -right-2 bg-blue-600 text-white text-[10px] font-bold rounded-full h-4 w-4 flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </Link>
            )}

            {user ? (
              <div className="flex items-center space-x-6">
                {user.isAdmin ? (
                  <Link to="/admin" className="text-green-600 font-semibold flex items-center gap-1 hover:underline">
                    <FiPlusCircle size={18} /> Admin
                  </Link>
                ) : (
                  <Link to="/orders" className="text-gray-600 font-medium hover:text-blue-600 transition">Orders</Link>
                )}
                
                {/* Profile Link */}
                <Link to="/profile" className="flex items-center gap-2 border-l pl-4 border-gray-200 text-gray-700 hover:text-blue-600 transition">
                  <div className="bg-gray-100 p-1 rounded-full"><FiUser size={18} /></div>
                  <span className="font-bold">{user.name}</span>
                </Link>

                <button onClick={handleLogout} className="text-red-500 hover:text-red-700 font-medium transition flex items-center gap-1">
                  <FiLogOut size={16} /> Logout
                </button>
              </div>
            ) : (
              <Link to="/login" className="flex items-center gap-2 bg-blue-600 text-white px-5 py-2 rounded-full font-medium hover:bg-blue-700 transition">
                <FiUser size={18} /> Login
              </Link>
            )}
          </div>

          {/* Mobile Toggle Button */}
          <button onClick={() => setIsOpen(!isOpen)} className="md:hidden text-gray-700 p-2">
            {isOpen ? <FiX size={26} /> : <FiMenu size={26} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      {isOpen && (
        <div className="md:hidden bg-white border-b border-gray-100 py-4 px-4 shadow-xl animate-in slide-in-from-top-4">
          {user ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b pb-3">
                <Link to="/profile" onClick={() => setIsOpen(false)} className="flex items-center gap-2 font-bold text-lg text-blue-600">
                  <FiUser /> {user.name}
                </Link>
                <button onClick={handleLogout} className="text-red-500 text-sm font-medium">Logout</button>
              </div>
              
              {!user.isAdmin && (
                <>
                  <Link to="/cart" onClick={() => setIsOpen(false)} className="flex items-center gap-3 py-2 text-gray-700">
                    <FiShoppingCart /> Cart ({cartCount})
                  </Link>
                  <Link to="/orders" onClick={() => setIsOpen(false)} className="flex items-center gap-3 py-2 text-gray-700">
                    <FiPackage /> My Orders
                  </Link>
                </>
              )}
            </div>
          ) : (
            <Link to="/login" onClick={() => setIsOpen(false)} className="flex items-center gap-2 py-2 font-medium">
              <FiUser /> Login
            </Link>
          )}
        </div>
      )}
    </nav>
  );
}