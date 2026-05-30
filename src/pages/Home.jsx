import React, { useState, useEffect } from 'react';
import axios from 'axios';
import ProductCard from '../components/ProductCard';
import { toast } from 'react-toastify';

export default function Home() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const { data } = await axios.get(`${import.meta.env.VITE_API_URL}/api/products`);
        setProducts(data);
      } catch (error) {
        toast.error(error.response?.data?.message || 'Failed to fetch products ❌');
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="bg-blue-600 text-white p-8 rounded-2xl mb-10 shadow-lg text-center md:text-left">
        <h1 className="text-4xl font-extrabold mb-2">Welcome to E-Shop! 🎉</h1>
        <p className="text-blue-100 text-lg">Find the best tech gadgets and electronics at unbeatable prices.</p>
      </div>

      <h2 className="text-2xl font-bold mb-6 text-gray-800 border-b pb-2">Latest Products</h2>

      {products.length === 0 ? (
        <p className="text-center text-gray-500 text-lg">No products found in database.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}