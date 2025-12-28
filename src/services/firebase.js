import { initializeApp } from "firebase/app";
import {
  getFirestore,
  collection,
  addDoc,
  setDoc,
  doc,
  Timestamp,
  enableIndexedDbPersistence,   // 👈 NUEVO: para modo offline
} from "firebase/firestore"; // Firestore
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
} from "firebase/auth"; // Autenticación

// Tu configuración de Firebase
const firebaseConfig = {
  apiKey: "AIzaSyA-EOnDnE1eVaTtAK2zzFUF7dcN55Y7mlE",
  authDomain: "pwa-farmaceutica.firebaseapp.com",
  projectId: "pwa-farmaceutica",
  storageBucket: "pwa-farmaceutica.firebasestorage.app",
  messagingSenderId: "223382582258",
  appId: "1:223382582258:web:a3913840c105fa09c2316b",
  measurementId: "G-1RYCWJNPXX",
};

// Inicializar Firebase
const app = initializeApp(firebaseConfig);

// Inicializar Firestore
const db = getFirestore(app);

// 🔥 Habilitar persistencia offline de Firestore
// (usa IndexedDB para guardar datos localmente y sincronizar cuando vuelva el internet)
if (typeof window !== "undefined") {
  enableIndexedDbPersistence(db).catch((err) => {
    if (err.code === "failed-precondition") {
      // Ocurre si tienes varias pestañas usando la misma app y Firestore a la vez
      console.warn(
        "Persistencia offline deshabilitada: hay varias pestañas abiertas usando Firestore."
      );
    } else if (err.code === "unimplemented") {
      // El navegador no soporta IndexedDB
      console.warn(
        "El navegador no soporta IndexedDB; no se podrá usar el modo offline de Firestore."
      );
    } else {
      console.error("Error al activar la persistencia offline:", err);
    }
  });
}

// Inicializar Firebase Authentication
const auth = getAuth(app);

// Función para registrar un usuario con email, contraseña, nombre y rol
const registerUser = async (email, password, nombre, rol) => {
  try {
    // Crear usuario en Firebase Authentication
    const userCredential = await createUserWithEmailAndPassword(
      auth,
      email,
      password
    );
    const user = userCredential.user;

    // Actualizar el perfil con el nombre
    await updateProfile(user, {
      displayName: nombre, // Actualiza el nombre del usuario en el perfil de Firebase
    });

    // Guardar datos adicionales en Firestore
    const userRef = doc(collection(db, "usuarios"), user.uid); // Usamos el UID del usuario
    await setDoc(userRef, {
      email: user.email,
      nombre: nombre,
      rol: rol,
      fecha_creacion: Timestamp.now(),
    });

    return user; // Devuelve el usuario creado
  } catch (error) {
    console.error("Error al registrar el usuario: ", error);
    throw error; // Lanza el error para manejarlo en el componente
  }
};

// Función para iniciar sesión con email y contraseña
const loginUser = async (email, password) => {
  try {
    const userCredential = await signInWithEmailAndPassword(
      auth,
      email,
      password
    );
    return userCredential.user;
  } catch (error) {
    console.error("Error al iniciar sesión: ", error);
    throw error; // Lanza el error para manejarlo en el componente
  }
};

// Función para guardar predicciones de ventas en la colección "predicciones"
export const guardarPredicciones = async (predicciones) => {
  const prediccionesCollection = collection(db, "predicciones");

  // Guardar cada predicción en la colección "predicciones"
  for (const pred of predicciones) {
    try {
      await addDoc(prediccionesCollection, {
        fecha: Timestamp.fromDate(new Date(pred.ds)), // Convertir la fecha a Timestamp
        medicamento: pred.medicamento, // Nombre del medicamento
        prediccion: pred.yhat, // Predicción de ventas
        yhat_lower: pred.yhat_lower, // Límite inferior de la predicción
        yhat_upper: pred.yhat_upper, // Límite superior de la predicción
        fecha_creacion: Timestamp.now(), // Fecha de creación en Firestore
      });
      console.log(`Predicción para ${pred.medicamento} guardada correctamente.`);
    } catch (error) {
      console.error("Error al guardar la predicción: ", error);
    }
  }
};

// Exportar Firestore y funciones para interactuar con la base de datos
export {
  db,
  collection,
  addDoc,
  setDoc,
  doc,
  auth,
  registerUser,
  loginUser,
  updateProfile,
};
