# Conectar el formulario de la web a la planilla (una sola vez, ~5 minutos)

El formulario guarda cada consulta en la pestaña **Leads** de la planilla de consultas,
usando un "web app" de Google Apps Script. Es gratis y corre en tu cuenta de Google.

## 1. Crear el script

1. Abrí la planilla: https://docs.google.com/spreadsheets/d/1SPBOlG1c808UYBdl-fK-vY2HEbBX1D98yKnklNiYKyQ/edit
2. Menú **Extensiones → Apps Script**. Se abre el editor en otra pestaña.
3. Borrá todo lo que hay en `Code.gs` y pegá el contenido de [`Code.gs`](Code.gs) de esta carpeta.
4. Guardá (ícono de disquete). Si querés, renombrá el proyecto a "Formulario web".

## 2. Probarlo desde el editor (opcional pero recomendado)

1. Arriba, en el desplegable de funciones, elegí **probarEnvio** y tocá **Ejecutar**.
2. La primera vez Google pide permisos: **Revisar permisos → tu cuenta → Configuración avanzada →
   Ir a Formulario web (no seguro) → Permitir**. El aviso de "no seguro" aparece porque el script
   es tuyo y no está verificado por Google; es normal.
3. Mirá la pestaña Leads: tiene que aparecer una fila "Prueba desde el editor". Borrala.

## 3. Publicarlo como web app

1. Botón azul **Implementar → Nueva implementación**.
2. En el engranaje de "Tipo", elegí **Aplicación web**.
3. Completá:
   - Descripción: `Formulario web v1`
   - Ejecutar como: **Yo** (tu cuenta)
   - Quién tiene acceso: **Cualquier persona**
4. **Implementar** y copiá la **URL de la aplicación web** (termina en `/exec`).

"Cualquier persona" significa que cualquiera puede *enviar* datos a esa URL (como cualquier
formulario público); nadie puede leer la planilla a través de ella.

## 4. Pegar la URL en la web

1. En `script.js`, buscá la línea `const LEADS_ENDPOINT = '';` y pegá la URL entre las comillas:
   `const LEADS_ENDPOINT = 'https://script.google.com/macros/s/XXXX/exec';`
2. Commit + push. Netlify publica solo.
3. Probá el formulario en la web real y verificá que la fila aparezca en Leads.

Mientras `LEADS_ENDPOINT` esté vacía, la web sigue mandando a Formspree como antes, así que no se
rompe nada si el paso 4 se hace más tarde.

## Si cambiás el script después

Editar el código **no** actualiza la web app sola. Andá a **Implementar → Administrar
implementaciones → lápiz → Versión: Nueva versión → Implementar**. Así la URL sigue siendo la misma.

## Email de confirmación al cliente

Está apagado (`ENVIAR_CONFIRMACION_AL_CLIENTE = false`). El mail sale desde la cuenta que
despliega el script, así que si lo desplegás vos, el cliente lo recibiría desde tu Gmail. Lo ideal es
activarlo cuando la planilla y el script pasen a la cuenta de Paz. Para activarlo: poné `true`,
guardá y publicá una nueva versión (paso anterior).
