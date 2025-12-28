// src/components/Perfil.js
import React, { useState, useEffect } from "react";
import { FaUserCircle } from "react-icons/fa"; // ícono de usuario
import { useNavigate } from "react-router-dom";
import { getAuth, signOut } from "firebase/auth";

const Perfil = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false); // Para manejar la apertura/cierre del menú
  const [usuario, setUsuario] = useState(null); // Estado para almacenar el usuario
  const auth = getAuth();
  const navigate = useNavigate();

  // Suscribirse a los cambios del usuario autenticado
  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      if (user) {
        setUsuario({
          nombre: user.displayName || "Usuario", // Mostrar nombre si existe
          email: user.email,
          foto: user.photoURL || "https://cdn-icons-png.flaticon.com/512/149/149071.png", // Imagen de perfil
        });
      } else {
        setUsuario(null);
      }
    });

    return () => unsubscribe(); // Limpiar la suscripción al desmontar el componente
  }, [auth]);

  const handleSignOut = () => {
    signOut(auth)
      .then(() => {
        navigate("/login"); // Redirigir a la página de login
      })
      .catch((error) => {
        console.error("Error al cerrar sesión: ", error);
      });
  };

  return (
    <div className="relative">
      {/* Muestra el ícono y nombre del usuario */}
      <div className="flex items-center cursor-pointer" onClick={() => setIsMenuOpen(!isMenuOpen)}>
        <FaUserCircle size={40} />
        <div className="ml-2 text-gray-800">{usuario ? usuario.nombre : "Usuario"}</div>
        <div className="ml-2">{isMenuOpen ? "▲" : "▼"}</div>
      </div>

      {/* Menú desplegable con la información del usuario */}
      {isMenuOpen && (
        <div className="absolute top-full left-0 mt-2 w-48 bg-white shadow-lg rounded-lg">
          <div className="px-4 py-2 text-gray-800">{usuario ? usuario.email : "No disponible"}</div>
          <button
            onClick={handleSignOut}
            className="w-full text-left px-4 py-2 text-red-500 hover:bg-gray-200 rounded-lg"
          >
            Cerrar sesión
          </button>
        </div>
      )}
    </div>
  );
};

export default Perfil;
