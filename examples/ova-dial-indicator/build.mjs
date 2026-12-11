import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { dialFigure } from "../dial-indicator/build.mjs";
import { ovaPage, writeOva } from "../../scripts/ova.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const figure = dialFigure();

const meta = {
  title: "Medir con un indicador de carátula",
  slug: "indicador-de-caratula",
  description:
    "Objeto virtual de aprendizaje sobre el indicador de carátula: cómo el palpador, el resorte y la aguja convierten una diferencia de altura en una lectura, y cómo se compara una pieza contra bloques patrón.",
  author: "Anatomy",
  keywords: ["metrología", "indicador de carátula", "comparador", "bloques patrón", "medición"],
  language: "es",
  version: "1.0",
  license: "CC BY 4.0",
  subject: "Metrología dimensional",
  difficulty: "medium",
  masteryScore: 70,
  typicalLearningTime: "00:30:00",
};

const quiz = {
  questions: [
    {
      prompt: "Una vuelta completa de la aguja, ¿cuánto recorrido del palpador representa?",
      options: [
        { text: "10 px", feedback: "Un bloque entero mide 10 px, pero la aguja da una vuelta entera con 20 px." },
        { text: "20 px", correct: true, feedback: "Correcto: una vuelta equivale a 20 px, así que el bloque de 18 px deja la aguja casi al final de la vuelta." },
        { text: "18 px", feedback: "18 px es la altura del bloque más alto, no lo que dura una vuelta." },
        { text: "Depende del bloque que esté debajo", feedback: "No: la escala es fija, 20 px por vuelta." },
      ],
    },
    {
      prompt: "El carro está sobre el bloque de 14 px. ¿Qué lectura muestra el indicador?",
      options: [
        { text: "14,0 px", correct: true, feedback: "Correcto: el palpador sube exactamente lo que mide el bloque." },
        { text: "18,0 px", feedback: "18 px es el bloque más alto; su lectura solo aparece cuando el palpador está encima de él." },
        { text: "6,0 px", feedback: "No hay ninguna resta que hacer: el palpador se mide desde la cara superior de la base." },
        { text: "0,0 px", feedback: "0 px es lo que lee el palpador cuando no hay bloque bajo él." },
      ],
    },
    {
      prompt: "¿Qué aporta un indicador de carátula frente a una regla graduada?",
      options: [
        { text: "Mide la altura total de la pieza con más dígitos", feedback: "No es un instrumento de medida absoluta: su fuerza está en comparar." },
        { text: "Amplifica una diferencia pequeña para poder leerla", correct: true, feedback: "Correcto: un recorrido pequeño mueve la aguja una vuelta completa, y el resorte la mantiene en contacto." },
        { text: "No necesita ningún patrón de referencia", feedback: "Al contrario: se usa comparando contra un patrón o un cero." },
        { text: "Mide sin tocar la pieza", feedback: "El palpador debe tocar la pieza; sin contacto no hay lectura." },
      ],
    },
    {
      prompt: "¿Por qué la aguja baja con calma en vez de saltar cuando el palpador deja un bloque?",
      options: [
        { text: "Porque el resorte la empuja y el movimiento está amortiguado", correct: true, feedback: "Correcto: el resorte mantiene el contacto y la aguja sigue la caída sin golpear la escala." },
        { text: "Porque la figura está mal calibrada", feedback: "No: el movimiento suave es el comportamiento real del mecanismo." },
        { text: "Porque la aguja está desconectada del palpador", feedback: "Están unidos por el mecanismo; si no, no habría lectura." },
        { text: "Porque la escala mide tiempo", feedback: "La escala mide recorrido, no tiempo." },
      ],
    },
  ],
};

const html = ovaPage({
  meta,
  theme: "light",
  plate: figure.body,
  script: figure.script,
  intro: `<p>Un indicador de carátula no dice cuánto mide una pieza: dice <strong>cuánto se aparta</strong> de una referencia. El palpador toca la superficie, el resorte lo mantiene apoyado y una aguja amplifica cada décima de recorrido hasta hacerla visible. Es el instrumento que convierte «parece más alto» en un número.</p><p class="ova-note">La figura de este objeto es un modelo: la escala está en píxeles del dibujo (20 px por vuelta) para que cada movimiento sea verificable a simple vista.</p>`,
  objectives: [
    "Explicar cómo el contacto del palpador, el resorte y la aguja convierten una diferencia de altura en una lectura.",
    "Leer la escala del indicador sabiendo que una vuelta completa equivale a un recorrido fijo.",
    "Justificar por qué un comparador se usa contra un patrón y no como medida absoluta.",
  ],
  sections: [
    {
      title: "Las piezas de la figura",
      html: `<p>Sobre una base plana con patas se apoya todo el conjunto. Una columna sostiene el reloj, y bajo su aguja hay un carro que corre sobre un riel con topes.</p><p>Sobre el carro descansan tres <strong>bloques patrón</strong> de 18, 14 y 10 px de alto. El <strong>palpador</strong> es la punta que baja desde el reloj; la <strong>aguja</strong>, dentro de la carátula, es la que se lee. El resorte queda dentro del cuerpo del reloj y es lo que mantiene el palpador apoyado sobre la pieza.</p>`,
    },
    {
      title: "Cómo se lee la escala",
      html: `<p>Una vuelta completa de la aguja son <strong>20 px</strong> de recorrido del palpador. Eso fija el criterio: si el palpador sube 10 px, la aguja gira media vuelta; si sube 18 px, gira un 90 % de la vuelta.</p><p>Por eso el bloque más alto (18 px) deja la aguja casi al final de su vuelta: el instrumento está cerca de su límite de lectura, que es justamente cuando conviene elegir otro bloque o reajustar el cero.</p>`,
    },
    {
      title: "Comparar, no medir",
      html: `<p>En metrología el indicador se usa con un patrón: se pone el cero sobre una pieza de referencia y después se cambia la pieza. La aguja muestra la diferencia, no el tamaño. Así se detectan desviaciones de centésimas que una regla nunca mostraría.</p><p>Los tres bloques de la figura cumplen ese papel de patrón: cada uno tiene una altura conocida y la aguja tiene que devolver exactamente esa altura.</p>`,
    },
  ],
  activity: `<p>Recorre la figura y registra qué lectura aparece en cada posición.</p><ol><li>Usa el puntero sobre el carro, o el teclado: <kbd>←</kbd> <kbd>→</kbd> para mover el carro, <kbd>Home</kbd> para ir al primer bloque y <kbd>End</kbd> al último.</li><li>Anota la lectura sobre los bloques de 18, 14 y 10 px.</li><li>Explica por qué la aguja no marca 18 + 14 al pasar de un bloque al siguiente.</li><li>Deja el carro inmóvil un momento: la figura retoma su recorrido sola. ¿Qué te dice eso sobre el resorte?</li></ol>`,
  quiz,
});

const result = writeOva({ dir: join(HERE, "ova"), meta, files: [{ name: "index.html", content: html }] });
console.log("wrote", join("ova", "index.html"), "and", result.zip);
