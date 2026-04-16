import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Politica de Cookies | ZD Legal Services",
  description: "Politica de Cookies de la plataforma ZD Legal Services.",
};

export default function CookiesPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="bg-[#0f0f1a] py-16">
        <div className="max-w-4xl mx-auto px-4">
          <Link href="/">
            <img src="/images/logo-horizontal.png" alt="ZD Legal Services" className="h-10 mb-6" />
          </Link>
          <h1 className="text-3xl font-bold text-white">Politica de Cookies</h1>
          <p className="text-gold-400 mt-2">Ultima actualizacion: 13 de abril de 2026</p>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="prose prose-gray max-w-none">

          <p className="text-gray-700 mb-8">
            La presente Politica de Cookies explica que son las cookies, como las utiliza ZD Legal Services
            en su plataforma (zdpanama.com) y las opciones disponibles para gestionarlas.
          </p>

          {/* Que son las cookies */}
          <h2 className="text-2xl font-bold text-gray-900 mt-10 mb-4">1. Que son las Cookies</h2>
          <p className="text-gray-700 mb-4">
            Las cookies son pequenos archivos de texto que se almacenan en el dispositivo del usuario
            (computadora, tableta o telefono movil) cuando visita un sitio web. Las cookies permiten al
            sitio web recordar las acciones y preferencias del usuario durante un periodo de tiempo,
            de modo que no tenga que volver a configurarlas cada vez que regrese al sitio o navegue
            entre sus paginas.
          </p>

          {/* Cookies que utilizamos */}
          <h2 className="text-2xl font-bold text-gray-900 mt-10 mb-4">2. Cookies que Utilizamos</h2>
          <p className="text-gray-700 mb-4">
            La plataforma de ZD Legal Services utiliza unicamente cookies esenciales para su funcionamiento.
            No utilizamos cookies de publicidad, de seguimiento ni de analitica de terceros.
          </p>

          <h3 className="text-lg font-semibold text-gray-800 mt-6 mb-3">2.1 Cookies de Sesion (Estrictamente Necesarias)</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full border border-gray-200 rounded-lg text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold text-gray-900 border-b">Cookie</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-900 border-b">Proposito</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-900 border-b">Duracion</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-900 border-b">Tipo</th>
                </tr>
              </thead>
              <tbody className="text-gray-700">
                <tr className="border-b">
                  <td className="px-4 py-3 font-mono text-sm">next-auth.session-token</td>
                  <td className="px-4 py-3">Mantiene la sesion del usuario autenticado en la plataforma.</td>
                  <td className="px-4 py-3">Sesion / 30 dias</td>
                  <td className="px-4 py-3">Esencial</td>
                </tr>
                <tr className="border-b">
                  <td className="px-4 py-3 font-mono text-sm">next-auth.csrf-token</td>
                  <td className="px-4 py-3">Proteccion contra ataques de falsificacion de solicitudes entre sitios (CSRF).</td>
                  <td className="px-4 py-3">Sesion</td>
                  <td className="px-4 py-3">Esencial</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-mono text-sm">next-auth.callback-url</td>
                  <td className="px-4 py-3">Almacena la URL de redireccion despues del inicio de sesion.</td>
                  <td className="px-4 py-3">Sesion</td>
                  <td className="px-4 py-3">Esencial</td>
                </tr>
              </tbody>
            </table>
          </div>

          <h3 className="text-lg font-semibold text-gray-800 mt-6 mb-3">2.2 Cookies de Preferencia</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full border border-gray-200 rounded-lg text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold text-gray-900 border-b">Cookie / Almacenamiento</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-900 border-b">Proposito</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-900 border-b">Duracion</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-900 border-b">Tipo</th>
                </tr>
              </thead>
              <tbody className="text-gray-700">
                <tr className="border-b">
                  <td className="px-4 py-3 font-mono text-sm">theme (localStorage)</td>
                  <td className="px-4 py-3">Almacena la preferencia de tema de visualizacion (claro/oscuro).</td>
                  <td className="px-4 py-3">Persistente</td>
                  <td className="px-4 py-3">Preferencia</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-mono text-sm">sidebar (localStorage)</td>
                  <td className="px-4 py-3">Almacena el estado del menu lateral (expandido/colapsado).</td>
                  <td className="px-4 py-3">Persistente</td>
                  <td className="px-4 py-3">Preferencia</td>
                </tr>
              </tbody>
            </table>
          </div>

          <h3 className="text-lg font-semibold text-gray-800 mt-6 mb-3">2.3 Cookies de Terceros</h3>
          <p className="text-gray-700 mb-4">
            ZD Legal Services no utiliza cookies de seguimiento de terceros, cookies de publicidad ni
            tecnologias de perfilado de usuarios. No se instalan cookies de Google Analytics, Facebook
            Pixel, ni de ninguna otra herramienta de rastreo.
          </p>

          {/* Como gestionar las cookies */}
          <h2 className="text-2xl font-bold text-gray-900 mt-10 mb-4">3. Como Gestionar las Cookies</h2>
          <p className="text-gray-700 mb-4">
            La mayoria de los navegadores web permiten controlar las cookies a traves de su configuracion.
            Puede configurar su navegador para:
          </p>
          <ul className="list-disc pl-6 text-gray-700 space-y-2">
            <li>Aceptar o rechazar todas las cookies.</li>
            <li>Recibir una notificacion cuando se instale una cookie.</li>
            <li>Eliminar cookies ya almacenadas en su dispositivo.</li>
          </ul>
          <p className="text-gray-700 mt-4">
            Tenga en cuenta que si deshabilita las cookies esenciales (de sesion), no podra utilizar
            la plataforma de ZD Legal Services, ya que estas son necesarias para mantener su sesion
            de usuario autenticada.
          </p>
          <p className="text-gray-700 mt-4 mb-2">
            Para gestionar las cookies en los navegadores mas comunes, consulte los siguientes enlaces:
          </p>
          <ul className="list-disc pl-6 text-gray-700 space-y-1">
            <li>Google Chrome: Configuracion &gt; Privacidad y seguridad &gt; Cookies</li>
            <li>Mozilla Firefox: Opciones &gt; Privacidad y seguridad &gt; Cookies y datos del sitio</li>
            <li>Safari: Preferencias &gt; Privacidad &gt; Cookies y datos de sitios web</li>
            <li>Microsoft Edge: Configuracion &gt; Privacidad, busqueda y servicios &gt; Cookies</li>
          </ul>

          {/* Contacto */}
          <h2 className="text-2xl font-bold text-gray-900 mt-10 mb-4">4. Contacto</h2>
          <p className="text-gray-700 mb-4">
            Si tiene alguna pregunta sobre nuestra Politica de Cookies, puede contactarnos a traves de:
          </p>
          <ul className="list-none pl-0 text-gray-700 space-y-2">
            <li><strong>Correo electronico:</strong>{" "}
              <a href="mailto:info@zdpanama.com" className="text-gold-600 hover:text-gold-700 underline">info@zdpanama.com</a>
            </li>
            <li><strong>Telefono:</strong>{" "}
              <a href="tel:+50766880480" className="text-gold-600 hover:text-gold-700 underline">+507 6688-0480</a>
            </li>
          </ul>

        </div>
      </div>

      {/* Footer */}
      <div className="bg-[#0f0f1a] py-8 border-t border-white/5">
        <div className="max-w-4xl mx-auto px-4">
          <div className="flex flex-wrap justify-center gap-6 mb-4">
            <Link href="/" className="text-sm text-gray-400 hover:text-gold-400 transition">Inicio</Link>
            <Link href="/terminos" className="text-sm text-gray-400 hover:text-gold-400 transition">Terminos y Condiciones</Link>
            <Link href="/privacidad" className="text-sm text-gray-400 hover:text-gold-400 transition">Politica de Privacidad</Link>
            <Link href="/cookies" className="text-sm text-gold-400 font-medium">Politica de Cookies</Link>
          </div>
          <p className="text-center text-sm text-gray-500">&copy; {new Date().getFullYear()} ZD Legal Services. Todos los derechos reservados. Panama.</p>
        </div>
      </div>
    </div>
  );
}
