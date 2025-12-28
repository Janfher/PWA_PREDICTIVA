// src/services/predict.js
import { guardarPredicciones } from './firebase'; // Importamos la función que guarda predicciones

// Función para hacer las predicciones cuando se agrega una venta
export const generarYGuardarPredicciones = async (venta) => {
  // Lógica para generar las predicciones (aquí es donde entrenas y haces predicciones con tu modelo)
  // Vamos a suponer que la predicción ya está calculada y se devuelve un valor como ejemplo

  const prediccion = {
    ds: new Date(),  // Fecha de la predicción (puede ser la fecha actual)
    medicamento: venta.medicamento,  // Nombre del medicamento
    yhat: venta.total * 1.2,  // Predicción (como ejemplo, se aumenta el total de ventas en un 20%)
    yhat_lower: venta.total * 1.1,  // Límite inferior
    yhat_upper: venta.total * 1.3,  // Límite superior
  };

  // Llamamos a la función que guarda las predicciones
  await guardarPredicciones([prediccion]);
};
