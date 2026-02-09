// Estructura de Datos de las Estaciones (Basado en el Plan Aprobado)
const STATIONS = [
    {
        name: "Estación 1: Límite del Instituto",
        clue: "¡El Ankh te señala la frontera!",
        hieroglyph: "𓋹", // Ankh (Vida/Cruce)
        keyword: "LIMITE",
        steps: 75,
        destination: "75 pasos aprox. hasta el Límite del Instituto.",
    },
    {
        name: "Estación 2: Basurero",
        clue: "El Ojo de Horus observa un lugar de descarte.",
        hieroglyph: "𓂀", // Ojo de Horus (Protección)
        keyword: "BASURERO",
        steps: 50,
        destination: "50 pasos aprox. hasta el Basurero.",
    },
    {
        name: "Estación 3: Árbol de Mango",
        clue: "El Escarabajo te guía al fruto del renacimiento.",
        hieroglyph: "𓆣", // Escarabajo (Renacimiento)
        keyword: "MANGO",
        steps: 65,
        destination: "65 pasos aprox. hasta el Árbol de Mango en el Arriate.",
    },
    {
        name: "Estación 4: Meta del Balón",
        clue: "El Pato anuncia la meta de la diversión.",
        hieroglyph: "𓅷", // Pato (Hijo de Ra)
        keyword: "BALON", // Corregido: sin tilde
        steps: 68,
        destination: "68 pasos aprox. hasta la Meta que tenga un Balón.",
    },
    {
        name: "Estación 5: Huerto",
        clue: "La Boca habla del jardín que te da vida.",
        hieroglyph: "𓂋", // Boca (Lenguaje/Indicación)
        keyword: "HUERTO", // Confirmado: sin tilde
        steps: 49,
        destination: "49 pasos aprox. hasta el Huerto.",
    },
    {
        name: "Punto Final: El Tesoro",
        clue: "El Ánfora guarda el secreto final.",
        hieroglyph: "🏺", // Ánfora (Tesoro)
        keyword: "TOMATE",
        steps: 0, // No se requieren pasos para la última etapa, se requiere la palabra clave final
        destination: "El tesoro está Debajo de un Tomate dentro del huerto.",
        isFinal: true,
    }
];

let currentStationIndex = 0;

/**
 * Normaliza la palabra clave para ignorar tildes, mayúsculas y espacios.
 * @param {string} text 
 * @returns {string}
 */
function normalizeKeyword(text) {
    // 1. Convertir a mayúsculas
    // 2. Eliminar tildes/diacríticos (usando NFD y regex)
    // 3. Quitar espacios en blanco
    return text.toUpperCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
}


// Elementos del DOM
const stationInfo = document.getElementById('station-info');
const hieroglyphDisplay = document.getElementById('hieroglyph-display');
const stepsClue = document.getElementById('steps-clue');
const keywordStep = document.getElementById('keyword-step');
const keywordInput = document.getElementById('keyword-input');
const keywordError = document.getElementById('keyword-error');
const stepsStep = document.getElementById('steps-step');
const stepsInput = document.getElementById('steps-input');
const stepsError = document.getElementById('steps-error');
const stationContent = document.getElementById('station-content');
const finalScreen = document.getElementById('final-screen');
const shareModal = document.getElementById('share-modal');

document.addEventListener('DOMContentLoaded', () => {
    // Inicializar la primera estación
    displayStation();
});

function displayStation() {
    const station = STATIONS[currentStationIndex];

    // Transición de salida
    stationContent.classList.remove('fade-in');
    setTimeout(() => {
        // Actualizar contenido
        stationInfo.textContent = station.name;
        hieroglyphDisplay.textContent = station.hieroglyph;
        
        // Configurar pasos de validación
        keywordInput.value = '';
        stepsInput.value = '';
        keywordError.textContent = '';
        stepsError.textContent = '';

        // Si no es la última estación
        if (!station.isFinal) {
            stepsClue.textContent = `Pista de Pasos: ${station.destination}`;
            stepsInput.setAttribute('placeholder', 'Número de pasos aproximados...');
            stepsInput.setAttribute('type', 'number');
        } else {
            stepsClue.textContent = `Pista final: El Ánfora te ha guiado al objeto. Escribe el nombre del objeto para desenterrar el tesoro.`;
            stepsInput.setAttribute('placeholder', 'Escribe el objeto del tesoro...');
            stepsInput.setAttribute('type', 'text');
        }
        
        // Reiniciar el estado del formulario para la validación de palabra clave
        stepsStep.classList.add('hidden');
        keywordStep.classList.remove('hidden');

        // Transición de entrada
        stationContent.classList.add('fade-in');
    }, 300); // Espera de 300ms para la transición
}

function checkKeyword() {
    const station = STATIONS[currentStationIndex];
    // Usar la función de normalización
    const input = normalizeKeyword(keywordInput.value);

    if (input === station.keyword) {
        // Palabra clave correcta: Avanza al paso de Pasos
        keywordError.textContent = "¡Jeroglífico descifrado! A contar los pasos.";
        keywordError.style.color = 'green';
        
        // Ocultar el botón para evitar doble clic y forzar la transición
        keywordStep.querySelector('button').disabled = true;

        setTimeout(() => {
            keywordStep.classList.add('hidden');
            stepsStep.classList.remove('hidden');
            stepsStep.classList.add('fade-in');
            keywordStep.querySelector('button').disabled = false;
        }, 800);

    } else {
        // Palabra clave incorrecta
        keywordError.textContent = "¡Esa no es la palabra del Faraón! Revisa la ubicación y vuelve a intentarlo.";
        keywordError.style.color = 'darkred';
    }
}

function checkSteps() {
    const station = STATIONS[currentStationIndex];
    
    if (station.isFinal) {
        // Validación de la palabra clave final (TOMATE)
        // Usar la función de normalización
        const input = normalizeKeyword(stepsInput.value);
        if (input === station.keyword) {
            endGame();
        } else {
            stepsError.textContent = "¡Estás tan cerca! El tesoro está oculto bajo un enigma. Escribe con precisión el objeto final.";
            stepsError.style.color = 'darkred';
        }
        return;
    }

    // Validación de Pasos (Estaciones intermedias)
    const input = parseInt(stepsInput.value);
    if (isNaN(input)) {
        stepsError.textContent = "¡Introduce un número válido de pasos!";
        stepsError.style.color = 'darkred';
        return;
    }
    
    // Tolerancia de +/- 5 pasos
    const tolerance = 5; 
    const isCorrect = input >= station.steps - tolerance && input <= station.steps + tolerance;

    if (isCorrect) {
        stepsError.textContent = `¡Camino correcto! Has avanzado a la siguiente estación.`;
        stepsError.style.color = 'green';
        
        currentStationIndex++;

        setTimeout(() => {
            if (currentStationIndex < STATIONS.length) {
                displayStation();
                // Regresar a la validación de palabra clave
                keywordStep.classList.remove('hidden');
                stepsStep.classList.add('hidden');
            }
        }, 1000);

    } else {
        stepsError.textContent = `¡Te pasaste o te quedaste corto! Revisa tus pasos (pista: estaba cerca de ${station.steps}).`;
        stepsError.style.color = 'darkred';
    }
}

function endGame() {
    // Esconder el contenido del juego y mostrar la pantalla final
    stationContent.classList.add('hidden');
    finalScreen.classList.remove('hidden');
    finalScreen.classList.add('fade-in');
    stationInfo.textContent = "¡El Secreto del Faraón Revelado!";
}


// --- Funcionalidad del Modal y QR ---

// URL de ejemplo para el QR
const QR_URL = "https://tujuego.github.io/busqueda-del-tesoro/";
let qrcodeInstance = null;

function openShareModal() {
    shareModal.classList.remove('hidden');
    
    // Generar el QR si aún no se ha hecho
    if (!qrcodeInstance) {
        // Limpiar el contenedor por si acaso
        document.getElementById("qrcode").innerHTML = "";
        
        qrcodeInstance = new QRCode(document.getElementById("qrcode"), {
            text: QR_URL,
            width: 256,
            height: 256,
            colorDark : "#000000",
            colorLight : "#ffffff",
            correctLevel : QRCode.CorrectLevel.H
        });
    }
}

function closeShareModal() {
    shareModal.classList.add('hidden');
}

// Permitir que las funciones de modal sean accesibles globalmente desde index.html
window.checkKeyword = checkKeyword;
window.checkSteps = checkSteps;
window.openShareModal = openShareModal;
window.closeShareModal = closeShareModal;

// Cerrar modal al hacer clic fuera
window.onclick = function(event) {
    if (event.target == shareModal) {
        closeShareModal();
    }
}