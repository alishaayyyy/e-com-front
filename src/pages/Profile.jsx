import React, { useContext, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { toast } from 'react-toastify';
import axios from 'axios';
import { FiUser, FiMail, FiLock, FiSave } from 'react-icons/fi';

export default function Profile() {
  const { user, setUser } = useContext(AuthContext);
  const [name, setName] = useState(user?.name || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  // 🔥 FIX 1: Default URL fallback agar .env load na ho
  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

  const handleUpdate = async (e) => {
    e.preventDefault();
    
    if (password && password !== confirmPassword) {
      toast.error('Passwords do not match! ❌');
      return;
    }

    setLoading(true);
    try {
      // 🔥 FIX 2: Config mein content-type add karein
      const config = { 
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user?.token}` 
        } 
      };
      
      const payload = { name };
      if (password) payload.password = password; // Sirf tab bhejein agar password change karna hai
      
      const { data } = await axios.put(`${API_URL}/api/users/profile`, payload, config);
      
      const updatedUserInfo = { ...data, token: user.token };
      setUser(updatedUserInfo);
      localStorage.setItem('userInfo', JSON.stringify(updatedUserInfo));
      
      toast.success('Profile updated successfully! 🚀');
      setPassword('');
      setConfirmPassword('');
    } catch (error) {
      // 🔥 FIX 3: Asal error console mein print karein
      console.error("Update Error:", error.response?.data || error.message);
      toast.error(error.response?.data?.message || 'Failed to update profile. Check console!');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto p-6">
      <div className="bg-white rounded-3xl shadow-lg border p-8 space-y-6">
        <h2 className="text-2xl font-bold text-gray-800">Edit Profile</h2>
        
        <form onSubmit={handleUpdate} className="space-y-4">
          <div>
            <label className="text-sm font-semibold text-gray-600 flex items-center gap-2 mb-1">
              <FiUser /> Full Name
            </label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)}
              className="w-full p-3 border rounded-xl" required />
          </div>

          <div>
            <label className="text-sm font-semibold text-gray-600 flex items-center gap-2 mb-1">
              <FiMail /> Email Address
            </label>
            <input type="email" value={user?.email || ''} disabled className="w-full p-3 border rounded-xl bg-gray-100 text-gray-500 cursor-not-allowed" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-semibold text-gray-600 flex items-center gap-2 mb-1">
                <FiLock /> New Password
              </label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)}
                className="w-full p-3 border rounded-xl" placeholder="••••••••" />
            </div>
            <div>
              <label className="text-sm font-semibold text-gray-600 flex items-center gap-2 mb-1">
                <FiLock /> Confirm
              </label>
              <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full p-3 border rounded-xl" placeholder="••••••••" />
            </div>
          </div>

          <button type="submit" disabled={loading} className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-bold flex justify-center items-center gap-2 transition">
            {loading ? 'Saving...' : <><FiSave /> Save Changes</>}
          </button>
        </form>
      </div>
    </div>
  );
}