# Receta Electronica en Argentina

## Estado regulatorio

- Desde el 1 de enero de 2025 la receta electronica es la unica modalidad vigente para la prescripcion de medicamentos en Argentina.
- Las recetas validas deben emitirse desde plataformas inscriptas y aprobadas por el ReNaPDiS.
- La Resolucion 2214/2025 amplio el alcance a medicamentos, dispositivos, estudios, practicas y procedimientos.
- Las recetas deben conservarse al menos 3 anos en repositorios registrados.
- La CUIR forma parte del esquema oficial para identificar cada receta de manera univoca.
- La receta electronica usa firma electronica. La receta digital usa firma digital y sello de competencia digital.

## Impacto para MediXline

- El formato profesional que hoy genera MediXline sirve para visualizar, descargar PDF, enviar por WhatsApp y guardar historial.
- Ese formato no debe presentarse como receta oficial interoperable hasta conectarlo con una plataforma aprobada y un repositorio homologado.
- Para llegar a una emision oficial se necesita que la plataforma externa aporte o valide como minimo:
  nombre y matricula del profesional,
  identificacion del paciente,
  identificacion univoca tipo CUIR,
  repositorio registrado,
  mecanismo de firma,
  trazabilidad para farmacia o financiador.

## Proveedores e integraciones detectadas

- Ministerio de Salud / ReNaPDiS
  https://www.argentina.gob.ar/salud/digital/renapdis/receta-electronica
- Pagina oficial para plataformas y repositorios
  https://www.argentina.gob.ar/salud/digital/renapdis/receta-electronica/plataformas
- Medicloud
  Publica que esta aprobado por el Ministerio y ofrece API oficial para turnos, recetas, historia clinica y WhatsApp.
  https://www.medicloud.com.ar/
- Recetario
  Publica integracion embebida y via API REST para instituciones y software de salud.
  https://recetario.com.ar/es
- HiSalud
  Publica un Developer Hub y una Recetario API dentro de su stack de APIs para salud.
  https://www.hisalud.app/
- RPFacil
  Publica integracion por API con hospitales, historias clinicas y financiadores.
  https://rpfacil.ar/
- Admifarm Group
  Publica repositorio homologado y documentacion tecnica de integracion REST.
  https://www.admifarmgroup.com/recetaelectronica.html

## Estrategia recomendada

- Mantener en MediXline la experiencia clinica y administrativa:
  alta de pacientes,
  ficha medica,
  seleccion de medicos,
  turnos,
  visualizacion de recetas,
  historial clinico.
- Delegar la emision oficial interoperable a un proveedor homologado mediante API.
- Guardar en MediXline tanto el identificador interno como los ids externos del proveedor:
  provider_name,
  provider_prescription_id,
  repository_id,
  cuir,
  issue_timestamp,
  verification_url.
- Incorporar un modo dual:
  `local-ready-for-integration` para demo y pruebas,
  `official-provider` cuando existan credenciales y homologacion.

## Siguiente paso tecnico sugerido

- Elegir un proveedor homologado con API.
- Obtener credenciales sandbox o documentacion tecnica.
- Implementar un adapter en MediXline para:
  autenticar,
  crear receta,
  recibir CUIR y datos de repositorio,
  persistir el documento oficial,
  exponer PDF y URL de verificacion dentro del historial del paciente.
