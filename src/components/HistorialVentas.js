// src/components/HistorialVentas.js
import React, { useEffect, useState } from "react";
import { db } from "../services/firebase";
import {
  collection,
  query,
  orderBy,
  onSnapshot,
  doc,
  updateDoc,
  deleteDoc,
  increment,
} from "firebase/firestore";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";

const MySwal = withReactContent(Swal);

const HistorialVentas = () => {
  const [ventas, setVentas] = useState([]);
  const [productos, setProductos] = useState({});
  const [busqueda, setBusqueda] = useState("");

  // === Cargar ventas ===
  useEffect(() => {
    const q = query(collection(db, "ventas"), orderBy("fecha", "desc"));
    const unsub = onSnapshot(q, (snap) => {
      const data = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      setVentas(data);
    });
    return unsub;
  }, []);

  // === Cargar productos (para laboratorio y registro sanitario) ===
  useEffect(() => {
    const unsub = onSnapshot(collection(db, "productos"), (snap) => {
      const map = {};
      snap.forEach((docSnap) => {
        map[docSnap.id] = { id: docSnap.id, ...docSnap.data() };
      });
      setProductos(map);
    });
    return unsub;
  }, []);

  // === Ajustar stock cuando se edita / elimina ===
  const ajustarStockProducto = async (productoId, diferencia) => {
    if (!productoId || !diferencia || isNaN(diferencia)) return;
    await updateDoc(doc(db, "productos", productoId), {
      stockActual: increment(diferencia),
    });
  };

  // === Ver detalles ===
  const verDetalles = async (venta) => {
    const prod = venta.productoId ? productos[venta.productoId] : null;

    const html = `
      <div style="text-align:left;font-size:14px;">
        <p><b>Medicamento:</b> ${venta.medicamento || "-"}</p>
        <p><b>Cantidad:</b> ${venta.cantidad ?? "-"}</p>
        <p><b>Precio unitario:</b> $${Number(
          venta.precioUnitario || 0
        ).toFixed(2)}</p>
        <p><b>Total:</b> $${Number(venta.total || 0).toFixed(2)}</p>
        <p><b>Fecha:</b> ${venta.fecha || "-"}</p>
        ${
          prod
            ? `
            <hr style="margin:8px 0;" />
            <p><b>Laboratorio:</b> ${prod.laboratorio || "-"}</p>
            <p><b>Registro sanitario:</b> ${
              prod.registroSanitario || prod.registroSanitario?.toString() || "-"
            }</p>
          `
            : ""
        }
      </div>
    `;

    await MySwal.fire({
      title: "Detalle de venta",
      html,
      confirmButtonText: "Cerrar",
      confirmButtonColor: "#2563eb",
    });
  };

  // === Editar venta (cantidad, precio, fecha) ===
  const editarVenta = async (venta) => {
    const { value: formValues } = await MySwal.fire({
      title: "Editar venta",
      html: `
        <div style="display:flex;flex-direction:column;gap:8px;text-align:left;">
          <label style="font-size:13px;">Cantidad
            <input id="swal-cantidad" type="number" min="0"
              value="${venta.cantidad ?? ""}"
              class="swal2-input" style="width:100%;margin:4px 0 0;" />
          </label>
          <label style="font-size:13px;">Precio unitario
            <input id="swal-precio" type="number" min="0" step="any"
              value="${venta.precioUnitario ?? ""}"
              class="swal2-input" style="width:100%;margin:4px 0 0;" />
          </label>
          <label style="font-size:13px;">Fecha
            <input id="swal-fecha" type="date"
              value="${venta.fecha || ""}"
              class="swal2-input" style="width:100%;margin:4px 0 0;" />
          </label>
        </div>
      `,
      focusConfirm: false,
      showCancelButton: true,
      cancelButtonText: "Cancelar",
      confirmButtonText: "Guardar",
      confirmButtonColor: "#16a34a",
      preConfirm: () => {
        const cantidadStr =
          document.getElementById("swal-cantidad")?.value || "";
        const precioStr = document.getElementById("swal-precio")?.value || "";
        const fechaStr = document.getElementById("swal-fecha")?.value || "";

        const cantidadNum = parseFloat(cantidadStr);
        const precioNum = parseFloat(precioStr);

        if (isNaN(cantidadNum) || cantidadNum <= 0) {
          MySwal.showValidationMessage("Ingresa una cantidad válida.");
          return;
        }
        if (isNaN(precioNum) || precioNum < 0) {
          MySwal.showValidationMessage("Ingresa un precio válido.");
          return;
        }
        if (!fechaStr) {
          MySwal.showValidationMessage("Selecciona la fecha.");
          return;
        }

        return { cantidadNum, precioNum, fechaStr };
      },
    });

    if (!formValues) return;

    const { cantidadNum, precioNum, fechaStr } = formValues;

    try {
      // ajustar stock si cambió la cantidad
      if (venta.productoId) {
        const diferencia = cantidadNum - Number(venta.cantidad || 0);
        if (diferencia !== 0) {
          await ajustarStockProducto(venta.productoId, -diferencia);
        }
      }

      await updateDoc(doc(db, "ventas", venta.id), {
        cantidad: cantidadNum,
        precioUnitario: precioNum,
        total: cantidadNum * precioNum,
        fecha: fechaStr,
      });

      MySwal.fire({
        icon: "success",
        title: "Venta actualizada",
        confirmButtonColor: "#16a34a",
      });
    } catch (e) {
      console.error(e);
      MySwal.fire({
        icon: "error",
        title: "Error al actualizar",
        text: "Inténtalo nuevamente.",
        confirmButtonColor: "#dc2626",
      });
    }
  };

  // === Eliminar venta ===
  const eliminarVenta = async (venta) => {
    const res = await MySwal.fire({
      icon: "warning",
      title: "¿Eliminar venta?",
      text: "Esta acción no se puede deshacer.",
      showCancelButton: true,
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#6b7280",
    });

    if (!res.isConfirmed) return;

    try {
      if (venta.productoId && !isNaN(venta.cantidad)) {
        await ajustarStockProducto(venta.productoId, Number(venta.cantidad));
      }

      await deleteDoc(doc(db, "ventas", venta.id));

      MySwal.fire({
        icon: "success",
        title: "Venta eliminada",
        confirmButtonColor: "#16a34a",
      });
    } catch (e) {
      console.error(e);
      MySwal.fire({
        icon: "error",
        title: "No se pudo eliminar",
        confirmButtonColor: "#dc2626",
      });
    }
  };

  // === Filtro de búsqueda ===
  const filtro = busqueda.toLowerCase();
  const ventasFiltradas = ventas.filter((v) => {
    if (!filtro) return true;
    return (
      (v.medicamento || "").toLowerCase().includes(filtro) ||
      (v.fecha || "").toLowerCase().includes(filtro) ||
      String(v.cantidad ?? "").includes(filtro)
    );
  });

  return (
    <div className="max-w-6xl mx-auto">
      <div className="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
        {/* CABECERA AZUL CON BUSCADOR */}
        <div
          className="px-6 py-4 flex items-center justify-between text-white"
          style={{ background: "#1d4ed8" }} // azul bonito
        >
          <h2 className="font-semibold text-lg">Historial de ventas</h2>
          <input
            type="text"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar por medicamento, fecha o cantidad"
            className="w-64 max-w-full px-3 py-1.5 text-sm rounded-lg border border-slate-200 text-slate-900"
          />
        </div>

        {/* TABLA */}
        <div className="p-4">
          {ventasFiltradas.length === 0 ? (
            <p className="text-slate-500 text-sm">
              No hay ventas que coincidan con la búsqueda.
            </p>
          ) : (
            <div className="max-h-[450px] overflow-auto rounded-xl border border-slate-200">
              <table className="min-w-full text-xs sm:text-sm">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-3 py-2 text-left font-medium text-slate-700">
                      Medicamento
                    </th>
                    <th className="px-3 py-2 text-left font-medium text-slate-700">
                      Cantidad
                    </th>
                    <th className="px-3 py-2 text-left font-medium text-slate-700">
                      Precio unitario
                    </th>
                    <th className="px-3 py-2 text-left font-medium text-slate-700">
                      Total
                    </th>
                    <th className="px-3 py-2 text-left font-medium text-slate-700">
                      Fecha
                    </th>
                    <th className="px-3 py-2 text-left font-medium text-slate-700">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {ventasFiltradas.map((v) => (
                    <tr
                      key={v.id}
                      className="border-t border-slate-100 hover:bg-slate-50"
                    >
                      <td className="px-3 py-2">{v.medicamento || "-"}</td>
                      <td className="px-3 py-2">{v.cantidad ?? "-"}</td>
                      <td className="px-3 py-2">
                        ${Number(v.precioUnitario || 0).toFixed(2)}
                      </td>
                      <td className="px-3 py-2">
                        ${Number(v.total || 0).toFixed(2)}
                      </td>
                      <td className="px-3 py-2">{v.fecha || "-"}</td>
                      <td className="px-3 py-2">
                        <div className="flex gap-1 flex-wrap">
                          <button
                            onClick={() => verDetalles(v)}
                            className="px-2 py-1 rounded-md bg-slate-100 text-slate-700 hover:bg-slate-200 text-[11px]"
                          >
                            Detalles
                          </button>
                          <button
                            onClick={() => editarVenta(v)}
                            className="px-2 py-1 rounded-md bg-emerald-100 text-emerald-700 hover:bg-emerald-200 text-[11px]"
                          >
                            Editar
                          </button>
                          <button
                            onClick={() => eliminarVenta(v)}
                            className="px-2 py-1 rounded-md bg-rose-100 text-rose-700 hover:bg-rose-200 text-[11px]"
                          >
                            Eliminar
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default HistorialVentas;
