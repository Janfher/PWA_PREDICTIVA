// src/pages/GraficaMedicamento.js
import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { getPrediccionesData } from '../services/firestore'; // Importa la función para obtener las predicciones
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, BarChart, Bar, PieChart, Pie, Cell } from 'recharts'; // Importa los gráficos de recharts

const GraficaMedicamento = () => {
  const { medicamento } = useParams(); // Obtiene el medicamento de la URL
  const [predicciones, setPredicciones] = useState([]);

  useEffect(() => {
    // Función para obtener las predicciones para el medicamento seleccionado
    const obtenerPredicciones = async () => {
      const prediccionesData = await getPrediccionesData();
      // Filtrar las predicciones para el medicamento seleccionado
      const prediccionesMedicamento = prediccionesData.filter(pred => pred.medicamento === medicamento);
      setPredicciones(prediccionesMedicamento);
    };
    obtenerPredicciones();
  }, [medicamento]);

  // Formatear los datos para los gráficos
  const datosGrafica = predicciones.map((pred) => ({
    fecha: pred.fecha.toDate().toLocaleDateString(), // Aseguramos que la fecha esté en formato entendible
    prediccion: pred.prediccion,
    yhat_lower: pred.yhat_lower,
    yhat_upper: pred.yhat_upper,
  }));

  // Definir colores para el gráfico circular
  const COLORS = ['#0088FE', '#00C49F', '#FFBB28'];

  return (
    <div className="p-8 bg-gray-50 min-h-screen flex items-center justify-center">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-7xl mx-auto">
        {/* Gráfica a la izquierda */}
        <div className="flex justify-center items-center">
          <div className="w-full">
            <h2 className="text-3xl font-semibold text-center mb-6">{medicamento} - Predicción de Demanda</h2>

            {/* Gráfico de Líneas */}
            <div className="mb-8">
              <h3 className="text-2xl font-semibold text-center mb-4">Gráfico de Línea (Predicción)</h3>
              <LineChart width={500} height={300} data={datosGrafica}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="fecha" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="prediccion" stroke="#8884d8" />
              </LineChart>
            </div>

            {/* Gráfico de Barras */}
            <div className="mb-8">
              <h3 className="text-2xl font-semibold text-center mb-4">Gráfico de Barras (Predicción)</h3>
              <BarChart width={500} height={300} data={datosGrafica}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="fecha" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="prediccion" fill="#8884d8" />
              </BarChart>
            </div>

            {/* Gráfico Circular */}
            <div className="mb-8">
              <h3 className="text-2xl font-semibold text-center mb-4">Gráfico Circular (Predicción)</h3>
              <PieChart width={500} height={300}>
                <Pie
                  data={datosGrafica}
                  dataKey="prediccion"
                  nameKey="fecha"
                  cx="50%"
                  cy="50%"
                  outerRadius={120}
                  fill="#8884d8"
                  label
                >
                  {datosGrafica.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
              </PieChart>
            </div>
          </div>
        </div>

        {/* Explicación a la derecha */}
        <div className="flex justify-center items-center">
          <div className="w-full max-w-md bg-white p-6 rounded-lg shadow-lg">
            <h3 className="text-lg font-semibold text-center mb-4">Explicación de la Gráfica</h3>
            <p className="text-sm text-gray-700">
              La gráfica muestra la **predicción de demanda** para el medicamento **{medicamento}**. 
              Se generaron predicciones basadas en el historial de ventas. Los puntos en la gráfica representan los valores **predichos** para cada fecha. 
              El **eje X** muestra las fechas de la predicción y el **eje Y** muestra las unidades predichas.
            </p>

            <div className="mt-4">
              <h4 className="text-md font-semibold">Detalles de la Predicción:</h4>
              <p className="text-sm text-gray-700">
                La predicción para este medicamento es de **{datosGrafica.length > 0 ? datosGrafica[datosGrafica.length - 1].prediccion : 'cargando'}** unidades. 
                Los límites inferior y superior de la predicción son **{datosGrafica.length > 0 ? datosGrafica[datosGrafica.length - 1].yhat_lower : 'cargando'}** y 
                **{datosGrafica.length > 0 ? datosGrafica[datosGrafica.length - 1].yhat_upper : 'cargando'}** respectivamente.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GraficaMedicamento;
