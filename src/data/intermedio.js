// Preguntas de nivel Intermedio. Cada respuesta se verificó ejecutando el código con Node
// (npm run verify:questions).
export const INTERMEDIO = [
  {
    id: 'i01',
    nivel: 'intermedio',
    tipo: 'salida',
    enunciado: '¿Qué imprime este código?',
    codigo: "console.log(['1', '7', '11'].map(parseInt));",
    opciones: ['[ 1, NaN, 3 ]', '[ 1, 7, 11 ]', '[ 1, NaN, NaN ]', "[ '1', '7', '11' ]"],
    correcta: 0,
    explicacion:
      'map pasa (elemento, índice) y parseInt los interpreta como (texto, base). parseInt("1", 0) usa base 10 → 1; parseInt("7", 1) → NaN porque la base 1 no existe; parseInt("11", 2) lee binario → 3. Solución: map(Number) o map(s => parseInt(s, 10)).',
  },
  {
    id: 'i02',
    nivel: 'intermedio',
    tipo: 'salida',
    enunciado: '¿En qué orden se imprimen las letras?',
    codigo:
      "console.log('A');\nsetTimeout(() => console.log('B'));\nPromise.resolve().then(() => console.log('C'));\nconsole.log('D');",
    opciones: ['A D C B', 'A D B C', 'A C D B', 'A B C D'],
    correcta: 0,
    explicacion:
      'Primero se ejecuta todo el código síncrono (A, D). Después se vacía la cola de microtareas, donde está el then de la promesa (C), y solo entonces se procesan las macrotareas como setTimeout (B), aunque su espera sea 0.',
  },
  {
    id: 'i03',
    nivel: 'intermedio',
    tipo: 'salida',
    enunciado: '¿Qué ocurre al ejecutar este código?',
    codigo: 'let x = 1;\n\nfunction f() {\n  console.log(x);\n  let x = 2;\n}\n\nf();',
    opciones: ['Lanza ReferenceError', 'Imprime 1', 'Imprime undefined', 'Imprime 2'],
    correcta: 0,
    explicacion:
      'La x interna (declarada con let) existe en todo el cuerpo de f y tapa a la externa, pero no se puede usar antes de su declaración: es la "zona muerta temporal" (TDZ). Por eso console.log(x) lanza ReferenceError en vez de leer la x de fuera. Con var imprimiría undefined.',
  },
  {
    id: 'i04',
    nivel: 'intermedio',
    tipo: 'error',
    enunciado: 'new Temporizador().iniciar() lanza "TypeError: Cannot read properties of undefined". ¿Cuál es la causa?',
    codigo:
      'class Temporizador {\n  constructor() {\n    this.segundos = 0;\n  }\n\n  iniciar() {\n    [1, 2, 3].forEach(function () {\n      this.segundos++;\n    });\n  }\n}',
    opciones: [
      'La función normal del forEach tiene su propio this, que es undefined',
      'this.segundos no está declarado como campo de la clase',
      'forEach no puede usarse dentro de un método de clase',
      'Hay que llamar a super() en el constructor',
    ],
    correcta: 0,
    explicacion:
      'Una función normal recibe su propio this según cómo se llama; forEach la llama sin objeto, y como el cuerpo de una clase está en modo estricto, this es undefined. Una función flecha no tiene this propio y usa el del método: forEach(() => { this.segundos++; }).',
  },
  {
    id: 'i05',
    nivel: 'intermedio',
    tipo: 'salida',
    enunciado: '¿Qué imprime este código?',
    codigo:
      'function crearContador() {\n  let c = 0;\n  return { inc: () => ++c, get: () => c };\n}\n\nconst a = crearContador();\nconst b = crearContador();\na.inc();\na.inc();\nb.inc();\nconsole.log(a.get(), b.get());',
    opciones: ['2 1', '3 3', '2 2', '1 1'],
    correcta: 0,
    explicacion:
      'Cada llamada a crearContador crea una variable c nueva, y las funciones devueltas la recuerdan (closure). a y b tienen contadores independientes: a se incrementa dos veces y b una.',
  },
  {
    id: 'i06',
    nivel: 'intermedio',
    tipo: 'completar',
    enunciado: '¿Qué valor inicial completa el hueco para que se imprima { a: 2, b: 1 }?',
    codigo:
      "const palabras = ['a', 'b', 'a'];\nconst cuenta = palabras.reduce((acc, p) => {\n  acc[p] = (acc[p] ?? 0) + 1;\n  return acc;\n}, ____);\nconsole.log(cuenta);",
    opciones: ['{}', '[]', '0', 'null'],
    correcta: 0,
    explicacion:
      'El acumulador debe empezar siendo un objeto vacío. Con 0 o null, acc[p] = … falla o no guarda nada (0 es primitivo y null lanza TypeError). Con [] funcionaría a medias, pero se imprimiría un array con propiedades: [ a: 2, b: 1 ].',
  },
  {
    id: 'i07',
    nivel: 'intermedio',
    tipo: 'comparar',
    enunciado: '¿Cuál es la diferencia entre estas dos funciones?',
    codigo:
      'const esperar = (ms) => new Promise((r) => setTimeout(r, ms));\n\nasync function secuencial() {\n  await esperar(100);\n  await esperar(100);\n}\n\nasync function paralelo() {\n  await Promise.all([esperar(100), esperar(100)]);\n}',
    opciones: [
      'secuencial tarda unos 200 ms y paralelo unos 100 ms',
      'Las dos tardan unos 200 ms porque JavaScript es de un solo hilo',
      'Las dos tardan unos 100 ms',
      'paralelo lanza error porque Promise.all necesita valores, no promesas',
    ],
    correcta: 0,
    explicacion:
      'En secuencial, el segundo temporizador no empieza hasta que termina el primero. En paralelo, los dos empiezan a la vez y Promise.all espera a ambos. Un solo hilo no impide que varias esperas transcurran al mismo tiempo.',
  },
  {
    id: 'i08',
    nivel: 'intermedio',
    tipo: 'salida',
    enunciado: '¿Qué imprime este código?',
    codigo: 'console.log([] == false, null == 0, null >= 0);',
    opciones: ['true false true', 'false false false', 'true true true', 'false false true'],
    correcta: 0,
    explicacion:
      '[] == false convierte ambos a número: [] → "" → 0 y false → 0, así que es true. null == 0 es false porque con == null solo es igual a null y undefined. Pero >= convierte null a número (0), y 0 >= 0 es true.',
  },
  {
    id: 'i09',
    nivel: 'intermedio',
    tipo: 'error',
    enunciado: 'precio(id) devuelve una promesa con el precio, pero total([1, 2]) siempre resuelve a 0. ¿Por qué?',
    codigo:
      'async function total(ids) {\n  let suma = 0;\n  ids.forEach(async (id) => {\n    suma += await precio(id);\n  });\n  return suma;\n}',
    opciones: [
      'forEach no espera a los callbacks async: return suma se ejecuta antes de sumar',
      'suma debería declararse con var para ser visible dentro del callback',
      'await no puede usarse dentro de una función flecha',
      'Hay que escribir return await suma',
    ],
    correcta: 0,
    explicacion:
      'forEach llama al callback y no hace nada con la promesa que devuelve, así que el bucle termina al instante y total devuelve 0. Para esperar en orden se usa for (const id of ids) { suma += await precio(id); }, o Promise.all para hacerlo en paralelo.',
  },
  {
    id: 'i10',
    nivel: 'intermedio',
    tipo: 'salida',
    enunciado: '¿Qué imprime este código?',
    codigo:
      "const config = Object.freeze({\n  tema: 'oscuro',\n  opciones: { idioma: 'es' },\n});\n\nconsole.log(Object.isFrozen(config), Object.isFrozen(config.opciones));",
    opciones: ['true false', 'true true', 'false false', 'false true'],
    correcta: 0,
    explicacion:
      'Object.freeze es superficial: congela las propiedades directas de config, pero el objeto anidado opciones sigue siendo modificable. Para congelar en profundidad hay que recorrer y congelar cada objeto anidado.',
  },
];
