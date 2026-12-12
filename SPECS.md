# SPECS — Quiz de Programación con IA

> Especificación corta. Se escribe **antes** de cualquier línea de código.
> Reto Semanal Dev Unidos · Categoría: IA con agentes.

## 1. Qué hace la app
App web estática (sin backend ni login), en español, para practicar JavaScript con preguntas **de análisis**: leer código, predecir la salida, encontrar el error, completar código y comparar soluciones. Tiene 3 niveles que se desbloquean en orden, un examen cronometrado por nivel con nota final y dos juegos rápidos. Puntos y progreso se guardan en el navegador (`localStorage`).

## 2. Arquitectura
- **Stack:** Vite + JavaScript vanilla (ES modules). Enrutado por hash (`#/nivel/basico`, `#/examen/basico`, …).
- **Capas:** `data/` (preguntas en JSON/JS) · `core/` (lógica pura: nota, desbloqueo, puntos, temporizador, barajado; sin DOM) · `storage/` (lectura y escritura de `localStorage`) · `ui/` (pantallas).
- **Dependencias:** Vite, una librería de resaltado de sintaxis (highlight.js o Prism), Vitest y Playwright. Cada dependencia se aprueba en su PR.
- **Pruebas:** Vitest para `core/`, `storage/` y la validez del banco de preguntas; Playwright para los flujos principales. Corren en CI en cada PR.
- **Publicación:** GitHub Pages, desplegado por una GitHub Action al hacer merge a `main`.

## 3. Contenido
- **30 preguntas** de JavaScript, 10 por nivel (Básico, Intermedio, Avanzado).
- Tipos: *predecir salida*, *encontrar el error*, *completar el código*, *comparar soluciones*. Prohibidas las preguntas de definición ("¿qué es una variable?").
- Cada pregunta: `id` estable, `nivel`, `tipo`, `enunciado`, `código` (opcional), 4 `opciones`, `correcta`, `explicación`.
- Las opciones se barajan al mostrarse, así que ninguna puede hacer referencia a otra ("A y B", "ninguna de las anteriores").
- Cada respuesta correcta se verifica ejecutando el código antes de aceptarla.
- **Banco Verdadero/Falso:** ≥ 15 afirmaciones sobre fragmentos de código, etiquetadas por nivel, cada una con su explicación.
- Una prueba automática valida el banco: ids únicos, 4 opciones, `correcta` en rango, explicación presente y 10 preguntas por nivel.

## 4. Pantallas
1. **Inicio / Mapa de niveles:** los 3 niveles con estado (🔒 bloqueado, disponible, ✅ aprobado), mejor nota y puntos totales. Si hay un examen en curso, ofrece **Continuar examen**.
2. **Práctica:** las 10 preguntas del nivel, una a una y sin tiempo. Al responder muestra si acertó y la explicación. Se puede repetir.
3. **Examen:** 8 preguntas al azar del nivel, con temporizador visible, cuadrícula de preguntas y botones Anterior/Siguiente. Se puede cambiar cualquier respuesta. **Entregar** pide confirmación si quedan preguntas sin responder.
4. **Resultado:** nota, aprobado o suspenso, tiempo usado, revisión de cada pregunta con su explicación, y aviso si se desbloqueó un nivel.
5. **Juegos:** selector con el récord de cada juego.
6. **Contrarreloj:** 60 s para responder tantas preguntas como se pueda.
7. **Verdadero o Falso:** afirmaciones sobre código, con 3 vidas.
8. **Progreso:** puntos, notas por nivel, récords y botón **Reiniciar progreso** (con confirmación).

Diseño responsive (móvil y escritorio). Teclado: `1`–`4` eligen opción, `V`/`F` en el juego de Verdadero o Falso.

## 5. Reglas
**Niveles**
- Básico siempre está disponible. Intermedio se desbloquea al **aprobar** el examen Básico, y Avanzado al aprobar el Intermedio.
- Un nivel desbloqueado nunca se vuelve a bloquear.
- Un nivel bloqueado no se abre ni escribiendo la URL: redirige al inicio.
- El examen está disponible en cuanto el nivel se desbloquea, sin practicar antes.

**Examen**
- Tiempo límite: Básico 5 min · Intermedio 6 min · Avanzado 7 min.
- Nota = `round(aciertos / 8 × 100)`. **Aprueba con ≥ 70**, es decir, al menos 6 de 8 (75).
- El temporizador se basa en una **hora límite guardada**, no en contar ticks, así que sigue siendo exacto con la pestaña en segundo plano.
- Si se recarga o se cierra la pestaña, el examen **se reanuda** con el tiempo que quede. Si el tiempo ya terminó, se entrega solo.
- Al llegar a 0 se entrega automáticamente, y las preguntas sin responder cuentan como fallo.
- Solo puede haber un examen en curso. Para empezar otro hay que entregar o abandonar el actual, y abandonarlo cuenta como entregado.
- Se puede repetir sin límite. Se guarda la **mejor nota**.

**Puntos**
- Práctica: +10 la primera vez que se acierta cada pregunta (se registra por `id`).
- Examen: si se supera la mejor nota anterior, se suma la diferencia (`nueva − anterior`). Así repetir el examen no da puntos infinitos.
- Contrarreloj: +10 por acierto y +5 extra cada 3 aciertos seguidos, sin penalización. Si se acaban las preguntas, se rebarajan y se sigue.
- Verdadero o Falso: +5 por acierto. Termina al perder 3 vidas o al agotar el banco.
- Los juegos usan solo contenido de niveles desbloqueados.

**Persistencia**
- Todo se guarda en `localStorage` bajo una clave con versión (`quiz-ia:v1`).
- Si los datos están corruptos o tienen otra versión, se reinicia el progreso sin romper la app.
- Si `localStorage` no está disponible, la app funciona en memoria y lo avisa.
- Con varias pestañas abiertas, gana la última escritura (es aceptable).

## 6. Fuera de alcance
Login, base de datos, ranking online, multijugador, editor de preguntas, varios idiomas y modo offline o PWA.

## 7. Criterios de aceptación
- Abre desde el enlace de GitHub Pages sin errores en consola.
- Los niveles se desbloquean solo al aprobar, y el examen tiene tiempo, nota y entrega automática.
- Recargar a mitad de examen no reinicia el reloj.
- El progreso sobrevive a recargar la página y se puede reiniciar.
- Hay 30 preguntas revisadas con explicación, y los dos juegos funcionan.
- Las pruebas de Vitest y Playwright pasan en CI.
