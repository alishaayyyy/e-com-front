import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';
import { toast } from 'react-toastify';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);

  const { addToCart } = useContext(CartContext);
  const { user } = useContext(AuthContext);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const { data } = await axios.get(`${import.meta.env.VITE_API_URL}/api/products/${id}`);
        setProduct(data);
      } catch (error) {
        toast.error(error.response?.data?.message || 'Product not found');
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  const handleAddToCart = () => {
    if (!user) {
      toast.error('Please login to add items to cart! 🔑');
      navigate('/login');
      return;
    }
    addToCart(product, qty);
    toast.success(`${product.name} added to cart! 🛒`);
    navigate('/cart');
  };

  if (loading) return <div className="flex justify-center items-center h-64"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div></div>;
  if (!product) return <p className="text-center mt-10">Product not found.</p>;

  return (
    <div>
      <Link to="/" className="text-blue-600 hover:underline inline-block mb-6">&larr; Back to Products</Link>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 bg-white p-6 rounded-2xl shadow-md border border-gray-100">
        <div className="h-96 w-full rounded-xl overflow-hidden bg-gray-50">
          <img src={product.image || 'https://via.placeholder.com/500'} alt={product.name} className="w-full h-full object-cover" />
        </div>
        <div className="flex flex-col justify-between">
          <div>
            <span className="text-xs font-bold text-blue-500 uppercase">{product.category}</span>
            <h1 className="text-3xl font-bold text-gray-800 mt-1 mb-4">{product.name}</h1>
            <p className="text-2xl font-extrabold text-gray-900 mb-4">${product.price}</p>
            <p className="text-gray-600 leading-relaxed mb-6">{product.description}</p>
          </div>
          <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
            <div className="flex justify-between items-center mb-4">
              <span className="text-gray-600 font-medium">Status:</span>
              <span className={`font-bold ${product.countInStock > 0 ? 'text-green-600' : 'text-red-600'}`}>
                {product.countInStock > 0 ? `In Stock (${product.countInStock})` : 'Out of Stock'}
              </span>
            </div>
            {product.countInStock > 0 && (
              <div className="flex justify-between items-center mb-6">
                <span className="text-gray-600 font-medium">Quantity:</span>
                <select value={qty} onChange={(e) => setQty(e.target.value)} className="p-2 border rounded-md bg-white focus:outline-blue-500 w-24 text-center font-semibold">
                  {[...Array(product.countInStock).keys()].map((x) => (<option key={x + 1} value={x + 1}>{x + 1}</option>))}
                </select>
              </div>
            )}
            <button onClick={handleAddToCart} disabled={product.countInStock === 0} className={`w-full py-3 rounded-xl text-white font-bold transition duration-200 ${product.countInStock === 0 ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'}`}>
              {product.countInStock === 0 ? 'Out of Stock' : 'Add to Cart 🛒'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}