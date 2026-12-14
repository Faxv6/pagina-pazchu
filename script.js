// 0. Fix para altura 100vh en móviles (evita saltos por la barra de navegación)
function updateVH() {
    let vh = window.innerHeight * 0.01;
    document.documentElement.style.setProperty('--vh', `${vh}px`);
}
window.addEventListener('resize', updateVH);
updateVH();

// 1. Cambio de estilo del Header al hacer scroll
window.addEventListener('scroll', () => {
    const header = document.getElementById('main-header');
    if (window.scrollY > 50) {
        header.classList.add('scrolled');
    } else {
        header.classList.remove('scrolled');
    }
});

// 2. Menú Móvil
const menuToggle = document.querySelector('.mobile-menu-toggle');
const menuClose = document.querySelector('.mobile-menu-close');
const navLinks = document.querySelector('.nav-links');
const navItems = document.querySelectorAll('.nav-item');

function toggleMenu() {
    if (navLinks) navLinks.classList.toggle('active');
}

if (menuToggle) menuToggle.addEventListener('click', toggleMenu);
if (menuClose) menuClose.addEventListener('click', toggleMenu);

// Cerrar el menú al hacer clic en un enlace (ideal para celulares)
navItems.forEach(item => {
    item.addEventListener('click', () => {
        if (window.innerWidth <= 768 && navLinks) {
            navLinks.classList.remove('active');
        }
    });
});

// 3. Animación de aparición (Reveal)
const observerOptions = { threshold: 0.1 };
const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('active');
        }
    });
}, observerOptions);

document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

// 4. Scroll Suave
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const targetId = this.getAttribute('href');
        if (targetId === '#') return;

        const targetElement = document.querySelector(targetId);
        if (targetElement) {
            targetElement.scrollIntoView({
                behavior: 'smooth'
            });
        }
    });
});

// 5. Formulario de consulta en pasos -> planilla de Google Sheets
//
// LEADS_ENDPOINT es la URL del web app de Google Apps Script (ver apps-script/README.md).
// Mientras esté vacía, los formularios siguen enviando a Formspree como antes.
const LEADS_ENDPOINT = '';
const FORMSPREE_ENDPOINT = 'https://formspree.io/f/meerjkkq';

async function enviarConsulta(datos) {
    if (LEADS_ENDPOINT) {
        // Se envía como formulario simple (sin encabezados especiales) para que
        // el navegador no bloquee el pedido a Google por CORS.
        const response = await fetch(LEADS_ENDPOINT, {
            method: 'POST',
            body: new URLSearchParams(datos)
        });
        const resultado = await response.json();
        if (!resultado.ok) throw new Error(resultado.error || 'Error al guardar');
        return;
    }
    const response = await fetch(FORMSPREE_ENDPOINT, {
        method: 'POST',
        body: new URLSearchParams(datos),
        headers: { 'Accept': 'application/json' }
    });
    if (!response.ok) throw new Error('Error en el servidor');
}

const dynamicFields = {
    'reforma': `
        <div class="q-field">
            <label class="q-label" for="f-amb">Ambientes a remodelar</label>
            <input id="f-amb" type="text" name="ambientes_remodelar" data-desc="Ambientes a remodelar" placeholder="Ej: Cocina y 2 baños" required>
        </div>
        <div class="q-field">
            <label class="q-label" for="f-ubi">Ubicación del proyecto</label>
            <input id="f-ubi" type="text" name="ubicacion_proyecto" data-zona placeholder="Ej: Fisherton, Rosario" required>
        </div>
        <div class="q-field">
            <label class="q-label" for="f-m2">Metros cuadrados existentes</label>
            <input id="f-m2" type="number" inputmode="numeric" min="1" name="metros_cuadrados" data-m2 placeholder="Ej: 45" required>
        </div>
        <div class="q-field">
            <label class="q-label" for="f-amp">Ampliación <span class="q-optional">(si corresponde)</span></label>
            <input id="f-amp" type="text" name="ampliacion_o_ambientes" data-desc="Ampliación" placeholder="Ej: 20 m² o sumar 1 dormitorio">
        </div>
    `,
    'obra-nueva': `
        <div class="q-field">
            <label class="q-label" for="f-ter">Ubicación del terreno</label>
            <input id="f-ter" type="text" name="ubicacion_terreno" data-zona placeholder="Ej: Funes, Santa Fe" required>
        </div>
        <div class="q-field">
            <label class="q-label" for="f-sup">Metros cuadrados a construir</label>
            <input id="f-sup" type="number" inputmode="numeric" min="1" name="superficie_m2" data-m2 placeholder="Ej: 150" required>
        </div>
        <div class="q-field">
            <label class="q-label" for="f-med">Medidas del terreno</label>
            <input id="f-med" type="text" name="medidas_terreno" data-desc="Medidas del terreno" placeholder="Ej: 10 x 30 m" required>
        </div>
        <div class="q-field">
            <label class="q-label" for="f-pis">Cantidad de pisos</label>
            <input id="f-pis" type="text" name="cantidad_pisos" data-desc="Pisos" placeholder="Ej: 1 planta, 2 plantas" required>
        </div>
        <div class="q-field q-full">
            <label class="q-label" for="f-lis">Lista de ambientes</label>
            <input id="f-lis" type="text" name="lista_ambientes" data-desc="Ambientes" placeholder="Ej: Cocina, living, 3 dormitorios, 2 baños" required>
        </div>
    `,
    'interiorismo': `
        <div class="q-field">
            <label class="q-label" for="f-ubi">Ubicación del proyecto</label>
            <input id="f-ubi" type="text" name="ubicacion_proyecto" data-zona placeholder="Ej: Centro, Rosario" required>
        </div>
        <div class="q-field">
            <label class="q-label" for="f-est">Estilo buscado</label>
            <input id="f-est" type="text" name="estilo_interiorismo" data-desc="Estilo" placeholder="Ej: Minimalista cálido" required>
        </div>
        <div class="q-field">
            <label class="q-label" for="f-m2">Metros cuadrados a intervenir (aprox.)</label>
            <input id="f-m2" type="number" inputmode="numeric" min="1" name="metros_a_intervenir" data-m2 placeholder="Ej: 80" required>
        </div>
        <div class="q-field">
            <label class="q-label" for="f-inc">Ambientes a incluir</label>
            <input id="f-inc" type="text" name="ambientes_a_incluir" data-desc="Ambientes" placeholder="Ej: Cocina, living, dormitorio" required>
        </div>
    `
};

const quoteForm = document.getElementById('quoteForm');

if (quoteForm) {
    const steps = Array.from(quoteForm.querySelectorAll('.q-step'));
    const progress = Array.from(document.querySelectorAll('.q-progress span'));
    const dynamicContainer = document.getElementById('dynamic-fields-container');
    const tipoEspacioField = document.getElementById('tipoEspacioField');
    const quoteSection = document.getElementById('quote');
    let current = 0;

    const goTo = (index) => {
        steps[current].classList.remove('is-active');
        current = index;
        steps[current].classList.add('is-active');
        progress.forEach((bar, i) => {
            bar.classList.toggle('is-done', i < current);
            bar.classList.toggle('is-current', i === current);
        });
        // Que el paso nuevo quede a la vista (sobre todo en celulares)
        const top = quoteSection.getBoundingClientRect().top;
        if (top < -10) quoteSection.scrollIntoView({ behavior: 'smooth' });
        const focusTarget = steps[current].querySelector('input:not([type=radio]), .q-option input');
        if (focusTarget && window.innerWidth > 768) focusTarget.focus({ preventScroll: true });
    };

    const showError = (step, message) => {
        const box = step.querySelector('.q-error');
        if (box) box.textContent = message || '';
    };

    // Valida los campos obligatorios del paso: devuelve true si está todo bien
    const validateStep = (step) => {
        const fields = Array.from(step.querySelectorAll('input[required], textarea[required]'))
            .filter(f => f.offsetParent !== null);
        const missing = fields.filter(f => !f.value.trim());
        step.querySelectorAll('.is-invalid').forEach(f => f.classList.remove('is-invalid'));
        missing.forEach(f => f.classList.add('is-invalid'));

        const groups = Array.from(step.querySelectorAll('[data-required-group]'))
            .filter(g => g.offsetParent !== null && !g.querySelector('input:checked'));
        groups.forEach(g => g.classList.add('is-invalid'));

        if (missing.length || groups.length) {
            showError(step, 'Completá los campos marcados para seguir.');
            (missing[0] || groups[0].querySelector('input')).focus();
            return false;
        }
        const email = step.querySelector('input[type=email]');
        if (email && email.value && !email.checkValidity()) {
            email.classList.add('is-invalid');
            showError(step, 'Revisá el email, parece que le falta algo.');
            return false;
        }
        const phone = step.querySelector('input[type=tel]');
        if (phone && phone.value.replace(/\D/g, '').length < 8) {
            phone.classList.add('is-invalid');
            showError(step, 'Revisá el WhatsApp: con código de área, por ejemplo 341 555-1234.');
            return false;
        }
        showError(step, '');
        return true;
    };

    // Paso 1: elegir el tipo de proyecto arma los campos del paso 3
    quoteForm.querySelectorAll('input[name="projectType"]').forEach(radio => {
        radio.addEventListener('change', () => {
            const type = radio.value;
            dynamicContainer.innerHTML = dynamicFields[type];
            const isNew = type === 'obra-nueva';
            tipoEspacioField.hidden = isNew;
            tipoEspacioField.toggleAttribute('data-required-group', !isNew);
        });
    });

    // Pasos con opciones (1 y 2): avanzan solos al elegir
    quoteForm.querySelectorAll('.q-option input').forEach(radio => {
        radio.addEventListener('change', () => {
            const index = steps.indexOf(radio.closest('.q-step'));
            setTimeout(() => goTo(index + 1), 250);
        });
    });

    // Al elegir una opción se limpia la marca de error de su grupo
    quoteForm.addEventListener('change', (e) => {
        const group = e.target.closest('.is-invalid');
        if (group) group.classList.remove('is-invalid');
    });
    quoteForm.addEventListener('input', (e) => e.target.classList.remove('is-invalid'));

    steps.forEach(step => {
        const back = step.querySelector('.q-back');
        if (back) back.addEventListener('click', () => goTo(steps.indexOf(step) - 1));
        const next = step.querySelector('.q-next:not(.q-submit)');
        if (next) next.addEventListener('click', () => {
            if (validateStep(step)) goTo(steps.indexOf(step) + 1);
        });
    });

    // Enter en un campo de texto = Continuar (y no enviar el formulario antes de tiempo)
    quoteForm.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && e.target.tagName === 'INPUT' && !steps[current].querySelector('.q-submit')) {
            e.preventDefault();
            const next = steps[current].querySelector('.q-next');
            if (next) next.click();
        }
    });

    // Arma los datos con los nombres de columna de la planilla (pestaña Guía)
    const buildLead = () => {
        const get = (name) => {
            const el = quoteForm.querySelector(`[name="${name}"]:checked`) || quoteForm.querySelector(`[name="${name}"]:not([type=radio])`);
            return el ? el.value.trim() : '';
        };
        const typeInput = quoteForm.querySelector('input[name="projectType"]:checked');
        const isNew = typeInput && typeInput.value === 'obra-nueva';
        const zona = dynamicContainer.querySelector('[data-zona]');
        const m2 = dynamicContainer.querySelector('[data-m2]');
        const detalles = Array.from(dynamicContainer.querySelectorAll('[data-desc]'))
            .filter(f => f.value.trim())
            .map(f => `${f.dataset.desc}: ${f.value.trim()}`);
        const mensaje = get('mensaje');
        const partes = detalles.concat(mensaje ? [`Mensaje: ${mensaje}`] : []);
        const descripcion = (typeInput ? `[${typeInput.dataset.label}] ` : '') + partes.join(' · ');

        return {
            nombre: get('nombre'),
            telefono: get('telefono'),
            email: get('email'),
            origen: get('origen') || 'Web',
            servicio: get('servicio'),
            tipo_espacio: isNew ? 'Terreno (obra nueva)' : get('tipo_espacio'),
            m2: m2 ? m2.value.trim() : '',
            zona: zona ? zona.value.trim() : '',
            plazo: get('plazo'),
            presupuesto: get('presupuesto'),
            descripcion: descripcion,
            website: get('website')
        };
    };

    quoteForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const step = steps[current];
        if (!validateStep(step)) return;

        const btn = step.querySelector('.q-submit');
        const originalText = btn.textContent;
        btn.textContent = 'Enviando...';
        btn.disabled = true;

        const lead = buildLead();
        try {
            await enviarConsulta(lead);
            const firstName = lead.nombre.split(' ')[0];
            document.getElementById('successName').textContent = firstName;
            quoteForm.hidden = true;
            document.querySelector('.q-progress').hidden = true;
            document.getElementById('quote-intro').hidden = true;
            document.getElementById('success-state').hidden = false;
            quoteSection.scrollIntoView({ behavior: 'smooth' });
        } catch (error) {
            showError(step, 'No se pudo enviar. Probá de nuevo en un momento o escribime por WhatsApp.');
            btn.textContent = originalText;
            btn.disabled = false;
        }
    });
}

const contactForm = document.getElementById('contactForm');
if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const btn = contactForm.querySelector('button');
        const originalText = btn.innerText;
        btn.innerText = "Enviando...";
        btn.disabled = true;

        const datos = Object.fromEntries(new FormData(contactForm));
        let ok = false;
        try {
            await enviarConsulta({
                nombre: datos.nombre || '',
                email: datos.email || '',
                origen: 'Web',
                servicio: 'Todavía no sé',
                descripcion: `[Consulta rápida] ${datos.mensaje || ''}`,
                // Formspree sigue recibiendo el mensaje tal cual
                mensaje: datos.mensaje || ''
            });
            ok = true;
            const successMsg = document.getElementById('contact-success');
            if (successMsg) successMsg.style.display = "block";
            contactForm.reset();
            setTimeout(() => {
                if (successMsg) successMsg.style.display = "none";
            }, 5000);
        } catch (error) {
            btn.style.background = "#e74c3c";
            btn.style.color = "white";
            btn.innerText = "Error. Intentá de nuevo.";
        }

        setTimeout(() => {
            btn.innerText = originalText;
            btn.style.background = "";
            btn.style.color = "";
            btn.disabled = false;
        }, ok ? 1000 : 4000);
    });
}

// 6. Lightbox de Galería
const masonryItems = document.querySelectorAll('.masonry-item img');

if (masonryItems.length > 0) {
    const lightbox = document.createElement('div');
    lightbox.className = 'lightbox-modal';

    const lightboxImg = document.createElement('img');
    lightboxImg.className = 'lightbox-content';

    const closeBtn = document.createElement('span');
    closeBtn.className = 'lightbox-close';
    closeBtn.innerHTML = '&times;';

    lightbox.appendChild(closeBtn);
    lightbox.appendChild(lightboxImg);
    document.body.appendChild(lightbox);

    const closeLightbox = () => {
        lightbox.classList.remove('active');
        document.body.style.overflow = 'auto';
    };

    masonryItems.forEach(img => {
        img.addEventListener('click', () => {
            lightboxImg.src = img.src;
            lightbox.classList.add('active');
            document.body.style.overflow = 'hidden';
        });
    });

    closeBtn.addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) {
            closeLightbox();
        }
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && lightbox.classList.contains('active')) {
            closeLightbox();
        }
    });
}