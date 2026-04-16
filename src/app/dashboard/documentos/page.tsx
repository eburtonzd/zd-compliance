"use client";

import { useEffect, useState } from "react";
import { formatDate } from "@/lib/utils";

interface Doc {
  id: string;
  nombre: string;
  tipo: string;
  url: string;
  tamano: number;
  createdAt: string;
  client: { nombre: string } | null;
}

export default function DocumentosPage() {
  const [docs, setDocs] = useState<Doc[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  const fetchDocs = () => {
    fetch("/api/documents")
      .then((r) => r.json())
      .then((data) => { setDocs(Array.isArray(data) ? data : []); setLoading(false); })
      .catch(() => setLoading(false));
  };

  useEffect(() => { fetchDocs(); }, []);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append("file", file);
    formData.append("tipo", "documento");

    await fetch("/api/upload", { method: "POST", body: formData });
    setUploading(false);
    fetchDocs();
  };

  const handleDelete = async (id: string) => {
    await fetch(`/api/documents?id=${id}`, { method: "DELETE" });
    fetchDocs();
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const isImage = (nombre: string) => /\.(jpg|jpeg|png|gif|webp)$/i.test(nombre);

  return (
    <div>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Gestión Documental</h1>
          <p className="text-gray-500 mt-1">Administre todos sus documentos de compliance</p>
        </div>
        <label className="bg-gold-500 text-white px-4 py-2 rounded-lg font-medium hover:bg-gold-600 transition cursor-pointer flex items-center gap-2">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
          </svg>
          {uploading ? "Subiendo..." : "Subir Documento"}
          <input type="file" className="hidden" onChange={handleUpload} disabled={uploading} />
        </label>
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-500">Cargando...</div>
      ) : docs.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-xl border border-gray-100">
          <svg className="w-12 h-12 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
          </svg>
          <p className="text-gray-500">No hay documentos</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {docs.map((doc) => (
            <div key={doc.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              {isImage(doc.nombre) && (
                <div className="h-40 bg-gray-100 flex items-center justify-center overflow-hidden">
                  <img src={doc.url} alt={doc.nombre} className="max-h-full max-w-full object-contain" />
                </div>
              )}
              <div className="p-4">
                <p className="text-sm font-medium text-gray-900 truncate" title={doc.nombre}>{doc.nombre}</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xs text-gray-500">{formatSize(doc.tamano)}</span>
                  <span className="text-xs text-gray-300">|</span>
                  <span className="text-xs text-gray-500">{formatDate(doc.createdAt)}</span>
                </div>
                {doc.client && (
                  <p className="text-xs text-blue-600 mt-1">{doc.client.nombre}</p>
                )}
                <div className="flex gap-2 mt-3">
                  <a
                    href={doc.url}
                    download={doc.nombre}
                    className="flex-1 text-center bg-gold-50 text-gold-600 px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-gold-100 transition"
                  >
                    Descargar
                  </a>
                  <button
                    onClick={() => handleDelete(doc.id)}
                    className="bg-red-50 text-red-600 px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-red-100 transition"
                  >
                    Eliminar
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
