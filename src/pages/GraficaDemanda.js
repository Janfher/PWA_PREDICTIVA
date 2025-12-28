// src/pages/GraficaDemanda.js
import React, { useState, useEffect } from 'react';
import { getPrediccionesData } from '../services/firestore'; // Para obtener las predicciones
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';

const GraficaDemanda = () => {
  const [predicciones, setPredicciones] = useState([]);

  // Obtener los datos de predicciones desde Firestore
  useEffect(() => {
    const obtenerPredicciones = async () => {
      const data = await getPrediccionesData();
      setPredicciones(data);
    };

    obtenerPredicciones();
  }, []);

  // Preprocesar los datos para la gráfica
  const datosGrafica = predicciones.map((pred) => ({
    fecha: pred.fecha.toDate().toLocaleDateString(),
    prediccion: pred.prediccion, // Aquí mostramos la predicción de ventas
  }));

  return (
    <div className="p-8 bg-gray-100 min-h-screen">
      <h2 className="text-3xl font-semibold text-center mb-6">Gráfica de Demanda</h2>

      {/* Mostrar la gráfica de demanda */}
      <div className="bg-white p-8 shadow-lg rounded-xl">
        <LineChart width={800} height={400} data={datosGrafica}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="fecha" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Line type="monotone" dataKey="prediccion" stroke="#8884d8" />
        </LineChart>
      </div>
    </div>
  );
};

export default GraficaDemanda;
