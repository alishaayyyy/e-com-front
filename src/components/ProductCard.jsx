import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { toast } from 'react-toastify';

export default function ProductCard({ product }) {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleViewDetails = (e) => {
    if (!user) {
      e.preventDefault();
      toast.error('Please login to view details! 🔑');
      navigate('/login');
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-shadow duration-300 border border-gray-100 flex flex-col justify-between h-full">
      <div>
        <div className="h-48 w-full bg-gray-200 overflow-hidden relative">
          <img src={product.image || 'https://via.placeholder.com/300'} alt={product.name} className="w-full h-full object-cover hover:scale-105 transition-transform duration-300" />
          {product.countInStock === 0 && <span className="absolute top-2 right-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded">Out of Stock</span>}
        </div>
        <div className="p-4">
          <span className="text-xs font-bold text-blue-500 uppercase tracking-wide">{product.category}</span>
          <h2 className="text-lg font-bold text-gray-800 mt-1 line-clamp-1 hover:text-blue-600">
            <Link to={`/product/${product._id}`} onClick={handleViewDetails}>{product.name}</Link>
          </h2>
          <p className="text-gray-500 text-sm mt-1 line-clamp-2">{product.description}</p>
        </div>
      </div>
      <div className="p-4 pt-0">
        <div className="flex items-center justify-between mt-2">
          <span className="text-xl font-extrabold text-gray-900">${product.price}</span>
          <Link to={`/product/${product._id}`} onClick={handleViewDetails} className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold px-4 py-2 rounded-lg transition-colors duration-200">
            View Details
          </Link>
        </div>
      </div>
    </div>
  );
}