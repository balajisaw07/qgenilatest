import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';



export default function LoginPage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('login');
  const [showPassword, setShowPassword] = useState(false);

  const togglePassword = () => setShowPassword(!showPassword);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 py-8 px-4">
      <div className="bg-white shadow-md rounded-md max-w-md w-full p-6">
        {/* Tabs */}
        <div className="flex border-b mb-6">
          <button
            className={`flex-1 py-2 text-center font-semibold ${
              activeTab === 'signup' ? 'border-b-2 border-blue-500 text-blue-500' : 'text-gray-500'
            }`}
            onClick={() => setActiveTab('signup')}
          >
            SIGN UP
          </button>
          <button
            className={`flex-1 py-2 text-center font-semibold ${
              activeTab === 'login' ? 'border-b-2 border-blue-500 text-blue-500' : 'text-gray-500'
            }`}
            onClick={() => setActiveTab('login')}
          >
            LOGIN
          </button>
        </div>

        {activeTab === 'login' ? (
          // Login Form
          <div>
            <p className="mb-4 text-gray-700">Already have an account?</p>
            <button className="w-full flex items-center justify-center border px-4 py-2 mb-4 rounded hover:bg-gray-50">
              <img src="https://developers.google.com/identity/images/g-logo.png" alt="Google" className="w-5 mr-2" />
              Continue with Google
            </button>

            <div className="flex items-center my-4">
              <hr className="flex-grow border-t" />
              <span className="mx-2 text-gray-400">OR</span>
              <hr className="flex-grow border-t" />
            </div>

            <div className="mb-4">
              <label className="block mb-1 font-medium text-sm">Username or Email: *</label>
              <input
                type="text"
                className="w-full border px-3 py-2 rounded focus:outline-none focus:ring focus:border-blue-300"
              />
            </div>

            <div className="mb-4">
              <label className="block mb-1 font-medium text-sm">Password: *</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="w-full border px-3 py-2 rounded focus:outline-none focus:ring focus:border-blue-300"
                />
                <button
                  type="button"
                  className="absolute right-2 top-1/2 transform -translate-y-1/2 text-sm text-blue-600"
                  onClick={togglePassword}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            <button className="w-full bg-blue-600 text-white py-2 rounded font-semibold hover:bg-blue-700 transition mb-2">
              LOGIN
            </button>
            <div className="text-center">
              <button className="text-blue-600 text-sm hover:underline" onClick={() => navigate('/forgot-password')}>
                Forgot Password?
              </button>
            </div>
          </div>
        ) : (
          // Signup Form
          <div>
            <button className="w-full flex items-center justify-center border px-4 py-2 mb-4 rounded hover:bg-gray-50">
              <img src="https://developers.google.com/identity/images/g-logo.png" alt="Google" className="w-5 mr-2" />
              Continue with Google
            </button>

            <div className="flex items-center my-4">
              <hr className="flex-grow border-t" />
              <span className="mx-2 text-gray-400">OR</span>
              <hr className="flex-grow border-t" />
            </div>

            <div className="mb-4">
              <label className="block mb-1 font-medium text-sm">Full Name: *</label>
              <input
                type="text"
                className="w-full border px-3 py-2 rounded focus:outline-none focus:ring focus:border-blue-300"
              />
            </div>

            <div className="mb-4">
              <label className="block mb-1 font-medium text-sm">Email: *</label>
              <input
                type="email"
                className="w-full border px-3 py-2 rounded focus:outline-none focus:ring focus:border-blue-300"
              />
            </div>

            <div className="mb-4">
              <label className="block mb-1 font-medium text-sm">Password: *</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="w-full border px-3 py-2 rounded focus:outline-none focus:ring focus:border-blue-300"
                />
                <button
                  type="button"
                  className="absolute right-2 top-1/2 transform -translate-y-1/2 text-sm text-blue-600"
                  onClick={togglePassword}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            <div className="mb-4 flex items-start">
              <input type="checkbox" className="mr-2 mt-1" />
              <label className="text-sm">
                I agree to <a href="#" className="text-blue-600 hover:underline">Terms</a> and{' '}
                <a href="#" className="text-blue-600 hover:underline">Privacy Policy</a>.
              </label>
            </div>

            <button className="w-full bg-blue-600 text-white py-2 rounded font-semibold hover:bg-blue-700 transition">
              REGISTER
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
