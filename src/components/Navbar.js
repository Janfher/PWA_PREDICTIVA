// src/components/Navbar.js
import React from 'react';

const Navbar = () => {
  return (
    <nav className="bg-blue-600 text-white p-4 shadow-md">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        <h1 className="text-xl font-bold">PWA Farmacéutica</h1>
        <div>
          <button className="bg-blue-700 hover:bg-blue-800 text-white py-2 px-4 rounded-lg">
            Login
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
