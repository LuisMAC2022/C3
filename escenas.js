// Guion compartido: cada problema es una escena del mismo día en el campus.
// Los textos de respaldo se usan si la entrega de una pareja todavía no carga.
// El orden es el de la película: parada, estacionamiento, charco y cafetería.
const ESCENAS_ORDEN = ["fes_directo", "estacionamiento", "agua", "basura"];
const ESCENAS = {
  fes_directo: {
    hora: "06:40",
    titulo: "La parada",
    color: "#a58bff",
    letra: "F",
    linea: "Cuatro Caminos, antes del amanecer. Primero llega una persona, luego tres, luego veinte. Cada micro se lleva a 35 y los demás esperan el siguiente.",
    pregunta: "¿A qué hora llega todo el mundo?"
  },
  estacionamiento: {
    hora: "07:30",
    titulo: "Los lugares",
    color: "#ffb45e",
    letra: "E",
    linea: "Ella llega en auto. Los sesenta lugares del sector ya están ocupados, así que da otra vuelta, y otra.",
    pregunta: "¿Cuánto espacio necesita la gente que llega?"
  },
  agua: {
    hora: "08:15",
    titulo: "El charco",
    color: "#5ec2ff",
    letra: "≈",
    linea: "Llovió toda la noche. Entre el A4 y el estacionamiento, el pasillo amaneció hecho un pequeño lago, y él lo cruza de puntitas.",
    pregunta: "¿Cuánta agua cabe en ese pasillo?"
  },
  basura: {
    hora: "13:00",
    titulo: "La cafetería",
    color: "#6fdc9a",
    letra: "P",
    linea: "A mediodía los tres coinciden en la cafetería grande. Todos comen, todos tiran algo, y el contenedor queda un poco lejos.",
    pregunta: "¿Dónde debería estar el contenedor para que nadie tenga que buscarlo?"
  }
};
