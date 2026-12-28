// Las 32 provincias (31 + Distrito Nacional)
const PROVINCIAS = [
 {
  "c": 1,
  "nombre": "Distrito Nacional",
  "icono": "🏰",
  "dato": "Zona Colonial",
  "lng": -69.93,
  "lat": 18.47
 },
 {
  "c": 2,
  "nombre": "Azua",
  "icono": "🍈",
  "dato": "Melones y playas del sur",
  "lng": -70.9047,
  "lat": 18.6257
 },
 {
  "c": 3,
  "nombre": "Baoruco",
  "icono": "🍇",
  "dato": "Uvas de Neiba",
  "lng": -71.3308,
  "lat": 18.4895
 },
 {
  "c": 4,
  "nombre": "Barahona",
  "icono": "💎",
  "dato": "Larimar",
  "lng": -71.2476,
  "lat": 18.1747
 },
 {
  "c": 5,
  "nombre": "Dajabón",
  "icono": "🛍️",
  "dato": "Mercado fronterizo",
  "lng": -71.5713,
  "lat": 19.4376
 },
 {
  "c": 6,
  "nombre": "Duarte",
  "icono": "🍫",
  "dato": "Cacao",
  "lng": -70.188,
  "lat": 19.2833
 },
 {
  "c": 7,
  "nombre": "Elías Piña",
  "icono": "🥁",
  "dato": "Cultura fronteriza",
  "lng": -71.7249,
  "lat": 18.9685
 },
 {
  "c": 8,
  "nombre": "El Seibo",
  "icono": "🐂",
  "dato": "Fiestas taurinas",
  "lng": -69.0197,
  "lat": 18.7854
 },
 {
  "c": 9,
  "nombre": "Espaillat",
  "icono": "🍌",
  "dato": "Plátanos de Moca",
  "lng": -70.4918,
  "lat": 19.511
 },
 {
  "c": 10,
  "nombre": "Independencia",
  "icono": "🐊",
  "dato": "Lago Enriquillo",
  "lng": -71.7308,
  "lat": 18.4141
 },
 {
  "c": 11,
  "nombre": "La Altagracia",
  "icono": "🏖️",
  "dato": "Punta Cana",
  "lng": -68.6053,
  "lat": 18.5882
 },
 {
  "c": 12,
  "nombre": "La Romana",
  "icono": "🏛️",
  "dato": "Altos de Chavón",
  "lng": -68.9667,
  "lat": 18.5251
 },
 {
  "c": 13,
  "nombre": "La Vega",
  "icono": "🎭",
  "dato": "Carnaval vegano",
  "lng": -70.7274,
  "lat": 19.0312
 },
 {
  "c": 14,
  "nombre": "María Trinidad Sánchez",
  "icono": "🚤",
  "dato": "Laguna Gri-Gri",
  "lng": -69.9987,
  "lat": 19.4425
 },
 {
  "c": 15,
  "nombre": "Monte Cristi",
  "icono": "⛰️",
  "dato": "El Morro",
  "lng": -71.445,
  "lat": 19.7178
 },
 {
  "c": 16,
  "nombre": "Pedernales",
  "icono": "🦅",
  "dato": "Bahía de las Águilas",
  "lng": -71.5252,
  "lat": 17.9433
 },
 {
  "c": 17,
  "nombre": "Peravia",
  "icono": "🥭",
  "dato": "Mangos de Baní",
  "lng": -70.3695,
  "lat": 18.3511
 },
 {
  "c": 18,
  "nombre": "Puerto Plata",
  "icono": "🚡",
  "dato": "Teleférico",
  "lng": -70.7205,
  "lat": 19.7221
 },
 {
  "c": 19,
  "nombre": "Hermanas Mirabal",
  "icono": "🦋",
  "dato": "Las hermanas Mirabal",
  "lng": -70.3841,
  "lat": 19.3958
 },
 {
  "c": 20,
  "nombre": "Samaná",
  "icono": "🐋",
  "dato": "Ballenas jorobadas",
  "lng": -69.36,
  "lat": 19.24
 },
 {
  "c": 21,
  "nombre": "San Cristóbal",
  "icono": "🗿",
  "dato": "Cuevas del Pomier",
  "lng": -70.2145,
  "lat": 18.5175
 },
 {
  "c": 22,
  "nombre": "San Juan",
  "icono": "🌾",
  "dato": "El granero del sur",
  "lng": -71.3076,
  "lat": 18.8832
 },
 {
  "c": 23,
  "nombre": "San Pedro de Macorís",
  "icono": "⚾",
  "dato": "Cuna de peloteros",
  "lng": -69.4887,
  "lat": 18.6075
 },
 {
  "c": 24,
  "nombre": "Sánchez Ramírez",
  "icono": "⛏️",
  "dato": "Minas de oro",
  "lng": -70.1489,
  "lat": 19.0038
 },
 {
  "c": 25,
  "nombre": "Santiago",
  "icono": "🗼",
  "dato": "El Monumento",
  "lng": -70.9521,
  "lat": 19.3364
 },
 {
  "c": 26,
  "nombre": "Santiago Rodríguez",
  "icono": "🫓",
  "dato": "Casabe",
  "lng": -71.3524,
  "lat": 19.3691
 },
 {
  "c": 27,
  "nombre": "Valverde",
  "icono": "🍚",
  "dato": "Arroz",
  "lng": -71.0304,
  "lat": 19.5956
 },
 {
  "c": 28,
  "nombre": "Monseñor Nouel",
  "icono": "🎨",
  "dato": "Arte de Bonao",
  "lng": -70.4157,
  "lat": 18.9235
 },
 {
  "c": 29,
  "nombre": "Monte Plata",
  "icono": "💦",
  "dato": "Saltos y ríos",
  "lng": -69.8366,
  "lat": 18.8382
 },
 {
  "c": 30,
  "nombre": "Hato Mayor",
  "icono": "🍊",
  "dato": "Cítricos",
  "lng": -69.3478,
  "lat": 18.815
 },
 {
  "c": 31,
  "nombre": "San José de Ocoa",
  "icono": "🥬",
  "dato": "Vegetales de montaña",
  "lng": -70.5142,
  "lat": 18.6085
 },
 {
  "c": 32,
  "nombre": "Santo Domingo",
  "icono": "💡",
  "dato": "Faro a Colón",
  "lng": -69.78,
  "lat": 18.55
 }
];
