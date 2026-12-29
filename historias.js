// Historia, fama y figuras de cada provincia
const HISTORIAS = {
 "1": {
  "h": "Aquí nació la ciudad de Santo Domingo, trasladada en 1502 a la orilla oeste del río Ozama. Es la capital del país.",
  "f": [
   "Zona Colonial",
   "Catedral Primada de América",
   "El Malecón"
  ],
  "n": "Juan Pablo Duarte, padre de la patria"
 },
 "2": {
  "h": "Fundada en 1504, es una de las villas más antiguas. En 1844 allí se libró la batalla del 19 de marzo.",
  "f": [
   "Melones y frutas",
   "Playas del sur",
   "Historia de la Independencia"
  ]
 },
 "3": {
  "h": "Tierra ligada a la resistencia del cacique Enriquillo, con Neiba como cabecera, entre la sierra y el lago.",
  "f": [
   "Uvas de Neiba",
   "Balneario Las Marías",
   "Sierra de Neiba"
  ]
 },
 "4": {
  "h": "Fundada en 1802, durante el gobierno de Toussaint Louverture. Creció entre el café, la caña y el mar.",
  "f": [
   "Larimar",
   "Playas como San Rafael",
   "Café de montaña"
  ],
  "n": "María Montez, actriz de Hollywood"
 },
 "5": {
  "h": "Pueblo fronterizo y protagonista de la Guerra de la Restauración, iniciada en Capotillo en 1863.",
  "f": [
   "Mercado binacional",
   "Cerro de Capotillo",
   "Río Masacre"
  ]
 },
 "6": {
  "h": "San Francisco de Macorís, su capital, creció gracias al cacao en las fértiles tierras del Cibao.",
  "f": [
   "Cacao",
   "Carnaval",
   "Loma Quita Espuela"
  ],
  "n": "Julián Javier, pelotero"
 },
 "7": {
  "h": "Provincia de la frontera, con Comendador como capital, marcada por el intercambio entre dos culturas.",
  "f": [
   "Cultura fronteriza",
   "Mercados",
   "Paisajes de montaña"
  ]
 },
 "8": {
  "h": "Villa colonial que en 1808 vio la batalla de Palo Hincado. Conserva tradiciones muy antiguas.",
  "f": [
   "Fiestas de la Santísima Cruz",
   "Ganadería",
   "Playas de Miches, cercanas"
  ],
  "n": "Manuela Díez, madre de Duarte"
 },
 "9": {
  "h": "Moca ha sido tierra de patriotas y de agricultores, clave en la historia del Cibao.",
  "f": [
   "Plátano y café",
   "Iglesia del Sagrado Corazón",
   "Vistas de la Cordillera Septentrional"
  ],
  "n": "Antonio de la Maza, héroe del 30 de mayo"
 },
 "10": {
  "h": "Con Jimaní como capital, guarda el lago más grande del Caribe, por debajo del nivel del mar.",
  "f": [
   "Lago Enriquillo",
   "Cocodrilos e iguanas",
   "Isla Cabritos"
  ]
 },
 "11": {
  "h": "Higüey, su capital, es centro de fe desde la colonia. Hoy es además el gran destino turístico del país.",
  "f": [
   "Punta Cana y Bávaro",
   "Basílica de la Altagracia",
   "Isla Saona"
  ]
 },
 "12": {
  "h": "Creció con la industria del azúcar y luego se transformó con el turismo.",
  "f": [
   "Altos de Chavón",
   "Casa de Campo",
   "Río Chavón"
  ]
 },
 "13": {
  "h": "La villa colonial de la Concepción de La Vega fue de las primeras ciudades de la isla.",
  "f": [
   "Carnaval Vegano",
   "Jarabacoa y Constanza",
   "Santo Cerro"
  ],
  "n": "Juan Bosch, escritor y presidente"
 },
 "14": {
  "h": "Lleva el nombre de la heroína que cosió con Concepción Bona la primera bandera, según la tradición. Su capital es Nagua.",
  "f": [
   "Playa Grande",
   "Laguna Gri-Gri",
   "Cabrera"
  ]
 },
 "15": {
  "h": "En 1895 José Martí y Máximo Gómez firmaron aquí el Manifiesto de Montecristi.",
  "f": [
   "El Morro",
   "Salinas",
   "Cayos Siete Hermanos"
  ],
  "n": "Juan Marichal, leyenda del béisbol"
 },
 "16": {
  "h": "La provincia más al suroeste, con poca población y una naturaleza casi virgen.",
  "f": [
   "Bahía de las Águilas",
   "Hoyo de Pelempito",
   "Laguna de Oviedo"
  ]
 },
 "17": {
  "h": "Baní, su capital, es famosa por su gente trabajadora, sus mangos y su historia.",
  "f": [
   "Mangos",
   "Dunas de Las Calderas",
   "Salinas"
  ],
  "n": "Máximo Gómez, libertador de Cuba"
 },
 "18": {
  "h": "Uno de los primeros puertos de la colonia. Brilló en el siglo XIX con el tabaco y el comercio.",
  "f": [
   "Teleférico",
   "Fortaleza San Felipe",
   "Ámbar"
  ],
  "n": "Gregorio Luperón, héroe restaurador"
 },
 "19": {
  "h": "Antes llamada Salcedo, hoy honra a las hermanas que enfrentaron la dictadura de Trujillo.",
  "f": [
   "Casa Museo Hermanas Mirabal",
   "Murales de Salcedo",
   "Cacao y campos verdes"
  ],
  "n": "Las hermanas Mirabal"
 },
 "20": {
  "h": "En los años 1820 recibió a afroamericanos libres. Su península es un paraíso entre montañas y mar.",
  "f": [
   "Ballenas jorobadas",
   "Salto El Limón",
   "Los Haitises"
  ]
 },
 "21": {
  "h": "Aquí se firmó la primera Constitución dominicana, el 6 de noviembre de 1844.",
  "f": [
   "Cuevas del Pomier",
   "La Toma",
   "Castillo del Cerro"
  ],
  "n": "Felipe Alou, pelotero y mánager"
 },
 "22": {
  "h": "El valle de San Juan fue corazón del cacicazgo de Maguana. Se le llama el granero del sur.",
  "f": [
   "Corral de los Indios",
   "Habichuelas y arroz",
   "Fiestas de San Juan"
  ]
 },
 "23": {
  "h": "El azúcar atrajo inmigrantes de las islas inglesas, los cocolos, que dejaron su cultura.",
  "f": [
   "Béisbol",
   "Los Guloyas",
   "Cueva de las Maravillas, cercana"
  ],
  "n": "Pedro Mir, poeta nacional"
 },
 "24": {
  "h": "Cotuí, su capital, es una villa minera desde la época colonial.",
  "f": [
   "Oro",
   "Presa de Hatillo",
   "Carnaval de Papeluses"
  ],
  "n": "Juan Sánchez Ramírez, líder de 1808"
 },
 "25": {
  "h": "Santiago de los Caballeros nació en la época de Colón y es la capital del Cibao.",
  "f": [
   "El Monumento",
   "Tabaco",
   "Centro León"
  ],
  "n": "Yoryi Morel, pintor"
 },
 "26": {
  "h": "Lleva el nombre de un héroe de la Restauración. Sus montañas guardan tradiciones campesinas.",
  "f": [
   "Casabe de Monción",
   "Presa de Monción",
   "Ríos y lomas"
  ]
 },
 "27": {
  "h": "Mao, su capital, se desarrolló gracias al riego en la línea noroeste.",
  "f": [
   "Arroz",
   "Guineo",
   "Carnaval de Mao"
  ]
 },
 "28": {
  "h": "Bonao, su capital, es conocida como la villa de las hortensias y del arte.",
  "f": [
   "Plaza de la Cultura",
   "Ríos y balnearios",
   "Minería de ferroníquel"
  ],
  "n": "Cándido Bidó, pintor"
 },
 "29": {
  "h": "Provincia verde y tranquila, donde la tradición sitúa los últimos años de Enriquillo, en Boyá.",
  "f": [
   "Salto de Socoa",
   "Los Haitises",
   "Piña y ganado"
  ]
 },
 "30": {
  "h": "Región ganadera y citrícola del Este, puerta a Los Haitises por Sabana de la Mar.",
  "f": [
   "Cítricos",
   "Cueva Fun Fun",
   "Los Haitises"
  ]
 },
 "31": {
  "h": "Valle entre montañas, conocido por su clima fresco.",
  "f": [
   "Vegetales",
   "Clima de montaña",
   "Ríos cristalinos"
  ]
 },
 "32": {
  "h": "Rodea la capital. Se separó del Distrito Nacional como provincia en 2001.",
  "f": [
   "Faro a Colón",
   "Los Tres Ojos",
   "Playa de Boca Chica"
  ],
  "n": "Pedro Martínez, miembro del Salón de la Fama"
 }
};

// [mes, día, mes final, día final, provincia, celebración]
const FIESTAS = [[1, 15, 3, 30, 20, "Temporada de ballenas jorobadas"], [1, 21, 1, 21, 11, "Día de la Altagracia en Higüey"], [1, 26, 1, 26, 1, "Natalicio de Duarte"], [2, 1, 2, 28, 13, "Carnaval Vegano"], [2, 1, 2, 28, 25, "Carnaval de Santiago"], [2, 27, 2, 27, 1, "Día de la Independencia"], [3, 19, 3, 19, 2, "Aniversario de la batalla del 19 de marzo"], [3, 30, 3, 30, 25, "Aniversario de la batalla del 30 de marzo"], [5, 3, 5, 3, 8, "Fiestas de la Santísima Cruz"], [6, 24, 6, 24, 22, "Fiestas de San Juan Bautista"], [6, 29, 6, 29, 23, "Día de San Pedro y los Guloyas"], [7, 25, 7, 25, 25, "Santiago Apóstol"], [8, 4, 8, 4, 1, "Santo Domingo de Guzmán"], [8, 16, 8, 16, 5, "Día de la Restauración en Capotillo"], [9, 24, 9, 24, 13, "Las Mercedes en el Santo Cerro"], [10, 4, 10, 4, 6, "Patronales de San Francisco de Macorís"], [11, 6, 11, 6, 21, "Día de la Constitución"], [11, 25, 11, 25, 19, "Homenaje a las hermanas Mirabal"], [12, 4, 12, 4, 20, "Patronales de Santa Bárbara"]];
