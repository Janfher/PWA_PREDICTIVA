import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { loginUser, auth } from "../services/firebase";
import { onAuthStateChanged } from "firebase/auth";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { motion, AnimatePresence } from "framer-motion";

const MySwal = withReactContent(Swal);
const loginImage = "/images/Login.jpg";

const Login = () => {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [isExiting, setIsExiting] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // ✅ SI YA ESTÁ LOGUEADO, MANDAR AL PANEL (NO A /home)
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      if (user) navigate("/panel", { replace: true });
    });
    return () => unsub();
  }, [navigate]);

  const handleLogin = async (e) => {
    e.preventDefault();
    if (isLoggingIn) return;

    setIsLoggingIn(true);

    try {
      await loginUser(email.trim(), password);

      // Animación de salida
      setIsExiting(true);

      // ✅ Navegación correcta a tu app real
      setTimeout(() => {
        navigate("/panel", { replace: true });
      }, 600);
    } catch (error) {
      setIsLoggingIn(false);

      MySwal.fire({
        icon: "error",
        title: "Error al iniciar sesión",
        text: "Correo o contraseña incorrectos",
        confirmButtonColor: "#2563eb",
      });
    }
  };

  const goToRegister = () => {
    if (isLoggingIn) return;
    setIsExiting(true);
    setTimeout(() => navigate("/registro"), 400);
  };

  return (
    <AnimatePresence mode="wait">
      {!isExiting && (
        <motion.div
          className="min-h-screen flex bg-white"
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -40 }}
          transition={{ duration: 0.6 }}
        >
          {/* IMAGEN */}
          <motion.div
            className="hidden md:block md:w-1/2 lg:w-2/3"
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <img
              src={loginImage}
              alt="Farmacia"
              className="w-full h-full object-cover"
            />
          </motion.div>

          {/* LOGIN */}
          <motion.div className="w-full md:w-1/2 lg:w-1/3 flex items-center justify-center px-6">
            <div className="w-full max-w-sm">
              <h2 className="text-2xl font-bold mb-2">Bienvenido de nuevo</h2>
              <p className="text-sm text-gray-500 mb-6">
                Inicia sesión para continuar
              </p>

              <form onSubmit={handleLogin} className="space-y-4">
                <input
                  type="email"
                  placeholder="Correo"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full border rounded px-3 py-2"
                />

                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Contraseña"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="w-full border rounded px-3 py-2 pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-2.5 text-gray-500"
                  >
                    {showPassword ? <FaEye /> : <FaEyeSlash />}
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={isLoggingIn}
                  className={`w-full py-2 rounded text-white font-semibold ${
                    isLoggingIn
                      ? "bg-blue-400"
                      : "bg-blue-600 hover:bg-blue-700"
                  }`}
                >
                  {isLoggingIn ? "Entrando..." : "INICIAR SESIÓN"}
                </button>
              </form>

              <div className="mt-6 text-center">
                <p className="text-sm text-gray-600">¿No tienes cuenta?</p>
                <button
                  onClick={goToRegister}
                  className="mt-2 px-4 py-1.5 border rounded-full text-sm"
                >
                  Crear cuenta
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default Login;
