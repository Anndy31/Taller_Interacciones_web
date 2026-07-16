# Taller: Construcción de Interacciones Web

## Descripción

Evaluador académico desarrollado en JavaScript puro con Bootstrap 5, que permite registrar estudiantes, calcular promedios, clasificar estados académicos, asignar becas y gestionar un historial completo con búsqueda y ranking. Los datos se persisten en `localStorage` para sobrevivir al cierre del navegador.

## Funcionalidades implementadas

1. **Cuarta nota** — el formulario acepta cuatro notas (0–20) con decimales.
2. **Notas con decimales** — los campos usan `step="0.01"`; el promedio se muestra con `toFixed(2)`.
3. **Carreras ajustadas** — selector con Tecnologías de la Información, Software y Sistemas.
4. **Beca académica** — calculada por carrera y promedio (TI > 18 → 100 %, Software > 17 → 80 %, Sistemas > 16 → 60 %).
5. **Colores de beca** — verde, azul, amarillo o gris según Bootstrap.
6. **Promedio especial** — promedio calculado excluyendo la nota más baja.
7. **Nota máxima y mínima** — mostradas en pantalla junto al resultado.
8. **Conteo por estado** — cuántas notas están aprobadas, en recuperación o reprobadas.
9. **Recomendación académica** — mensaje personalizado según el rango del promedio.
10. **Clasificación de rendimiento** — Alto, Medio, Básico o Bajo.
11. **Historial en memoria y en `localStorage`** — persiste entre sesiones.
12. **Validación de nombres repetidos** — no permite registrar dos estudiantes con el mismo nombre.
13. **Tabla de historial** — botón para listar todos los estudiantes evaluados.
14. **Total de evaluados** — tarjeta con el recuento actualizado en tiempo real.
15. **Conteo general del curso** — aprobados, en recuperación y reprobados del historial completo.
16. **Promedio general del curso** — calculado sobre todos los promedios registrados.
17. **Búsqueda por nombre** — campo de texto + botón para localizar un estudiante.
18. **Ranking** — tabla ordenada de mayor a menor promedio.
19. **Mejor y peor promedio** — identificados al mostrar el ranking.
20. **Objeto estudiante completo** — incluye todos los campos y se muestra en formato JSON.

## Cómo ejecutar la aplicación

1. Clona o descarga el repositorio.
2. Abre `index.html` directamente en cualquier navegador moderno (Chrome, Firefox, Edge).
3. No requiere servidor ni instalación de dependencias.

> Los datos ingresados se guardan automáticamente en el `localStorage` del navegador, por lo que el historial se mantiene al recargar o cerrar la página.

## Estructura del proyecto

```
Taller_Interacciones_Web/
│
├── index.html          # Interfaz de usuario (Bootstrap 5)
├── app.js              # Lógica de la aplicación
├── README.md           # Este archivo
└── informe_taller.pdf  # Informe del taller (entrega académica)
```

## Tecnologías utilizadas

- HTML5
- CSS / Bootstrap 5.3.3
- JavaScript (ES6+)
- Web Storage API (`localStorage`)

## Autor

Estudiante — Taller de Construcción de Interacciones Web  
Fecha de entrega: 17 de julio de 2026
