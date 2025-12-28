import React, { useEffect, useState } from "react";
import { NavLink, Outlet, useNavigate, useLocation } from "react-router-dom";
import {
  FaHome,
  FaPills,
  FaBell,
  FaChartBar,
  FaSignOutAlt,
  FaBoxes,
  FaChevronDown,
  FaChevronUp,
} from "react-icons/fa";

import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "../services/firebase";
import OfflineBanner from "./OfflineBanner";

const MainLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [usuario, setUsuario] = useState(null);
  const [openProductos, setOpenProductos] = useState(false);
  const [openVentas, setOpenVentas] = useState(false);

  // ================== CONTROL DE SESIÓN ==================
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      if (!user) {
        navigate("/login", { replace: true });
      } else {
        setUsuario(user);
      }
    });
    return () => unsub();
  }, [navigate]);

  // ================== AUTO-ABRIR SUBMENÚS ==================
  useEffect(() => {
    const path = location.pathname;

    setOpenProductos(
      path.startsWith("/panel/productos") ||
        path.startsWith("/panel/lista-productos")
    );

    setOpenVentas(
      path.startsWith("/panel/registrar-ventas") ||
        path.startsWith("/panel/historial-ventas")
    );
  }, [location.pathname]);

  // ================== LOGOUT ==================
  const handleLogout = async () => {
    try {
      await signOut(auth);
      localStorage.removeItem("bienvenidaMostrada");
      navigate("/login", { replace: true });
    } catch (err) {
      console.error("Error al cerrar sesión:", err);
    }
  };

  // ================== DATOS USUARIO ABAJO ==================
  const inicialUsuario =
    (usuario?.displayName?.[0] || usuario?.email?.[0] || "U").toUpperCase();

  const nombreMostrar = usuario?.displayName || usuario?.email || "Usuario";

  const baseItem =
    "flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition cursor-pointer";

  const activeStyle = {
    background: "#00A8C5",
    color: "#FFFFFF",
  };

  const normalStyle = {
    color: "#E5E7EB",
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-200">
      {/* ================== HEADER (LIMPIO, SIN PARTE DERECHA) ================== */}
      <header
        className="h-12 px-4 flex items-center shadow text-white"
        style={{ background: "#083344" }}
      >
        <div className="flex items-center gap-2 text-sm">
          <FaPills className="text-cyan-400" />
          <span className="font-semibold">FarmaPredict</span>
          <span className="text-cyan-200">| Panel</span>
        </div>
      </header>

      {/* 🔔 NOTIFICACIÓN OFFLINE */}
      <OfflineBanner />

      {/* ================== BODY ================== */}
      <div className="flex flex-1">
        {/* ================== SIDEBAR ================== */}
        <aside
          className="w-60 text-white flex flex-col shadow-lg"
          style={{ background: "#020617" }}
        >
          <div className="px-4 py-3 text-xs uppercase tracking-wide text-slate-300">
            Menú principal
          </div>

          <nav className="flex-1 px-2 space-y-1">
            {/* INICIO */}
            <NavLink
              to="/panel"
              end
              className={baseItem}
              style={({ isActive }) => (isActive ? activeStyle : normalStyle)}
            >
              <FaHome className="text-xs" />
              Inicio
            </NavLink>

            {/* PRODUCTOS */}
            <button
              onClick={() => setOpenProductos(!openProductos)}
              className={`${baseItem} w-full justify-between`}
              style={openProductos ? activeStyle : normalStyle}
            >
              <span className="flex items-center gap-2">
                <FaBoxes className="text-xs" />
                Productos
              </span>
              {openProductos ? <FaChevronUp /> : <FaChevronDown />}
            </button>

            {openProductos && (
              <div className="ml-4 bg-slate-900 rounded-lg overflow-hidden border border-cyan-500/40">
                <NavLink
                  to="productos"
                  className={({ isActive }) =>
                    `block px-4 py-2 text-xs ${
                      isActive ? "bg-cyan-600 text-white" : "text-slate-100"
                    }`
                  }
                >
                  Registrar producto
                </NavLink>

                <NavLink
                  to="lista-productos"
                  className={({ isActive }) =>
                    `block px-4 py-2 text-xs border-t border-slate-800 ${
                      isActive ? "bg-cyan-600 text-white" : "text-slate-100"
                    }`
                  }
                >
                  Lista de productos
                </NavLink>
              </div>
            )}

            {/* VENTAS */}
            <button
              onClick={() => setOpenVentas(!openVentas)}
              className={`${baseItem} w-full justify-between`}
              style={openVentas ? activeStyle : normalStyle}
            >
              <span className="flex items-center gap-2">
                <FaPills className="text-xs" />
                Registrar venta
              </span>
              {openVentas ? <FaChevronUp /> : <FaChevronDown />}
            </button>

            {openVentas && (
              <div className="ml-4 bg-slate-900 rounded-lg overflow-hidden border border-cyan-500/40">
                <NavLink
                  to="registrar-ventas"
                  className={({ isActive }) =>
                    `block px-4 py-2 text-xs ${
                      isActive ? "bg-cyan-600 text-white" : "text-slate-100"
                    }`
                  }
                >
                  Registro de venta
                </NavLink>

                <NavLink
                  to="historial-ventas"
                  className={({ isActive }) =>
                    `block px-4 py-2 text-xs border-t border-slate-800 ${
                      isActive ? "bg-cyan-600 text-white" : "text-slate-100"
                    }`
                  }
                >
                  Historial de ventas
                </NavLink>
              </div>
            )}

            {/* ALERTAS */}
            <NavLink
              to="alertas-stock"
              className={baseItem}
              style={({ isActive }) => (isActive ? activeStyle : normalStyle)}
            >
              <FaBell className="text-xs" />
              Alertas de stock
            </NavLink>

            {/* PREDICCIÓN */}
            <NavLink
              to="graficas-prediccion"
              className={baseItem}
              style={({ isActive }) => (isActive ? activeStyle : normalStyle)}
            >
              <FaChartBar className="text-xs" />
              Predicción de demanda
            </NavLink>
          </nav>

          {/* ================== FOOTER SIDEBAR (ABAJO SÍ VA) ================== */}
          {usuario && (
            <div className="border-t border-slate-700 px-4 py-3 text-[11px]">
              <div className="text-emerald-300 font-semibold">EN LÍNEA</div>
              <div className="text-slate-300">Sucursal Central</div>

              <div className="mt-2 flex items-center gap-2">
                <div
                  className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold"
                  style={{ background: "#00A8C5" }}
                >
                  {inicialUsuario}
                </div>
                <span className="text-slate-100 text-xs">{nombreMostrar}</span>
              </div>

              <button
                onClick={handleLogout}
                className="mt-4 w-full flex items-center justify-center gap-2 px-3 py-2 rounded-md bg-slate-800 hover:bg-slate-700 transition text-slate-100"
              >
                <FaSignOutAlt className="text-xs" />
                Cerrar sesión
              </button>
            </div>
          )}
        </aside>

        {/* ================== CONTENIDO ================== */}
        <main className="flex-1 p-6 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default MainLayout;
