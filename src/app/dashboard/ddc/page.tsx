"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { formatDate, getDDCTipoColor, getDDCEstadoColor, getRiskColor } from "@/lib/utils";

interface DDCItem {
  id: string;
  tipo: string;
  estado: string;
  nivelRiesgo: string;
  nombre: string | null;
  cedula: string | null;
  pep: boolean;
  createdAt: string;
  completedAt: string | null;
  extractedData?: string | null;
  metamapExtractedData?: string | null;
}

export default function DDCListPage() {
  const [items, setItems] = useState<DDCItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState("");
  const [filterTipo, setFilterTipo] = useState("all");
  const [filterEstado, setFilterEstado] = useState("all");
  const [filterRiesgo, setFilterRiesgo] = useState("all");

  useEffect(() => {
    fetch("/api/ddc")
      .then((res) => res.json())
      .then((data) => {
        setItems(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    return items.filter((item) => {
      if (search) {
        const q = search.toLowerCase();
        const matchName = item.nombre?.toLowerCase().includes(q);
        const matchCedula = item.cedula?.toLowerCase().includes(q);
        if (!matchName && !matchCedula) return false;
      }
      if (filterTipo !== "all" && item.tipo !== filterTipo) return false;
      if (filterEstado !== "all" && item.estado !== filterEstado) return false;
      if (filterRiesgo !== "all" && item.nivelRiesgo !== filterRiesgo) return false;
      return true;
    });
  }, [items, search, filterTipo, filterEstado, filterRiesgo]);

  const hasFilters = search || filterTipo !== "all" || filterEstado !== "all" || filterRiesgo !== "all";

  function clearFilters() {
    setSearch("");
    setFilterTipo("all");
    setFilterEstado("all");
    setFilterRiesgo("all");
  }

  const [importingCSV, setImportingCSV] = useState(false);
  const [importMsg, setImportMsg] = useState<string | null>(null);

  async function handleCSVImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportingCSV(true);
    setImportMsg(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/ddc/import", { method: "POST", body: formData });
      const data = await res.json();
      if (res.ok) {
        setImportMsg(`Importados: ${data.imported}${data.errors?.length ? `. Errores: ${data.errors.length}` : ""}`);
        // Refresh list
        fetch("/api/ddc")
          .then((r) => r.json())
          .then((d) => setItems(Array.isArray(d) ? d : []));
      } else {
        setImportMsg(data.error || "Error al importar");
      }
    } catch {
      setImportMsg("Error de conexion");
    } finally {
      setImportingCSV(false);
      e.target.value = "";
    }
  }

  function exportCSV() {
    const headers = ["Nombre", "Cedula", "Tipo", "Estado", "Nivel Riesgo", "PEP", "Fecha Creacion", "Fecha Completado"];
    const rows = filtered.map((item) => [
      item.nombre || "",
      item.cedula || "",
      item.tipo,
      item.estado.replace(/_/g, " "),
      item.nivelRiesgo,
      item.pep ? "Si" : "No",
      item.createdAt ? new Date(item.createdAt).toLocaleDateString("es-PA") : "",
      item.completedAt ? new Date(item.completedAt).toLocaleDateString("es-PA") : "",
    ]);

    const csvContent = [headers, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
      .join("\n");

    const blob = new Blob(["\uFEFF" + csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `ddc_export_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Debida Diligencia del Cliente (DDC)
          </h1>
          <p className="text-gray-500 mt-1">
            Gestion de DDC segun Ley 23/2015 de Panama
          </p>
        </div>
        <div className="flex items-center gap-2">
          <label className={`bg-white text-gold-600 border border-gold-300 px-4 py-2 rounded-lg font-medium hover:bg-gold-50 transition flex items-center gap-2 text-sm cursor-pointer ${importingCSV ? "opacity-50 pointer-events-none" : ""}`}>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
            </svg>
            {importingCSV ? "Importando..." : "Importar CSV"}
            <input type="file" accept=".csv" onChange={handleCSVImport} className="hidden" />
          </label>
          <button
            onClick={exportCSV}
            className="bg-white text-gold-600 border border-gold-300 px-4 py-2 rounded-lg font-medium hover:bg-gold-50 transition flex items-center gap-2 text-sm"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Exportar CSV
          </button>
          <Link
            href="/dashboard/ddc/nueva"
            className="bg-gold-500 text-white px-4 py-2 rounded-lg font-medium hover:bg-gold-600 transition flex items-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Nueva DDC
          </Link>
        </div>
      </div>

      {importMsg && (
        <div className="mb-4 p-3 bg-gold-50 border border-gold-200 rounded-lg text-sm text-gold-800">
          {importMsg}
        </div>
      )}

      {/* Search and Filters */}
      <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 mb-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <div className="relative">
              <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                placeholder="Buscar por nombre o cedula..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gold-500/20 focus:border-gold-500"
              />
            </div>
          </div>
          <select
            value={filterTipo}
            onChange={(e) => setFilterTipo(e.target.value)}
            className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gold-500/20 focus:border-gold-500"
          >
            <option value="all">Todos los tipos</option>
            <option value="simplificada">Simplificada</option>
            <option value="estandar">Estandar</option>
            <option value="reforzada">Reforzada</option>
          </select>
          <select
            value={filterEstado}
            onChange={(e) => setFilterEstado(e.target.value)}
            className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gold-500/20 focus:border-gold-500"
          >
            <option value="all">Todos los estados</option>
            <option value="borrador">Borrador</option>
            <option value="completada">Completada</option>
            <option value="pendiente_aprobacion">Pendiente aprobacion</option>
            <option value="aprobada">Aprobada</option>
            <option value="rechazada">Rechazada</option>
          </select>
          <select
            value={filterRiesgo}
            onChange={(e) => setFilterRiesgo(e.target.value)}
            className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gold-500/20 focus:border-gold-500"
          >
            <option value="all">Todos los riesgos</option>
            <option value="bajo">Bajo</option>
            <option value="medio">Medio</option>
            <option value="alto">Alto</option>
          </select>
          {hasFilters && (
            <button
              onClick={clearFilters}
              className="text-sm text-gold-600 hover:text-gold-700 font-medium whitespace-nowrap"
            >
              Limpiar filtros
            </button>
          )}
        </div>
        {hasFilters && (
          <p className="text-xs text-gray-500 mt-2">
            Mostrando {filtered.length} de {items.length} registros
          </p>
        )}
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-500">Cargando...</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-xl border border-gray-100">
          <svg className="w-12 h-12 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <p className="text-gray-500">
            {hasFilters ? "No hay registros que coincidan con los filtros" : "No hay registros de DDC"}
          </p>
          {!hasFilters && (
            <Link href="/dashboard/ddc/nueva" className="text-gold-600 font-medium mt-2 inline-block">
              Crear la primera
            </Link>
          )}
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left px-4 py-3 text-sm font-semibold text-gray-600">Nombre</th>
                  <th className="text-left px-4 py-3 text-sm font-semibold text-gray-600">Cedula</th>
                  <th className="text-left px-4 py-3 text-sm font-semibold text-gray-600">Tipo</th>
                  <th className="text-left px-4 py-3 text-sm font-semibold text-gray-600">Nivel Riesgo</th>
                  <th className="text-left px-4 py-3 text-sm font-semibold text-gray-600">Estado</th>
                  <th className="text-left px-4 py-3 text-sm font-semibold text-gray-600">Fecha</th>
                  <th className="text-left px-4 py-3 text-sm font-semibold text-gray-600">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((item) => (
                  <tr key={item.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm font-medium text-gray-900">
                      {item.nombre || "-"}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {item.cedula || "-"}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getDDCTipoColor(item.tipo)}`}>
                        {item.tipo.charAt(0).toUpperCase() + item.tipo.slice(1)}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getRiskColor(item.nivelRiesgo)}`}>
                        {item.nivelRiesgo.charAt(0).toUpperCase() + item.nivelRiesgo.slice(1)}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getDDCEstadoColor(item.estado)}`}>
                        {item.estado.replace(/_/g, " ").charAt(0).toUpperCase() + item.estado.replace(/_/g, " ").slice(1)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {formatDate(item.createdAt)}
                    </td>
                    <td className="px-4 py-3">
                      {item.estado === "borrador" ? (
                        <Link
                          href={`/dashboard/ddc/${item.id}/editar`}
                          className="bg-gold-50 text-gold-600 px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-gold-100 transition inline-block"
                        >
                          Continuar
                        </Link>
                      ) : (item.metamapExtractedData || item.estado !== "borrador") ? (
                        <Link
                          href={`/dashboard/ddc/${item.id}`}
                          className="bg-gold-50 text-gold-600 px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-gold-100 transition inline-block"
                        >
                          Ver
                        </Link>
                      ) : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
