import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "ZD Legal Services | Compliance y Debida Diligencia en Panamá",
  description:
    "Plataforma líder en debida diligencia, compliance, reportería UAF y gestión de riesgo en Panamá. Proteja su negocio con nuestras soluciones integrales.",
};

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="fixed w-full top-0 z-50 bg-[#0f0f1a]/90 backdrop-blur-md border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <img src="/images/logo-horizontal.png" alt="ZD Legal Services" className="h-10" />
            <nav className="hidden md:flex items-center gap-8">
              <a href="#inicio" className="text-sm text-gray-300 hover:text-gold-400 transition">Inicio</a>
              <a href="#servicios" className="text-sm text-gray-300 hover:text-gold-400 transition">Servicios</a>
              <a href="#nosotros" className="text-sm text-gray-300 hover:text-gold-400 transition">Nosotros</a>
              <a href="#plataforma" className="text-sm text-gray-300 hover:text-gold-400 transition">Plataforma</a>
              <a href="#contacto" className="text-sm text-gray-300 hover:text-gold-400 transition">Contacto</a>
            </nav>
            <div className="flex items-center gap-3">
              <Link href="/login" className="text-sm text-gold-400 hover:text-gold-300 font-medium hidden sm:block">Iniciar Sesión</Link>
              <Link href="/registro" className="bg-gradient-to-r from-gold-500 to-gold-400 text-white px-5 py-2 rounded-lg text-sm font-semibold hover:from-gold-600 hover:to-gold-500 transition">Registrarse</Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero - con imagen de edificios de Panamá */}
      <section id="inicio" className="relative min-h-screen flex items-center">
        {/* Background image - Panama skyline */}
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1565019001609-8b2d35e01ee0?w=1920&q=80')] bg-cover bg-center bg-no-repeat" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0f0f1a]/95 via-[#0f0f1a]/80 to-[#0f0f1a]/60" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-32">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 bg-gold-500/10 border border-gold-500/20 rounded-full px-4 py-1.5 mb-6">
              <span className="w-2 h-2 bg-gold-400 rounded-full animate-pulse" />
              <span className="text-gold-400 text-sm font-medium">Plataforma de Compliance para Panamá</span>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-tight">
              Protección Jurídica y{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-gold-400 to-gold-300">
                Cumplimiento Normativo
              </span>
            </h1>
            <p className="mt-6 text-lg text-gray-300 leading-relaxed max-w-xl">
              Plataforma integral para sujetos obligados no financieros. Gestione la debida
              diligencia, verificación de identidad, screening AML y reportería a la UAF
              desde un solo lugar.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row gap-4">
              <Link href="/registro" className="bg-gradient-to-r from-gold-500 to-gold-400 text-white px-8 py-4 rounded-lg font-semibold text-lg hover:from-gold-600 hover:to-gold-500 transition text-center shadow-lg shadow-gold-500/20">
                Comenzar Gratis
              </Link>
              <Link href="/login" className="border border-white/20 text-white px-8 py-4 rounded-lg font-semibold text-lg hover:bg-white/5 transition text-center">
                Acceder a la Plataforma
              </Link>
            </div>
            <div className="mt-10 flex items-center gap-8 text-sm text-gray-400">
              <div className="flex items-center gap-2"><svg className="w-5 h-5 text-gold-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg> Ley 23/2015</div>
              <div className="flex items-center gap-2"><svg className="w-5 h-5 text-gold-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg> MetaMap KYC</div>
              <div className="flex items-center gap-2"><svg className="w-5 h-5 text-gold-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg> OFAC/PEP</div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Bar */}
      <section className="bg-[#1a1a2e] py-8 border-y border-gold-900/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div><p className="text-3xl font-bold text-gold-400">23+</p><p className="text-sm text-gray-400 mt-1">Listas de Sanciones</p></div>
            <div><p className="text-3xl font-bold text-gold-400">6</p><p className="text-sm text-gray-400 mt-1">Sectores Cubiertos</p></div>
            <div><p className="text-3xl font-bold text-gold-400">3</p><p className="text-sm text-gray-400 mt-1">Tipos de DDC</p></div>
            <div><p className="text-3xl font-bold text-gold-400">100%</p><p className="text-sm text-gray-400 mt-1">Conforme UAF</p></div>
          </div>
        </div>
      </section>

      {/* Servicios */}
      <section id="servicios" className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="text-gold-500 font-semibold text-sm uppercase tracking-wider">Servicios</span>
            <h2 className="mt-2 text-3xl sm:text-4xl font-bold text-gray-900">Soluciones Integrales de Compliance</h2>
            <p className="mt-4 text-lg text-gray-600 max-w-2xl mx-auto">Todo lo que un sujeto obligado necesita para cumplir con la normativa de prevención de blanqueo de capitales</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <ServiceCard icon="shield" title="Debida Diligencia (DDC)" description="DDC Simplificada, Estándar y Reforzada con verificación biométrica y screening automático." />
            <ServiceCard icon="search" title="Screening AML/PEP" description="Verificación contra OFAC, INTERPOL, FBI, ONU, UE y más de 23 listas internacionales." />
            <ServiceCard icon="chart" title="Reportería UAF" description="Genere ROS y ROE conforme a la Ley 23/2015 y el Decreto 363 de Panamá." />
            <ServiceCard icon="grid" title="Matriz de Riesgo" description="Matrices pre-configuradas por sector: inmobiliario, marítimo, zonas francas, casinos." />
            <ServiceCard icon="id" title="Verificación MetaMap" description="Verificación de identidad biométrica, reconocimiento facial y detección de fraude." />
            <ServiceCard icon="building" title="KYB Empresas" description="Debida diligencia para personas jurídicas, beneficiarios finales y estructura accionaria." />
            <ServiceCard icon="doc" title="Gestión Documental" description="Almacene, organice y descargue documentos de compliance en un solo lugar." />
            <ServiceCard icon="pdf" title="Expediente PDF" description="Genere expedientes profesionales en PDF con toda la información del cliente." />
          </div>
        </div>
      </section>

      {/* Plataforma Features */}
      <section id="plataforma" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <span className="text-gold-500 font-semibold text-sm uppercase tracking-wider">Plataforma</span>
              <h2 className="mt-2 text-3xl sm:text-4xl font-bold text-gray-900">Tecnología al servicio del cumplimiento</h2>
              <p className="mt-4 text-lg text-gray-600">Nuestra plataforma SaaS multi-tenant permite a cada SONF gestionar su compliance de manera independiente y segura.</p>
              <div className="mt-8 space-y-4">
                <Feature title="Multi-Tenancy" desc="Cada sujeto obligado tiene su espacio aislado con sus propios datos y usuarios." />
                <Feature title="Roles y Permisos" desc="Admin, Oficial de Cumplimiento, Enlace UAF, Consultor y Auditor con permisos granulares." />
                <Feature title="Planes Flexibles" desc="Básico, Profesional y Enterprise con módulos configurables por el administrador." />
                <Feature title="Seguridad" desc="Autenticación MFA, rate limiting, audit logging, cifrado y headers de seguridad." />
                <Feature title="MetaMap Integrado" desc="Verificación biométrica de documentos con reconocimiento facial y liveness detection." />
              </div>
            </div>
            <div className="relative">
              <div className="bg-[url('https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=800&q=80')] bg-cover bg-center rounded-2xl h-[500px] shadow-2xl" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0f0f1a]/60 to-transparent rounded-2xl" />
              <div className="absolute bottom-6 left-6 right-6 bg-white/90 backdrop-blur rounded-xl p-4 shadow-lg">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                    <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900">Verificación Completada</p>
                    <p className="text-xs text-gray-500">DDC Estándar - Sin coincidencias en listas</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Nosotros */}
      <section id="nosotros" className="py-20 bg-[#0f0f1a] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="text-gold-400 font-semibold text-sm uppercase tracking-wider">Nosotros</span>
            <h2 className="mt-2 text-3xl sm:text-4xl font-bold">ZD Legal Services</h2>
            <p className="mt-4 text-lg text-gray-400 max-w-2xl mx-auto">Firma legalmente constituida en la República de Panamá con más de 20 años de experiencia en servicios legales y compliance</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-[#1a1a2e] rounded-xl p-8 border border-gold-900/20">
              <div className="w-12 h-12 bg-gold-500/10 rounded-lg flex items-center justify-center mb-4">
                <svg className="w-6 h-6 text-gold-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
              </div>
              <h3 className="text-xl font-bold text-white mb-3">Nuestra Misión</h3>
              <p className="text-gray-400 leading-relaxed">Proveer soluciones tecnológicas de compliance que permitan a los sujetos obligados cumplir con la normativa de prevención de blanqueo de capitales de manera eficiente y segura.</p>
            </div>
            <div className="bg-[#1a1a2e] rounded-xl p-8 border border-gold-900/20">
              <div className="w-12 h-12 bg-gold-500/10 rounded-lg flex items-center justify-center mb-4">
                <svg className="w-6 h-6 text-gold-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
              </div>
              <h3 className="text-xl font-bold text-white mb-3">Nuestra Visión</h3>
              <p className="text-gray-400 leading-relaxed">Convertirnos en la plataforma de compliance de referencia en Panamá y Latinoamérica, impulsando la transparencia y el cumplimiento regulatorio en todos los sectores.</p>
            </div>
            <div className="bg-[#1a1a2e] rounded-xl p-8 border border-gold-900/20">
              <div className="w-12 h-12 bg-gold-500/10 rounded-lg flex items-center justify-center mb-4">
                <svg className="w-6 h-6 text-gold-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
              </div>
              <h3 className="text-xl font-bold text-white mb-3">Nuestros Valores</h3>
              <p className="text-gray-400 leading-relaxed">Transparencia, innovación, satisfacción del cliente, competencia sana y un compromiso inquebrantable con la excelencia y el cumplimiento legal.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Normativa */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-2xl font-bold text-gray-900">Normativa Aplicable</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="text-center p-6 bg-gray-50 rounded-xl"><p className="font-bold text-gray-900">Ley 23 de 2015</p><p className="text-sm text-gray-500 mt-1">Prevención de blanqueo de capitales y financiamiento del terrorismo</p></div>
            <div className="text-center p-6 bg-gray-50 rounded-xl"><p className="font-bold text-gray-900">Decreto 363 de 2015</p><p className="text-sm text-gray-500 mt-1">Reglamento de la Ley 23</p></div>
            <div className="text-center p-6 bg-gray-50 rounded-xl"><p className="font-bold text-gray-900">Acuerdo 10-2015 UAF</p><p className="text-sm text-gray-500 mt-1">Lineamientos para sujetos obligados no financieros</p></div>
            <div className="text-center p-6 bg-gray-50 rounded-xl"><p className="font-bold text-gray-900">Recomendaciones GAFI</p><p className="text-sm text-gray-500 mt-1">Estándares internacionales contra el lavado de activos</p></div>
          </div>
        </div>
      </section>

      {/* CTA con edificios */}
      <section className="relative py-24">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1523531294919-4bcd7c65e216?w=1920&q=80')] bg-cover bg-center" />
        <div className="absolute inset-0 bg-[#0f0f1a]/85" />
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-white">Proteja su negocio con ZD Legal Services</h2>
          <p className="mt-4 text-lg text-gold-200">Cumpla con todas las regulaciones de la UAF de Panamá de manera eficiente y segura.</p>
          <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/registro" className="bg-gradient-to-r from-gold-500 to-gold-400 text-white px-8 py-4 rounded-lg font-semibold text-lg hover:from-gold-600 hover:to-gold-500 transition shadow-lg shadow-gold-500/20">Registrar mi SONF</Link>
            <Link href="/login" className="border border-white/20 text-white px-8 py-4 rounded-lg font-semibold text-lg hover:bg-white/5 transition">Iniciar Sesión</Link>
          </div>
        </div>
      </section>

      {/* Contacto */}
      <section id="contacto" className="py-16 bg-[#1a1a2e]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <span className="text-gold-400 font-semibold text-sm uppercase tracking-wider">Contacto</span>
              <h2 className="mt-2 text-3xl font-bold text-white">Hablemos sobre su cumplimiento</h2>
              <p className="mt-4 text-gray-400">Estamos ubicados en el área del Canal de Panamá. Contáctenos para una consulta personalizada.</p>
              <div className="mt-8 space-y-4">
                <a href="tel:+50766880480" className="flex items-center gap-3 text-gray-300 hover:text-gold-400 transition">
                  <svg className="w-5 h-5 text-gold-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                  +507 6688-0480
                </a>
                <a href="mailto:info@zdpanama.com" className="flex items-center gap-3 text-gray-300 hover:text-gold-400 transition">
                  <svg className="w-5 h-5 text-gold-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                  info@zdpanama.com
                </a>
                <div className="flex items-center gap-3 text-gray-300">
                  <svg className="w-5 h-5 text-gold-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                  Área del Canal, Ciudad de Panamá
                </div>
                <div className="flex gap-4 mt-6">
                  <a href="https://www.instagram.com/zdlegalservicespa" target="_blank" rel="noopener noreferrer" className="w-10 h-10 bg-gold-500/10 rounded-lg flex items-center justify-center text-gold-400 hover:bg-gold-500/20 transition">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" /></svg>
                  </a>
                  <a href="https://www.linkedin.com/company/zd-legal-services" target="_blank" rel="noopener noreferrer" className="w-10 h-10 bg-gold-500/10 rounded-lg flex items-center justify-center text-gold-400 hover:bg-gold-500/20 transition">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" /></svg>
                  </a>
                </div>
              </div>
            </div>
            <div className="bg-[#0f0f1a] rounded-2xl p-8 border border-gold-900/20">
              <h3 className="text-xl font-bold text-white mb-6">Solicitar Consulta</h3>
              <form className="space-y-4" action="https://wa.me/50766880480" method="get" target="_blank">
                <input type="text" placeholder="Nombre completo" className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:ring-2 focus:ring-gold-400 outline-none" />
                <input type="email" placeholder="Correo electrónico" className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:ring-2 focus:ring-gold-400 outline-none" />
                <input type="text" placeholder="Empresa" className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:ring-2 focus:ring-gold-400 outline-none" />
                <textarea placeholder="Mensaje" rows={3} className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:ring-2 focus:ring-gold-400 outline-none" />
                <button type="submit" className="w-full bg-gradient-to-r from-gold-500 to-gold-400 text-white py-3 rounded-lg font-semibold hover:from-gold-600 hover:to-gold-500 transition">Enviar Consulta</button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#0f0f1a] py-8 border-t border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center gap-4">
            <img src="/images/logo-horizontal.png" alt="ZD Legal Services" className="h-8" />
            <div className="flex flex-wrap justify-center gap-6">
              <Link href="/terminos" className="text-sm text-gray-400 hover:text-gold-400 transition">Terminos y Condiciones</Link>
              <Link href="/privacidad" className="text-sm text-gray-400 hover:text-gold-400 transition">Politica de Privacidad</Link>
              <Link href="/cookies" className="text-sm text-gray-400 hover:text-gold-400 transition">Politica de Cookies</Link>
            </div>
            <p className="text-sm text-gray-500">&copy; {new Date().getFullYear()} ZD Legal Services. Todos los derechos reservados. Panamá.</p>
          </div>
        </div>
      </footer>

      {/* WhatsApp Floating Button */}
      <a href="https://wa.me/50766880480" target="_blank" rel="noopener noreferrer" className="fixed bottom-6 right-6 w-14 h-14 bg-green-500 rounded-full flex items-center justify-center shadow-lg hover:bg-green-600 transition z-50">
        <svg className="w-7 h-7 text-white" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" /></svg>
      </a>
    </div>
  );
}

function ServiceCard({ icon, title, description }: { icon: string; title: string; description: string }) {
  const icons: Record<string, React.ReactNode> = {
    shield: <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>,
    search: <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>,
    chart: <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>,
    grid: <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>,
    id: <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2" /></svg>,
    building: <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>,
    doc: <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>,
    pdf: <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>,
  };

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-lg hover:border-gold-200 transition group">
      <div className="w-12 h-12 bg-gold-50 rounded-lg flex items-center justify-center text-gold-600 group-hover:bg-gold-500 group-hover:text-white transition mb-4">
        {icons[icon]}
      </div>
      <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
      <p className="text-gray-600 text-sm leading-relaxed">{description}</p>
    </div>
  );
}

function Feature({ title, desc }: { title: string; desc: string }) {
  return (
    <div className="flex gap-3">
      <div className="w-6 h-6 bg-gold-500/10 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
        <svg className="w-4 h-4 text-gold-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
      </div>
      <div>
        <h4 className="font-semibold text-gray-900">{title}</h4>
        <p className="text-sm text-gray-600">{desc}</p>
      </div>
    </div>
  );
}
