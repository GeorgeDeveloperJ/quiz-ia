# PLAN — Quiz de Programación con IA

> Plan de tareas pequeñas, escrito antes del código. Fuente de verdad de reglas: `SPECS.md`.
> Cada paso = 1 rama + 1 Pull Request revisado. No se empieza un paso hasta que el anterior esté
> fusionado y su prueba pase. Marca `[x]` al fusionar.

**Convenciones**
- Rama: `feat/NN-nombre`, `docs/NN-nombre`, `content/NN-nombre`. Nunca commits a `main`.
- Cada PR incluye: qué cambia, cómo se probó (salida de tests / captura) y revisión (usuario o agente revisor).
- Las dependencias nuevas se piden y aprueban en el PR que las introduce.

## Fase 0 — Base del proyecto

### [x] 0. Repositorio y documentos
- Hacer: `git init`, primer commit en `main` con `SPECS.md`, `CLAUDE.md`, `PLAN.md`. Crear repo en GitHub, subir, activar protección de `main` (exigir PR).
- Hecho cuando: el repo existe en GitHub, el historial muestra los documentos antes que cualquier código, y un push directo a `main` es rechazado.
- Probar: `git log --oneline` muestra solo el commit de docs; intentar `git push origin main` con un cambio de prueba falla.

### [x] 1. Esqueleto Vite + Vitest
- Hacer: proyecto Vite vanilla, carpetas `src/data`, `src/core`, `src/storage`, `src/ui`; Vitest con un test trivial. Actualizar comandos en `CLAUDE.md`.
- Hecho cuando: `npm run dev` abre una página "Quiz IA", `npm run build` genera `dist/`, `npm test` pasa.
- Probar: los tres comandos sin errores.

### [x] 2. CI en Pull Requests
- Hacer: GitHub Action que ejecuta `npm ci`, `npm test` y `npm run build` en cada PR.
- Hecho cuando: el PR de este paso muestra el check en verde.
- Probar: un commit con un test roto en una rama temporal pone el check en rojo (luego se revierte).

### [x] 3. Despliegue a GitHub Pages
- Hacer: Action de despliegue al fusionar en `main`; `base` de Vite = ruta del repo.
- Hecho cuando: la página placeholder abre en la URL pública sin errores en consola.
- Probar: abrir la URL tras el merge; revisar consola del navegador.

## Fase 1 — Lógica pura (`src/core`, sin DOM, con TDD)

### [x] 4. Esquema y validador del banco de preguntas
- Hacer: `validateBank()` (ids únicos, 4 opciones, `correcta` 0–3, explicación, tipo válido, opciones sin referencias cruzadas tipo "A y B"/"ninguna de las anteriores", 10 por nivel) y lo mismo para el banco V/F.
- Hecho cuando: tests cubren cada regla con bancos válidos e inválidos.
- Probar: `npx vitest run src/core/validateBank.test.js`.

### [x] 5. Barajado con semilla
- Hacer: `shuffle(arr, rng)` y `pickN(arr, n, rng)` con RNG inyectable; barajado de opciones que conserva el índice correcto.
- Hecho cuando: con la misma semilla el resultado es idéntico; no muta la entrada; la correcta se sigue identificando tras barajar.
- Probar: `npx vitest run src/core/shuffle.test.js`.

### [x] 6. Nota y aprobado
- Hacer: `grade(aciertos, total)` = `round(aciertos/total*100)`; `isPass(nota)` = `nota >= 70`.
- Hecho cuando: 6/8 → 75 aprueba, 5/8 → 63 suspende, 0/8 y 8/8 correctos.
- Probar: `npx vitest run src/core/grading.test.js`.

### [x] 7. Progreso: desbloqueo y puntos
- Hacer: estado de progreso inicial; `isUnlocked(nivel)`; `applyExamResult()` (mejor nota, desbloqueo, suma de la diferencia); `applyPracticeAnswer()` (+10 solo la primera vez por `id`).
- Hecho cuando: aprobar Básico desbloquea Intermedio; suspender no; un nivel nunca se vuelve a bloquear; repetir examen solo suma mejoras; repetir práctica no suma.
- Probar: `npx vitest run src/core/progress.test.js`.

### [x] 8. Sesión de examen y temporizador
- Hacer: `startExam(nivel, now, rng)` (8 preguntas, `deadline` guardado), `answer`, `remaining(now)`, `isExpired(now)`, `submit()`; solo un examen activo.
- Hecho cuando: con reloj falso, el tiempo restante se calcula desde `deadline`; al expirar, las no respondidas cuentan como fallo; reanudar una sesión serializada da el mismo estado.
- Probar: `npx vitest run src/core/exam.test.js`.

### [x] 9. Almacenamiento
- Hacer: `load()`/`save()` bajo `quiz-ia:v1`; datos corruptos o de otra versión → estado inicial; sin `localStorage` → memoria + bandera `storageAvailable=false`; `reset()`.
- Hecho cuando: tests con `localStorage` simulado cubren los cuatro casos.
- Probar: `npx vitest run src/storage`.

## Fase 2 — Contenido Básico (para que la UI tenga datos)

### [x] 10. 10 preguntas Básico
- Hacer: preguntas de análisis (predecir salida, encontrar error, completar, comparar), con explicación.
- Hecho cuando: el validador pasa y cada respuesta se comprobó ejecutando el fragmento (`node`), con la salida pegada en el PR.
- Probar: `npm test`; revisión humana de redacción y dificultad.

## Fase 3 — Interfaz

### [x] 11. Router, layout y E2E base
- Hacer: enrutado por hash, layout común, guardas (nivel bloqueado → inicio). Añadir Playwright con un test de humo.
- Hecho cuando: las rutas cargan; `#/examen/avanzado` con progreso nuevo redirige al inicio.
- Probar: `npm run test:e2e` (humo + guarda).

### [ ] 12. Inicio / mapa de niveles
- Hacer: 3 tarjetas con estado (🔒 / disponible / ✅), mejor nota, puntos totales, "Continuar examen" si hay uno activo.
- Hecho cuando: refleja el estado guardado al recargar.
- Probar: E2E con progreso precargado en `localStorage`.

### [ ] 13. Componente de pregunta + resaltado
- Hacer: añadir librería de resaltado (aprobación en PR); componente que muestra enunciado, código y 4 opciones; teclas `1`–`4`.
- Hecho cuando: el código se ve resaltado; teclado y clic eligen opción.
- Probar: abrir en dev en móvil y escritorio; test E2E de teclado.

### [ ] 14. Pantalla de práctica
- Hacer: 10 preguntas en secuencia, feedback + explicación tras responder, puntos de primera vez.
- Hecho cuando: acertar suma +10 una sola vez por pregunta.
- Probar: E2E: acertar la misma pregunta dos veces → puntos solo suben una vez.

### [ ] 15. Pantalla de examen
- Hacer: temporizador visible, cuadrícula, Anterior/Siguiente, cambiar respuestas, confirmación al entregar con vacías, entrega automática, reanudar tras recargar, abandonar = entregar.
- Hecho cuando: recargar no reinicia el reloj; al llegar a 0 se entrega solo.
- Probar: E2E con reloj controlado (`page.clock`): recarga a mitad y expiración.

### [ ] 16. Pantalla de resultado
- Hacer: nota, aprobado/suspenso, tiempo usado, revisión con explicaciones, aviso de desbloqueo.
- Hecho cuando: aprobar Básico muestra el aviso e Intermedio aparece desbloqueado en inicio.
- Probar: E2E del flujo completo Básico → Intermedio desbloqueado.

### [ ] 17. Pantalla de progreso
- Hacer: puntos, notas por nivel, récords, "Reiniciar progreso" con confirmación; aviso si el almacenamiento no está disponible.
- Hecho cuando: reiniciar vuelve todo al estado inicial.
- Probar: E2E de reinicio.

## Fase 4 — Resto del contenido

### [ ] 18. 10 preguntas Intermedio
### [ ] 19. 10 preguntas Avanzado
### [ ] 20. Banco Verdadero/Falso (≥ 15, por nivel)
- Hecho cuando (cada uno): el validador pasa, respuestas verificadas con `node` (salida en el PR) y revisión humana de dificultad.
- Probar: `npm test`.

## Fase 5 — Juegos

### [ ] 21. Lógica de juegos
- Hacer: en `core/games`: Contrarreloj (60 s, +10, +5 cada 3 seguidos, rebarajar al agotar) y V/F (+5, 3 vidas, fin al agotar); ambos usan solo niveles desbloqueados; récords.
- Hecho cuando: tests cubren puntuación, racha, rebarajado, vidas, filtro por nivel y récord.
- Probar: `npx vitest run src/core/games`.

### [ ] 22. Pantallas de juegos
- Hacer: selector con récords, pantalla Contrarreloj, pantalla V/F (teclas `V`/`F`).
- Hecho cuando: se puede jugar una partida completa de cada uno y el récord se guarda.
- Probar: E2E de una partida de cada juego con reloj controlado.

## Fase 6 — Cierre

### [ ] 23. Pulido
- Hacer: revisión responsive, accesibilidad básica (foco, contraste), sin errores en consola.
- Hecho cuando: todos los criterios de aceptación de `SPECS.md` §7 se cumplen en la URL pública.
- Probar: recorrer la lista de aceptación en producción; `npm test` y `npm run test:e2e` en verde.

### [ ] 24. README y evidencias
- Hacer: README (qué es, enlace, cómo correrlo, cómo se trabajó con IA); carpeta `docs/evidencias/` con capturas y ejemplos de la IA respetando los límites de `CLAUDE.md`; resumen de prompts para la presentación.
- Hecho cuando: el repo contiene todo lo que pide la entrega.
- Probar: un compañero (o agente revisor) sigue el README desde cero y abre la app.
