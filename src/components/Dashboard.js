// src/components/Dashboard.js
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { getAuth } from "firebase/auth";

const Dashboard = () => {
  const navigate = useNavigate();
  const auth = getAuth();
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) navigate("/login");
  }, [auth, navigate]);

  const handleReturn = () => {
    setIsExiting(true);
    setTimeout(() => navigate("/registrar-ventas"), 400);
  };

  // Animación de “alzar” para botones
  const liftHover = {
    whileHover: { y: -3, scale: 1.02 },
    whileTap: { y: 0, scale: 0.98 },
    transition: { type: "spring", stiffness: 300, damping: 20 },
  };

  return (
    <AnimatePresence mode="wait">
      {!isExiting && (
        <motion.div
          key="dashboard"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.4 }}
          className="bg-gray-50 min-h-[100svh] flex flex-col items-center
                     pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]"
        >
          {/* Top bar */}
          <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 mt-4">
            <div className="flex items-center justify-start">
              <motion.button
                {...liftHover}
                onClick={handleReturn}
                className="bg-blue-600 text-white h-11 px-4 rounded-lg hover:bg-blue-700 transition"
              >
                Regresar a Registrar Venta
              </motion.button>
            </div>
          </div>

          {/* Contenido principal */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="w-full max-w-7xl mx-auto px-4 sm:px-6 py-4"
          >
            <h2 className="text-3xl sm:text-4xl font-semibold text-gray-800 mb-6 text-center">
              Bienvenido al Dashboard
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {/* TARJETA 1: Gráficas de Demanda */}
              <motion.div
                className="bg-white p-6 sm:p-8 shadow-lg rounded-xl hover:shadow-2xl hover:-translate-y-1 transform transition duration-300 group"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6 }}
              >
                <h3 className="text-xl sm:text-2xl font-semibold mb-2">
                  Gráficas de Demanda
                </h3>
                <div
                  className="bg-cover bg-center h-48 sm:h-56 mb-4 rounded-lg"
                  style={{
                    backgroundImage: "url(/images/demanda.jpg)",
                    backgroundSize: "contain",
                    backgroundRepeat: "no-repeat",
                  }}
                />
                <Link to="/seleccion-medicamento">
                  <motion.button
                    {...liftHover}
                    className="bg-blue-600 text-white py-2.5 px-4 rounded-lg w-full hover:bg-blue-700 transition"
                  >
                    Ver más detalles
                  </motion.button>
                </Link>
              </motion.div>

              {/* TARJETA 2: Alertas de Stock */}
              <motion.div
                className="bg-white p-6 sm:p-8 shadow-lg rounded-xl hover:shadow-2xl hover:-translate-y-1 transform transition duration-300 group"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.8 }}
              >
                <h3 className="text-xl sm:text-2xl font-semibold mb-2">
                  Alertas de Stock
                </h3>
                <div
                  className="bg-cover bg-center h-48 sm:h-56 mb-4 rounded-lg"
                  style={{
                    backgroundImage: "url(/images/alerta.png)",
                    backgroundSize: "contain",
                    backgroundRepeat: "no-repeat",
                  }}
                />
                <div className="relative w-full">
                  {/* ✅ Ahora el botón lleva a /alertas-stock */}
                  <Link to="/alertas-stock">
                    <motion.button
                      {...liftHover}
                      className="bg-blue-600 text-white py-2.5 px-4 rounded-lg w-full hover:bg-blue-700 transition"
                    >
                      Ver Alertas
                    </motion.button>
                  </Link>
                  <p className="text-sm text-gray-500 mt-2 text-center opacity-0 group-hover:opacity-100 transition duration-300">
                    Revisa los medicamentos con stock bajo o agotado
                  </p>
                </div>
              </motion.div>

              {/* TARJETA 3: Cargar Datos */}
              <motion.div
                className="bg-white p-6 sm:p-8 shadow-lg rounded-xl hover:shadow-2xl hover:-translate-y-1 transform transition duration-300 group"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 1 }}
              >
                <h3 className="text-xl sm:text-2xl font-semibold mb-2">
                  Cargar Datos
                </h3>
                <div
                  className="bg-cover bg-center h-48 sm:h-56 mb-4 rounded-lg"
                  style={{
                    backgroundImage: "url(/images/cargar.png)",
                    backgroundSize: "contain",
                    backgroundRepeat: "no-repeat",
                  }}
                />
                <div className="relative w-full">
                  <Link to="/cargar-datos">
                    <motion.button
                      {...liftHover}
                      className="bg-blue-600 text-white py-2.5 px-4 rounded-lg w-full hover:bg-blue-700 transition"
                    >
                      Cargar Excel
                    </motion.button>
                  </Link>
                  <p className="text-sm text-gray-500 mt-2 text-center opacity-0 group-hover:opacity-100 transition duration-300">
                    Sube archivos Excel para actualizar la base de datos
                  </p>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default Dashboard;
