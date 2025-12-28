import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

// ================== AUTENTICACIÓN ==================
import Login from "./components/Login";
import Registro from "./components/Registro";

// ================== LAYOUT PRINCIPAL ==================
import MainLayout from "./components/MainLayout";

// ================== PÁGINAS INTERNAS ==================
import HomePanel from "./components/HomePanel";
import Productos from "./components/Productos";
import ListaProductos from "./components/ListaProductos";
import RegistrarVentas from "./components/RegistrarVentas";
import HistorialVentas from "./components/HistorialVentas";
import AlertasStock from "./components/AlertasStock";
import GraficasPrediccion from "./components/GraficasPrediccion";
import CargarDatos from "./components/CargarDatos";
import Perfil from "./components/Perfil";

function App() {
  return (
    <Router>
      <Routes>
        {/* ================== AUTENTICACIÓN ================== */}
        <Route path="/login" element={<Login />} />
        <Route path="/registro" element={<Registro />} />

        {/* ================== REDIRECCIÓN INICIAL ================== */}
        {/* Si entran a "/", se manda al login */}
        <Route path="/" element={<Navigate to="/login" replace />} />

        {/* ================== PANEL PROTEGIDO ================== */}
        <Route path="/panel" element={<MainLayout />}>
          {/* Inicio del panel */}
          <Route index element={<HomePanel />} />

          {/* Productos */}
          <Route path="productos" element={<Productos />} />
          <Route path="lista-productos" element={<ListaProductos />} />

          {/* Ventas */}
          <Route path="registrar-ventas" element={<RegistrarVentas />} />
          <Route path="historial-ventas" element={<HistorialVentas />} />

          {/* Otros */}
          <Route path="alertas-stock" element={<AlertasStock />} />
          <Route path="graficas-prediccion" element={<GraficasPrediccion />} />
          <Route path="cargar-datos" element={<CargarDatos />} />
          <Route path="perfil" element={<Perfil />} />
        </Route>

        {/* ================== CUALQUIER OTRA RUTA ================== */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
