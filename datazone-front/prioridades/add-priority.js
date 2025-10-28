/* 
---------------------------------------------------------------------------------------------------------------
PANTALLA AGREGAR PRIORIDAD
*/
const userEmail = localStorage.getItem("userEmail");
const userPassword = localStorage.getItem("userPassword");
let prioridadSeleccionada = '';
const dropdown = document.querySelector('.dropdown');
const dropdownButton = document.querySelector('.dropdown-button');
const cajaInputsDomicilio = document.querySelector('.caja-inputs-domicilio');
const guardarButton = document.querySelector('.guardar');
const subtypeContainer = document.querySelector('.subtype-container');

const subtypes = {
	Educacion: ["preschool", "primary_school", "secondary_school", "university"],
	Transporte: ["bus_stop", "subway_station", "train_station", "airport"],
};

const subtypeTranslation = {
    "preschool": "Preescolar",
    "primary_school": "Escuela primaria",
    "secondary_school": "Escuela secundaria",
    "university": "Universidad",
    "bus_stop": "Parada de colectivo",
    "subway_station": "Estación de subte",
    "train_station": "Estación de tren",
    "airport": "Aeropuerto"
};

// Inicializa el estado del botón en deshabilitado
guardarButton.classList.add('deshabilitado');

function getAuthHeader() {
    const clearText = `${userEmail}:${userPassword}`;
    return `Basic ${btoa(clearText)}`;
}

// Guardamos las prioridades una vez que las tenemos.
let cachedPriorities = null;

async function getPriorities() {
    if (cachedPriorities) return cachedPriorities;

    const url = "http://localhost:3000/priorities";
    try {
        const response = await fetch(url, {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
                Authorization: getAuthHeader(),
            },
        });
        if (!response.ok) {
            throw new Error(`Response status: ${response.status}`);
        }
        cachedPriorities = await response.json();
        return cachedPriorities;
    } catch (error) {
        console.error(error.message);
    }
}

// Función para guardar una prioridad
async function savePriority() {
    const url = "http://localhost:3000/priorities";
    const prioridad = prioridadSeleccionada;
    let body;
    let selectedSubtypes = [];

    switch (prioridad) {
        case 'Educacion':
        case 'Transporte':
            // Guardamos los subtipos seleccionados
            const checkboxes = document.querySelectorAll('.subtype-container input[type="checkbox"]:checked');
            selectedSubtypes = Array.from(checkboxes).map(checkbox => checkbox.id);

            body = JSON.stringify({
                name: prioridad,
                address: null,
                subtype: selectedSubtypes.length > 0 ? selectedSubtypes : undefined,  // Solo incluye subtype si hay subtipos
            });
            break;
        
        case 'Agregar dirección':
            body = JSON.stringify({
                name: document.getElementById('nombreDomicilio').value,
                address: document.getElementById('direccionDomicilio').value,
            });
            break;

        case '':
            console.log("savePriority. No hay prioridad seleccionada.");
            return;
    
        default:
            if (prioridad) {
                body = JSON.stringify({
                    name: prioridad,
                    address: null,
                    subtype: undefined,  // No mandamos subtype si no corresponde
                });
            }
            break;
    }
    console.log(body);
    try {
        const response = await fetch(url, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: getAuthHeader(),
            },
            body: body,
        });
        if (!response.ok) {
            throw new Error(`Response status: ${response.status}`);
        }
        console.log("Create ok. Redirecting");
        location.href = "./index.html";
    } catch (error) {
        console.error(error.message);
    }
}


// Verifica si la prioridad es única
async function isPriorityUnique(newPriority) {
    const priorities = await getPriorities();
    if (!priorities) {
        console.error('No se pudieron cargar las prioridades para la validación.');
        return false;
    }
    const exists = priorities.some(priority => priority.name === newPriority);
    return !exists;
}

async function validateFields() {
    let isValid = false;

    switch (prioridadSeleccionada) {
        case 'Agregar dirección':
            const nombreDomicilio = document.getElementById('nombreDomicilio').value.trim();
            const direccionDomicilio = document.getElementById('direccionDomicilio').value.trim();
            if (nombreDomicilio && direccionDomicilio) {
                isValid = await isPriorityUnique(nombreDomicilio);
            }
            break;

        case 'Educacion':
        case 'Transporte':
            const checkboxes = document.querySelectorAll('.subtype-container input[type="checkbox"]:checked');
            const selectedSubtypes = Array.from(checkboxes).map(checkbox => checkbox.id);
            isValid = selectedSubtypes.length > 0;
            break;

        default:
            if (prioridadSeleccionada) {
                isValid = await isPriorityUnique(prioridadSeleccionada);
            }
            break;
    }

    return isValid;
}


// Valida los campos y habilita el botón de guardar
async function toggleSaveButtonState() {
    const isValid = await validateFields();

    // Habilitar o deshabilitar el botón
    guardarButton.classList.toggle('deshabilitado', !isValid);
    guardarButton.classList.toggle('habilitado', isValid);
    console.log(isValid ? 'HABILITADO' : 'DESHABILITADO');
}

// Construir el dropdown con las opciones disponibles
async function buildDropdown() {
    const dropdownMenu = document.querySelector('.dropdown-menu');
    const priorities = await getPriorities();

    const defaultOptions = ['Seguridad', 'Supermercados', 'Transporte', 'Educacion', 'Espacios Verdes', 'Agregar dirección'];

    dropdownMenu.innerHTML = '';
    defaultOptions.forEach(priority => {
        if (!priorities || !priorities.some(p => p.name === priority)) {
            const item = document.createElement('div');
            item.classList.add('dropdown-item');
            item.textContent = priority;
            item.addEventListener('click', () => {
                dropdownButton.childNodes[0].textContent = item.textContent;
                prioridadSeleccionada = item.textContent;

                toggleDomicilioBox(); // Actualiza el estado de la caja
                buildChecklist(); // Actualiza el checklist si es necesario
                dropdown.classList.remove('open');
                toggleSaveButtonState(); // Valida después de la selección
            });
            dropdownMenu.appendChild(item);
        }
    });
}

function buildChecklist() {
    subtypeContainer.innerHTML = '<label for="subtype-container" class="container-label">Tipos</label>';

    // Solo construir el checklist si la prioridad seleccionada es Educación o Transporte
    if (prioridadSeleccionada === 'Educacion' || prioridadSeleccionada === 'Transporte') {
        const subtypeList = subtypes[prioridadSeleccionada];

        subtypeList.forEach(subtype => {
            const translatedLabel = subtypeTranslation[subtype];  // Traduce el valor del subtipo
            const item = document.createElement('div');
            item.classList.add('checklist-item');
            item.innerHTML = `
                <input type="checkbox" id="${subtype}" name="${subtype}" checked/>
                <label for="${subtype}">${translatedLabel}</label>  <!-- Muestra la traducción -->
            `;
            subtypeContainer.appendChild(item);
        });

        // Asegurarse de agregar el listener de eventos para cada checkbox
        const checkboxes = document.querySelectorAll('.subtype-container input[type="checkbox"]');
        checkboxes.forEach(checkbox => {
            checkbox.addEventListener('change', handleInputChange);  // Llama a la validación al cambiar el estado
        });

        subtypeContainer.style.display = 'flex';
    } else {
        subtypeContainer.style.display = 'none';
    }
}


// Toggle de la caja de dirección
function toggleDomicilioBox() {
    cajaInputsDomicilio.style.display = (prioridadSeleccionada === 'Agregar dirección') ? 'flex' : 'none';
}

// Abrir y cerrar el dropdown
dropdownButton.addEventListener('click', () => {
    dropdown.classList.toggle('open');
    if (!dropdown.classList.contains('open')) {
        toggleDomicilioBox(); // Cierra la caja de dirección si se cierra el dropdown
    }
});

// Cerrar el menú si se hace clic fuera
document.addEventListener('click', (event) => {
    if (!dropdown.contains(event.target)) {
        dropdown.classList.remove('open');
        toggleDomicilioBox();
    }
});

// Función genérica para manejar los eventos de input
function handleInputChange() {
    toggleSaveButtonState(); 
}

document.getElementById('nombreDomicilio').addEventListener('input', handleInputChange);
document.getElementById('direccionDomicilio').addEventListener('input', handleInputChange);

// BOTÓN GUARDAR
guardarButton.addEventListener('click', async () => {
    const isValid = await validateFields();   
    if (isValid) {
        savePriority();
    } else {
        console.log('Datos inválidos o ya existentes.');
    }
});

// Inicializar el dropdown al cargar la página
buildDropdown();
