// ─── Base de datos en localStorage ───────────────────────────────────────────
// Clave usada para guardar/leer todos los registros persistidos
const CLAVE_STORAGE = "historialEstudiantes";

// Lee el historial desde localStorage. Si no existe o está vacío, devuelve [].
function leerBaseDeDatos() {
    const contenido = localStorage.getItem(CLAVE_STORAGE);
    if (contenido === null || contenido === "") {
        return [];
    }
    return JSON.parse(contenido);
}

// Escribe la lista completa de estudiantes en localStorage.
function escribirBaseDeDatos(listaEstudiantes) {
    localStorage.setItem(CLAVE_STORAGE, JSON.stringify(listaEstudiantes));
}

// Calcula el siguiente ID autoincremental leyendo el historial guardado.
function obtenerSiguienteId() {
    const listaGuardada = leerBaseDeDatos();
    if (listaGuardada.length === 0) {
        return 1;
    }
    let idMaximo = 0;
    for (const estudiante of listaGuardada) {
        if (estudiante.id > idMaximo) {
            idMaximo = estudiante.id;
        }
    }
    return idMaximo + 1;
}

// ─── Historial en memoria (sincronizado con localStorage al iniciar) ──────────
const historial = leerBaseDeDatos();

// ─── Botones ──────────────────────────────────────────────────────────────────
const btnEvaluar = document.getElementById("btnEvaluar");
const btnLimpiar = document.getElementById("btnLimpiar");
const btnListar = document.getElementById("btnListar");
const btnBuscar = document.getElementById("btnBuscar");
const btnRanking = document.getElementById("btnRanking");

btnEvaluar.addEventListener("click", evaluarEstudiante);
btnLimpiar.addEventListener("click", limpiarFormulario);
btnListar.addEventListener("click", mostrarHistorial);
btnBuscar.addEventListener("click", buscarEstudiante);
btnRanking.addEventListener("click", mostrarRanking);

// Al cargar la página, si ya hay registros guardados actualizamos la tarjeta
if (historial.length > 0) {
    actualizarTarjetaTotales();
}

// ─── 1. Evaluación principal ─────────────────────────────────────────────────
function evaluarEstudiante() {
    const nombre = document.getElementById("nombre").value.trim();
    const carrera = document.getElementById("carrera").value;
    const nota1Texto = document.getElementById("nota1").value;
    const nota2Texto = document.getElementById("nota2").value;
    const nota3Texto = document.getElementById("nota3").value;
    const nota4Texto = document.getElementById("nota4").value;

    if (nombre === "" || carrera === "" ||
        nota1Texto === "" || nota2Texto === "" ||
        nota3Texto === "" || nota4Texto === "") {
        mostrarResultado("Debe completar todos los campos.", "danger");
        return;
    }

    // 2. Decimales: Number() acepta decimales nativamente
    const notas = [
        Number(nota1Texto),
        Number(nota2Texto),
        Number(nota3Texto),
        Number(nota4Texto)
    ];

    if (existeNotaInvalida(notas)) {
        mostrarResultado("Cada nota debe estar entre 0 y 20.", "danger");
        return;
    }

    // 12. Validar nombre repetido contra el historial completo (incluye sesiones anteriores)
    if (existeNombreRepetido(nombre)) {
        mostrarResultado(`Ya existe un estudiante con el nombre "${nombre}" en el historial.`, "warning");
        return;
    }

    const promedio = calcularPromedio(notas);
    const estado = clasificarEstado(promedio);
    const notaMaxima = obtenerNotaMaxima(notas);
    const notaMinima = obtenerNotaMinima(notas);
    const promedioEspecial = calcularPromedioEspecial(notas);
    const beca = calcularBeca(carrera, promedio);
    const rendimiento = clasificarRendimiento(promedio);
    const recomendacion = generarRecomendacion(promedio);
    const conteoNotas = contarNotasPorEstado(notas);

    // 20. Objeto completo del estudiante — se añade id autoincremental
    const estudiante = {
        id: obtenerSiguienteId(),
        nombre: nombre,
        carrera: carrera,
        notas: notas,
        promedio: promedio,
        promedioEspecial: promedioEspecial,
        notaMaxima: notaMaxima,
        notaMinima: notaMinima,
        estado: estado,
        rendimiento: rendimiento,
        beca: beca,
        recomendacion: recomendacion
    };

    mostrarResultado(construirMensaje(estudiante), obtenerColorEstado(estado));
    mostrarBeca(estudiante);
    mostrarEstadisticasNotas(conteoNotas, notaMaxima, notaMinima, promedioEspecial);
    mostrarRecomendacion(recomendacion);
    console.table(estudiante);

    // 11. Guardar en memoria
    historial.push(estudiante);

    // Persistir en localStorage: lee lista actual, agrega el nuevo y reescribe
    const listaGuardada = leerBaseDeDatos();
    listaGuardada.push(estudiante);
    escribirBaseDeDatos(listaGuardada);

    // Mostrar el JSON completo acumulado (toda la base de datos)
    mostrarJSONCompleto(listaGuardada);

    // 14. Actualizar tarjeta de totales
    actualizarTarjetaTotales();
}

// ─── 2. Calcular promedio ─────────────────────────────────────────────────────
function calcularPromedio(notas) {
    let suma = 0;
    for (const nota of notas) {
        suma = suma + nota;
    }
    return suma / notas.length;
}

// ─── Validar notas ────────────────────────────────────────────────────────────
function existeNotaInvalida(notas) {
    for (const nota of notas) {
        if (Number.isNaN(nota) || nota < 0 || nota > 20) {
            return true;
        }
    }
    return false;
}

// ─── Clasificar estado ────────────────────────────────────────────────────────
function clasificarEstado(promedio) {
    if (promedio >= 14) {
        return "Aprobado";
    } else if (promedio >= 10) {
        return "Recuperacion";
    } else {
        return "Reprobado";
    }
}

// ─── 4 & 5. Calcular beca ────────────────────────────────────────────────────
function calcularBeca(carrera, promedio) {
    if (carrera === "TI" && promedio > 18) {
        return "100%";
    } else if (carrera === "Software" && promedio > 17) {
        return "80%";
    } else if (carrera === "Sistemas" && promedio > 16) {
        return "60%";
    } else {
        return "Sin beca";
    }
}

function obtenerColorBeca(beca) {
    switch (beca) {
        case "100%": return "success";
        case "80%": return "primary";
        case "60%": return "warning";
        default: return "secondary";
    }
}

// ─── 6. Promedio especial sin la nota más baja ────────────────────────────────
function calcularPromedioEspecial(notas) {
    const notaMinima = obtenerNotaMinima(notas);
    const indiceMinima = notas.indexOf(notaMinima);
    const notasSinMinima = notas.filter((_nota, indice) => indice !== indiceMinima);
    return calcularPromedio(notasSinMinima);
}

// ─── 7. Nota máxima y mínima ──────────────────────────────────────────────────
function obtenerNotaMaxima(notas) {
    return Math.max(...notas);
}

function obtenerNotaMinima(notas) {
    return Math.min(...notas);
}

// ─── 8. Contar notas por estado ───────────────────────────────────────────────
function contarNotasPorEstado(notas) {
    let aprobadas = 0;
    let recuperacion = 0;
    let reprobadas = 0;

    for (const nota of notas) {
        if (nota >= 14) {
            aprobadas++;
        } else if (nota >= 10) {
            recuperacion++;
        } else {
            reprobadas++;
        }
    }

    return { aprobadas, recuperacion, reprobadas };
}

// ─── 9. Recomendación académica ───────────────────────────────────────────────
function generarRecomendacion(promedio) {
    if (promedio >= 18) {
        return "Excelente desempeño. Mantén el ritmo y apoya a tus compañeros.";
    } else if (promedio >= 14) {
        return "Buen trabajo. Refuerza los temas específicos donde tuviste dificultades.";
    } else if (promedio >= 10) {
        return "Asiste a tutorías y practica ejercicios adicionales para mejorar.";
    } else {
        return "Es necesario repasar los contenidos base y solicitar acompañamiento docente.";
    }
}

// ─── 10. Clasificar rendimiento ───────────────────────────────────────────────
function clasificarRendimiento(promedio) {
    if (promedio >= 18) {
        return "Alto";
    } else if (promedio >= 14) {
        return "Medio";
    } else if (promedio >= 10) {
        return "Básico";
    } else {
        return "Bajo";
    }
}

// ─── 12. Validar nombre repetido ──────────────────────────────────────────────
// Se valida contra el historial en memoria que ya incluye los datos de sesiones anteriores
function existeNombreRepetido(nombre) {
    for (const estudiante of historial) {
        if (estudiante.nombre.toLowerCase() === nombre.toLowerCase()) {
            return true;
        }
    }
    return false;
}

// ─── Construir mensaje principal ──────────────────────────────────────────────
function construirMensaje(estudiante) {
    return `[ID ${estudiante.id}] ${estudiante.nombre} (${estudiante.carrera}) obtuvo un promedio de ` +
        `${estudiante.promedio.toFixed(2)}. Estado: ${estudiante.estado}. ` +
        `Rendimiento: ${estudiante.rendimiento}. ` +
        `Nota máxima: ${estudiante.notaMaxima} | Nota mínima: ${estudiante.notaMinima}.`;
}

// ─── Obtener color por estado ─────────────────────────────────────────────────
function obtenerColorEstado(estado) {
    switch (estado) {
        case "Aprobado": return "success";
        case "Recuperacion": return "warning";
        case "Reprobado": return "danger";
        default: return "secondary";
    }
}

// ─── Mostrar resultado principal ──────────────────────────────────────────────
function mostrarResultado(mensaje, tipo) {
    const resultado = document.getElementById("resultado");
    resultado.className = `alert alert-${tipo} mt-4`;
    resultado.textContent = mensaje;
}

// ─── 4 & 5. Mostrar beca ──────────────────────────────────────────────────────
function mostrarBeca(estudiante) {
    const divBeca = document.getElementById("resultadoBeca");
    const colorBeca = obtenerColorBeca(estudiante.beca);
    divBeca.className = `alert alert-${colorBeca} mt-2`;
    divBeca.textContent = `Beca académica: ${estudiante.beca}`;
}

// ─── 7 & 8. Mostrar estadísticas de notas ────────────────────────────────────
function mostrarEstadisticasNotas(conteoNotas, notaMaxima, notaMinima, promedioEspecial) {
    const divNotas = document.getElementById("resultadoNotas");
    divNotas.className = "alert alert-info mt-2";
    divNotas.textContent =
        `Nota más alta: ${notaMaxima} | Nota más baja: ${notaMinima} | ` +
        `Promedio especial (sin nota mínima): ${promedioEspecial.toFixed(2)} | ` +
        `Aprobadas: ${conteoNotas.aprobadas} | En recuperación: ${conteoNotas.recuperacion} | Reprobadas: ${conteoNotas.reprobadas}`;
}

// ─── 9. Mostrar recomendación ─────────────────────────────────────────────────
function mostrarRecomendacion(recomendacion) {
    const divRecomendacion = document.getElementById("resultadoRecomendacion");
    divRecomendacion.className = "alert alert-secondary mt-2";
    divRecomendacion.textContent = `Recomendación: ${recomendacion}`;
}

// ─── 20. Mostrar JSON completo acumulado ──────────────────────────────────────
// Muestra todos los registros guardados en localStorage, no solo el último
function mostrarJSONCompleto(listaEstudiantes) {
    const salidaJSON = document.getElementById("salidaJSON");
    salidaJSON.classList.remove("d-none");
    salidaJSON.textContent = JSON.stringify(listaEstudiantes, null, 2);
}

// ─── 14, 15 & 16. Tarjeta de totales del curso ───────────────────────────────
function actualizarTarjetaTotales() {
    if (historial.length === 0) return;

    const tarjetaTotales = document.getElementById("tarjetaTotales");

    let aprobados = 0;
    let recuperacion = 0;
    let reprobados = 0;
    let sumaPromedios = 0;

    for (const estudiante of historial) {
        sumaPromedios += estudiante.promedio;
        if (estudiante.estado === "Aprobado") {
            aprobados++;
        } else if (estudiante.estado === "Recuperacion") {
            recuperacion++;
        } else {
            reprobados++;
        }
    }

    const promedioGeneral = sumaPromedios / historial.length;

    tarjetaTotales.className = "alert alert-light border";
    tarjetaTotales.textContent =
        `Total de estudiantes evaluados: ${historial.length} | ` +
        `Aprobados: ${aprobados} | En recuperación: ${recuperacion} | Reprobados: ${reprobados} | ` +
        `Promedio general del curso: ${promedioGeneral.toFixed(2)}`;
}

// ─── 13. Listar estudiantes en tabla ─────────────────────────────────────────
function mostrarHistorial() {
    const tablaHistorial = document.getElementById("tablaHistorial");
    const cuerpoTabla = document.getElementById("cuerpoTabla");

    if (historial.length === 0) {
        tablaHistorial.classList.add("d-none");
        mostrarResultadoBusqueda("No hay estudiantes en el historial aún.", "warning");
        return;
    }

    cuerpoTabla.innerHTML = "";

    for (let indice = 0; indice < historial.length; indice++) {
        const estudiante = historial[indice];
        const fila = document.createElement("tr");
        fila.innerHTML =
            `<td>${estudiante.id}</td>` +
            `<td>${estudiante.nombre}</td>` +
            `<td>${estudiante.carrera}</td>` +
            `<td>${estudiante.promedio.toFixed(2)}</td>` +
            `<td>${estudiante.estado}</td>` +
            `<td>${estudiante.beca}</td>`;
        cuerpoTabla.appendChild(fila);
    }

    tablaHistorial.classList.remove("d-none");
}

// ─── 17. Buscar estudiante por nombre ────────────────────────────────────────
function buscarEstudiante() {
    const textoBusqueda = document.getElementById("campoBusqueda").value.trim().toLowerCase();

    if (textoBusqueda === "") {
        mostrarResultadoBusqueda("Ingrese un nombre para buscar.", "warning");
        return;
    }

    let estudianteEncontrado = null;
    for (const estudiante of historial) {
        if (estudiante.nombre.toLowerCase().includes(textoBusqueda)) {
            estudianteEncontrado = estudiante;
            break;
        }
    }

    if (estudianteEncontrado === null) {
        mostrarResultadoBusqueda(`No se encontró ningún estudiante con el nombre "${textoBusqueda}".`, "danger");
    } else {
        mostrarResultadoBusqueda(
            `[ID ${estudianteEncontrado.id}] ${estudianteEncontrado.nombre} | Carrera: ${estudianteEncontrado.carrera} | ` +
            `Promedio: ${estudianteEncontrado.promedio.toFixed(2)} | Estado: ${estudianteEncontrado.estado} | Beca: ${estudianteEncontrado.beca}`,
            "success"
        );
    }
}

function mostrarResultadoBusqueda(mensaje, tipo) {
    const divBusqueda = document.getElementById("resultadoBusqueda");
    divBusqueda.className = `alert alert-${tipo} mt-2`;
    divBusqueda.textContent = mensaje;
}

// ─── 18 & 19. Ranking de estudiantes ─────────────────────────────────────────
function mostrarRanking() {
    if (historial.length === 0) {
        mostrarResultadoBusqueda("No hay estudiantes en el historial aún.", "warning");
        return;
    }

    const historialOrdenado = historial.slice().sort(
        (estudianteA, estudianteB) => estudianteB.promedio - estudianteA.promedio
    );

    const tablaHistorial = document.getElementById("tablaHistorial");
    const cuerpoTabla = document.getElementById("cuerpoTabla");

    cuerpoTabla.innerHTML = "";

    for (let indice = 0; indice < historialOrdenado.length; indice++) {
        const estudiante = historialOrdenado[indice];
        const fila = document.createElement("tr");
        fila.innerHTML =
            `<td>${indice + 1}</td>` +
            `<td>${estudiante.nombre}</td>` +
            `<td>${estudiante.carrera}</td>` +
            `<td>${estudiante.promedio.toFixed(2)}</td>` +
            `<td>${estudiante.estado}</td>` +
            `<td>${estudiante.beca}</td>`;
        cuerpoTabla.appendChild(fila);
    }

    tablaHistorial.classList.remove("d-none");

    // 19. Mejor y peor promedio
    const estudianteMejor = historialOrdenado[0];
    const estudiantePeor = historialOrdenado[historialOrdenado.length - 1];
    mostrarResultadoBusqueda(
        `Mayor promedio: ${estudianteMejor.nombre} (${estudianteMejor.promedio.toFixed(2)}) | ` +
        `Menor promedio: ${estudiantePeor.nombre} (${estudiantePeor.promedio.toFixed(2)})`,
        "info"
    );
}

// ─── Limpiar formulario ───────────────────────────────────────────────────────
function limpiarFormulario() {
    document.getElementById("nombre").value = "";
    document.getElementById("carrera").value = "";
    document.getElementById("nota1").value = "";
    document.getElementById("nota2").value = "";
    document.getElementById("nota3").value = "";
    document.getElementById("nota4").value = "";
    document.getElementById("campoBusqueda").value = "";
    document.getElementById("resultado").className = "alert mt-4 d-none";
    document.getElementById("resultadoBeca").className = "alert mt-2 d-none";
    document.getElementById("resultadoNotas").className = "alert alert-info mt-2 d-none";
    document.getElementById("resultadoRecomendacion").className = "alert alert-secondary mt-2 d-none";
    document.getElementById("salidaJSON").className = "bg-dark text-white p-3 rounded mt-3 d-none";
}
