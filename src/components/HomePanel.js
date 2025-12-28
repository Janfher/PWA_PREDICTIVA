// src/components/HomePanel.js
import React from "react";
import { FaShoppingCart } from "react-icons/fa";

const HomePanel = () => {
  return (
    <div className="w-full h-full flex items-center justify-center">
      <div className="text-center">
        {/* Logo redondo */}
        <div className="mx-auto mb-4 w-24 h-24 rounded-full bg-cyan-500 flex items-center justify-center">
          <FaShoppingCart className="text-white text-3xl" />
        </div>

        {/* Título y subtítulo */}
        <h1 className="text-2xl font-semibold text-slate-800">MiSalud</h1>
        <p className="text-sm text-slate-500 mt-1">
          Software Punto de Venta Farmacéutico
        </p>

        {/* Botones */}
        <div className="mt-6 flex gap-4 justify-center">
          <button className="px-8 py-2 rounded-full bg-cyan-600 text-white text-sm font-medium hover:bg-cyan-700 transition-colors">
            Tutorial
          </button>
          <button className="px-8 py-2 rounded-full border border-cyan-600 text-cyan-600 text-sm font-medium hover:bg-cyan-50 transition-colors">
            Sitio web
          </button>
        </div>

        {/* Footer pequeño */}
        <p className="mt-8 text-[11px] text-slate-400">
          © 2025. Todos los derechos reservados.
        </p>
      </div>
    </div>
  );
};

export default HomePanel;
