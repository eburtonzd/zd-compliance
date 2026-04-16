import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terminos y Condiciones | ZD Legal Services",
  description: "Terminos y Condiciones de uso de la plataforma ZD Legal Services en Panama.",
};

export default function TerminosPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="bg-[#0f0f1a] py-16">
        <div className="max-w-4xl mx-auto px-4">
          <Link href="/">
            <img src="/images/logo-horizontal.png" alt="ZD Legal Services" className="h-10 mb-6" />
          </Link>
          <h1 className="text-3xl font-bold text-white">Terminos y Condiciones</h1>
          <p className="text-gold-400 mt-2">Ultima actualizacion: 13 de abril de 2026</p>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="prose prose-gray max-w-none">

          <p className="text-gray-700 mb-8">
            Los presentes Terminos y Condiciones regulan el acceso y uso de la plataforma de compliance
            ofrecida por ZD Legal Services (en adelante, &quot;ZD Legal&quot; o &quot;la Empresa&quot;),
            sociedad legalmente constituida en la Republica de Panama, con domicilio en el Area del Canal,
            Ciudad de Panama, accesible a traves del dominio zdpanama.com (en adelante, &quot;la Plataforma&quot;).
          </p>

          {/* 1. Definiciones */}
          <h2 className="text-2xl font-bold text-gray-900 mt-10 mb-4">1. Definiciones</h2>
          <p className="text-gray-700 mb-2">Para los efectos de los presentes Terminos y Condiciones, se entenderan las siguientes definiciones:</p>
          <ul className="list-disc pl-6 text-gray-700 space-y-2">
            <li><strong>Plataforma:</strong> La aplicacion web SaaS de compliance desarrollada y operada por ZD Legal Services, accesible en zdpanama.com.</li>
            <li><strong>SONF:</strong> Sujeto Obligado No Financiero, conforme a la definicion establecida en la Ley 23 de 2015 de la Republica de Panama y sus reglamentos.</li>
            <li><strong>Usuario:</strong> Toda persona fisica que accede a la Plataforma mediante credenciales de autenticacion proporcionadas por un SONF registrado.</li>
            <li><strong>Tenant:</strong> El espacio aislado y dedicado dentro de la Plataforma asignado a cada SONF registrado, que contiene sus datos, configuraciones y usuarios.</li>
            <li><strong>Servicios:</strong> El conjunto de funcionalidades de compliance ofrecidas a traves de la Plataforma, incluyendo pero no limitado a DDC, screening, reporteria y gestion documental.</li>
            <li><strong>Datos Personales:</strong> Cualquier informacion relativa a una persona fisica identificada o identificable, conforme a la Ley 81 de 2019.</li>
            <li><strong>DDC (Debida Diligencia del Cliente):</strong> Los procesos de verificacion de identidad y evaluacion de riesgo del cliente en sus modalidades simplificada, estandar y reforzada.</li>
            <li><strong>MetaMap:</strong> Proveedor tercero de servicios de verificacion de identidad biometrica integrado en la Plataforma.</li>
          </ul>

          {/* 2. Aceptacion */}
          <h2 className="text-2xl font-bold text-gray-900 mt-10 mb-4">2. Aceptacion de los Terminos</h2>
          <p className="text-gray-700 mb-4">
            Al registrarse, acceder o utilizar la Plataforma de cualquier manera, el SONF y sus Usuarios
            aceptan de forma integra y sin reservas los presentes Terminos y Condiciones. Si no esta de
            acuerdo con alguna de las disposiciones aqui contenidas, debera abstenerse de utilizar la Plataforma.
          </p>
          <p className="text-gray-700 mb-4">
            La aceptacion de estos Terminos constituye un acuerdo legalmente vinculante entre el SONF y
            ZD Legal Services. El uso continuado de la Plataforma despues de cualquier modificacion a estos
            Terminos se considerara como aceptacion de dichas modificaciones.
          </p>

          {/* 3. Descripcion del Servicio */}
          <h2 className="text-2xl font-bold text-gray-900 mt-10 mb-4">3. Descripcion del Servicio</h2>
          <p className="text-gray-700 mb-4">
            ZD Legal Services ofrece una plataforma SaaS (Software como Servicio) de compliance disenada
            especificamente para sujetos obligados no financieros en la Republica de Panama. La Plataforma
            proporciona las siguientes funcionalidades:
          </p>
          <ul className="list-disc pl-6 text-gray-700 space-y-2">
            <li><strong>Debida Diligencia del Cliente (DDC):</strong> Procesos de DDC Simplificada, DDC Estandar y DDC Reforzada conforme a la normativa vigente.</li>
            <li><strong>Verificacion de Identidad:</strong> Integracion con MetaMap para verificacion biometrica de documentos de identidad, reconocimiento facial y deteccion de vida (liveness detection).</li>
            <li><strong>Screening AML/PEP/OFAC:</strong> Verificacion automatica contra listas de sanciones internacionales incluyendo OFAC, INTERPOL, FBI, ONU, UE y otras listas relevantes.</li>
            <li><strong>Reporteria UAF:</strong> Generacion de Reportes de Operaciones Sospechosas (ROS) y Reportes de Operaciones en Efectivo (ROE) conforme a los requerimientos de la Unidad de Analisis Financiero de Panama.</li>
            <li><strong>Matriz de Riesgo:</strong> Herramienta de evaluacion y clasificacion de riesgo con matrices pre-configuradas por sector.</li>
            <li><strong>Gestion Documental:</strong> Almacenamiento, organizacion y gestion de documentos de compliance asociados a cada cliente.</li>
            <li><strong>Monitoreo Continuo:</strong> Seguimiento y actualizacion periodica del perfil de riesgo de los clientes del SONF.</li>
          </ul>
          <p className="text-gray-700 mt-4">
            Las funcionalidades disponibles pueden variar segun el plan contratado por el SONF.
          </p>

          {/* 4. Registro y Cuenta */}
          <h2 className="text-2xl font-bold text-gray-900 mt-10 mb-4">4. Registro y Cuenta</h2>
          <p className="text-gray-700 mb-4">
            Para utilizar la Plataforma, el SONF debera completar el proceso de registro proporcionando
            informacion veraz, completa y actualizada. El registro esta disponible exclusivamente para
            sujetos obligados no financieros debidamente constituidos en la Republica de Panama.
          </p>
          <ul className="list-disc pl-6 text-gray-700 space-y-2">
            <li>El SONF es responsable de la veracidad y exactitud de los datos proporcionados durante el registro, incluyendo razon social, RUC, datos del representante legal y persona de enlace.</li>
            <li>El SONF es responsable de mantener la confidencialidad de las credenciales de acceso de todos sus Usuarios.</li>
            <li>Cada Tenant puede tener multiples Usuarios con diferentes roles (Administrador, Oficial de Cumplimiento, Enlace UAF, Consultor, Auditor), cada uno con permisos especificos.</li>
            <li>El SONF debera notificar a ZD Legal de forma inmediata cualquier uso no autorizado de sus cuentas o cualquier vulneracion de seguridad.</li>
            <li>ZD Legal se reserva el derecho de rechazar o revocar registros que no cumplan con los requisitos establecidos o que contengan informacion falsa.</li>
          </ul>

          {/* 5. Planes y Facturacion */}
          <h2 className="text-2xl font-bold text-gray-900 mt-10 mb-4">5. Planes y Facturacion</h2>
          <p className="text-gray-700 mb-4">
            ZD Legal ofrece los siguientes planes de suscripcion:
          </p>
          <ul className="list-disc pl-6 text-gray-700 space-y-2">
            <li><strong>Plan Basico:</strong> Funcionalidades esenciales de DDC y screening para SONF con volumen limitado de clientes.</li>
            <li><strong>Plan Profesional:</strong> Funcionalidades avanzadas incluyendo reporteria UAF, matriz de riesgo y verificacion MetaMap.</li>
            <li><strong>Plan Enterprise:</strong> Acceso completo a todas las funcionalidades, soporte prioritario, integraciones personalizadas y capacitacion.</li>
          </ul>
          <p className="text-gray-700 mt-4 mb-2">Condiciones de facturacion:</p>
          <ul className="list-disc pl-6 text-gray-700 space-y-2">
            <li>Los precios se expresan en dolares de los Estados Unidos de America (USD).</li>
            <li>El ciclo de facturacion es mensual, con cobro anticipado al inicio de cada periodo.</li>
            <li>Los upgrades de plan se aplican de forma inmediata con el cobro prorrateado correspondiente.</li>
            <li>Los downgrades de plan se aplican al inicio del siguiente ciclo de facturacion.</li>
            <li>Los metodos de pago aceptados seran los indicados en la Plataforma al momento del registro.</li>
            <li>Los precios no incluyen el Impuesto de Transferencia de Bienes Muebles y Servicios (ITBMS) u otros impuestos aplicables, los cuales seran responsabilidad del SONF.</li>
          </ul>

          {/* 6. Uso Aceptable */}
          <h2 className="text-2xl font-bold text-gray-900 mt-10 mb-4">6. Uso Aceptable</h2>
          <p className="text-gray-700 mb-4">
            El SONF y sus Usuarios se comprometen a utilizar la Plataforma de manera licita y conforme a estos Terminos. Queda estrictamente prohibido:
          </p>
          <ul className="list-disc pl-6 text-gray-700 space-y-2">
            <li>Utilizar la Plataforma para fines ilegales o contrarios a la normativa vigente.</li>
            <li>Compartir credenciales de acceso con terceros no autorizados o con personas fuera de la organizacion del SONF.</li>
            <li>Manipular, falsificar o alterar datos de clientes, resultados de screening o reportes de compliance.</li>
            <li>Evadir, desactivar o interferir con los controles de seguridad de la Plataforma.</li>
            <li>Utilizar la Plataforma como herramienta para facilitar el blanqueo de capitales, financiamiento del terrorismo o cualquier actividad ilicita.</li>
            <li>Realizar ingenieria inversa, descompilar o intentar extraer el codigo fuente de la Plataforma.</li>
            <li>Utilizar bots, scripts automatizados o mecanismos similares para acceder a la Plataforma sin autorizacion previa.</li>
            <li>Sobrecargar intencionalmente los servidores o infraestructura de la Plataforma.</li>
          </ul>
          <p className="text-gray-700 mt-4">
            ZD Legal se reserva el derecho de suspender o terminar el acceso del SONF en caso de
            detectar uso indebido de la Plataforma, sin perjuicio de las acciones legales que correspondan.
          </p>

          {/* 7. Datos y Privacidad */}
          <h2 className="text-2xl font-bold text-gray-900 mt-10 mb-4">7. Datos y Privacidad</h2>
          <p className="text-gray-700 mb-4">
            El tratamiento de datos personales se rige por nuestra{" "}
            <Link href="/privacidad" className="text-gold-600 hover:text-gold-700 underline">Politica de Privacidad</Link>,
            la cual forma parte integral de estos Terminos y Condiciones.
          </p>
          <p className="text-gray-700 mb-4">
            ZD Legal cumple con la Ley 81 de 26 de marzo de 2019 sobre Proteccion de Datos Personales
            de la Republica de Panama y aplica las mejores practicas internacionales en materia de
            proteccion de datos.
          </p>
          <p className="text-gray-700 mb-4">
            En lo relativo al tratamiento de datos biometricos, estos son procesados exclusivamente a
            traves de MetaMap como proveedor autorizado de verificacion de identidad, conforme se
            detalla en la Seccion 8 de estos Terminos.
          </p>

          {/* 8. Verificacion de Identidad (MetaMap) */}
          <h2 className="text-2xl font-bold text-gray-900 mt-10 mb-4">8. Verificacion de Identidad (MetaMap)</h2>
          <p className="text-gray-700 mb-4">
            La Plataforma integra los servicios de MetaMap como proveedor tercero para la verificacion
            de identidad biometrica. Al utilizar esta funcionalidad, el SONF y sus Usuarios reconocen y aceptan que:
          </p>
          <ul className="list-disc pl-6 text-gray-700 space-y-2">
            <li>MetaMap es un proveedor independiente de servicios de verificacion de identidad. ZD Legal no es responsable de las politicas, practicas o decisiones de MetaMap.</li>
            <li>Los datos biometricos (fotografia del documento de identidad, selfie, datos de reconocimiento facial) son procesados directamente por MetaMap en sus servidores.</li>
            <li>Es responsabilidad del SONF obtener el consentimiento explicito e informado del usuario final antes de iniciar cualquier proceso de verificacion biometrica a traves de MetaMap.</li>
            <li>ZD Legal no almacena datos biometricos crudos. La Plataforma unicamente almacena los resultados de la verificacion (score de similitud, estado de verificacion) y las referencias a los registros de MetaMap.</li>
            <li>El tratamiento de datos biometricos por parte de MetaMap se rige por sus propios terminos de servicio y politica de privacidad.</li>
          </ul>

          {/* 9. Propiedad Intelectual */}
          <h2 className="text-2xl font-bold text-gray-900 mt-10 mb-4">9. Propiedad Intelectual</h2>
          <p className="text-gray-700 mb-4">
            Todos los derechos de propiedad intelectual sobre la Plataforma, incluyendo pero no limitado
            al software, codigo fuente, diseno, interfaz de usuario, logotipos, marcas, nombre comercial
            &quot;ZD Legal Services&quot; y cualquier contenido original, son propiedad exclusiva de ZD Legal Services.
          </p>
          <p className="text-gray-700 mb-4">
            El registro y uso de la Plataforma otorga al SONF una licencia de uso no exclusiva,
            intransferible, revocable y limitada al territorio de la Republica de Panama, vigente
            unicamente durante el periodo de suscripcion activa. Esta licencia no incluye el derecho
            a sublicenciar, modificar, reproducir o distribuir la Plataforma o cualquier parte de ella.
          </p>
          <p className="text-gray-700 mb-4">
            Los datos ingresados por el SONF en la Plataforma permanecen en propiedad del SONF.
            ZD Legal no adquiere ningun derecho de propiedad sobre dichos datos.
          </p>

          {/* 10. Confidencialidad */}
          <h2 className="text-2xl font-bold text-gray-900 mt-10 mb-4">10. Confidencialidad</h2>
          <p className="text-gray-700 mb-4">
            ZD Legal reconoce que los datos del SONF y de sus clientes son de caracter confidencial.
            En virtud de ello, ZD Legal se compromete a:
          </p>
          <ul className="list-disc pl-6 text-gray-700 space-y-2">
            <li>No divulgar, compartir ni transferir los datos del SONF a terceros, salvo en los casos expresamente autorizados por estos Terminos o por requerimiento de autoridad competente.</li>
            <li>Mantener un estricto aislamiento de datos entre Tenants, garantizando que los datos de un SONF no sean accesibles por otro SONF.</li>
            <li>Implementar medidas tecnicas y organizativas adecuadas para proteger la confidencialidad de la informacion.</li>
            <li>Limitar el acceso a los datos del SONF exclusivamente al personal de ZD Legal que requiera dicho acceso para la prestacion de los Servicios.</li>
          </ul>
          <p className="text-gray-700 mt-4">
            Esta obligacion de confidencialidad sobrevive a la terminacion de la relacion contractual por un periodo de cinco (5) anos.
          </p>

          {/* 11. Disponibilidad y Soporte */}
          <h2 className="text-2xl font-bold text-gray-900 mt-10 mb-4">11. Disponibilidad y Soporte</h2>
          <p className="text-gray-700 mb-4">
            ZD Legal tiene como objetivo mantener una disponibilidad de la Plataforma del 99.5%
            (noventa y nueve punto cinco por ciento) medida mensualmente, excluyendo periodos de
            mantenimiento programado.
          </p>
          <ul className="list-disc pl-6 text-gray-700 space-y-2">
            <li>El mantenimiento programado se realizara, en la medida de lo posible, fuera del horario laboral habitual de Panama y sera notificado con al menos 24 horas de anticipacion.</li>
            <li>El soporte tecnico se ofrece a traves de correo electronico (info@zdpanama.com) y WhatsApp (+507 6688-0480).</li>
            <li>Los tiempos de respuesta varian segun el plan contratado: Plan Basico (48 horas habiles), Plan Profesional (24 horas habiles), Plan Enterprise (8 horas habiles).</li>
            <li>ZD Legal no garantiza la disponibilidad ininterrumpida de la Plataforma y no sera responsable por interrupciones causadas por fuerza mayor, fallos de terceros proveedores o circunstancias fuera de su control razonable.</li>
          </ul>

          {/* 12. Limitacion de Responsabilidad */}
          <h2 className="text-2xl font-bold text-gray-900 mt-10 mb-4">12. Limitacion de Responsabilidad</h2>
          <p className="text-gray-700 mb-4">
            El SONF reconoce y acepta que:
          </p>
          <ul className="list-disc pl-6 text-gray-700 space-y-2">
            <li>ZD Legal no garantiza la exactitud, completitud o actualidad de los resultados de screening contra listas de sanciones, los cuales dependen de fuentes de datos de terceros.</li>
            <li>La Plataforma es una herramienta de apoyo al cumplimiento normativo y no sustituye la asesoria legal profesional ni el criterio del Oficial de Cumplimiento del SONF.</li>
            <li>ZD Legal no sera responsable por decisiones comerciales o regulatorias que el SONF adopte basandose en la informacion proporcionada por la Plataforma.</li>
            <li>En ningun caso la responsabilidad total acumulada de ZD Legal frente al SONF excedera el monto total pagado por el SONF durante los doce (12) meses inmediatamente anteriores al evento que origino la reclamacion.</li>
            <li>ZD Legal no sera responsable por danos indirectos, incidentales, especiales, consecuentes o punitivos, incluyendo pero no limitado a perdida de beneficios, perdida de datos, interrupcion del negocio o dano reputacional.</li>
          </ul>

          {/* 13. Cancelacion y Terminacion */}
          <h2 className="text-2xl font-bold text-gray-900 mt-10 mb-4">13. Cancelacion y Terminacion</h2>
          <p className="text-gray-700 mb-4">La relacion contractual puede terminarse en los siguientes supuestos:</p>
          <ul className="list-disc pl-6 text-gray-700 space-y-2">
            <li><strong>Cancelacion por el SONF:</strong> El SONF puede cancelar su suscripcion en cualquier momento a traves de la Plataforma o mediante notificacion escrita a info@zdpanama.com. La cancelacion sera efectiva al finalizar el ciclo de facturacion vigente.</li>
            <li><strong>Terminacion por ZD Legal:</strong> ZD Legal podra terminar la relacion contractual en caso de incumplimiento de estos Terminos por parte del SONF, previa notificacion escrita con treinta (30) dias de anticipacion. En casos de incumplimiento grave, la terminacion podra ser inmediata.</li>
          </ul>
          <p className="text-gray-700 mt-4 mb-2">Efectos de la terminacion:</p>
          <ul className="list-disc pl-6 text-gray-700 space-y-2">
            <li>Los datos del SONF estaran disponibles para descarga durante un periodo de treinta (30) dias calendario contados a partir de la fecha efectiva de terminacion.</li>
            <li>Transcurrido dicho plazo, ZD Legal procedera a la eliminacion permanente de todos los datos del SONF, salvo aquellos que deban conservarse por obligacion legal.</li>
            <li>No habra reembolso por el periodo no utilizado del ciclo de facturacion vigente al momento de la cancelacion.</li>
          </ul>

          {/* 14. Indemnizacion */}
          <h2 className="text-2xl font-bold text-gray-900 mt-10 mb-4">14. Indemnizacion</h2>
          <p className="text-gray-700 mb-4">
            El SONF se compromete a indemnizar, defender y mantener indemne a ZD Legal Services, sus
            directores, empleados, agentes y representantes, frente a cualquier reclamacion, demanda,
            dano, perdida, costo o gasto (incluyendo honorarios razonables de abogados) que surja o
            este relacionado con:
          </p>
          <ul className="list-disc pl-6 text-gray-700 space-y-2">
            <li>El uso indebido de la Plataforma por parte del SONF o sus Usuarios.</li>
            <li>La violacion de estos Terminos y Condiciones.</li>
            <li>La infraccion de derechos de terceros por parte del SONF.</li>
            <li>El incumplimiento de la normativa aplicable por parte del SONF en su gestion de compliance.</li>
          </ul>

          {/* 15. Modificaciones */}
          <h2 className="text-2xl font-bold text-gray-900 mt-10 mb-4">15. Modificaciones</h2>
          <p className="text-gray-700 mb-4">
            ZD Legal se reserva el derecho de modificar los presentes Terminos y Condiciones en
            cualquier momento. Las modificaciones seran notificadas al SONF con al menos treinta (30)
            dias de anticipacion a traves de:
          </p>
          <ul className="list-disc pl-6 text-gray-700 space-y-2">
            <li>Correo electronico dirigido al administrador del Tenant.</li>
            <li>Notificacion dentro de la Plataforma.</li>
            <li>Publicacion de los terminos actualizados en zdpanama.com.</li>
          </ul>
          <p className="text-gray-700 mt-4">
            El uso continuado de la Plataforma despues del periodo de notificacion constituira la
            aceptacion de los Terminos modificados. Si el SONF no esta de acuerdo con las modificaciones,
            debera cancelar su suscripcion antes de la entrada en vigor de los nuevos Terminos.
          </p>

          {/* 16. Ley Aplicable y Jurisdiccion */}
          <h2 className="text-2xl font-bold text-gray-900 mt-10 mb-4">16. Ley Aplicable y Jurisdiccion</h2>
          <p className="text-gray-700 mb-4">
            Los presentes Terminos y Condiciones se regiran e interpretaran de conformidad con las leyes
            de la Republica de Panama. Cualquier controversia, disputa o reclamacion derivada de o
            relacionada con estos Terminos sera sometida a la jurisdiccion exclusiva de los tribunales
            ordinarios de la Ciudad de Panama, Republica de Panama, renunciando las partes a cualquier
            otro fuero que pudiera corresponderles.
          </p>

          {/* 17. Disposiciones Finales */}
          <h2 className="text-2xl font-bold text-gray-900 mt-10 mb-4">17. Disposiciones Finales</h2>
          <ul className="list-disc pl-6 text-gray-700 space-y-2">
            <li><strong>Acuerdo Completo:</strong> Estos Terminos y Condiciones, junto con la Politica de Privacidad y la Politica de Cookies, constituyen el acuerdo completo entre las partes con respecto al uso de la Plataforma, reemplazando cualquier acuerdo o comunicacion previa.</li>
            <li><strong>Cesion:</strong> El SONF no podra ceder ni transferir sus derechos u obligaciones bajo estos Terminos sin el consentimiento previo y por escrito de ZD Legal. ZD Legal podra ceder sus derechos y obligaciones a un tercero previa notificacion al SONF.</li>
            <li><strong>Divisibilidad:</strong> Si cualquier disposicion de estos Terminos fuera declarada nula o inaplicable por un tribunal competente, las demas disposiciones permaneceran en pleno vigor y efecto.</li>
            <li><strong>Renuncia:</strong> La falta de ejercicio o el retraso en el ejercicio de cualquier derecho por parte de ZD Legal no constituira una renuncia al mismo.</li>
          </ul>

          {/* 18. Contacto */}
          <h2 className="text-2xl font-bold text-gray-900 mt-10 mb-4">18. Contacto</h2>
          <p className="text-gray-700 mb-4">
            Para cualquier consulta, reclamacion o solicitud relacionada con los presentes Terminos y
            Condiciones, puede contactarnos a traves de:
          </p>
          <ul className="list-none pl-0 text-gray-700 space-y-2">
            <li><strong>Empresa:</strong> ZD Legal Services</li>
            <li><strong>Correo electronico:</strong>{" "}
              <a href="mailto:info@zdpanama.com" className="text-gold-600 hover:text-gold-700 underline">info@zdpanama.com</a>
            </li>
            <li><strong>Telefono:</strong>{" "}
              <a href="tel:+50766880480" className="text-gold-600 hover:text-gold-700 underline">+507 6688-0480</a>
            </li>
            <li><strong>Direccion:</strong> Area del Canal, Ciudad de Panama, Republica de Panama</li>
          </ul>

        </div>
      </div>

      {/* Footer */}
      <div className="bg-[#0f0f1a] py-8 border-t border-white/5">
        <div className="max-w-4xl mx-auto px-4">
          <div className="flex flex-wrap justify-center gap-6 mb-4">
            <Link href="/" className="text-sm text-gray-400 hover:text-gold-400 transition">Inicio</Link>
            <Link href="/terminos" className="text-sm text-gold-400 font-medium">Terminos y Condiciones</Link>
            <Link href="/privacidad" className="text-sm text-gray-400 hover:text-gold-400 transition">Politica de Privacidad</Link>
            <Link href="/cookies" className="text-sm text-gray-400 hover:text-gold-400 transition">Politica de Cookies</Link>
          </div>
          <p className="text-center text-sm text-gray-500">&copy; {new Date().getFullYear()} ZD Legal Services. Todos los derechos reservados. Panama.</p>
        </div>
      </div>
    </div>
  );
}
