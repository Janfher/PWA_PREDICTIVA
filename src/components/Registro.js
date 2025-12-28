import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { registerUser } from "../services/firebase";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { motion, AnimatePresence } from "framer-motion";

const MySwal = withReactContent(Swal);

// Usa la misma imagen del login (ubicada en public/images/Login.jpg)
const registerImage = "/images/Login.jpg";

const Registro = () => {
  const [email, setEmail] = useState("");
  const [nombre, setNombre] = useState("");
  const [rol, setRol] = useState("Usuario");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [isExiting, setIsExiting] = useState(false);
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      MySwal.fire({
        icon: "error",
        title: "¡Error!",
        text: "Las contraseñas no coinciden.",
      });
      return;
    }

    try {
      await registerUser(email, password, nombre, rol);
      MySwal.fire({
        icon: "success",
        title: "¡Registro exitoso!",
        text: "Cuenta creada correctamente.",
      }).then(() => {
        setIsExiting(true);
        setTimeout(() => navigate("/login"), 500);
      });
    } catch (error) {
      if (error?.code === "auth/email-already-in-use") {
        MySwal.fire({
          icon: "error",
          title: "¡Error!",
          text: "Este correo electrónico ya está en uso. Intenta con otro.",
        });
      } else {
        MySwal.fire({
          icon: "error",
          title: "¡Error!",
          text: "Hubo un problema al registrar la cuenta.",
        });
      }
    }
  };

  const handleBackToLogin = () => {
    setIsExiting(true);
    setTimeout(() => navigate("/login"), 500);
  };

  return (
    <AnimatePresence mode="wait">
      {!isExiting && (
        <motion.div
          className="min-h-screen flex flex-col md:flex-row bg-gray-50"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -30 }}
          transition={{ duration: 0.5, ease: "easeInOut" }}
        >
          {/* Columna izquierda: imagen */}
          <div className="w-full md:w-1/2 lg:w-2/3 h-48 md:h-screen overflow-hidden">
            <img
              src={registerImage}
              alt="Farmacia medicamentos"
              className="w-full h-full object-cover"
            />
          </div>

          {/* Columna derecha: formulario */}
          <div className="w-full md:w-1/2 lg:w-1/3 flex items-center justify-center px-4 sm:px-6 py-8 md:py-0 md:h-screen">
            <div className="w-full max-w-md lg:max-w-lg">
              {/* Card principal */}
              <div className="bg-white rounded-2xl shadow-lg border border-gray-100 px-6 py-7 sm:px-8 sm:py-8">
                <h2 className="text-2xl font-semibold text-gray-900 mb-1 text-center">
                  Crear cuenta
                </h2>
                <p className="text-sm text-gray-500 mb-6 text-center">
                  Registra un nuevo usuario para la gestión de la farmacia.
                </p>

                <form
                  onSubmit={handleRegister}
                  className="grid grid-cols-1 md:grid-cols-2 gap-4"
                >
                  {/* Correo electrónico */}
                  <div>
                    <label
                      htmlFor="email"
                      className="block text-sm font-medium text-gray-700 mb-1"
                    >
                      Correo electrónico
                    </label>
                    <input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 bg-white"
                      required
                      placeholder="Ingresa el correo"
                      autoComplete="email"
                    />
                  </div>

                  {/* Nombre de usuario */}
                  <div>
                    <label
                      htmlFor="nombre"
                      className="block text-sm font-medium text-gray-700 mb-1"
                    >
                      Nombre de usuario
                    </label>
                    <input
                      id="nombre"
                      type="text"
                      value={nombre}
                      onChange={(e) => setNombre(e.target.value)}
                      className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 bg-white"
                      required
                      placeholder="Ingresa el nombre"
                    />
                  </div>

                  {/* Contraseña */}
                  <div>
                    <label
                      htmlFor="password"
                      className="block text-sm font-medium text-gray-700 mb-1"
                    >
                      Contraseña
                    </label>
                    <div className="relative">
                      <input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full border border-gray-300 rounded-md px-3 py-2 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 bg-white"
                        required
                        placeholder="Crea una contraseña"
                        autoComplete="new-password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute inset-y-0 right-2 flex items-center text-gray-500 hover:text-gray-700"
                        aria-label={
                          showPassword ? "Ocultar contraseña" : "Mostrar contraseña"
                        }
                        title={
                          showPassword ? "Ocultar contraseña" : "Mostrar contraseña"
                        }
                      >
                        {showPassword ? (
                          <FaEye size={18} />
                        ) : (
                          <FaEyeSlash size={18} />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Confirmar contraseña */}
                  <div>
                    <label
                      htmlFor="confirmPassword"
                      className="block text-sm font-medium text-gray-700 mb-1"
                    >
                      Confirmar contraseña
                    </label>
                    <div className="relative">
                      <input
                        id="confirmPassword"
                        type={showConfirmPassword ? "text" : "password"}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="w-full border border-gray-300 rounded-md px-3 py-2 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 bg-white"
                        required
                        placeholder="Repite la contraseña"
                        autoComplete="new-password"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setShowConfirmPassword(!showConfirmPassword)
                        }
                        className="absolute inset-y-0 right-2 flex items-center text-gray-500 hover:text-gray-700"
                        aria-label={
                          showConfirmPassword
                            ? "Ocultar contraseña"
                            : "Mostrar contraseña"
                        }
                        title={
                          showConfirmPassword
                            ? "Ocultar contraseña"
                            : "Mostrar contraseña"
                        }
                      >
                        {showConfirmPassword ? (
                          <FaEye size={18} />
                        ) : (
                          <FaEyeSlash size={18} />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Rol */}
                  <div className="md:col-span-2">
                    <label
                      htmlFor="rol"
                      className="block text-sm font-medium text-gray-700 mb-1"
                    >
                      Rol
                    </label>
                    <select
                      id="rol"
                      value={rol}
                      onChange={(e) => setRol(e.target.value)}
                      className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 bg-white"
                    >
                      <option value="Usuario">Usuario</option>
                      <option value="Administrador">Administrador</option>
                    </select>
                  </div>

                  {/* Botón Registrar */}
                  <div className="md:col-span-2">
                    <button
                      type="submit"
                      className="w-full mt-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-md text-sm tracking-wide transition-colors"
                    >
                      REGISTRAR
                    </button>
                  </div>
                </form>
              </div>

              {/* Enlace regresar al login */}
              <div className="mt-5 text-center text-sm text-gray-600">
                <p>¿Ya tienes cuenta?</p>
                <button
                  onClick={handleBackToLogin}
                  className="mt-2 inline-flex items-center justify-center px-5 py-1.5 rounded-full border border-gray-300 text-sm font-medium text-gray-700 bg-white hover:bg-gray-100 transition-colors"
                >
                  Regresar al login
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default Registro;
