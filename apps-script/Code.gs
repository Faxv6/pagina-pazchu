/**
 * Formulario web de pazsantinoarq.netlify.app -> planilla de consultas (CRM).
 *
 * Qué hace: recibe cada envío del formulario de la web y lo agrega como una
 * fila nueva en la pestaña "Leads", columnas A a M (M = etapa "Nuevo").
 * Las columnas N a R las sigue completando Paz a mano.
 *
 * Cómo se instala: ver apps-script/README.md (son 5 minutos, una sola vez).
 */

// ===== Configuración =====
const SHEET_ID = '1SPBOlG1c808UYBdl-fK-vY2HEbBX1D98yKnklNiYKyQ';
const SHEET_NAME = 'Leads';

// Email automático al cliente confirmando que recibimos su consulta.
// Sale desde la cuenta de Google que despliega este script, así que conviene
// activarlo recién cuando lo despliegue la cuenta de Paz. Mientras tanto el
// cliente ve la confirmación en la misma web.
const ENVIAR_CONFIRMACION_AL_CLIENTE = false;
const NOMBRE_REMITENTE = 'Paz Santino · Arquitecta';
const RESPONDER_A = 'arq.santino@gmail.com';
const WHATSAPP_PAZ = '5493416708682';

// Orden exacto de las columnas A a L de "Leads" (ver pestaña "Guía").
const CAMPOS = [
  'nombre', 'telefono', 'email', 'origen', 'servicio', 'tipo_espacio',
  'm2', 'zona', 'plazo', 'presupuesto', 'descripcion'
];
const LARGO_MAXIMO = 2000;

function doPost(e) {
  const datos = (e && e.parameter) || {};

  // Trampa anti-spam: este campo está oculto en la web, una persona nunca lo llena.
  if (datos.website) return responder({ ok: true });

  const nombre = limpiar(datos.nombre);
  const telefono = limpiar(datos.telefono);
  const email = limpiar(datos.email);
  if (!nombre || (!telefono && !email)) {
    return responder({ ok: false, error: 'Faltan el nombre y un teléfono o email.' });
  }

  const fila = [new Date()]
    .concat(CAMPOS.map(function (campo) { return protegerCelda(limpiar(datos[campo])); }))
    .concat(['Nuevo']);

  // El lock evita que dos envíos simultáneos se pisen la misma fila.
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    SpreadsheetApp.openById(SHEET_ID).getSheetByName(SHEET_NAME).appendRow(fila);
  } finally {
    lock.releaseLock();
  }

  if (ENVIAR_CONFIRMACION_AL_CLIENTE && email) {
    try {
      enviarConfirmacion(nombre, email);
    } catch (err) {
      console.error('No se pudo enviar la confirmación: ' + err);
    }
  }

  return responder({ ok: true });
}

// Sirve para probar que el despliegue funciona: abrí la URL del web app en el navegador.
function doGet() {
  return responder({ ok: true, mensaje: 'El formulario de la web está conectado.' });
}

function enviarConfirmacion(nombre, email) {
  const primerNombre = nombre.split(' ')[0];
  const cuerpo =
    '<p>Hola ' + escaparHtml(primerNombre) + ',</p>' +
    '<p>Recibí tu consulta, ¡gracias por escribirme! Te voy a contactar a la brevedad ' +
    'para conocer más sobre tu proyecto.</p>' +
    '<p>Si querés adelantar algo, podés escribirme por ' +
    '<a href="https://wa.me/' + WHATSAPP_PAZ + '">WhatsApp</a>.</p>' +
    '<p>Paz Santino<br>Arquitecta</p>';
  MailApp.sendEmail({
    to: email,
    subject: 'Recibí tu consulta · Paz Santino Arquitecta',
    htmlBody: cuerpo,
    name: NOMBRE_REMITENTE,
    replyTo: RESPONDER_A
  });
}

function limpiar(valor) {
  return String(valor || '').trim().slice(0, LARGO_MAXIMO);
}

// Un texto que empieza con = + - @ Sheets lo toma como fórmula (por ejemplo
// el teléfono "+54 9 341..."). El apóstrofo inicial lo fuerza a texto y no se ve.
function protegerCelda(valor) {
  return /^[=+\-@]/.test(valor) ? "'" + valor : valor;
}

function escaparHtml(texto) {
  return texto.replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}

function responder(objeto) {
  return ContentService.createTextOutput(JSON.stringify(objeto))
    .setMimeType(ContentService.MimeType.JSON);
}

// Para probar desde el editor sin la web: elegí "probarEnvio" y tocá Ejecutar.
// Agrega una fila de prueba en Leads (borrala después).
function probarEnvio() {
  const salida = doPost({ parameter: {
    nombre: 'Prueba desde el editor', telefono: '+54 9 341 000-0000', email: '',
    origen: 'Web', servicio: 'Asesoramiento', tipo_espacio: 'Casa', m2: '80',
    zona: 'Rosario', plazo: '1 a 3 meses', presupuesto: 'Todavía no sé',
    descripcion: 'Fila de prueba, se puede borrar.'
  } });
  console.log(salida.getContent());
}
