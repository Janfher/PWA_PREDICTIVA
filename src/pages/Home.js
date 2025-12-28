import React from "react";
import { FaShoppingCart } from "react-icons/fa";

const Home = () => {
  return (
    <div className="flex items-center justify-center h-full">
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 px-10 py-8 text-center max-w-md w-full">
        <div className="mx-auto mb-4 w-16 h-16 rounded-full bg-cyan-500 flex items-center justify-center">
          <FaShoppingCart className="text-white text-2xl" />
        </div>
        <h1 className="text-xl font-semibold text-gray-800 mb-1">
          FarmaPredict
        </h1>
        <p className="text-sm text-gray-500 mb-6">
          Software de punto de venta y predicción de demanda farmacéutica.
        </p>

        <div className="flex gap-3 justify-center">
          <button className="px-6 py-2 rounded-full bg-cyan-600 text-white text-sm font-medium hover:bg-cyan-700 transition-colors">
            Tutorial
          </button>
          <button className="px-6 py-2 rounded-full border border-cyan-600 text-cyan-600 text-sm font-medium hover:bg-cyan-50 transition-colors">
            Sitio web
          </button>
        </div>
      </div>
    </div>
  );
};

export default Home;
