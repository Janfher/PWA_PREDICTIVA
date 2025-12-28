// src/pages/SeleccionMedicamento.js
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom'; // Para la navegación
import { obtenerMedicamentos } from '../services/firestore'; // Para obtener los medicamentos

const SeleccionMedicamento = () => {
  const [medicamentos, setMedicamentos] = useState([]);
  const [medicamentoSeleccionado, setMedicamentoSeleccionado] = useState('');
  const navigate = useNavigate();

  // Obtener los medicamentos únicos desde Firestore
  useEffect(() => {
    const obtenerMedicamentosList = async () => {
      try {
        const medicamentosList = await obtenerMedicamentos();
        setMedicamentos(medicamentosList);
      } catch (error) {
        console.error('Error al obtener medicamentos:', error);
      }
    };
    obtenerMedicamentosList();
  }, []);

  // Función para manejar el cambio de medicamento seleccionado
  const handleMedicamentoChange = (e) => {
    setMedicamentoSeleccionado(e.target.value);
  };

  // Función para navegar a la gráfica de predicción del medicamento
  const handleVerGrafica = () => {
    if (medicamentoSeleccionado) {
      navigate(`/grafica-medicamento/${medicamentoSeleccionado}`); // Navegar a la página de predicción del medicamento
    } else {
      alert('Por favor, selecciona un medicamento');
    }
  };

  return (
    <div className="p-8 bg-gray-100 min-h-screen">
      <h2 className="text-3xl font-semibold text-center mb-6">Seleccionar Medicamento</h2>

      <div className="bg-white p-8 shadow-lg rounded-xl">
        {/* Verificar si la lista de medicamentos no está vacía */}
        {medicamentos.length > 0 ? (
          <>
            <div className="mb-6">
              <label className="block text-lg font-medium text-gray-700">Selecciona un medicamento:</label>
              <select
                className="w-full p-4 border border-gray-300 rounded-xl mt-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={medicamentoSeleccionado}
                onChange={handleMedicamentoChange}
              >
                <option value="">Seleccione un medicamento</option>
                {medicamentos.map((medicamento, index) => (
                  <option key={index} value={medicamento}>
                    {medicamento}
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={handleVerGrafica}
              className="bg-blue-600 text-white py-2 px-4 rounded-lg w-full hover:bg-blue-700 transition duration-300"
            >
              Ver Gráfica de Predicción
            </button>
          </>
        ) : (
          <p>Cargando medicamentos...</p> // Muestra un mensaje si no hay medicamentos disponibles
        )}
      </div>
    </div>
  );
};

export default SeleccionMedicamento;
