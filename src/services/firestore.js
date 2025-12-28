// src/services/firestore.js
import { db } from "./firebase"; // Importamos la instancia de Firestore desde firebase.js
import { collection, getDocs } from "firebase/firestore"; // Importamos getDocs desde firebase/firestore

// Función para obtener las predicciones desde Firestore
export const getPrediccionesData = async () => {
  try {
    const prediccionesCollection = collection(db, "predicciones");
    const prediccionesSnapshot = await getDocs(prediccionesCollection);
    const prediccionesList = prediccionesSnapshot.docs.map((doc) => doc.data());

    return prediccionesList;
  } catch (error) {
    console.error("Error al obtener predicciones:", error);

    // Evita que la app se rompa si no hay conexión u otro error
    return [];
  }
};

// Función para obtener los medicamentos únicos de las ventas
export const obtenerMedicamentos = async () => {
  try {
    const ventasCollection = collection(db, "ventas");
    const ventasSnapshot = await getDocs(ventasCollection);
    const medicamentosSet = new Set();

    // Iteramos sobre las ventas para obtener solo los medicamentos únicos
    ventasSnapshot.forEach((doc) => {
      const data = doc.data();
      if (data && data.medicamento) {
        medicamentosSet.add(data.medicamento);
      }
    });

    // Convertimos el Set a un Array y lo retornamos
    return Array.from(medicamentosSet);
  } catch (error) {
    console.error("Error al obtener medicamentos:", error);

    // También devolvemos array vacío si falla por estar offline, etc.
    return [];
  }
};
