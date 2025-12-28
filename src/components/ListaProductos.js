// src/components/ListaProductos.js
import React, { useEffect, useState } from "react";
import {
  collection,
  onSnapshot,
  query,
  orderBy,
  doc,
  updateDoc,
  deleteDoc,
} from "firebase/firestore";
import { db } from "../services/firebase";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";

const MySwal = withReactContent(Swal);

const ListaProductos = () => {
  const [productos, setProductos] = useState([]);
  const [busqueda, setBusqueda] = useState("");

  useEffect(() => {
    const q = query(collection(db, "productos"), orderBy("nombre"));
    const unsub = onSnapshot(q, (snap) => {
      const data = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      setProductos(data);
    });
    return () => unsub();
  }, []);

  const filtrados = productos.filter((p) => {
    const term = busqueda.toLowerCase();
    return (
      p.nombre?.toLowerCase().includes(term) ||
      p.laboratorio?.toLowerCase().includes(term) ||
      p.registroSanitario?.toLowerCase().includes(term)
    );
  });

  // ------- DETALLES -------
  const verDetalles = (p) => {
    MySwal.fire({
      title: p.nombre || "Detalle de producto",
      html: `
        <div style="text-align:left;font-size:13px">
          <p><b>Laboratorio:</b> ${p.laboratorio || "-"}</p>
          <p><b>Registro sanitario:</b> ${p.registroSanitario || "-"}</p>
          <p><b>Presentación:</b> ${p.presentacion || "-"}</p>
          <p><b>Precio compra:</b> $${Number(p.precioCompra || 0).toFixed(2)}</p>
          <p><b>Precio venta:</b> $${Number(p.precioVenta || 0).toFixed(2)}</p>
          <p><b>Stock actual (cajas):</b> ${p.stockActual ?? 0}</p>
          <p><b>Stock mínimo (cajas):</b> ${p.stockMinimo ?? 0}</p>
          <p><b>Tabletas por caja:</b> ${p.unidadesPorPresentacion ?? 0}</p>
          <p><b>Pastillas por tableta:</b> ${p.pastillasPorTableta ?? 0}</p>
        </div>
      `,
      confirmButtonColor: "#1D4ED8",
    });
  };

  // ------- EDITAR (MODAL) -------
  const editarProducto = async (p) => {
    const { value: formValues } = await MySwal.fire({
      title: "Editar producto",
      html: `
        <input id="swal-nombre" class="swal2-input" placeholder="Nombre" value="${
          p.nombre || ""
        }" />
        <input id="swal-lab" class="swal2-input" placeholder="Laboratorio" value="${
          p.laboratorio || ""
        }" />
        <input id="swal-reg" class="swal2-input" placeholder="Registro sanitario" value="${
          p.registroSanitario || ""
        }" />
        <input id="swal-precioCompra" type="number" class="swal2-input" placeholder="Precio compra" value="${
          p.precioCompra ?? ""
        }" />
        <input id="swal-precioVenta" type="number" class="swal2-input" placeholder="Precio venta" value="${
          p.precioVenta ?? ""
        }" />
      `,
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: "Guardar",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#1D4ED8",
      preConfirm: () => {
        const nombreStr = document.getElementById("swal-nombre")?.value || "";
        const labStr = document.getElementById("swal-lab")?.value || "";
        const regStr = document.getElementById("swal-reg")?.value || "";
        const pcStr =
          document.getElementById("swal-precioCompra")?.value || "";
        const pvStr =
          document.getElementById("swal-precioVenta")?.value || "";

        const pcNum = parseFloat(pcStr || "0");
        const pvNum = parseFloat(pvStr || "0");

        return {
          nombre: nombreStr.trim().toUpperCase(),
          laboratorio: labStr.trim(),
          registroSanitario: regStr.trim(),
          precioCompra: isNaN(pcNum) ? 0 : pcNum,
          precioVenta: isNaN(pvNum) ? 0 : pvNum,
        };
      },
    });

    if (!formValues) return;

    try {
      await updateDoc(doc(db, "productos", p.id), formValues);
      MySwal.fire({
        icon: "success",
        title: "Actualizado",
        text: "El producto se actualizó correctamente.",
        confirmButtonColor: "#1D4ED8",
      });
    } catch (err) {
      console.error(err);
      MySwal.fire({
        icon: "error",
        title: "Error",
        text: "No se pudo actualizar el producto.",
        confirmButtonColor: "#ef4444",
      });
    }
  };

  // ------- ELIMINAR -------
  const eliminarProducto = async (p) => {
    const res = await MySwal.fire({
      icon: "warning",
      title: "¿Eliminar producto?",
      text: `Se eliminará "${p.nombre}". Esta acción no se puede deshacer.`,
      showCancelButton: true,
      confirmButtonColor: "#ef4444",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "Cancelar",
    });

    if (!res.isConfirmed) return;

    try {
      await deleteDoc(doc(db, "productos", p.id));
      MySwal.fire({
        icon: "success",
        title: "Eliminado",
        text: "El producto se eliminó correctamente.",
        confirmButtonColor: "#1D4ED8",
      });
    } catch (err) {
      console.error(err);
      MySwal.fire({
        icon: "error",
        title: "Error",
        text: "No se pudo eliminar.",
        confirmButtonColor: "#ef4444",
      });
    }
  };

  return (
    <div className="min-h-[100svh] bg-slate-100 flex flex-col">
      {/* CABECERA */}
      <div
        className="h-14 flex items-center px-6 text-white text-lg font-semibold rounded-t-2xl shadow"
        style={{ background: "#1D4ED8" }}
      >
        Lista de productos
      </div>

      <div className="flex-1 px-4 pb-10 pt-6">
        <div className="max-w-6xl mx-auto bg-white rounded-2xl shadow-xl p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
            <h3 className="text-base sm:text-lg font-semibold text-gray-800">
              Productos registrados
            </h3>
            <input
              type="text"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar por nombre, laboratorio o registro sanitario"
              className="w-full sm:w-80 border border-gray-300 rounded-xl px-3 py-2 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>

          {filtrados.length === 0 ? (
            <p className="text-sm text-gray-500">
              No hay productos que coincidan con la búsqueda.
            </p>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-gray-200">
              <table className="min-w-full text-xs sm:text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-3 py-2 text-left font-semibold text-gray-700">
                      Nombre
                    </th>
                    <th className="px-3 py-2 text-left font-semibold text-gray-700">
                      Lab.
                    </th>
                    <th className="px-3 py-2 text-left font-semibold text-gray-700">
                      Reg. sanitario
                    </th>
                    <th className="px-3 py-2 text-left font-semibold text-gray-700">
                      P. compra
                    </th>
                    <th className="px-3 py-2 text-left font-semibold text-gray-700">
                      P. venta
                    </th>
                    <th className="px-3 py-2 text-left font-semibold text-gray-700">
                      Stock (cajas)
                    </th>
                    <th className="px-3 py-2 text-left font-semibold text-gray-700">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filtrados.map((p) => (
                    <tr
                      key={p.id}
                      className="border-t border-gray-100 hover:bg-gray-50 transition"
                    >
                      <td className="px-3 py-2">{p.nombre}</td>
                      <td className="px-3 py-2">{p.laboratorio}</td>
                      <td className="px-3 py-2">{p.registroSanitario}</td>
                      <td className="px-3 py-2">
                        ${Number(p.precioCompra || 0).toFixed(2)}
                      </td>
                      <td className="px-3 py-2">
                        ${Number(p.precioVenta || 0).toFixed(2)}
                      </td>
                      <td className="px-3 py-2">{p.stockActual ?? 0}</td>
                      <td className="px-3 py-2">
                        <div className="flex flex-wrap gap-2">
                          <button
                            onClick={() => verDetalles(p)}
                            className="px-2 py-1 text-[11px] rounded-lg bg-sky-100 text-sky-700 hover:bg-sky-200"
                          >
                            Detalles
                          </button>
                          <button
                            onClick={() => editarProducto(p)}
                            className="px-2 py-1 text-[11px] rounded-lg bg-emerald-100 text-emerald-700 hover:bg-emerald-200"
                          >
                            Editar
                          </button>
                          <button
                            onClick={() => eliminarProducto(p)}
                            className="px-2 py-1 text-[11px] rounded-lg bg-red-100 text-red-600 hover:bg-red-200"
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

export default ListaProductos;
