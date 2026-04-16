"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function NuevoReporteUAFPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [tipo, setTipo] = useState("ROS");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const body = {
      tipo: formData.get("tipo"),
      descripcion: formData.get("descripcion"),
      montoOperacion: formData.get("montoOperacion"),
      moneda: formData.get("moneda"),
      fechaOperacion: formData.get("fechaOperacion"),
      nombreCliente: formData.get("nombreCliente"),
      cedulaCliente: formData.get("cedulaCliente"),
      tipoOperacion: formData.get("tipoOperacion"),
    };

    try {
      const res = await fetch("/api/uaf-reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (res.ok) router.push("/dashboard/reportes-uaf");
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Nuevo Reporte UAF</h1>
        <p className="text-gray-500 mt-1">Conforme a la Ley 23 de 2015 y normativa de la UAF de Panamá</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Tipo de Reporte */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Tipo de Reporte</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className={`relative flex cursor-pointer rounded-lg border p-4 ${tipo === "ROS" ? "border-orange-500 bg-orange-50" : "border-gray-300"}`}>
              <input type="radio" name="tipo" value="ROS" checked={tipo === "ROS"} onChange={(e) => setTipo(e.target.value)} className="sr-only" />
              <div>
                <span className="text-sm font-bold text-orange-700">ROS</span>
                <p className="text-sm text-gray-600 mt-1">Reporte de Operación Sospechosa</p>
                <p className="text-xs text-gray-500 mt-1">Cuando existan indicios de que los fondos provienen de actividades ilícitas</p>
              </div>
            </label>
            <label className={`relative flex cursor-pointer rounded-lg border p-4 ${tipo === "ROE" ? "border-blue-500 bg-blue-50" : "border-gray-300"}`}>
              <input type="radio" name="tipo" value="ROE" checked={tipo === "ROE"} onChange={(e) => setTipo(e.target.value)} className="sr-only" />
              <div>
                <span className="text-sm font-bold text-blue-700">ROE</span>
                <p className="text-sm text-gray-600 mt-1">Reporte de Operación en Efectivo</p>
                <p className="text-xs text-gray-500 mt-1">Operaciones en efectivo iguales o superiores a USD 10,000</p>
              </div>
            </label>
          </div>
        </div>

        {/* Datos del Cliente */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Datos del Cliente / Involucrado</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nombre del Cliente *</label>
              <input name="nombreCliente" required className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none text-gray-900" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Cédula / Pasaporte</label>
              <input name="cedulaCliente" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none text-gray-900" />
            </div>
          </div>
        </div>

        {/* Datos de la Operación */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Datos de la Operación</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Tipo de Operación *</label>
              <select name="tipoOperacion" required className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none text-gray-900">
                <option value="">Seleccionar</option>
                <option value="deposito_efectivo">Depósito en Efectivo</option>
                <option value="transferencia">Transferencia Bancaria</option>
                <option value="cambio_divisas">Cambio de Divisas</option>
                <option value="compra_inmueble">Compra de Inmueble</option>
                <option value="compra_vehiculo">Compra de Vehículo</option>
                <option value="constitucion_empresa">Constitución de Empresa</option>
                <option value="prestamo">Préstamo</option>
                <option value="pago_servicios">Pago de Servicios Legales</option>
                <option value="otro">Otro</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Fecha de la Operación *</label>
              <input name="fechaOperacion" type="date" required className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none text-gray-900" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Monto de la Operación *</label>
              <input name="montoOperacion" type="number" step="0.01" min="0" required className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none text-gray-900" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Moneda</label>
              <select name="moneda" defaultValue="USD" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none text-gray-900">
                <option value="USD">USD - Dólar Estadounidense</option>
                <option value="PAB">PAB - Balboa</option>
                <option value="EUR">EUR - Euro</option>
              </select>
            </div>
          </div>
        </div>

        {/* Descripción */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Descripción de los Hechos</h2>
          <textarea name="descripcion" required rows={6} placeholder={tipo === "ROS" ? "Describa detalladamente los indicios de operación sospechosa, incluyendo las razones por las cuales considera que la operación es inusual o sospechosa..." : "Describa la operación en efectivo, incluyendo el origen declarado de los fondos..."} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none text-gray-900" />
        </div>

        <div className="flex justify-end gap-3">
          <button type="button" onClick={() => router.back()} className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition">Cancelar</button>
          <button type="submit" disabled={loading} className="px-6 py-2 bg-purple-600 text-white rounded-lg font-medium hover:bg-purple-700 transition disabled:opacity-50">
            {loading ? "Guardando..." : "Guardar Reporte"}
          </button>
        </div>
      </form>
    </div>
  );
}
