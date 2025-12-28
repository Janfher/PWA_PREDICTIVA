import React, { useEffect, useState } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../services/firebase';
import { useNavigate } from 'react-router-dom';

const AlertasStock = () => {
  const [productos, setProductos] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const cargarProductos = async () => {
      try {
        const snap = await getDocs(collection(db, 'productos'));
        const data = snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
        setProductos(data);
      } catch (error) {
        console.error('Error al cargar productos:', error);
      }
    };

    cargarProductos();
  }, []);

  const productosEnAlerta = productos.filter(
    (p) =>
      typeof p.stockActual === 'number' &&
      typeof p.stockMinimo === 'number' &&
      p.stockActual <= p.stockMinimo
  );

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center px-4 py-6">
      <div className="w-full max-w-4xl mb-4">
        <button
          onClick={() => navigate('/dashboard')}
          className="px-4 py-2 rounded-xl bg-blue-600 text-white hover:bg-blue-700"
        >
          Volver al Dashboard
        </button>
      </div>

      <div className="w-full max-w-4xl bg-white rounded-2xl shadow-xl p-5 sm:p-8">
        <h1 className="text-2xl sm:text-3xl font-semibold text-gray-800 mb-4">
          Alertas de Stock
        </h1>

        {productosEnAlerta.length === 0 ? (
          <p className="text-gray-600 text-sm sm:text-base">
            No hay productos en alerta. Todo el stock está por encima del mínimo.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-gray-200">
            <table className="min-w-full text-xs sm:text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-3 py-2 text-left font-medium text-gray-700">
                    Nombre
                  </th>
                  <th className="px-3 py-2 text-left font-medium text-gray-700">
                    Presentación
                  </th>
                  <th className="px-3 py-2 text-left font-medium text-gray-700">
                    Stock actual
                  </th>
                  <th className="px-3 py-2 text-left font-medium text-gray-700">
                    Stock mínimo
                  </th>
                </tr>
              </thead>
              <tbody>
                {productosEnAlerta.map((p) => (
                  <tr
                    key={p.id}
                    className="border-t border-gray-100 bg-red-50/60"
                  >
                    <td className="px-3 py-2 font-medium text-red-800">
                      {p.nombre || '-'}
                    </td>
                    <td className="px-3 py-2">{p.presentacion || '-'}</td>
                    <td className="px-3 py-2">{p.stockActual}</td>
                    <td className="px-3 py-2">{p.stockMinimo}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AlertasStock;
