// Base de datos de ejercicios
const dbEjercicios = {
    "CALENTAMIENTO": ["Corredoras", "Bicicleta", "Elíptica"],
    "PIERNAS": ["Sentadilla libre", "Sentadilla Sisi", "Maquina Smith", "Maquina Hack", "Lunges", "Prensa 45°", "Extensiones", "Femoral Hechado", "Máquina Hip Thrust", "Máquina para de Gluteo", "Máquina Adductores", "Máquina Abductores", "Sentadilla Sumo", "Silla Romana", "Femoral Sentado", "Peso Muerto", "Pantorrillas Parado"],
    "PECTORALES": ["Press Banca Plano", "Press Banca Inclinado", "Planchas", "Paralelas", "Aperturas", "Pec Fly", "Cross Over"],
    "ESPALDA": ["Dominadas", "Jalón Polea Alta (Prono)", "Jalón Polea Alta (Supino)", "Jalón Polea Alta (Neutro)", "Remo Sentado", "Remo T Máquina", "Remo T Barra", "Remo T Inclinado", "Serrocho con Mancuernas", "Pull Over"],
    "HOMBROS": ["Press Militar", "Press Arnold", "Elevaciones Frontales", "Elevaciones Laterales", "Elevaciones Posteriores", "Remo al Cuello", "Encogimiento con Mancuerna"],
    "BICEPS": ["Curl con Barra", "Curl con Mancuerna", "Curl Banca 45°", "Predicador", "Curl Polea Baja", "Curl Concentrado", "Curl Martillo"],
    "TRICEPS": ["Jalón de Polea Triceps", "Jalón de Polea Invertido", "Press Frances", "Copa", "Press Cerrado", "Fondos", "Push-Up", "Patada Triceps"],
    "ANTEBRAZOS": ["Curl Agarre Invertido", "Encogimiento de Manos"]
};

let rutinaState = {};

// Caché de elementos del DOM
const elementsCache = {
    selGrupo: null,
    selEjercicio: null,
    selDia: null,
    inS: null,
    inR: null,
    calentamientoContainer: null,
    scheduleContainer: null
};

// Inicializar
document.addEventListener('DOMContentLoaded', () => {
    initializeElements();
    loadMuscleGroups();
    loadExercises();
});

// Cachear elementos del DOM
function initializeElements() {
    elementsCache.selGrupo = document.getElementById('sel-grupo');
    elementsCache.selEjercicio = document.getElementById('sel-ejercicio');
    elementsCache.selDia = document.getElementById('sel-dia');
    elementsCache.inS = document.getElementById('in-s');
    elementsCache.inR = document.getElementById('in-r');
    elementsCache.calentamientoContainer = document.getElementById('calentamiento-container');
    elementsCache.scheduleContainer = document.getElementById('schedule-container');
}

// Cargar grupos musculares
function loadMuscleGroups() {
    const fragment = document.createDocumentFragment();
    Object.keys(dbEjercicios).forEach(grupo => {
        const opt = document.createElement('option');
        opt.value = grupo;
        opt.innerText = grupo;
        fragment.appendChild(opt);
    });
    elementsCache.selGrupo.appendChild(fragment);
}

// Cargar ejercicios según el grupo muscular
function loadExercises() {
    const grupo = elementsCache.selGrupo.value;
    elementsCache.selEjercicio.innerHTML = "";
    const fragment = document.createDocumentFragment();
    
    dbEjercicios[grupo].forEach(ej => {
        const opt = document.createElement('option');
        opt.value = ej;
        opt.innerText = ej;
        fragment.appendChild(opt);
    });
    elementsCache.selEjercicio.appendChild(fragment);
}

// Actualizar datos del cliente
function updateClientData() {
    const fields = ['nombre', 'edad', 'peso', 'tipo', 'fase', 'duracion'];
    fields.forEach(field => {
        const inputEl = document.getElementById(`in-${field}`);
        const outputEl = document.getElementById(`out-${field}`);
        if (inputEl && outputEl) {
            outputEl.innerText = inputEl.value;
        }
    });
}

// Agregar ejercicio
function addExerciseToSchedule() {
    const dia = elementsCache.selDia.value;
    const grupo = elementsCache.selGrupo.value;
    const ejercicio = elementsCache.selEjercicio.value;
    const s = elementsCache.inS.value;
    const r = elementsCache.inR.value;

    if (!s || !r) {
        alert("Por favor, ingresa Series (S) y Repeticiones (R).");
        return;
    }

    if (grupo === "CALENTAMIENTO") {
        if (!rutinaState["CALENTAMIENTO"]) rutinaState["CALENTAMIENTO"] = [];
        rutinaState["CALENTAMIENTO"].push({ ejercicio, s, r });
    } else {
        if (!rutinaState[dia]) rutinaState[dia] = {};
        if (!rutinaState[dia][grupo]) rutinaState[dia][grupo] = [];
        rutinaState[dia][grupo].push({ ejercicio, s, r });
    }
    
    elementsCache.inS.value = "";
    elementsCache.inR.value = "";

    renderSchedule();
}

// Eliminar ejercicio
function removeExercise(dia, grupo, index) {
    if (dia === "CALENTAMIENTO") {
        rutinaState["CALENTAMIENTO"].splice(index, 1);
        if (rutinaState["CALENTAMIENTO"].length === 0) delete rutinaState["CALENTAMIENTO"];
    } else {
        rutinaState[dia][grupo].splice(index, 1);
        if (rutinaState[dia][grupo].length === 0) delete rutinaState[dia][grupo];
        if (Object.keys(rutinaState[dia]).length === 0) delete rutinaState[dia];
    }
    renderSchedule();
}

// Renderizar calentamiento
function renderCalentamiento() {
    const container = elementsCache.calentamientoContainer;
    container.innerHTML = "";

    if (!rutinaState["CALENTAMIENTO"] || rutinaState["CALENTAMIENTO"].length === 0) {
        return;
    }

    const section = document.createElement('div');
    section.className = 'day-section';
    section.innerHTML = `<h3 class="day-title">CALENTAMIENTO</h3>`;
    
    const table = document.createElement('table');
    table.className = 'routine-table';
    table.innerHTML = `
        <thead>
            <tr class="col-header">
                <td style="text-align:left;">EJERCICIOS</td>
                <td>S</td>
                <td>R</td>
                <td style="width:30px;"></td>
            </tr>
        </thead>
        <tbody></tbody>
    `;
    
    const tbody = table.querySelector('tbody');
    rutinaState["CALENTAMIENTO"].forEach((ex, index) => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${ex.ejercicio}</td>
            <td>${ex.s}</td>
            <td>${ex.r}</td>
            <td style="text-align:center;">
                <button class="delete-btn" onclick="removeExercise('CALENTAMIENTO', '', ${index})" title="Eliminar">X</button>
            </td>
        `;
        tbody.appendChild(row);
    });
    
    section.appendChild(table);
    container.appendChild(section);
}

// Renderizar rutina completa
function renderSchedule() {
    renderCalentamiento();
    
    const container = elementsCache.scheduleContainer;
    container.innerHTML = "";

    const dias = Object.keys(rutinaState).filter(key => key !== "CALENTAMIENTO");
    if (dias.length === 0) {
        container.innerHTML = "<p style='text-align: center; color: #888; margin-top: 50px;'>Aún no se han agregado ejercicios a la rutina.</p>";
        return;
    }

    dias.forEach(dia => {
        const section = document.createElement('div');
        section.className = 'day-section';
        section.innerHTML = `<h3 class="day-title">${dia}</h3>`;

        for (let grupo in rutinaState[dia]) {
            const table = document.createElement('table');
            table.className = 'routine-table';
            table.innerHTML = `
                <thead>
                    <tr><td colspan="4" class="muscle-header">${grupo}</td></tr>
                    <tr class="col-header">
                        <td style="text-align:left;">EJERCICIOS</td>
                        <td>S</td>
                        <td>R</td>
                        <td style="width:30px;"></td>
                    </tr>
                </thead>
                <tbody></tbody>
            `;

            const tbody = table.querySelector('tbody');
            rutinaState[dia][grupo].forEach((ex, index) => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${ex.ejercicio}</td>
                    <td>${ex.s}</td>
                    <td>${ex.r}</td>
                    <td style="text-align:center;">
                        <button class="delete-btn" onclick="removeExercise('${dia}', '${grupo}', ${index})" title="Eliminar">X</button>
                    </td>
                `;
                tbody.appendChild(row);
            });

            section.appendChild(table);
        }
        container.appendChild(section);
    });
}

// Generar PDF de la rutina
function generateAndPrintPDF() {
    const nombreCliente = document.getElementById('in-nombre').value || 'Rutina_Bunker_Xtreme';
    
    // Crear elemento temporal con solo la rutina
    const tempContainer = document.createElement('div');
    tempContainer.style.padding = '20px';
    
    // Copiar calentamiento si existe
    const calentamientoContainer = document.getElementById('calentamiento-container');
    if (calentamientoContainer.innerHTML.trim() !== '') {
        const calentamientoClone = calentamientoContainer.cloneNode(true);
        tempContainer.appendChild(calentamientoClone);
    }
    
    // Copiar schedule/rutina
    const scheduleContainer = document.getElementById('schedule-container');
    const scheduleClone = scheduleContainer.cloneNode(true);
    tempContainer.appendChild(scheduleClone);
    
    const opt = {
        margin: [10, 10, 10, 10],
        filename: `${nombreCliente}.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { 
            scale: 1,
            allowTaint: true,
            useCORS: true,
            windowHeight: 1200,
            windowWidth: 794
        },
        jsPdf: { 
            unit: 'mm', 
            format: 'a4', 
            orientation: 'portrait'
        }
    };
    
    html2pdf()
        .set(opt)
        .from(tempContainer)
        .save();
}