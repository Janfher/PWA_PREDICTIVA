# guardar_predicciones.py
from firebase_config import get_firestore_client
from datetime import datetime

# Función para guardar las predicciones en Firestore
def guardar_predicciones(predicciones):
    # Inicializa el cliente de Firestore
    db = get_firestore_client()

    # Referencia a la colección "predicciones"
    predicciones_ref = db.collection("predicciones")

    # Guardar cada predicción en la colección "predicciones"
    for pred in predicciones:
        predicciones_ref.add({
            "fecha": pred['ds'],  # Fecha de la predicción (timestamp)
            "medicamento": pred['medicamento'],  # Nombre del medicamento
            "prediccion": pred['yhat'],  # Predicción de ventas (número)
            "yhat_lower": pred['yhat_lower'],  # Límite inferior de la predicción (número)
            "yhat_upper": pred['yhat_upper'],  # Límite superior de la predicción (número)
            "fecha_creacion": firestore.SERVER_TIMESTAMP  # Fecha de creación (timestamp)
        })
        print(f"Predicción para {pred['medicamento']} guardada con éxito.")
