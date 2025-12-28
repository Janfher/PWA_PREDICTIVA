# app.py
import pandas as pd
from prophet import Prophet
from guardar_predicciones import guardar_predicciones

# Función para generar y guardar las predicciones
def generar_predicciones():
    # Ejemplo de datos históricos de ventas (deberías usar los datos de Firestore aquí)
    ventas_data = [
        {'fecha': '2025-07-01', 'total': 500, 'medicamento': 'Paracetamol'},
        {'fecha': '2025-07-02', 'total': 600, 'medicamento': 'Paracetamol'},
        {'fecha': '2025-07-03', 'total': 550, 'medicamento': 'Paracetamol'},
        # Aquí puedes agregar más datos...
    ]

    # Convertir los datos a un DataFrame
    df = pd.DataFrame(ventas_data)
    df['fecha'] = pd.to_datetime(df['fecha'])
    df = df.rename(columns={'fecha': 'ds', 'total': 'y'})

    # Crear y entrenar el modelo Prophet
    model = Prophet()
    model.fit(df)

    # Hacer predicciones para los próximos 7 días
    future = model.make_future_dataframe(df, periods=7)
    forecast = model.predict(future)

    # Preparar las predicciones para guardar
    predicciones = forecast[['ds', 'yhat', 'yhat_lower', 'yhat_upper']].tail(7).to_dict(orient='records')

    # Asignar el nombre del medicamento a cada predicción
    for pred in predicciones:
        pred['medicamento'] = "Paracetamol"  # Asocia el nombre del medicamento

    # Guardar las predicciones en Firestore
    guardar_predicciones(predicciones)

# Ejecutar la función para generar y guardar las predicciones
generar_predicciones()
