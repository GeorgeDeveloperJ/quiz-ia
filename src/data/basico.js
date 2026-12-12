// Preguntas de nivel Básico. Cada respuesta se verificó ejecutando el código con Node.
export const BASICO = [
  {
    id: 'b01',
    nivel: 'basico',
    tipo: 'salida',
    enunciado: '¿Qué imprime este código?',
    codigo: 'console.log(0.1 + 0.2 === 0.3);',
    opciones: ['false', 'true', 'TypeError', 'undefined'],
    correcta: 0,
    explicacion:
      'Los números en JavaScript son de coma flotante (IEEE 754). 0.1 + 0.2 da 0.30000000000000004, que no es exactamente 0.3. Para comparar decimales se usa una tolerancia: Math.abs(a - b) < Number.EPSILON.',
  },
  {
    id: 'b02',
    nivel: 'basico',
    tipo: 'salida',
    enunciado: '¿Qué imprime este código?',
    codigo: 'const a = [1, 2, 3];\nconst b = a;\nb.push(4);\nconsole.log(a.length);',
    opciones: ['4', '3', 'TypeError: Assignment to constant variable', 'undefined'],
    correcta: 0,
    explicacion:
      'b = a no copia el array: las dos variables apuntan al mismo objeto. push lo modifica, así que a.length es 4. const impide reasignar la variable, no modificar el array.',
  },
  {
    id: 'b03',
    nivel: 'basico',
    tipo: 'salida',
    enunciado: '¿Qué imprime este código?',
    codigo: 'console.log([10, 1, 2].sort());',
    opciones: ['[ 1, 10, 2 ]', '[ 1, 2, 10 ]', '[ 10, 2, 1 ]', '[ 10, 1, 2 ]'],
    correcta: 0,
    explicacion:
      'Sin función de comparación, sort convierte los elementos a texto y los ordena como cadenas: "1" < "10" < "2". Para números: arr.sort((a, b) => a - b).',
  },
  {
    id: 'b04',
    nivel: 'basico',
    tipo: 'error',
    enunciado: 'Esta función debería devolver la suma del array, pero suma([1, 2, 3]) devuelve NaN. ¿Dónde está el error?',
    codigo:
      'function suma(nums) {\n  let total = 0;\n  for (let i = 0; i <= nums.length; i++) {\n    total += nums[i];\n  }\n  return total;\n}',
    opciones: [
      'La condición del bucle debe ser i < nums.length',
      'total debe declararse con const',
      'El bucle debe empezar en i = 1',
      'Falta convertir nums[i] con Number()',
    ],
    correcta: 0,
    explicacion:
      'Con i <= nums.length el bucle hace una vuelta de más y lee nums[3], que es undefined. 6 + undefined da NaN. Los índices válidos van de 0 a length - 1.',
  },
  {
    id: 'b05',
    nivel: 'basico',
    tipo: 'salida',
    enunciado: '¿Qué imprime este código?',
    codigo: 'console.log("5" - 2, "5" + 2);',
    opciones: ['3 52', '3 7', '52 52', 'NaN 52'],
    correcta: 0,
    explicacion:
      'El operador - solo existe para números, así que "5" se convierte a 5 y da 3. El operador + con una cadena concatena: "5" + 2 es "52".',
  },
  {
    id: 'b06',
    nivel: 'basico',
    tipo: 'salida',
    enunciado: '¿Qué imprime este código?',
    codigo: 'for (var i = 0; i < 3; i++) {\n  setTimeout(() => console.log(i));\n}',
    opciones: ['3 3 3 (en líneas separadas)', '0 1 2 (en líneas separadas)', '2 2 2 (en líneas separadas)', 'undefined (tres veces)'],
    correcta: 0,
    explicacion:
      'var tiene ámbito de función: hay una sola i compartida. Los callbacks se ejecutan después de terminar el bucle, cuando i ya vale 3. Con let cada vuelta tiene su propia i y se imprimiría 0 1 2.',
  },
  {
    id: 'b07',
    nivel: 'basico',
    tipo: 'completar',
    enunciado: '¿Qué método completa el hueco para que se imprima [ 2, 4 ]?',
    codigo: 'const nums = [1, 2, 3, 4];\nconst pares = nums.____(n => n % 2 === 0);\nconsole.log(pares);',
    opciones: ['filter', 'map', 'find', 'some'],
    correcta: 0,
    explicacion:
      'filter devuelve un array nuevo con los elementos que cumplen la condición. map devolvería [false, true, false, true], find solo el primero (2) y some un booleano (true).',
  },
  {
    id: 'b08',
    nivel: 'basico',
    tipo: 'comparar',
    enunciado: 'Ambas funciones intentan saber si x está en el array. ¿Cuál es la diferencia real?',
    codigo:
      'function contieneA(arr, x) {\n  return arr.indexOf(x) > 0;\n}\n\nfunction contieneB(arr, x) {\n  return arr.includes(x);\n}',
    opciones: [
      'contieneA falla cuando x está en la posición 0; contieneB funciona',
      'Son equivalentes en todos los casos',
      'contieneB falla con números negativos',
      'contieneA es correcta y contieneB lanza error con arrays vacíos',
    ],
    correcta: 0,
    explicacion:
      'indexOf devuelve 0 si x es el primer elemento, y 0 > 0 es false. La comprobación correcta sería indexOf(x) !== -1 (o >= 0). includes devuelve directamente un booleano.',
  },
  {
    id: 'b09',
    nivel: 'basico',
    tipo: 'salida',
    enunciado: '¿Qué imprime este código?',
    codigo: 'const original = { a: { b: 1 } };\nconst copia = { ...original };\ncopia.a.b = 2;\nconsole.log(original.a.b);',
    opciones: ['2', '1', 'undefined', 'TypeError'],
    correcta: 0,
    explicacion:
      'El spread hace una copia superficial: copia.a apunta al mismo objeto que original.a. Cambiar copia.a.b cambia también original.a.b. Para una copia profunda se puede usar structuredClone(original).',
  },
  {
    id: 'b10',
    nivel: 'basico',
    tipo: 'error',
    enunciado: 'esMayor(5) devuelve "sí". ¿Por qué?',
    codigo: 'function esMayor(edad) {\n  if (edad = 18) {\n    return "sí";\n  }\n  return "no";\n}',
    opciones: [
      'edad = 18 asigna 18 en vez de comparar, y 18 es truthy',
      'Falta un else antes de return "no"',
      'Las cadenas deben ir con comillas simples',
      'La comparación debería ser edad > 18',
    ],
    correcta: 0,
    explicacion:
      '= es asignación: la condición vale 18, que es truthy, así que siempre entra al if. Para comparar se usa === (o >= 18 para "mayor de edad").',
  },
];
