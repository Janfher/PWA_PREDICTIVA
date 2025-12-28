// src/components/RegistrarVentas.js
import React, { useState, useEffect, useRef } from "react";
import { db } from "../services/firebase";
import {
  collection,
  addDoc,
  onSnapshot,
  doc,
  updateDoc,
  increment,
  Timestamp,
} from "firebase/firestore";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";
import { generarYGuardarPredicciones } from "../services/predict";
import { useOnlineStatus } from "../hooks/useOnlineStatus";

const MySwal = withReactContent(Swal);

const RegistrarVentas = () => {
  const online = useOnlineStatus();

  // -------- estados del formulario --------
  const [medicamento, setMedicamento] = useState("");
  const [productoId, setProductoId] = useState(null); // enlazado por nombre
  const [cantidad, setCantidad] = useState("");
  const [precioUnitario, setPrecioUnitario] = useState("");
  const [fecha, setFecha] = useState("");
  const [total, setTotal] = useState(0);

  // -------- catálogo de productos --------
  const [productos, setProductos] = useState([]);
  const ultimaClaveAlertasRef = useRef(null);

  // ---------- sonido de alerta ----------
  const reproducirSonidoAlerta = () => {
    try {
      const audio = new Audio("/sounds/alerta-stock.mp3");
      audio.play().catch(() => {});
    } catch {}
  };

  // ---------- escuchar productos + alertas ----------
  useEffect(() => {
    const unsub = onSnapshot(collection(db, "productos"), (snapshot) => {
      const lista = [];
      const bajoStock = [];

      snapshot.forEach((snap) => {
        const p = { id: snap.id, ...snap.data() };
        lista.push(p);

        const stockActual = Number(p.stockActual ?? 0);
        const stockMinimo = Number(p.stockMinimo ?? 0);

        if (
          !isNaN(stockActual) &&
          !isNaN(stockMinimo) &&
          stockActual <= stockMinimo
        ) {
          bajoStock.push(p);
        }
      });

      setProductos(lista);

      if (bajoStock.length > 0) {
        const claveActual = bajoStock
          .map((p) => p.id)
          .sort()
          .join("-");

        if (claveActual !== ultimaClaveAlertasRef.current) {
          ultimaClaveAlertasRef.current = claveActual;

          const htmlLista = bajoStock
            .map(
              (p) =>
                `• <b>${p.nombre || "Sin nombre"}</b> (stock: ${
                  p.stockActual
                }, mínimo: ${p.stockMinimo})`
            )
            .join("<br>");

          MySwal.fire({
            icon: "warning",
            title: "Stock bajo",
            html: `
              Los siguientes productos tienen el stock bajo o igual al mínimo:<br><br>
              ${htmlLista}
            `,
            confirmButtonColor: "#f59e0b",
            confirmButtonText: "Entendido",
            didOpen: reproducirSonidoAlerta,
          });
        }
      } else {
        ultimaClaveAlertasRef.current = null;
      }
    });

    return () => unsub();
  }, []);

  // ---------- helper stock ----------
  const ajustarStockProducto = async (idProd, diferencia) => {
    if (!idProd || isNaN(diferencia) || diferencia === 0) return;
    const ref = doc(db, "productos", idProd);
    await updateDoc(ref, { stockActual: increment(diferencia) });
  };

  // ---------- cuando escriben el nombre ----------
  const handleMedicamentoChange = (value) => {
    setMedicamento(value);

    const prod = productos.find(
      (p) => p.nombre?.toLowerCase() === value.trim().toLowerCase()
    );

    if (prod) {
      setProductoId(prod.id);
      setPrecioUnitario(String(prod.precioVenta ?? ""));
    } else {
      setProductoId(null);
    }
  };

  // ---------- cálculo total ----------
  useEffect(() => {
    const c = parseFloat(cantidad);
    const p = parseFloat(precioUnitario);
    const t = c * p;
    setTotal(!isNaN(t) ? t : 0);
  }, [cantidad, precioUnitario]);

  // ---------- registrar venta ----------
  const handleRegistrarVenta = async () => {
    // ✅ Notificación inmediata al click
    MySwal.fire({
      title: online ? "Guardando venta..." : "Sin internet",
      html: online
        ? "Registrando la venta, por favor espera..."
        : "La venta se guardará en este dispositivo y se sincronizará cuando vuelva el internet.",
      allowOutsideClick: false,
      allowEscapeKey: false,
      didOpen: () => {
        Swal.showLoading();
      },
    });

    // ✅ Validaciones
    if (!medicamento || !cantidad || !precioUnitario || !fecha) {
      Swal.close();
      MySwal.fire({
        icon: "warning",
        title: "Campos incompletos",
        text: "Completa todos los campos para registrar la venta.",
        confirmButtonColor: "#f59e0b",
      });
      return;
    }

    const cantidadNum = parseFloat(cantidad);
    const precioNum = parseFloat(precioUnitario);

    if (isNaN(cantidadNum) || cantidadNum <= 0) {
      Swal.close();
      MySwal.fire({
        icon: "warning",
        title: "Cantidad inválida",
        text: "Ingresa una cantidad mayor a cero.",
        confirmButtonColor: "#f59e0b",
      });
      return;
    }

    if (isNaN(precioNum) || precioNum <= 0) {
      Swal.close();
      MySwal.fire({
        icon: "warning",
        title: "Precio inválido",
        text: "Ingresa un precio mayor a cero.",
        confirmButtonColor: "#f59e0b",
      });
      return;
    }

    const productoVinculado = productoId
      ? productos.find((p) => p.id === productoId)
      : productos.find(
          (p) => p.nombre?.toLowerCase() === medicamento.trim().toLowerCase()
        );

    if (productoVinculado) {
      const stockDisponible = Number(productoVinculado.stockActual ?? 0);
      if (!isNaN(stockDisponible) && cantidadNum > stockDisponible) {
        Swal.close();
        MySwal.fire({
          icon: "error",
          title: "Stock insuficiente",
          html: `Solo hay <b>${stockDisponible}</b> ${
            productoVinculado.unidadBase || "unidades"
          } disponibles.`,
          confirmButtonColor: "#ef4444",
        });
        return;
      }
    }

    const ventaData = {
      productoId: productoVinculado ? productoVinculado.id : null,
      medicamento,
      cantidad: cantidadNum,
      precioUnitario: precioNum,
      total: cantidadNum * precioNum,
      fecha,
      unidadBase: productoVinculado?.unidadBase || null,

      // extras útiles
      creadoEn: Timestamp.now(),
      guardadoOffline: online ? false : true,
    };

    try {
      // ✅ Guardar venta (offline-first)
      const docRef = await addDoc(collection(db, "ventas"), ventaData);

      // ✅ Ajustar stock (también se cola offline)
      if (productoVinculado) {
        await ajustarStockProducto(productoVinculado.id, -cantidadNum);
      }

      // ✅ Predicciones solo con internet
      if (online) {
        await generarYGuardarPredicciones({ id: docRef.id, ...ventaData });
      }

      // ✅ Cerrar loading y mostrar confirmación final
      Swal.close();

      MySwal.fire({
        icon: online ? "success" : "info",
        title: online ? "¡Venta registrada!" : "Venta guardada sin internet",
        html: online
          ? "La venta fue registrada y sincronizada correctamente."
          : "La venta se guardó localmente en este dispositivo y se sincronizará automáticamente cuando vuelva el internet.",
        confirmButtonColor: online ? "#10b981" : "#f59e0b",
      });

      // limpiar
      setMedicamento("");
      setProductoId(null);
      setCantidad("");
      setPrecioUnitario("");
      setFecha("");
      setTotal(0);
    } catch (err) {
      console.error(err);
      Swal.close();
      MySwal.fire({
        icon: "error",
        title: "Error",
        text: "Hubo un problema al registrar la venta.",
        confirmButtonColor: "#ef4444",
      });
    }
  };

  // ================= UI =================
  return (
    <div className="min-h-[100vh] bg-slate-100 flex justify-center py-6 px-3">
      <div className="w-full max-w-6xl bg-white rounded-xl shadow-lg overflow-hidden">
        <div className="bg-blue-700 text-white px-6 py-3 text-lg font-semibold">
          Registrar Venta
        </div>

        {!online && (
          <div className="bg-orange-500 text-white text-sm px-4 py-2 text-center">
            Estás sin conexión. Las ventas se guardarán en este dispositivo y se
            sincronizarán cuando vuelva el internet.
          </div>
        )}

        <div className="px-6 py-6">
          {/* ✅ No dependemos del submit */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700">
                Medicamento
              </label>
              <input
                type="text"
                value={medicamento}
                onChange={(e) => handleMedicamentoChange(e.target.value)}
                className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500"
                placeholder="Escribe el nombre del medicamento"
              />
              <p className="mt-1 text-xs text-gray-500">
                Si escribes exactamente el nombre de un producto registrado, se
                enlaza automáticamente para controlar el stock.
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">
                Cantidad Vendida
              </label>
              <input
                type="number"
                min="0"
                value={cantidad}
                onChange={(e) => setCantidad(e.target.value)}
                className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">
                Precio Unitario
              </label>
              <input
                type="number"
                min="0"
                step="any"
                value={precioUnitario}
                onChange={(e) => setPrecioUnitario(e.target.value)}
                className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">
                Total
              </label>
              <input
                type="text"
                value={`$ ${total.toFixed(2)}`}
                readOnly
                className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-gray-100"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">
                Fecha de Venta
              </label>
              <input
                type="date"
                value={fecha}
                onChange={(e) => setFecha(e.target.value)}
                className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="md:col-span-2">
              <button
                type="button"
                onClick={handleRegistrarVenta}
                className="w-full md:w-auto px-6 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition"
              >
                Registrar Venta
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegistrarVentas;
