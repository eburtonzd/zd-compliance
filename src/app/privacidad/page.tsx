import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Politica de Privacidad | ZD Legal Services",
  description: "Politica de Privacidad de ZD Legal Services conforme a la Ley 81 de 2019 de Panama.",
};

export default function PrivacidadPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="bg-[#0f0f1a] py-16">
        <div className="max-w-4xl mx-auto px-4">
          <Link href="/">
            <img src="/images/logo-horizontal.png" alt="ZD Legal Services" className="h-10 mb-6" />
          </Link>
          <h1 className="text-3xl font-bold text-white">Politica de Privacidad</h1>
          <p className="text-gold-400 mt-2">Ultima actualizacion: 13 de abril de 2026</p>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="prose prose-gray max-w-none">

          <p className="text-gray-700 mb-8">
            La presente Politica de Privacidad describe como ZD Legal Services (en adelante, &quot;ZD Legal&quot;
            o &quot;el Responsable&quot;) recopila, utiliza, almacena, comparte y protege los datos personales de
            los usuarios de su plataforma de compliance, en cumplimiento de la Ley 81 de 26 de marzo de 2019
            sobre Proteccion de Datos Personales de la Republica de Panama y las mejores practicas
            internacionales de proteccion de datos.
          </p>

          {/* 1. Responsable del Tratamiento */}
          <h2 className="text-2xl font-bold text-gray-900 mt-10 mb-4">1. Responsable del Tratamiento</h2>
          <ul className="list-none pl-0 text-gray-700 space-y-2">
            <li><strong>Razon social:</strong> ZD Legal Services</li>
            <li><strong>Domicilio:</strong> Area del Canal, Ciudad de Panama, Republica de Panama</li>
            <li><strong>Correo electronico:</strong>{" "}
              <a href="mailto:info@zdpanama.com" className="text-gold-600 hover:text-gold-700 underline">info@zdpanama.com</a>
            </li>
            <li><strong>Telefono:</strong>{" "}
              <a href="tel:+50766880480" className="text-gold-600 hover:text-gold-700 underline">+507 6688-0480</a>
            </li>
            <li><strong>Sitio web:</strong> zdpanama.com</li>
            <li><strong>Oficial de Proteccion de Datos:</strong> Para consultas relacionadas con la proteccion de datos personales, contactar a{" "}
              <a href="mailto:privacidad@zdpanama.com" className="text-gold-600 hover:text-gold-700 underline">privacidad@zdpanama.com</a>
            </li>
          </ul>

          {/* 2. Datos que Recopilamos */}
          <h2 className="text-2xl font-bold text-gray-900 mt-10 mb-4">2. Datos que Recopilamos</h2>

          <h3 className="text-lg font-semibold text-gray-800 mt-6 mb-3">2.1 Datos de registro del SONF</h3>
          <p className="text-gray-700 mb-2">Al registrar un Sujeto Obligado No Financiero en la plataforma, recopilamos:</p>
          <ul className="list-disc pl-6 text-gray-700 space-y-1">
            <li>Nombre o razon social de la empresa</li>
            <li>Registro Unico de Contribuyente (RUC)</li>
            <li>Correo electronico corporativo</li>
            <li>Numero de telefono</li>
            <li>Direccion de la empresa</li>
            <li>Datos del representante legal (nombre, cedula, cargo)</li>
            <li>Datos de la persona de enlace (nombre, cedula, cargo, email, telefono)</li>
          </ul>

          <h3 className="text-lg font-semibold text-gray-800 mt-6 mb-3">2.2 Datos de clientes del SONF</h3>
          <p className="text-gray-700 mb-2">
            En el marco de los procesos de Debida Diligencia del Cliente (DDC), el SONF ingresa datos de
            sus clientes en la plataforma, que pueden incluir:
          </p>
          <ul className="list-disc pl-6 text-gray-700 space-y-1">
            <li>Nombre completo</li>
            <li>Numero de cedula o documento de identidad</li>
            <li>Nacionalidad</li>
            <li>Direccion de residencia</li>
            <li>Numero de telefono</li>
            <li>Correo electronico</li>
            <li>Fecha de nacimiento</li>
            <li>Sexo</li>
            <li>Lugar de nacimiento</li>
            <li>Ocupacion o profesion</li>
            <li>Origen y fuente de fondos</li>
            <li>Condicion de Persona Expuesta Politicamente (PEP)</li>
          </ul>

          <h3 className="text-lg font-semibold text-gray-800 mt-6 mb-3">2.3 Datos biometricos (via MetaMap)</h3>
          <p className="text-gray-700 mb-2">
            Cuando el SONF utiliza la funcionalidad de verificacion de identidad biometrica, se procesan
            los siguientes datos a traves de MetaMap:
          </p>
          <ul className="list-disc pl-6 text-gray-700 space-y-1">
            <li>Fotografia del documento de identidad (frente y reverso)</li>
            <li>Selfie del usuario</li>
            <li>Datos de reconocimiento facial (score de similitud entre documento y selfie)</li>
          </ul>
          <p className="text-gray-700 mt-2">
            Estos datos biometricos son procesados directamente por MetaMap. ZD Legal unicamente almacena
            los resultados de la verificacion y las referencias al registro de MetaMap, no los datos biometricos crudos.
          </p>

          <h3 className="text-lg font-semibold text-gray-800 mt-6 mb-3">2.4 Datos de screening</h3>
          <ul className="list-disc pl-6 text-gray-700 space-y-1">
            <li>Resultados de verificacion contra listas de sanciones: OFAC (SDN), INTERPOL, FBI, ONU, UE, HM Treasury, SECO, entre otras.</li>
            <li>Estado de coincidencia (match/no match) y detalles de coincidencias encontradas.</li>
            <li>Historial de verificaciones realizadas con marcas de tiempo.</li>
          </ul>

          <h3 className="text-lg font-semibold text-gray-800 mt-6 mb-3">2.5 Datos de dispositivo</h3>
          <ul className="list-disc pl-6 text-gray-700 space-y-1">
            <li>Direccion IP</li>
            <li>Tipo y version del navegador</li>
            <li>Sistema operativo</li>
            <li>Geolocalizacion aproximada (basada en IP)</li>
          </ul>

          <h3 className="text-lg font-semibold text-gray-800 mt-6 mb-3">2.6 Datos de uso</h3>
          <ul className="list-disc pl-6 text-gray-700 space-y-1">
            <li>Paginas visitadas dentro de la plataforma</li>
            <li>Acciones realizadas (creacion, edicion, eliminacion de registros)</li>
            <li>Marcas de tiempo (timestamps) de cada accion</li>
            <li>Registro de acceso (login/logout)</li>
          </ul>

          {/* 3. Base Legal del Tratamiento */}
          <h2 className="text-2xl font-bold text-gray-900 mt-10 mb-4">3. Base Legal del Tratamiento</h2>
          <p className="text-gray-700 mb-4">
            Conforme al Articulo 4 de la Ley 81 de 2019, el tratamiento de datos personales se fundamenta en las siguientes bases legales:
          </p>
          <ul className="list-disc pl-6 text-gray-700 space-y-2">
            <li><strong>Consentimiento:</strong> El usuario otorga su consentimiento al registrarse en la plataforma y aceptar estos terminos. Para datos biometricos, se requiere consentimiento explicito adicional.</li>
            <li><strong>Cumplimiento de obligacion legal:</strong> El tratamiento es necesario para cumplir con las obligaciones establecidas en la Ley 23 de 2015 sobre prevencion de blanqueo de capitales y financiamiento del terrorismo, y sus reglamentos.</li>
            <li><strong>Interes legitimo:</strong> El tratamiento es necesario para los intereses legitimos de ZD Legal en la mejora de sus servicios, seguridad de la plataforma y prevencion de fraude.</li>
            <li><strong>Ejecucion de contrato:</strong> El tratamiento es necesario para la ejecucion del contrato de prestacion de servicios entre ZD Legal y el SONF.</li>
          </ul>

          {/* 4. Finalidad del Tratamiento */}
          <h2 className="text-2xl font-bold text-gray-900 mt-10 mb-4">4. Finalidad del Tratamiento</h2>
          <p className="text-gray-700 mb-4">Los datos personales son tratados con las siguientes finalidades:</p>
          <ul className="list-disc pl-6 text-gray-700 space-y-2">
            <li>Proveer los servicios de compliance contratados por el SONF.</li>
            <li>Realizar procesos de verificacion de identidad de los clientes del SONF.</li>
            <li>Ejecutar screening AML/PEP contra listas de sanciones internacionales.</li>
            <li>Generar reportes regulatorios para la Unidad de Analisis Financiero (UAF) de Panama.</li>
            <li>Gestionar la evaluacion y clasificacion de riesgo de clientes.</li>
            <li>Facilitar el cumplimiento de las obligaciones regulatorias del SONF conforme a la Ley 23 de 2015.</li>
            <li>Mantener registros de auditoria para fines de supervision y cumplimiento.</li>
            <li>Comunicar actualizaciones del servicio, cambios normativos relevantes y notificaciones de la plataforma.</li>
          </ul>

          {/* 5. Consentimiento */}
          <h2 className="text-2xl font-bold text-gray-900 mt-10 mb-4">5. Consentimiento</h2>
          <p className="text-gray-700 mb-4">
            El consentimiento para el tratamiento de datos personales se obtiene de la siguiente manera:
          </p>
          <ul className="list-disc pl-6 text-gray-700 space-y-2">
            <li><strong>Datos generales:</strong> El consentimiento se otorga al momento del registro en la plataforma, mediante la aceptacion expresa de los Terminos y Condiciones y la presente Politica de Privacidad.</li>
            <li><strong>Datos biometricos:</strong> Se requiere un consentimiento explicito, libre, informado e inequivoco antes de iniciar cualquier proceso de verificacion biometrica a traves de MetaMap. Este consentimiento es solicitado al usuario final por el SONF previo a la captura de datos biometricos.</li>
          </ul>
          <p className="text-gray-700 mt-4">
            El titular de los datos puede revocar su consentimiento en cualquier momento contactando al
            Responsable del Tratamiento a traves de{" "}
            <a href="mailto:privacidad@zdpanama.com" className="text-gold-600 hover:text-gold-700 underline">privacidad@zdpanama.com</a>.
            La revocacion del consentimiento no afecta la licitud del tratamiento basado en el consentimiento
            previo a su revocacion. Debe considerarse que ciertos datos no pueden ser eliminados cuando
            exista una obligacion legal de conservacion conforme a la Ley 23 de 2015.
          </p>

          {/* 6. Transferencia Internacional de Datos */}
          <h2 className="text-2xl font-bold text-gray-900 mt-10 mb-4">6. Transferencia Internacional de Datos</h2>
          <p className="text-gray-700 mb-4">
            En el marco de la prestacion de los Servicios, los datos personales pueden ser transferidos
            a los siguientes proveedores ubicados fuera de la Republica de Panama:
          </p>
          <ul className="list-disc pl-6 text-gray-700 space-y-2">
            <li><strong>MetaMap:</strong> Proveedor de verificacion de identidad biometrica. Servidores ubicados en los Estados Unidos de America. Finalidad: procesamiento de verificacion de identidad y reconocimiento facial.</li>
            <li><strong>Resend:</strong> Proveedor de envio de correos electronicos transaccionales. Servidores ubicados en los Estados Unidos de America. Finalidad: envio de notificaciones, codigos de verificacion y comunicaciones de la plataforma.</li>
            <li><strong>Proveedores de hosting:</strong> Infraestructura de servidores para el alojamiento de la plataforma y almacenamiento de datos.</li>
          </ul>
          <p className="text-gray-700 mt-4">
            Para garantizar la proteccion adecuada de los datos transferidos internacionalmente, ZD Legal ha
            implementado las siguientes garantias: contratos de procesamiento de datos con cada proveedor,
            verificacion de que los proveedores cumplen con medidas de seguridad equivalentes a las exigidas
            por la legislacion panamena, y evaluaciones periodicas del cumplimiento de dichas medidas.
          </p>

          {/* 7. Comparticion de Datos */}
          <h2 className="text-2xl font-bold text-gray-900 mt-10 mb-4">7. Comparticion de Datos</h2>
          <p className="text-gray-700 mb-4">
            ZD Legal no vende, alquila ni comercializa datos personales. Los datos pueden ser compartidos en los siguientes supuestos:
          </p>
          <ul className="list-disc pl-6 text-gray-700 space-y-2">
            <li><strong>MetaMap:</strong> Para fines exclusivos de verificacion de identidad biometrica, conforme a lo solicitado por el SONF.</li>
            <li><strong>Resend:</strong> Para el envio de correos electronicos transaccionales (codigos de verificacion, notificaciones de la plataforma).</li>
            <li><strong>Autoridades competentes:</strong> Cuando sea requerido por orden judicial, requerimiento de la Unidad de Analisis Financiero (UAF) u otra autoridad competente conforme a la legislacion vigente.</li>
            <li><strong>Dentro del mismo Tenant:</strong> Los usuarios del SONF con los permisos adecuados pueden acceder a los datos de clientes del SONF dentro de su Tenant.</li>
          </ul>
          <p className="text-gray-700 mt-4">
            En ningun caso se comparten datos entre Tenants de diferentes SONF.
          </p>

          {/* 8. Retencion de Datos */}
          <h2 className="text-2xl font-bold text-gray-900 mt-10 mb-4">8. Retencion de Datos</h2>
          <p className="text-gray-700 mb-4">Los periodos de retencion de datos son los siguientes:</p>
          <ul className="list-disc pl-6 text-gray-700 space-y-2">
            <li><strong>Datos de compliance (DDC, screening, reportes):</strong> Minimo cinco (5) anos contados a partir de la finalizacion de la relacion con el cliente del SONF, conforme al Articulo 54 de la Ley 23 de 2015.</li>
            <li><strong>Datos de cuenta del SONF:</strong> Durante la vigencia de la suscripcion mas un (1) ano adicional posterior a la terminacion.</li>
            <li><strong>Datos biometricos:</strong> Segun la politica de retencion de MetaMap como encargado del tratamiento de datos biometricos.</li>
            <li><strong>Logs de auditoria:</strong> Cinco (5) anos, conforme a los requerimientos de la normativa de prevencion de blanqueo de capitales.</li>
          </ul>
          <p className="text-gray-700 mt-4">
            Transcurridos los periodos de retencion aplicables, los datos seran eliminados de forma segura
            e irreversible, salvo que exista una obligacion legal que requiera su conservacion por un periodo mayor.
          </p>

          {/* 9. Derechos del Titular */}
          <h2 className="text-2xl font-bold text-gray-900 mt-10 mb-4">9. Derechos del Titular de los Datos</h2>
          <p className="text-gray-700 mb-4">
            Conforme a los Articulos 17 al 22 de la Ley 81 de 2019, el titular de los datos personales
            tiene los siguientes derechos:
          </p>
          <ul className="list-disc pl-6 text-gray-700 space-y-2">
            <li><strong>Derecho de acceso:</strong> Solicitar informacion sobre los datos personales que ZD Legal mantiene sobre el titular, las finalidades del tratamiento y los destinatarios de los datos.</li>
            <li><strong>Derecho de rectificacion:</strong> Solicitar la correccion de datos personales inexactos o incompletos.</li>
            <li><strong>Derecho de cancelacion/eliminacion:</strong> Solicitar la eliminacion de datos personales cuando ya no sean necesarios para los fines para los cuales fueron recopilados. Este derecho esta sujeto a limitaciones cuando exista una obligacion legal de conservacion, particularmente conforme a la Ley 23 de 2015.</li>
            <li><strong>Derecho de oposicion:</strong> Oponerse al tratamiento de sus datos personales por motivos legitimos, salvo cuando el tratamiento sea necesario para el cumplimiento de una obligacion legal.</li>
            <li><strong>Derecho de portabilidad:</strong> Solicitar la entrega de sus datos personales en un formato estructurado, de uso comun y lectura mecanica.</li>
          </ul>
          <p className="text-gray-700 mt-4 mb-2">Para ejercer cualquiera de estos derechos:</p>
          <ul className="list-disc pl-6 text-gray-700 space-y-2">
            <li>Enviar solicitud escrita a{" "}
              <a href="mailto:privacidad@zdpanama.com" className="text-gold-600 hover:text-gold-700 underline">privacidad@zdpanama.com</a>,
              indicando el derecho que desea ejercer y proporcionando identificacion suficiente.</li>
            <li>ZD Legal respondera a la solicitud dentro de un plazo de diez (10) dias habiles contados a partir de la recepcion de la solicitud completa.</li>
            <li>En caso de que la solicitud sea compleja o el volumen de datos sea significativo, el plazo podra extenderse hasta veinte (20) dias habiles adicionales, previa notificacion al titular.</li>
          </ul>

          {/* 10. Seguridad de los Datos */}
          <h2 className="text-2xl font-bold text-gray-900 mt-10 mb-4">10. Seguridad de los Datos</h2>
          <p className="text-gray-700 mb-4">
            ZD Legal implementa medidas tecnicas y organizativas apropiadas para proteger los datos
            personales contra el acceso no autorizado, la alteracion, divulgacion o destruccion. Estas medidas incluyen:
          </p>
          <ul className="list-disc pl-6 text-gray-700 space-y-2">
            <li><strong>Cifrado en transito:</strong> Todas las comunicaciones entre el navegador del usuario y los servidores de la plataforma estan protegidas mediante cifrado TLS/SSL.</li>
            <li><strong>Control de acceso basado en roles (RBAC):</strong> Sistema de permisos granulares que limita el acceso a los datos segun el rol del usuario dentro del Tenant.</li>
            <li><strong>Autenticacion multi-factor (MFA):</strong> Verificacion adicional mediante codigo OTP enviado por correo electronico para reforzar la seguridad del acceso.</li>
            <li><strong>Audit logging:</strong> Registro completo de todas las acciones realizadas en la plataforma, incluyendo accesos, modificaciones y consultas, con marcas de tiempo e identificacion del usuario.</li>
            <li><strong>Rate limiting:</strong> Mecanismos de proteccion contra ataques de fuerza bruta y abuso del sistema.</li>
            <li><strong>Headers de seguridad:</strong> Implementacion de cabeceras HTTP de seguridad para proteger contra ataques comunes (XSS, clickjacking, MIME sniffing).</li>
            <li><strong>Copias de seguridad:</strong> Respaldos periodicos de los datos para garantizar la recuperacion en caso de incidentes.</li>
          </ul>

          {/* 11. Cookies y Tecnologias */}
          <h2 className="text-2xl font-bold text-gray-900 mt-10 mb-4">11. Cookies y Tecnologias de Seguimiento</h2>
          <p className="text-gray-700 mb-4">
            La Plataforma utiliza las siguientes tecnologias de almacenamiento local:
          </p>
          <ul className="list-disc pl-6 text-gray-700 space-y-2">
            <li><strong>Cookies de sesion (NextAuth):</strong> Necesarias para mantener la sesion del usuario autenticado. Se eliminan al cerrar el navegador o al expirar la sesion.</li>
            <li><strong>Cookies de preferencia:</strong> Almacenan las preferencias del usuario, como el tema de visualizacion (claro/oscuro).</li>
            <li><strong>localStorage:</strong> Se utiliza para almacenar preferencias de la interfaz del usuario, como el estado del menu lateral y la configuracion del tema.</li>
          </ul>
          <p className="text-gray-700 mt-4">
            ZD Legal no utiliza cookies de seguimiento de terceros, cookies de publicidad ni herramientas
            de analitica de terceros que realicen perfilado de usuarios.
          </p>
          <p className="text-gray-700 mt-2">
            Para mayor informacion, consulte nuestra{" "}
            <Link href="/cookies" className="text-gold-600 hover:text-gold-700 underline">Politica de Cookies</Link>.
          </p>

          {/* 12. Datos de Menores */}
          <h2 className="text-2xl font-bold text-gray-900 mt-10 mb-4">12. Datos de Menores</h2>
          <p className="text-gray-700 mb-4">
            La Plataforma no esta dirigida a menores de dieciocho (18) anos de edad y ZD Legal no
            recopila intencionalmente datos personales de menores. Si ZD Legal tiene conocimiento de
            que se han recopilado datos de un menor de edad sin el consentimiento verificable de su
            representante legal, procedera a eliminar dichos datos de forma inmediata.
          </p>

          {/* 13. Cambios a esta Politica */}
          <h2 className="text-2xl font-bold text-gray-900 mt-10 mb-4">13. Cambios a esta Politica</h2>
          <p className="text-gray-700 mb-4">
            ZD Legal se reserva el derecho de modificar la presente Politica de Privacidad en cualquier momento.
            Las modificaciones seran notificadas a los usuarios con al menos quince (15) dias de
            anticipacion a traves de:
          </p>
          <ul className="list-disc pl-6 text-gray-700 space-y-2">
            <li>Correo electronico dirigido al administrador del Tenant.</li>
            <li>Notificacion dentro de la Plataforma.</li>
          </ul>
          <p className="text-gray-700 mt-4">
            La fecha de &quot;ultima actualizacion&quot; al inicio de este documento reflejara siempre la version vigente de la politica.
          </p>

          {/* 14. Contacto y Quejas */}
          <h2 className="text-2xl font-bold text-gray-900 mt-10 mb-4">14. Contacto y Quejas</h2>
          <p className="text-gray-700 mb-4">
            Para consultas, solicitudes o quejas relacionadas con el tratamiento de sus datos personales, puede contactarnos a traves de:
          </p>
          <ul className="list-none pl-0 text-gray-700 space-y-2">
            <li><strong>Correo electronico:</strong>{" "}
              <a href="mailto:info@zdpanama.com" className="text-gold-600 hover:text-gold-700 underline">info@zdpanama.com</a>
            </li>
            <li><strong>Proteccion de datos:</strong>{" "}
              <a href="mailto:privacidad@zdpanama.com" className="text-gold-600 hover:text-gold-700 underline">privacidad@zdpanama.com</a>
            </li>
            <li><strong>Telefono:</strong>{" "}
              <a href="tel:+50766880480" className="text-gold-600 hover:text-gold-700 underline">+507 6688-0480</a>
            </li>
          </ul>
          <p className="text-gray-700 mt-4">
            Si considera que el tratamiento de sus datos personales no cumple con la normativa vigente,
            tiene derecho a presentar una queja ante la Autoridad Nacional de Transparencia y Acceso a
            la Informacion (ANTAI) de la Republica de Panama.
          </p>

          {/* 15. Fecha de Vigencia */}
          <h2 className="text-2xl font-bold text-gray-900 mt-10 mb-4">15. Fecha de Vigencia</h2>
          <p className="text-gray-700 mb-4">
            La presente Politica de Privacidad entra en vigencia a partir del 13 de abril de 2026 y
            permanecera vigente hasta su modificacion conforme al procedimiento establecido en la Seccion 13.
          </p>

        </div>
      </div>

      {/* Footer */}
      <div className="bg-[#0f0f1a] py-8 border-t border-white/5">
        <div className="max-w-4xl mx-auto px-4">
          <div className="flex flex-wrap justify-center gap-6 mb-4">
            <Link href="/" className="text-sm text-gray-400 hover:text-gold-400 transition">Inicio</Link>
            <Link href="/terminos" className="text-sm text-gray-400 hover:text-gold-400 transition">Terminos y Condiciones</Link>
            <Link href="/privacidad" className="text-sm text-gold-400 font-medium">Politica de Privacidad</Link>
            <Link href="/cookies" className="text-sm text-gray-400 hover:text-gold-400 transition">Politica de Cookies</Link>
          </div>
          <p className="text-center text-sm text-gray-500">&copy; {new Date().getFullYear()} ZD Legal Services. Todos los derechos reservados. Panama.</p>
        </div>
      </div>
    </div>
  );
}
