// src/components/Productos.js
import React, { useState } from "react";
import {
  collection,
  addDoc,
  updateDoc,
  doc,
  increment,
} from "firebase/firestore";
import { db } from "../services/firebase";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";

const MySwal = withReactContent(Swal);

const Productos = () => {
  const [nombre, setNombre] = useState("");
  const [laboratorio, setLaboratorio] = useState("");
  const [registroSanitario, setRegistroSanitario] = useState("");
  const [presentacion, setPresentacion] = useState("");
  const [precioCompra, setPrecioCompra] = useState("");
  const [precioVenta, setPrecioVenta] = useState("");
  const [pastillasPorTableta, setPastillasPorTableta] = useState("");
  const [tabletasPorCaja, setTabletasPorCaja] = useState("");
  const [cantidadCajas, setCantidadCajas] = useState("");
  const [stockMinimo, setStockMinimo] = useState("");

  // si quieres reusar este form para editar un producto concreto
  const [editandoId, setEditandoId] = useState(null);

  const limpiar = () => {
    setNombre("");
    setLaboratorio("");
    setRegistroSanitario("");
    setPresentacion("");
    setPrecioCompra("");
    setPrecioVenta("");
    setPastillasPorTableta("");
    setTabletasPorCaja("");
    setCantidadCajas("");
    setStockMinimo("");
    setEditandoId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!nombre.trim()) {
      MySwal.fire({
        icon: "warning",
        title: "Nombre requerido",
        text: "Ingresa el nombre comercial del producto.",
        confirmButtonColor: "#1D4ED8",
      });
      return;
    }

    const precioCompraNum = parseFloat(precioCompra || "0");
    const precioVentaNum = parseFloat(precioVenta || "0");
    const cajasAgregar = parseInt(cantidadCajas || "0", 10);
    const minimoNum = parseInt(stockMinimo || "0", 10);
    const pastTblNum = parseInt(pastillasPorTableta || "0", 10);
    const tblCajaNum = parseInt(tabletasPorCaja || "0", 10);

    const baseData = {
      nombre: nombre.trim().toUpperCase(),
      laboratorio: laboratorio.trim(),
      registroSanitario: registroSanitario.trim(),
      presentacion: presentacion.trim(),
      precioCompra: isNaN(precioCompraNum) ? 0 : precioCompraNum,
      precioVenta: isNaN(precioVentaNum) ? 0 : precioVentaNum,
      stockMinimo: isNaN(minimoNum) ? 0 : minimoNum,
      unidadesPorPresentacion: isNaN(tblCajaNum) ? 0 : tblCajaNum,
      pastillasPorTableta: isNaN(pastTblNum) ? 0 : pastTblNum,
      unidadBase: "tabletas",
    };

    try {
      if (editandoId) {
        const ref = doc(db, "productos", editandoId);
        await updateDoc(ref, {
          ...baseData,
          stockActual: increment(isNaN(cajasAgregar) ? 0 : cajasAgregar),
        });

        MySwal.fire({
          icon: "success",
          title: "Producto actualizado",
          text: "Los datos se actualizaron correctamente.",
          confirmButtonColor: "#1D4ED8",
        });
      } else {
        await addDoc(collection(db, "productos"), {
          ...baseData,
          stockActual: isNaN(cajasAgregar) ? 0 : cajasAgregar,
        });

        MySwal.fire({
          icon: "success",
          title: "Producto registrado",
          text: "El producto se guardó correctamente.",
          confirmButtonColor: "#1D4ED8",
        });
      }
      limpiar();
    } catch (err) {
      console.error(err);
      MySwal.fire({
        icon: "error",
        title: "Error",
        text: "No se pudo guardar el producto.",
        confirmButtonColor: "#ef4444",
      });
    }
  };

  return (
    <div className="min-h-[100svh] bg-slate-100 flex flex-col">
      {/* CABECERA AZUL */}
      <div
        className="h-14 flex items-center px-6 text-white text-lg font-semibold rounded-t-2xl shadow"
        style={{ background: "#1D4ED8" }}
      >
        {editandoId ? "Editar producto" : "Registrar nuevo producto"}
      </div>

      <div className="flex-1 px-4 pb-10 pt-6">
        <div className="max-w-5xl mx-auto bg-white rounded-2xl shadow-xl p-6 sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Nombre */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nombre comercial
              </label>
              <input
                type="text"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                placeholder="Ej: PARACETAMOL"
              />
            </div>

            {/* Lab + Reg. sanitario */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Laboratorio
                </label>
                <input
                  type="text"
                  value={laboratorio}
                  onChange={(e) => setLaboratorio(e.target.value)}
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                  placeholder="Ej: GENERIFARMA"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Registro sanitario
                </label>
                <input
                  type="text"
                  value={registroSanitario}
                  onChange={(e) => setRegistroSanitario(e.target.value)}
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                  placeholder="Ej: 01805-MAC-01-04"
                />
              </div>
            </div>

            {/* Presentación */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Presentación
              </label>
              <input
                type="text"
                value={presentacion}
                onChange={(e) => setPresentacion(e.target.value)}
                className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                placeholder="Ej: Caja x 10 tabletas"
              />
            </div>

            {/* Precios */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Precio compra
                </label>
                <input
                  type="number"
                  value={precioCompra}
                  onChange={(e) => setPrecioCompra(e.target.value)}
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                  min="0"
                  step="any"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Precio venta
                </label>
                <input
                  type="number"
                  value={precioVenta}
                  onChange={(e) => setPrecioVenta(e.target.value)}
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                  min="0"
                  step="any"
                />
              </div>
            </div>

            {/* Pastillas, tabletas, mínimo, cajas */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Pastillas por tableta
                </label>
                <input
                  type="number"
                  value={pastillasPorTableta}
                  onChange={(e) => setPastillasPorTableta(e.target.value)}
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                  min="0"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tabletas por caja
                </label>
                <input
                  type="number"
                  value={tabletasPorCaja}
                  onChange={(e) => setTabletasPorCaja(e.target.value)}
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                  min="0"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Stock mínimo (cajas)
                </label>
                <input
                  type="number"
                  value={stockMinimo}
                  onChange={(e) => setStockMinimo(e.target.value)}
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                  min="0"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Cantidad a ingresar (cajas)
                </label>
                <input
                  type="number"
                  value={cantidadCajas}
                  onChange={(e) => setCantidadCajas(e.target.value)}
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                  min="0"
                />
                <p className="mt-1 text-[11px] text-gray-500">
                  Esta cantidad se guardará como stock inicial.
                </p>
              </div>
            </div>

            {/* Botones */}
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="submit"
                className="w-full sm:w-auto px-6 py-2.5 rounded-xl text-sm font-semibold text-white shadow-sm hover:shadow-md transition"
                style={{ background: "#1D4ED8" }}
              >
                {editandoId ? "Actualizar / agregar stock" : "Guardar / agregar stock"}
              </button>
              {editandoId && (
                <button
                  type="button"
                  onClick={limpiar}
                  className="w-full sm:w-auto px-6 py-2.5 rounded-xl text-sm font-semibold border border-gray-300 text-gray-700 hover:bg-gray-50 transition"
                >
                  Cancelar edición
                </button>
              )}
            </div>
          </form>

          <p className="mt-6 text-xs text-gray-500">
            Para ver la lista de productos usa el menú:{" "}
            <span className="font-semibold">Productos → Lista de productos</span>.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Productos;
