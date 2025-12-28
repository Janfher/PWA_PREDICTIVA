// src/components/CargarDatos.js
import React, { useState } from 'react';
import * as XLSX from 'xlsx';


const CargarDatos = () => {
  const [data, setData] = useState([]);

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    const reader = new FileReader();
    reader.onload = (evt) => {
      const binaryStr = evt.target.result;
      const workbook = XLSX.read(binaryStr, { type: 'binary' });
      const sheetName = workbook.SheetNames[0]; // Usamos la primera hoja
      const sheet = workbook.Sheets[sheetName];
      const jsonData = XLSX.utils.sheet_to_json(sheet); // Convertir la hoja a JSON
      setData(jsonData); // Guardar los datos cargados
    };
    reader.readAsBinaryString(file);
  };

  return (
    <div className="p-8 bg-gray-100 min-h-screen">
      <h2 className="text-3xl font-semibold mb-6 text-center">Cargar Datos de Medicamentos</h2>
      <input
        type="file"
        accept=".xlsx,.xls"
        onChange={handleFileUpload}
        className="p-2 border rounded-lg mb-6"
      />
      <div className="bg-white p-6 shadow-lg rounded-lg">
        <h3 className="text-xl font-semibold mb-4">Datos Cargados</h3>
        <pre>{JSON.stringify(data, null, 2)}</pre> {/* Mostrar los datos cargados */}
      </div>
    </div>
  );
};

export default CargarDatos;
