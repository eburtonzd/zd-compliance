"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function VerificarOTPPage() {
  const router = useRouter();
  const [otp, setOtp] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);

  useEffect(() => {
    const storedEmail = sessionStorage.getItem("otp_email");
    if (storedEmail) {
      setEmail(storedEmail);
    } else {
      router.push("/login");
    }
  }, [router]);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/otp", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Codigo invalido");
      }

      // Check if user needs password change
      const statusRes = await fetch("/api/auth/check-status");
      const status = await statusRes.json();

      sessionStorage.removeItem("otp_email");

      if (status.mustChangePassword) {
        router.push("/cambiar-password");
      } else {
        router.push("/dashboard");
        router.refresh();
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setResending(true);
    setError("");
    setSuccess("");

    try {
      const res = await fetch("/api/auth/otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      if (res.ok) {
        setSuccess("Codigo reenviado exitosamente");
      }
    } catch {
      setError("Error al reenviar codigo");
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0f0f1a] via-[#1a1a2e] to-[#0f0f1a] flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <div className="text-center mb-8">
            <img src="/images/logo-vertical.png" alt="ZD Legal Services" className="h-32 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-gray-800">Verificar Email</h2>
            <p className="text-gray-500 mt-1 text-sm">
              Ingrese el codigo de 6 digitos enviado a {email}
            </p>
          </div>

          <form onSubmit={handleVerify} className="space-y-4">
            {error && (
              <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm">{error}</div>
            )}
            {success && (
              <div className="bg-green-50 text-green-600 p-3 rounded-lg text-sm">{success}</div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Codigo de verificacion
              </label>
              <input
                type="text"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                required
                maxLength={6}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-400 focus:border-transparent outline-none transition text-gray-900 text-center text-2xl tracking-[0.5em] font-bold"
                placeholder="000000"
              />
            </div>

            <button
              type="submit"
              disabled={loading || otp.length !== 6}
              className="w-full bg-gradient-to-r from-gold-500 to-gold-400 text-white py-3 rounded-lg font-semibold hover:from-gold-600 hover:to-gold-500 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Verificando..." : "Verificar"}
            </button>
          </form>

          <div className="mt-4 text-center">
            <button
              onClick={handleResend}
              disabled={resending}
              className="text-gold-600 hover:text-gold-700 text-sm font-medium disabled:opacity-50"
            >
              {resending ? "Reenviando..." : "Reenviar codigo"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
