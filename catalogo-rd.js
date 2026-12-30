// Catálogo curado de destinos de República Dominicana (fotos: Wikimedia Commons).
// Solo datos de presentación; las visitas personales y reacciones viven en app.js + Supabase.
window.CATEGORIAS_RD = [{"id":"playas","nombre":"Playas","color":"#0284c7","fondo":"#e0f2fe","icono":"🏖️","desc":"Arena blanca, aguas turquesas y calas escondidas"},{"id":"montanas","nombre":"Montañas","color":"#15803d","fondo":"#dcfce7","icono":"⛰️","desc":"Cumbres, valles frescos y miradores entre nubes"},{"id":"rios","nombre":"Ríos","color":"#0891b2","fondo":"#cffafe","icono":"💧","desc":"Cascadas, pozas cristalinas y cañones verdes"},{"id":"restaurantes","nombre":"Restaurantes","color":"#0d9488","fondo":"#ccfbf1","icono":"🍽️","desc":"Sabores criollos y mesas con historia local"},{"id":"parques","nombre":"Parques","color":"#16a34a","fondo":"#dcfce7","icono":"🌿","desc":"Parques nacionales, manglares y jardines vivos"},{"id":"historicos","nombre":"Lugares históricos","color":"#0369a1","fondo":"#e0f2fe","icono":"🏛️","desc":"Fortalezas, catedrales y pueblos con siglos de historia"},{"id":"aventuras","nombre":"Aventuras","color":"#22c55e","fondo":"#f0fdf4","icono":"🪂","desc":"Experiencias que suben la adrenalina"}];
window.CATALOGO_RD = [
    {
        "id":  "aguilas",
        "nombre":  "Bahía de las Águilas",
        "cat":  "playas",
        "c":  16,
        "lng":  -71.6615,
        "lat":  17.7555,
        "ubicacion":  "Costa sudoeste de Pedernales",
        "icono":  "🏖️",
        "tagline":  "Arena blanca virgen entre acantilados y un mar turquesa infinito.",
        "descripcion":  "Considerada por muchos la playa más hermosa del Caribe, la Bahía de las Águilas es un tramo virgen de arena finísima y aguas transparentes dentro del Parque Nacional Jaragua. Aquí no hay filas de hoteles ni sombrillas permanentes: solo naturaleza abierta, silencio y un horizonte que parece no terminar.\n\nEs el lugar perfecto para pasar un día con calma, nadar en aguas tranquilas y caminar por la orilla sin multitudes. Por estar dentro de un parque nacional protegido, se pide llevarse de vuelta toda la basura y respetar su ecosistema.",
        "visita":  {
                       "duracion":  "Medio día o día completo",
                       "mejorEpoca":  "De noviembre a abril, con marea baja y viento suave",
                       "comoLlegar":  "Desde Pedernales hasta Las Cuevas (25 min en carro) y luego 20–25 min en lancha; también se entra en vehículo 4x4 por el camino costero.",
                       "consejo":  "Lleva agua, comida, protector solar biodegradable y efectivo para la lancha. Llega temprano para disfrutarla casi sola."
                   },
        "popular":  true,
        "recomendado":  false,
        "ratingBase":  4.9,
        "resenasBase":  1284,
        "fotos":  [
                      {
                          "mini":  "https://upload.wikimedia.org/wikipedia/commons/thumb/9/93/Bahia_de_las_Aguilas_beach.jpg/500px-Bahia_de_las_Aguilas_beach.jpg",
                          "grande":  "https://upload.wikimedia.org/wikipedia/commons/thumb/9/93/Bahia_de_las_Aguilas_beach.jpg/1280px-Bahia_de_las_Aguilas_beach.jpg",
                          "alt":  "Playa de arena blanca en Bahía de las Águilas"
                      },
                      {
                          "mini":  "https://upload.wikimedia.org/wikipedia/commons/thumb/2/20/Bahia_de_las_Aguilas_2.JPG/500px-Bahia_de_las_Aguilas_2.JPG",
                          "grande":  "https://upload.wikimedia.org/wikipedia/commons/thumb/2/20/Bahia_de_las_Aguilas_2.JPG/1280px-Bahia_de_las_Aguilas_2.JPG",
                          "alt":  "Costa virgen de Bahía de las Águilas, Pedernales"
                      },
                      {
                          "mini":  "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a0/Bahia_de_las_Aguilas.jpg/500px-Bahia_de_las_Aguilas.jpg",
                          "grande":  "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a0/Bahia_de_las_Aguilas.jpg/1280px-Bahia_de_las_Aguilas.jpg",
                          "alt":  "Mar turquesa en Bahía de las Águilas"
                      }
                  ],
        "opinionesSemilla":  [
                                 {
                                     "nombre":  "María Fernanda",
                                     "estrellas":  5,
                                     "fecha":  "2026-11-18",
                                     "texto":  "El agua es tan clara que parece una piscina gigante. Tomamos lancha desde Las Cuevas y fue facilísimo. Lleven sombrilla o sombrero porque hay poca sombra natural."
                                 },
                                 {
                                     "nombre":  "Carlos D.",
                                     "estrellas":  5,
                                     "fecha":  "2026-10-04",
                                     "texto":  "Ninguna foto le hace justicia. Vale totalmente el viaje hasta Pedernales; es de lo más limpio y virgen que he visto en RD."
                                 }
                             ]
    },
    {
        "id":  "bavaro",
        "nombre":  "Playa Bávaro",
        "cat":  "playas",
        "c":  11,
        "lng":  -68.4375,
        "lat":  18.6945,
        "ubicacion":  "Punta Cana · La Altagracia",
        "icono":  "🌴",
        "tagline":  "Palmeras infinitas, arena blanca y el clásico azul turquesa de Punta Cana.",
        "descripcion":  "Bávaro es el icono de las playas del este: una franja amplia de arena blanca bordeada por cocoteros, aguas cristalinas de tonos turquesa y una barrera de coral que suaviza el oleaje. Combina hoteles de playa, restaurantes frente al mar, paseos en catamarán y rincones tranquilos para tender la toalla.\n\nEs una base ideal para mezclar playa con excursiones a islas cercanas o deportes acuáticos, o simplemente para dejarse llevar por el ritmo del Caribe.",
        "visita":  {
                       "duracion":  "Día completo",
                       "mejorEpoca":  "Todo el año; de diciembre a abril suele haber menos lluvias",
                       "comoLlegar":  "A unos 25 minutos del Aeropuerto Internacional de Punta Cana por la Autopista del Coral.",
                       "consejo":  "Camina hacia los tramos públicos de Los Corales o Arena Gorda si buscas un ambiente más local y a pie de arena."
                   },
        "popular":  true,
        "recomendado":  false,
        "ratingBase":  4.8,
        "resenasBase":  2310,
        "fotos":  [
                      {
                          "mini":  "https://upload.wikimedia.org/wikipedia/commons/thumb/9/95/2024_-_B%C3%A1varo_Beach_-_03.jpg/500px-2024_-_B%C3%A1varo_Beach_-_03.jpg",
                          "grande":  "https://upload.wikimedia.org/wikipedia/commons/thumb/9/95/2024_-_B%C3%A1varo_Beach_-_03.jpg/1280px-2024_-_B%C3%A1varo_Beach_-_03.jpg",
                          "alt":  "Arena blanca y cocoteros en Playa Bávaro"
                      },
                      {
                          "mini":  "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a8/Playa_Bavaro_310.jpg/500px-Playa_Bavaro_310.jpg",
                          "grande":  "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a8/Playa_Bavaro_310.jpg/1280px-Playa_Bavaro_310.jpg",
                          "alt":  "Playa Bávaro en Punta Cana"
                      },
                      {
                          "mini":  "https://upload.wikimedia.org/wikipedia/commons/thumb/d/df/2023_-_Playa_Bavaro_Punta_Cana_-_04.jpg/500px-2023_-_Playa_Bavaro_Punta_Cana_-_04.jpg",
                          "grande":  "https://upload.wikimedia.org/wikipedia/commons/thumb/d/df/2023_-_Playa_Bavaro_Punta_Cana_-_04.jpg/1280px-2023_-_Playa_Bavaro_Punta_Cana_-_04.jpg",
                          "alt":  "Orilla del mar Caribe en Playa Bávaro"
                      }
                  ],
        "opinionesSemilla":  [
                                 {
                                     "nombre":  "Andrea P.",
                                     "estrellas":  5,
                                     "fecha":  "2026-12-01",
                                     "texto":  "Arena blanquísima y agua tibia. Fuimos en catamarán por la costa y después nos quedamos en la orilla hasta el atardecer, precioso."
                                 },
                                 {
                                     "nombre":  "Roberto M.",
                                     "estrellas":  4,
                                     "fecha":  "2026-09-22",
                                     "texto":  "Hermosa playa, muy concurrida en la zona de los hoteles grandes. Recomiendo alejarse un poco caminando hacia Los Corales para más calma."
                                 }
                             ]
    },
    {
        "id":  "rincon",
        "nombre":  "Playa Rincón",
        "cat":  "playas",
        "c":  20,
        "lng":  -69.255,
        "lat":  19.296,
        "ubicacion":  "Bahía de Samaná · Península de Samaná",
        "icono":  "🐚",
        "tagline":  "Donde las montañas verdes de Samaná terminan en un mar color jade.",
        "descripcion":  "En la costa norte de la península de Samaná, Playa Rincón junta dos mundos en un mismo paisaje: palmeras y laderas verdes por un lado, y arena clara con aguas cristalinas por otro. En días calmados se distingue el fondo marino y se puede caminar larguísimo con mucha tranquilidad.\n\nCerca de la desembocadura del río, pequeños ranchos locales preparan pescado fresco, ideal para almorzar frente al mar.",
        "visita":  {
                       "duracion":  "Día completo",
                       "mejorEpoca":  "De diciembre a mayo; evita días de fuerte oleaje norte",
                       "comoLlegar":  "Desde Las Terrenas (aprox. 1 h) por la carretera a Las Galeras y luego camino rural hacia Playa Rincón, o en lancha desde Samaná.",
                       "consejo":  "Pregunta por el estado del camino si ha llovido. Entre enero y marzo puedes combinarla con avistamiento de ballenas en la bahía."
                   },
        "popular":  false,
        "recomendado":  true,
        "ratingBase":  4.9,
        "resenasBase":  684,
        "fotos":  [
                      {
                          "mini":  "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f2/Playa_de_Rinc%C3%B3n%2C_en_la_Bah%C3%ADa_de_Rinc%C3%B3n%2C_Dominican_Republic.jpg/500px-Playa_de_Rinc%C3%B3n%2C_en_la_Bah%C3%ADa_de_Rinc%C3%B3n%2C_Dominican_Republic.jpg",
                          "grande":  "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f2/Playa_de_Rinc%C3%B3n%2C_en_la_Bah%C3%ADa_de_Rinc%C3%B3n%2C_Dominican_Republic.jpg/1280px-Playa_de_Rinc%C3%B3n%2C_en_la_Bah%C3%ADa_de_Rinc%C3%B3n%2C_Dominican_Republic.jpg",
                          "alt":  "Playa Rincón en la bahía de Rincón, Samaná"
                      },
                      {
                          "mini":  "https://upload.wikimedia.org/wikipedia/commons/thumb/7/72/20220124-DJI_0200.jpg/500px-20220124-DJI_0200.jpg",
                          "grande":  "https://upload.wikimedia.org/wikipedia/commons/thumb/7/72/20220124-DJI_0200.jpg/1280px-20220124-DJI_0200.jpg",
                          "alt":  "Vista aérea de Playa Rincón en Samaná"
                      },
                      {
                          "mini":  "https://upload.wikimedia.org/wikipedia/commons/thumb/5/54/Cabo_Cabr%C3%B3n%2C_%28Rinc%C3%B3n_Beach%29_Saman%C3%A1%2C_DR.JPG/500px-Cabo_Cabr%C3%B3n%2C_%28Rinc%C3%B3n_Beach%29_Saman%C3%A1%2C_DR.JPG",
                          "grande":  "https://upload.wikimedia.org/wikipedia/commons/thumb/5/54/Cabo_Cabr%C3%B3n%2C_%28Rinc%C3%B3n_Beach%29_Saman%C3%A1%2C_DR.JPG/1280px-Cabo_Cabr%C3%B3n%2C_%28Rinc%C3%B3n_Beach%29_Saman%C3%A1%2C_DR.JPG",
                          "alt":  "Cabo Cabrón junto a Playa Rincón, Samaná"
                      }
                  ],
        "opinionesSemilla":  [
                                 {
                                     "nombre":  "Lucía G.",
                                     "estrellas":  5,
                                     "fecha":  "2026-10-15",
                                     "texto":  "Fui un viernes y estábamos poquísimas personas. El color del agua y el pescado con tostones en la orilla fueron lo mejor."
                                 },
                                 {
                                     "nombre":  "Miguel Ángel",
                                     "estrellas":  5,
                                     "fecha":  "2026-08-29",
                                     "texto":  "Una joya escondida de Samaná. El camino tiene curvas y piedras al final, pero llegar ahí vale cada kilómetro."
                                 }
                             ]
    },
    {
        "id":  "macao",
        "nombre":  "Playa Macao",
        "cat":  "playas",
        "c":  11,
        "lng":  -68.53408,
        "lat":  18.77252,
        "ubicacion":  "Macao · norte de Punta Cana",
        "icono":  "🏄",
        "tagline":  "Una playa abierta con olas, pescadores locales y acantilados al atardecer.",
        "descripcion":  "Macao tiene un carácter distinto a las playas resguardadas por arrecife: arena dorada, olas que invitan a surfear y una comunidad pesquera con sabor auténtico. Es uno de los pocos tramos de la zona de Punta Cana donde conviven surfistas, familias dominicanas y pescadores con sus botes en la arena.\n\nSobre los acantilados que la flanquean se abre una vista espectacular de la costa, especialmente cuando baja el sol.",
        "visita":  {
                       "duracion":  "Medio día",
                       "mejorEpoca":  "Todo el año; mejores olas para surf de diciembre a marzo",
                       "comoLlegar":  "A unos 30 minutos al norte de Bávaro por carretera asfaltada hasta la entrada de Macao.",
                       "consejo":  "Prueba el pescado frito con tostones en los comedores de la orilla y pregunta por el canal de baño más tranquilo."
                   },
        "popular":  false,
        "recomendado":  true,
        "ratingBase":  4.7,
        "resenasBase":  542,
        "fotos":  [
                      {
                          "mini":  "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a4/Playa_Macao.jpg/500px-Playa_Macao.jpg",
                          "alt":  "Orilla de arena dorada en Playa Macao",
                          "grande":  "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a4/Playa_Macao.jpg/1280px-Playa_Macao.jpg"
                      },
                      {
                          "mini":  "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7c/Playa_Macao_Dominican_Republic.jpg/500px-Playa_Macao_Dominican_Republic.jpg",
                          "alt":  "Oleaje y cocoteros en Playa Macao",
                          "grande":  "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7c/Playa_Macao_Dominican_Republic.jpg/1280px-Playa_Macao_Dominican_Republic.jpg"
                      },
                      {
                          "mini":  "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b4/Dominican_Republic_Landscape_Cliff.jpg/500px-Dominican_Republic_Landscape_Cliff.jpg",
                          "alt":  "Acantilados frente a Playa Macao",
                          "grande":  "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b4/Dominican_Republic_Landscape_Cliff.jpg/1280px-Dominican_Republic_Landscape_Cliff.jpg"
                      }
                  ],
        "opinionesSemilla":  [
                                 {
                                     "nombre":  "Diego R.",
                                     "estrellas":  5,
                                     "fecha":  "2026-11-02",
                                     "texto":  "Tomé mi primera clase de surf aquí y salí encantado. Menos artificial que otras playas de la zona, con ambiente de pueblo pesquero."
                                 },
                                 {
                                     "nombre":  "Sofía T.",
                                     "estrellas":  4,
                                     "fecha":  "2026-09-10",
                                     "texto":  "Buenas olas y lindos acantilados para fotos. El oleaje es más fuerte que en Bávaro, así que con niños pequeños hay que cuidarlos de cerca."
                                 }
                             ]
    },
    {
        "id":  "terrenas",
        "nombre":  "Las Terrenas",
        "cat":  "playas",
        "c":  20,
        "lng":  -69.5305,
        "lat":  19.3175,
        "ubicacion":  "Costa norte de Samaná",
        "icono":  "🌅",
        "tagline":  "Pueblo bohemio entre cocoteros, playas largas y buena gastronomía.",
        "descripcion":  "Las Terrenas mezcla el ritmo relajado de un pueblo costero dominicano con cafés, restaurantes internacionales y pequeños puestos de artesanía a pie de playa. Sus orillas —Playa Las Terrenas, Punta Popy y Playa Bonita— tienen cocoteros que llegan casi hasta el agua.\n\nEs además la base perfecta para descubrir lo mejor de Samaná: el Salto El Limón, Playa Rincón, Los Haitises y la temporada de ballenas jorobadas.",
        "visita":  {
                       "duracion":  "2 a 4 días",
                       "mejorEpoca":  "De diciembre a abril para playa; enero a marzo para ballenas",
                       "comoLlegar":  "Desde Santo Domingo toma la Autopista del Nordeste y el puente sobre la bahía (aprox. 2.5 h) hasta Samaná y luego Las Terrenas.",
                       "consejo":  "Alquila una moto o un carro pequeño para recorrer las playas de los alrededores con total libertad."
                   },
        "popular":  true,
        "recomendado":  false,
        "ratingBase":  4.8,
        "resenasBase":  1560,
        "fotos":  [
                      {
                          "mini":  "https://upload.wikimedia.org/wikipedia/commons/thumb/8/87/Las_Terrenas_beach_1.JPG/500px-Las_Terrenas_beach_1.JPG",
                          "alt":  "Arena y palmeras en la playa de Las Terrenas",
                          "grande":  "https://upload.wikimedia.org/wikipedia/commons/thumb/8/87/Las_Terrenas_beach_1.JPG/1280px-Las_Terrenas_beach_1.JPG"
                      },
                      {
                          "mini":  "https://upload.wikimedia.org/wikipedia/commons/thumb/2/26/Las_Terrenas_beach_5.JPG/500px-Las_Terrenas_beach_5.JPG",
                          "alt":  "Costa caribeña en Las Terrenas, Samaná",
                          "grande":  "https://upload.wikimedia.org/wikipedia/commons/thumb/2/26/Las_Terrenas_beach_5.JPG/1280px-Las_Terrenas_beach_5.JPG"
                      },
                      {
                          "mini":  "https://upload.wikimedia.org/wikipedia/commons/thumb/5/51/Las_Terrenas_beach_7.JPG/500px-Las_Terrenas_beach_7.JPG",
                          "alt":  "Orilla del mar en Las Terrenas",
                          "grande":  "https://upload.wikimedia.org/wikipedia/commons/thumb/5/51/Las_Terrenas_beach_7.JPG/1280px-Las_Terrenas_beach_7.JPG"
                      }
                  ],
        "opinionesSemilla":  [
                                 {
                                     "nombre":  "Valeria N.",
                                     "estrellas":  5,
                                     "fecha":  "2026-12-10",
                                     "texto":  "Me encanta que puedas caminar por la playa a la sombra de las palmeras y luego sentarte a cenar buenísima comida en la misma calle."
                                 },
                                 {
                                     "nombre":  "Juan José",
                                     "estrellas":  4,
                                     "fecha":  "2026-10-28",
                                     "texto":  "Muy bonito pueblo para quedarse varios días y recorrer Samaná. Las Terrenas tiene vida propia sin sentirse gigante."
                                 }
                             ]
    },
    {
        "id":  "picoduarte",
        "nombre":  "Pico Duarte",
        "cat":  "montanas",
        "c":  25,
        "lng":  -70.99805,
        "lat":  19.02299,
        "ubicacion":  "Parque Armando Bermúdez · Cordillera Central",
        "icono":  "🏔️",
        "tagline":  "La cumbre más alta del Caribe, a 3,098 metros entre pinos y nubes.",
        "descripcion":  "Con 3,098 metros sobre el nivel del mar, el Pico Duarte es el techo del Caribe. La ruta clásica sale de La Ciénaga y atraviesa ríos cristalinos, bosques de pino caribeño y valles de montaña antes de llegar a la loma de La Compartición, campamento base de la subida final.\n\nLlegar a la cumbre con su busto de Juan Pablo Duarte y ver el mar de nubes bajo tus pies es una experiencia inolvidable para cualquier amante de la montaña.",
        "visita":  {
                       "duracion":  "2 a 3 días (ida y vuelta con pernocte)",
                       "mejorEpoca":  "De diciembre a marzo, con madrugadas despejadas y frías",
                       "comoLlegar":  "Desde La Vega hasta Jarabacoa y luego La Ciénaga, punto oficial de registro del parque, donde se coordinan guía y mulas.",
                       "consejo":  "Contrata siempre guía autorizado en La Ciénaga, lleva ropa térmica para la madrugada (puede bajar de 0 °C) y camina sin prisa el primer día."
                   },
        "popular":  false,
        "recomendado":  true,
        "ratingBase":  4.9,
        "resenasBase":  412,
        "fotos":  [
                      {
                          "mini":  "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5a/Pico_Duarte_2010_-_Desde_La_Pelona_-_panoramio.jpg/500px-Pico_Duarte_2010_-_Desde_La_Pelona_-_panoramio.jpg",
                          "grande":  "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5a/Pico_Duarte_2010_-_Desde_La_Pelona_-_panoramio.jpg/1280px-Pico_Duarte_2010_-_Desde_La_Pelona_-_panoramio.jpg",
                          "alt":  "Macizo del Pico Duarte visto desde La Pelona"
                      },
                      {
                          "mini":  "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e3/CumbrePDuarte.jpg/500px-CumbrePDuarte.jpg",
                          "grande":  "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e3/CumbrePDuarte.jpg/1280px-CumbrePDuarte.jpg",
                          "alt":  "Cima del Pico Duarte"
                      },
                      {
                          "mini":  "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4c/Hispaniolanpineforest.jpg/500px-Hispaniolanpineforest.jpg",
                          "grande":  "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4c/Hispaniolanpineforest.jpg/1280px-Hispaniolanpineforest.jpg",
                          "alt":  "Bosque de pinos criollos en el parque del Pico Duarte"
                      }
                  ],
        "opinionesSemilla":  [
                                 {
                                     "nombre":  "Pedro Luis",
                                     "estrellas":  5,
                                     "fecha":  "2026-11-21",
                                     "texto":  "Subimos por La Ciénaga en dos días. La noche en la cabaña fue fría pero amanecer en la cumbre con ese sol saliendo entre nubes vale todo."
                                 },
                                 {
                                     "nombre":  "Nathalie V.",
                                     "estrellas":  5,
                                     "fecha":  "2026-10-12",
                                     "texto":  "El paisaje del valle de Lilao es de otro mundo. Prepárense físicamente y lleven buena capa impermeable, el clima cambia rápido."
                                 }
                             ]
    },
    {
        "id":  "redonda",
        "nombre":  "Montaña Redonda",
        "cat":  "montanas",
        "c":  8,
        "lng":  -68.918,
        "lat":  18.983,
        "ubicacion":  "Miches · El Seibo",
        "icono":  "⛰️",
        "tagline":  "Un mirador de césped con vistas de 360° hasta el mar y la laguna.",
        "descripcion":  "Montaña Redonda es un cerro suavemente redondeado que se alza entre Miches y El Seibo, coronado por palmeras y columpios que parecen flotar sobre el valle. Desde la cima se ven la bahía de Samaná, la laguna de Rincón, franjas de playa y montañas verdes en todas direcciones.\n\nEl subir en vehículos 4x4 locales por laderas empinadas es parte de la emoción, y arriba el ambiente es sencillo, fresco y muy fotogénico.",
        "visita":  {
                       "duracion":  "Medio día (3 a 4 horas)",
                       "mejorEpoca":  "Mañanas de 7:00 a 10:00 a. m. antes de que se formen nubes",
                       "comoLlegar":  "Desde Miches en dirección a El Seibo, cruza hacia el paraje Montaña Redonda; el tramo final se hace en 4x4 con operadores locales.",
                       "consejo":  "Paga la entrada y el transporte local al pie del cerro; usa calzado con buen agarre para subir a los miradores."
                   },
        "popular":  true,
        "recomendado":  false,
        "ratingBase":  4.8,
        "resenasBase":  930,
        "fotos":  [
                      {
                          "mini":  "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3a/Miches%2C_El_Seibo%2C_Dominican_Republic_3.jpg/500px-Miches%2C_El_Seibo%2C_Dominican_Republic_3.jpg",
                          "grande":  "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3a/Miches%2C_El_Seibo%2C_Dominican_Republic_3.jpg/1280px-Miches%2C_El_Seibo%2C_Dominican_Republic_3.jpg",
                          "alt":  "Vista panorámica de Montaña Redonda en Miches"
                      },
                      {
                          "mini":  "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6e/Miches%2C_El_Seibo%2C_Dominican_Republic_2.jpg/500px-Miches%2C_El_Seibo%2C_Dominican_Republic_2.jpg",
                          "grande":  "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6e/Miches%2C_El_Seibo%2C_Dominican_Republic_2.jpg/960px-Miches%2C_El_Seibo%2C_Dominican_Republic_2.jpg",
                          "alt":  "Laderas verdes de Montaña Redonda"
                      },
                      {
                          "mini":  "https://upload.wikimedia.org/wikipedia/commons/thumb/1/13/Miches%2C_El_Seibo%2C_Dominican_Republic_6.jpg/500px-Miches%2C_El_Seibo%2C_Dominican_Republic_6.jpg",
                          "grande":  "https://upload.wikimedia.org/wikipedia/commons/thumb/1/13/Miches%2C_El_Seibo%2C_Dominican_Republic_6.jpg/1280px-Miches%2C_El_Seibo%2C_Dominican_Republic_6.jpg",
                          "alt":  "Montaña Redonda, El Seibo"
                      }
                  ],
        "opinionesSemilla":  [
                                 {
                                     "nombre":  "Camila R.",
                                     "estrellas":  5,
                                     "fecha":  "2026-11-30",
                                     "texto":  "Llegamos a las 8 de la mañana y no había niebla, se veía hasta el mar. Los columpios y las palmeras parecen una postal."
                                 },
                                 {
                                     "nombre":  "Fernando A.",
                                     "estrellas":  5,
                                     "fecha":  "2026-09-14",
                                     "texto":  "La subida en 4x4 es toda una aventura. Arriba hace fresco y el viento pega rico; llévense una casaca ligera."
                                 }
                             ]
    },
    {
        "id":  "constanza",
        "nombre":  "Valle de Constanza",
        "cat":  "montanas",
        "c":  13,
        "lng":  -70.7438,
        "lat":  18.9093,
        "ubicacion":  "Cordillera Central · La Vega",
        "icono":  "🌻",
        "tagline":  "Clima fresco de montaña, campos de flores y fresas en las alturas.",
        "descripcion":  "Constanza es un valle fértil a más de 1,100 metros de altitud rodeado por las cumbres de la Cordillera Central. Su aire fresco, sus campos de fresas, hortalizas y flores y sus atardeceres dorados sobre las lomas le dan una personalidad única en el Caribe.\n\nEs también punto de partida para visitar el Salto de Aguas Blancas, los campos de cultivo altoandino y senderos hacia los parques nacionales de la zona.",
        "visita":  {
                       "duracion":  "1 a 2 días",
                       "mejorEpoca":  "Todo el año; enero y febrero son los meses más frescos",
                       "comoLlegar":  "Desde La Vega o Bonao por carretera de montaña asfaltada de curvas panorámicas (1.5 a 2 h desde La Vega).",
                       "consejo":  "Lleva un suéter ligero para las noches y madrugadas; pide permiso antes de entrar a parcelas de fresas y flores."
                   },
        "popular":  false,
        "recomendado":  true,
        "ratingBase":  4.7,
        "resenasBase":  768,
        "fotos":  [
                      {
                          "mini":  "https://upload.wikimedia.org/wikipedia/commons/thumb/6/61/Valle_de_Constanza.jpg/500px-Valle_de_Constanza.jpg",
                          "grande":  "https://upload.wikimedia.org/wikipedia/commons/thumb/6/61/Valle_de_Constanza.jpg/1280px-Valle_de_Constanza.jpg",
                          "alt":  "Valle de Constanza rodeado de montañas"
                      },
                      {
                          "mini":  "https://upload.wikimedia.org/wikipedia/commons/thumb/2/29/Valle_de_Constanza_durante_el_amanecer.jpg/500px-Valle_de_Constanza_durante_el_amanecer.jpg",
                          "grande":  "https://upload.wikimedia.org/wikipedia/commons/thumb/2/29/Valle_de_Constanza_durante_el_amanecer.jpg/1280px-Valle_de_Constanza_durante_el_amanecer.jpg",
                          "alt":  "Amanecer sobre el valle de Constanza"
                      },
                      {
                          "mini":  "https://upload.wikimedia.org/wikipedia/commons/thumb/1/10/Paisaje_de_las_monta%C3%B1as_2_-_panoramio.jpg/500px-Paisaje_de_las_monta%C3%B1as_2_-_panoramio.jpg",
                          "grande":  "https://upload.wikimedia.org/wikipedia/commons/thumb/1/10/Paisaje_de_las_monta%C3%B1as_2_-_panoramio.jpg/1280px-Paisaje_de_las_monta%C3%B1as_2_-_panoramio.jpg",
                          "alt":  "Paisaje montañoso en Constanza, La Vega"
                      }
                  ],
        "opinionesSemilla":  [
                                 {
                                     "nombre":  "Gabriela M.",
                                     "estrellas":  5,
                                     "fecha":  "2026-12-05",
                                     "texto":  "Amanecer en Constanza con la neblina bajando por las montañas es de otro planeta. Compramos fresas fresquísimas en la carretera."
                                 },
                                 {
                                     "nombre":  "Ramón E.",
                                     "estrellas":  4,
                                     "fecha":  "2026-11-03",
                                     "texto":  "Clima delicioso y gente muy amable. Ideal para desconectarse del calor de la ciudad y comer rico."
                                 }
                             ]
    },
    {
        "id":  "chavon",
        "nombre":  "Río Chavón",
        "cat":  "rios",
        "c":  12,
        "lng":  -68.89,
        "lat":  18.424,
        "ubicacion":  "Tramo bajo · La Romana",
        "icono":  "🛶",
        "tagline":  "Cañones de piedra caliza, vegetación exuberante y paseos en bote.",
        "descripcion":  "El río Chavón serpentea entre paredes de piedra caliza y selva tropical antes de desembocar frente a la costa caribeña de La Romana. Sus aguas tranquilas en el tramo bajo invitan a recorrerlo en bote, lancha o kayak pasando por islitas fluviales y riberas llenas de palmeras.\n\nEn sus orillas se rodaron escenas clásicas del cine de aventuras y desde sus terrazas rocosas se contempla el pueblo artístico de Altos de Chavón.",
        "visita":  {
                       "duracion":  "2 a 3 horas en bote",
                       "mejorEpoca":  "Mañanas soleadas para apreciar los reflejos en el agua",
                       "comoLlegar":  "Embarcaderos en la desembocadura del Chavón, cerca de Casa de Campo y del puente de la carretera La Romana–Higüey.",
                       "consejo":  "Combina el paseo por el río con la vista panorámica de Altos de Chavón al caer la tarde."
                   },
        "popular":  false,
        "recomendado":  true,
        "ratingBase":  4.7,
        "resenasBase":  520,
        "fotos":  [
                      {
                          "mini":  "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5a/Altos_de_Chav%C3%B3n%2C_la_Romana%2C_Dominican_Republic--_Picturesque_Chavon_River_With_Mountains.jpg/500px-Altos_de_Chav%C3%B3n%2C_la_Romana%2C_Dominican_Republic--_Picturesque_Chavon_River_With_Mountains.jpg",
                          "grande":  "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5a/Altos_de_Chav%C3%B3n%2C_la_Romana%2C_Dominican_Republic--_Picturesque_Chavon_River_With_Mountains.jpg/1280px-Altos_de_Chav%C3%B3n%2C_la_Romana%2C_Dominican_Republic--_Picturesque_Chavon_River_With_Mountains.jpg",
                          "alt":  "Río Chavón entre montañas tropicales"
                      },
                      {
                          "mini":  "https://upload.wikimedia.org/wikipedia/commons/thumb/e/ee/View-of-Chav%C3%B3n-River-from-Altos-de-Chav%C3%B3n.jpg/500px-View-of-Chav%C3%B3n-River-from-Altos-de-Chav%C3%B3n.jpg",
                          "grande":  "https://upload.wikimedia.org/wikipedia/commons/thumb/e/ee/View-of-Chav%C3%B3n-River-from-Altos-de-Chav%C3%B3n.jpg/1280px-View-of-Chav%C3%B3n-River-from-Altos-de-Chav%C3%B3n.jpg",
                          "alt":  "Vista del río Chavón desde Altos de Chavón"
                      },
                      {
                          "mini":  "https://upload.wikimedia.org/wikipedia/commons/thumb/b/bf/Alto_de_Chavon_-_Dominican_Republic.jpg/500px-Alto_de_Chavon_-_Dominican_Republic.jpg",
                          "grande":  "https://upload.wikimedia.org/wikipedia/commons/thumb/b/bf/Alto_de_Chavon_-_Dominican_Republic.jpg/1280px-Alto_de_Chavon_-_Dominican_Republic.jpg",
                          "alt":  "Río Chavón en La Romana"
                      }
                  ],
        "opinionesSemilla":  [
                                 {
                                     "nombre":  "Esteban L.",
                                     "estrellas":  5,
                                     "fecha":  "2026-10-20",
                                     "texto":  "Hicimos el tour en bote por el río antes de subir a Altos de Chavón y la vista del cañón verde fue lo más bonito del viaje a La Romana."
                                 },
                                 {
                                     "nombre":  "Isabel C.",
                                     "estrellas":  4,
                                     "fecha":  "2026-08-18",
                                     "texto":  "Paseo muy tranquilo y fresco, lleno de palmeras reflejadas en el agua. Ideal para hacer buenas fotos."
                                 }
                             ]
    },
    {
        "id":  "jimenoa",
        "nombre":  "Salto de Jimenoa",
        "cat":  "rios",
        "c":  13,
        "lng":  -70.59375,
        "lat":  19.09386,
        "ubicacion":  "Jarabacoa · La Vega",
        "icono":  "💧",
        "tagline":  "Una cortina de agua que cae entre paredes de roca y bosque húmedo.",
        "descripcion":  "Cerca de Jarabacoa, las aguas del río Jimenoa se precipitan desde unos 75 metros de altura formando un velo blanco que llena de vapor y arcoíris el cañón. Un sendero bien marcado de aproximadamente un kilómetro lleva por escalones y pasarelas hasta los miradores.\n\nEl rugido de la cascada, el bosque húmedo y la brisa fría hacen de esta caminata una de las excursiones de naturaleza más gratificantes del centro del país.",
        "visita":  {
                       "duracion":  "2 a 3 horas",
                       "mejorEpoca":  "Todo el año, preferiblemente temprano en la mañana",
                       "comoLlegar":  "Desde Jarabacoa en dirección a La Vega, sigue las señales hacia Salto de Jimenoa Uno (entrada con parqueo y guías).",
                       "consejo":  "Lleva calzado antideslizante: los peldaños y las rocas cercanas al salto siempre están mojados."
                   },
        "popular":  false,
        "recomendado":  true,
        "ratingBase":  4.8,
        "resenasBase":  890,
        "fotos":  [
                      {
                          "mini":  "https://upload.wikimedia.org/wikipedia/commons/thumb/1/18/Salto_Jimenoa_300.jpg/500px-Salto_Jimenoa_300.jpg",
                          "grande":  "https://upload.wikimedia.org/wikipedia/commons/thumb/1/18/Salto_Jimenoa_300.jpg/1280px-Salto_Jimenoa_300.jpg",
                          "alt":  "Salto de Jimenoa en Jarabacoa"
                      },
                      {
                          "mini":  "https://upload.wikimedia.org/wikipedia/commons/thumb/1/12/Jarabacoa_-_R%C3%ADo_Jimenoa_0090.JPG/500px-Jarabacoa_-_R%C3%ADo_Jimenoa_0090.JPG",
                          "grande":  "https://upload.wikimedia.org/wikipedia/commons/thumb/1/12/Jarabacoa_-_R%C3%ADo_Jimenoa_0090.JPG/1280px-Jarabacoa_-_R%C3%ADo_Jimenoa_0090.JPG",
                          "alt":  "Río Jimenoa entre bosques de Jarabacoa"
                      },
                      {
                          "mini":  "https://upload.wikimedia.org/wikipedia/commons/thumb/0/00/Jarabacoa_-_R%C3%ADo_Jimenoa_0042.JPG/500px-Jarabacoa_-_R%C3%ADo_Jimenoa_0042.JPG",
                          "grande":  "https://upload.wikimedia.org/wikipedia/commons/thumb/0/00/Jarabacoa_-_R%C3%ADo_Jimenoa_0042.JPG/1280px-Jarabacoa_-_R%C3%ADo_Jimenoa_0042.JPG",
                          "alt":  "Aguas del río Jimenoa"
                      }
                  ],
        "opinionesSemilla":  [
                                 {
                                     "nombre":  "Laura B.",
                                     "estrellas":  5,
                                     "fecha":  "2026-11-08",
                                     "texto":  "Los escalones bajan y luego hay que subirlos de vuelta, pero cuando aparece el salto entre la neblina se te olvida el cansancio."
                                 },
                                 {
                                     "nombre":  "Miguel D.",
                                     "estrellas":  5,
                                     "fecha":  "2026-07-25",
                                     "texto":  "Fácil de llegar desde Jarabacoa y los guías de la entrada muy atentos. El ruido del agua se escucha desde lejos."
                                 }
                             ]
    },
    {
        "id":  "limon",
        "nombre":  "Salto El Limón",
        "cat":  "rios",
        "c":  20,
        "lng":  -69.2831,
        "lat":  19.2745,
        "ubicacion":  "Paraje El Limón · Samaná",
        "icono":  "🌿",
        "tagline":  "Sendero entre cacao y café hasta una cascada de 52 metros.",
        "descripcion":  "En el interior verde de la península de Samaná, el Salto El Limón cae unos 52 metros dentro de un anfiteatro de roca cubierta de helechos y musgo. Se llega caminando o a caballo por senderos de tierra entre fincas de cacao, café y plátano.\n\nAl pie de la cascada se forma una piscina natural rodeada de vegetación donde vale la pena bañarse después del sendero.",
        "visita":  {
                       "duracion":  "Medio día (3 a 4 horas con el sendero)",
                       "mejorEpoca":  "Mayo a noviembre el caudal suele estar más abundante",
                       "comoLlegar":  "En la carretera entre Samaná y Las Terrenas, en el paraje El Limón, donde operan ranchos organizados con guías locales.",
                       "consejo":  "Contrata guía local en el punto oficial: conocen los pasos seguros y apoyas directamente a las familias del pueblo."
                   },
        "popular":  false,
        "recomendado":  false,
        "ratingBase":  4.8,
        "resenasBase":  1110,
        "fotos":  [
                      {
                          "mini":  "https://upload.wikimedia.org/wikipedia/commons/thumb/4/45/Salto_de_Limon_waterfall_in_Samana%2C_Dominican_Republic.jpg/500px-Salto_de_Limon_waterfall_in_Samana%2C_Dominican_Republic.jpg",
                          "grande":  "https://upload.wikimedia.org/wikipedia/commons/thumb/4/45/Salto_de_Limon_waterfall_in_Samana%2C_Dominican_Republic.jpg/1280px-Salto_de_Limon_waterfall_in_Samana%2C_Dominican_Republic.jpg",
                          "alt":  "Cascada Salto El Limón en Samaná"
                      },
                      {
                          "mini":  "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5d/El_Limon.JPG/500px-El_Limon.JPG",
                          "grande":  "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5d/El_Limon.JPG/1280px-El_Limon.JPG",
                          "alt":  "Caída de agua de Salto El Limón"
                      },
                      {
                          "mini":  "https://upload.wikimedia.org/wikipedia/commons/thumb/9/95/Wasserfall_El_Limon.jpg/500px-Wasserfall_El_Limon.jpg",
                          "grande":  "https://upload.wikimedia.org/wikipedia/commons/thumb/9/95/Wasserfall_El_Limon.jpg/1280px-Wasserfall_El_Limon.jpg",
                          "alt":  "Salto de agua de El Limón rodeado de vegetación"
                      }
                  ],
        "opinionesSemilla":  [
                                 {
                                     "nombre":  "Paola S.",
                                     "estrellas":  5,
                                     "fecha":  "2026-09-27",
                                     "texto":  "Hicimos el trayecto a caballo y luego nos bañamos en la poza al pie de la cascada. Fría, cristalina y preciosa."
                                 },
                                 {
                                     "nombre":  "Andrés K.",
                                     "estrellas":  5,
                                     "fecha":  "2026-10-30",
                                     "texto":  "El sendero es barroso cuando llueve, pero nuestro guía nos llevó por la mejor ruta y nos contó del cacao de la zona."
                                 }
                             ]
    },
    {
        "id":  "adrian",
        "nombre":  "Adrian Tropical",
        "cat":  "restaurantes",
        "c":  1,
        "lng":  -69.90327,
        "lat":  18.46026,
        "ubicacion":  "Malecón · Santo Domingo",
        "icono":  "🍽️",
        "tagline":  "Mofongo, chicharrón y cocina criolla frente al mar Caribe.",
        "descripcion":  "Un clásico de Santo Domingo frente al Malecón (Avenida George Washington). Su cocina celebra los sabores criollos de la casa: mofongo de chicharrón o camarones, plátano maduro, yuca, carnes guisadas y jugos naturales.\n\nSu ambiente informal y animado lo convierte en una parada favorita para probar gastronomía dominicana sin salir de la capital. (Las fotos muestran sus especialidades típicas.)",
        "visita":  {
                       "duracion":  "1.5 a 2 horas",
                       "mejorEpoca":  "Almuerzo o atardecer para disfrutar la brisa del Malecón",
                       "comoLlegar":  "En la Avenida George Washington (Malecón), sector Centro de los Héroes, con parqueo disponible en la zona.",
                       "consejo":  "Pide un mofongo relleno para compartir al centro: las porciones son abundantes."
                   },
        "popular":  true,
        "recomendado":  false,
        "ratingBase":  4.6,
        "resenasBase":  1980,
        "fotos":  [
                      {
                          "mini":  "https://upload.wikimedia.org/wikipedia/commons/thumb/8/87/Food_Mofongo_Camarones.JPG/500px-Food_Mofongo_Camarones.JPG",
                          "grande":  "https://upload.wikimedia.org/wikipedia/commons/thumb/8/87/Food_Mofongo_Camarones.JPG/1280px-Food_Mofongo_Camarones.JPG",
                          "alt":  "Mofongo relleno de camarones"
                      },
                      {
                          "mini":  "https://upload.wikimedia.org/wikipedia/commons/thumb/c/cc/Mofongo_de_chicharr%C3%B3n_de_cerdo.jpg/500px-Mofongo_de_chicharr%C3%B3n_de_cerdo.jpg",
                          "grande":  "https://upload.wikimedia.org/wikipedia/commons/thumb/c/cc/Mofongo_de_chicharr%C3%B3n_de_cerdo.jpg/1280px-Mofongo_de_chicharr%C3%B3n_de_cerdo.jpg",
                          "alt":  "Mofongo de chicharrón de cerdo"
                      },
                      {
                          "mini":  "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b2/Shrimp_mofongo_from_Rompeolas_restaurant_in_Aguadilla%2C_Puerto_Rico.jpg/500px-Shrimp_mofongo_from_Rompeolas_restaurant_in_Aguadilla%2C_Puerto_Rico.jpg",
                          "grande":  "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b2/Shrimp_mofongo_from_Rompeolas_restaurant_in_Aguadilla%2C_Puerto_Rico.jpg/1280px-Shrimp_mofongo_from_Rompeolas_restaurant_in_Aguadilla%2C_Puerto_Rico.jpg",
                          "alt":  "Mofongo de camarones servido"
                      }
                  ],
        "opinionesSemilla":  [
                                 {
                                     "nombre":  "Rafael T.",
                                     "estrellas":  5,
                                     "fecha":  "2026-12-12",
                                     "texto":  "Mofongo súper sabroso y bien servido. La vista al Malecón al atardecer acompaña muy bien la comida."
                                 },
                                 {
                                     "nombre":  "Carmen L.",
                                     "estrellas":  4,
                                     "fecha":  "2026-10-09",
                                     "texto":  "Fuimos con familia de visita del extranjero y quedaron encantados con los plátanos maduros y la yuca frita."
                                 }
                             ]
    },
    {
        "id":  "jalao",
        "nombre":  "Jalao",
        "cat":  "restaurantes",
        "c":  1,
        "lng":  -69.88416,
        "lat":  18.47398,
        "ubicacion":  "Zona Colonial · Santo Domingo",
        "icono":  "🍲",
        "tagline":  "Platos criollos abundantes con ambiente y sazón dominicana.",
        "descripcion":  "En plena Zona Colonial, Jalao es sinónimo de comida criolla abundante y alegría. Reúne sancocho, moro de guandules, locrio, carnes guisadas y una carta de rones y jugos en un espacio lleno de color y música.\n\nPor las tardes y noches suele haber ambiente musical que acompaña la sobremesa, ideal para cerrar un día recorriendo la ciudad colonial. (Las fotos muestran platos típicos de la cocina dominicana.)",
        "visita":  {
                       "duracion":  "2 horas",
                       "mejorEpoca":  "Almuerzos de fin de semana o noches de música en vivo",
                       "comoLlegar":  "En el centro histórico peatonal de la Zona Colonial, a pasos de la calle El Conde.",
                       "consejo":  "Prueba la bandera dominicana (arroz, habichuelas y carne guisada) o el sancocho para una experiencia criolla completa."
                   },
        "popular":  false,
        "recomendado":  true,
        "ratingBase":  4.6,
        "resenasBase":  1640,
        "fotos":  [
                      {
                          "mini":  "https://upload.wikimedia.org/wikipedia/commons/thumb/2/25/Sancocho_Dominicano.jpg/500px-Sancocho_Dominicano.jpg",
                          "grande":  "https://upload.wikimedia.org/wikipedia/commons/thumb/2/25/Sancocho_Dominicano.jpg/1280px-Sancocho_Dominicano.jpg",
                          "alt":  "Sancocho dominicano tradicional"
                      },
                      {
                          "mini":  "https://upload.wikimedia.org/wikipedia/commons/thumb/b/bb/Moro_de_guandules.jpg/500px-Moro_de_guandules.jpg",
                          "grande":  "https://upload.wikimedia.org/wikipedia/commons/thumb/b/bb/Moro_de_guandules.jpg/1280px-Moro_de_guandules.jpg",
                          "alt":  "Moro de guandules con coco"
                      },
                      {
                          "mini":  "https://upload.wikimedia.org/wikipedia/commons/thumb/6/60/Locrio_de_Pollo_%28Dominicano%29.jpg/500px-Locrio_de_Pollo_%28Dominicano%29.jpg",
                          "grande":  "https://upload.wikimedia.org/wikipedia/commons/thumb/6/60/Locrio_de_Pollo_%28Dominicano%29.jpg/1280px-Locrio_de_Pollo_%28Dominicano%29.jpg",
                          "alt":  "Locrio de pollo dominicano"
                      }
                  ],
        "opinionesSemilla":  [
                                 {
                                     "nombre":  "Daniela H.",
                                     "estrellas":  5,
                                     "fecha":  "2026-11-25",
                                     "texto":  "Ambiente buenísimo para almorzar en familia y probar varios platos dominicanos. El moro de guandules estaba en su punto."
                                 },
                                 {
                                     "nombre":  "Héctor J.",
                                     "estrellas":  4,
                                     "fecha":  "2026-09-19",
                                     "texto":  "Porciones generosas y buen sazón criollo. Está céntrico, perfecto para hacer una pausa caminando la Zona Colonial."
                                 }
                             ]
    },
    {
        "id":  "patepalo",
        "nombre":  "Sabores de Patepalo",
        "cat":  "restaurantes",
        "c":  1,
        "lng":  -69.88375,
        "lat":  18.47696,
        "ubicacion":  "Zona Colonial · Santo Domingo",
        "icono":  "🍤",
        "tagline":  "Mariscos al ajillo, arroz con coco y sabores del mar en la ciudad vieja.",
        "descripcion":  "Una parada sabrosa para quienes buscan cocina de mar y criolla en Santo Domingo. Camarones al ajillo, pescado preparado al momento, arroz con coco y patacones crujientes resumen el sabor costero con sazón dominicano.\n\nIdeal para reponer energías entre callejuelas coloniales, museos y plazas. (Las fotos son referencia de especialidades de mariscos y cocina costera.)",
        "visita":  {
                       "duracion":  "1 a 1.5 horas",
                       "mejorEpoca":  "Mediodía o primera hora de la noche",
                       "comoLlegar":  "En el casco colonial de Santo Domingo, a pocos minutos a pie del Parque Colón.",
                       "consejo":  "Pide los camarones al ajillo con tostones y un jugo natural de chinola bien frío."
                   },
        "popular":  false,
        "recomendado":  true,
        "ratingBase":  4.5,
        "resenasBase":  612,
        "fotos":  [
                      {
                          "mini":  "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b7/Camarones_al_Ajillo_Pitillal.jpg/500px-Camarones_al_Ajillo_Pitillal.jpg",
                          "grande":  "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b7/Camarones_al_Ajillo_Pitillal.jpg/1280px-Camarones_al_Ajillo_Pitillal.jpg",
                          "alt":  "Camarones al ajillo"
                      },
                      {
                          "mini":  "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b0/Arroz_con_coco%2C_pescado_frito_y_patacones.jpg/500px-Arroz_con_coco%2C_pescado_frito_y_patacones.jpg",
                          "grande":  "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b0/Arroz_con_coco%2C_pescado_frito_y_patacones.jpg/1280px-Arroz_con_coco%2C_pescado_frito_y_patacones.jpg",
                          "alt":  "Pescado frito con arroz de coco y tostones"
                      },
                      {
                          "mini":  "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7e/Camarones_al_Ajillo_5.jpg/500px-Camarones_al_Ajillo_5.jpg",
                          "grande":  "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7e/Camarones_al_Ajillo_5.jpg/1280px-Camarones_al_Ajillo_5.jpg",
                          "alt":  "Camarones salteados al ajillo"
                      }
                  ],
        "opinionesSemilla":  [
                                 {
                                     "nombre":  "Marisol P.",
                                     "estrellas":  5,
                                     "fecha":  "2026-10-31",
                                     "texto":  "Los camarones al ajillo con tostones estaban deliciosos, bien sazonados y en buena porción."
                                 },
                                 {
                                     "nombre":  "Tomás R.",
                                     "estrellas":  4,
                                     "fecha":  "2026-08-12",
                                     "texto":  "Buena opción de mariscos dentro de la Zona Colonial, precios razonables y servicio rápido."
                                 }
                             ]
    },
    {
        "id":  "haitises",
        "nombre":  "Parque Nacional Los Haitises",
        "cat":  "parques",
        "c":  30,
        "lng":  -69.42,
        "lat":  19.045,
        "ubicacion":  "Bahía de Samaná · Hato Mayor",
        "icono":  "🪨",
        "tagline":  "Mogotes de piedra, manglares esmeralda y cuevas con arte taíno.",
        "descripcion":  "Los Haitises es un laberinto de colinas kársticas cubiertas de selva, canales de manglares y cuevas que guardan pictografías de los taínos, los primeros habitantes de la isla. Recorrerlo en lancha desde Sabana de la Mar o Samaná se siente como adentrarse en un mundo prehistórico.\n\nEs refugio de aves marinas y manatíes, y uno de los paisajes naturales más sorprendentes y fotogénicos de República Dominicana.",
        "visita":  {
                       "duracion":  "4 a 5 horas (excursión en bote)",
                       "mejorEpoca":  "Todo el año; salidas temprano de 8:00 a 9:00 a. m.",
                       "comoLlegar":  "Tours en bote desde el embarcadero de Sabana de la Mar (Hato Mayor) o desde Samaná, entrando por los canales de manglar y cuevas principales.",
                       "consejo":  "Usa repelente de insectos y calzado que pueda mojarse; nunca toques ni apuntes flash directo a las pinturas rupestres."
                   },
        "popular":  true,
        "recomendado":  false,
        "ratingBase":  4.9,
        "resenasBase":  1430,
        "fotos":  [
                      {
                          "mini":  "https://upload.wikimedia.org/wikipedia/commons/thumb/0/0f/Los_Haitises_Park.jpeg/500px-Los_Haitises_Park.jpeg",
                          "grande":  "https://upload.wikimedia.org/wikipedia/commons/thumb/0/0f/Los_Haitises_Park.jpeg/1280px-Los_Haitises_Park.jpeg",
                          "alt":  "Mogotes de Los Haitises en la bahía de San Lorenzo"
                      },
                      {
                          "mini":  "https://upload.wikimedia.org/wikipedia/commons/thumb/4/40/Dominican_republic_Los_Haitises_mangroves.jpeg/500px-Dominican_republic_Los_Haitises_mangroves.jpeg",
                          "grande":  "https://upload.wikimedia.org/wikipedia/commons/thumb/4/40/Dominican_republic_Los_Haitises_mangroves.jpeg/1280px-Dominican_republic_Los_Haitises_mangroves.jpeg",
                          "alt":  "Bosque de manglares en Los Haitises"
                      },
                      {
                          "mini":  "https://upload.wikimedia.org/wikipedia/commons/thumb/9/94/Los_Haitises_-_r%C3%ADo.JPG/500px-Los_Haitises_-_r%C3%ADo.JPG",
                          "grande":  "https://upload.wikimedia.org/wikipedia/commons/thumb/9/94/Los_Haitises_-_r%C3%ADo.JPG/1280px-Los_Haitises_-_r%C3%ADo.JPG",
                          "alt":  "Caños y ríos del parque Los Haitises"
                      }
                  ],
        "opinionesSemilla":  [
                                 {
                                     "nombre":  "Fabiola D.",
                                     "estrellas":  5,
                                     "fecha":  "2026-11-17",
                                     "texto":  "Las cuevas con pictografías y los mogotes emergiendo del agua son mágicos. Vimos pelícanos por todos lados en el bosque seco."
                                 },
                                 {
                                     "nombre":  "Jorge Enrique",
                                     "estrellas":  5,
                                     "fecha":  "2026-10-06",
                                     "texto":  "Salimos desde Sabana de la Mar y fue súper organizado. Llévense repelente, en los manglares hay bastante mosquito."
                                 }
                             ]
    },
    {
        "id":  "cotubanama",
        "nombre":  "Parque Nacional Cotubanamá",
        "cat":  "parques",
        "c":  11,
        "lng":  -68.71538,
        "lat":  18.3263,
        "ubicacion":  "Costa de Bayahíbe · Isla Catalina",
        "icono":  "🐠",
        "tagline":  "Islas coralinas, piscinas naturales y el Caribe en estado puro.",
        "descripcion":  "El Parque Nacional Cotubanamá protege las costas de Bayahíbe junto con las islas Saona, Catalinita y Catalina y extensos arrecifes de coral. Aquí están las famosas piscinas naturales de arena blanca rodeadas de mar transparente, playas de palmeras y senderos tropicales.\n\nNavegar o bucear con esnórquel por sus aguas es descubrir el Caribe tal como lo imaginas: calmo, cálido y de un azul irreal.",
        "visita":  {
                       "duracion":  "Día completo",
                       "mejorEpoca":  "De diciembre a abril, con mares más calmados",
                       "comoLlegar":  "Salidas en lancha o catamarán desde el pueblo de Bayahíbe (unos 40 min de La Romana) hacia Isla Saona o Isla Catalina.",
                       "consejo":  "No toques ni saques del agua las estrellas de mar y elige operadores autorizados que respeten las normas del parque."
                   },
        "popular":  true,
        "recomendado":  false,
        "ratingBase":  4.9,
        "resenasBase":  1870,
        "fotos":  [
                      {
                          "mini":  "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e3/Catalina_Island%2C_La_Romana%2C_Dominican_Republic._Coast_line_view.jpg/500px-Catalina_Island%2C_La_Romana%2C_Dominican_Republic._Coast_line_view.jpg",
                          "grande":  "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e3/Catalina_Island%2C_La_Romana%2C_Dominican_Republic._Coast_line_view.jpg/1280px-Catalina_Island%2C_La_Romana%2C_Dominican_Republic._Coast_line_view.jpg",
                          "alt":  "Costa de Isla Catalina en el parque Cotubanamá"
                      },
                      {
                          "mini":  "https://upload.wikimedia.org/wikipedia/commons/thumb/7/73/Isla_Catalinita.jpg/500px-Isla_Catalinita.jpg",
                          "grande":  "https://upload.wikimedia.org/wikipedia/commons/thumb/7/73/Isla_Catalinita.jpg/1280px-Isla_Catalinita.jpg",
                          "alt":  "Isla Catalinita, Parque Nacional Cotubanamá"
                      },
                      {
                          "mini":  "https://upload.wikimedia.org/wikipedia/commons/thumb/3/39/Nationalpark_Del_Este.jpg/500px-Nationalpark_Del_Este.jpg",
                          "grande":  "https://upload.wikimedia.org/wikipedia/commons/thumb/3/39/Nationalpark_Del_Este.jpg/1280px-Nationalpark_Del_Este.jpg",
                          "alt":  "Paisaje protegido del Parque Nacional Cotubanamá"
                      }
                  ],
        "opinionesSemilla":  [
                                 {
                                     "nombre":  "Nicolás V.",
                                     "estrellas":  5,
                                     "fecha":  "2026-12-02",
                                     "texto":  "Pasamos por la piscina natural y por la playa de la isla. El agua cristalina con arena blanca es irreal, mejor que en las fotos."
                                 },
                                 {
                                     "nombre":  "Ana Belén",
                                     "estrellas":  5,
                                     "fecha":  "2026-11-11",
                                     "texto":  "Isla Catalina para esnórquel es espectacular, vimos muchísimos peces de colores cerca de la orilla."
                                 }
                             ]
    },
    {
        "id":  "botanico",
        "nombre":  "Jardín Botánico Nacional",
        "cat":  "parques",
        "c":  1,
        "lng":  -69.95951,
        "lat":  18.48864,
        "ubicacion":  "Arroyo Hondo · Santo Domingo",
        "icono":  "🌺",
        "tagline":  "Un pulmón verde con orquídeas nativas, palmas y jardín japonés.",
        "descripcion":  "Al norte de Santo Domingo, el Jardín Botánico Nacional Dra. Rafael M. Moscoso reúne colecciones de orquídeas endémicas, palmeras, bambúes, plantas medicinales y un jardín japonés con puentes y lagunas. Sus senderos sombreados invitan a caminar sin prisa, fotografiar o simplemente descansar.\n\nEs una escapada fresca y educativa dentro de la ciudad, perfecta para familias, parejas y amantes de las plantas.",
        "visita":  {
                       "duracion":  "2 a 3 horas",
                       "mejorEpoca":  "Mañanas entre semana (antes de las 10:00 a. m.) o tardes frescas",
                       "comoLlegar":  "En la Avenida Jardín Botánico, al oeste de la avenida República de Colombia, sector Arroyo Hondo Norte.",
                       "consejo":  "Lleva sombrero y agua; el orquidario y el jardín japonés tienen una luz preciosa a media mañana."
                   },
        "popular":  false,
        "recomendado":  true,
        "ratingBase":  4.7,
        "resenasBase":  980,
        "fotos":  [
                      {
                          "mini":  "https://upload.wikimedia.org/wikipedia/commons/thumb/8/88/Botanischer_Garten_Santo_Domingo.jpg/500px-Botanischer_Garten_Santo_Domingo.jpg",
                          "grande":  "https://upload.wikimedia.org/wikipedia/commons/thumb/8/88/Botanischer_Garten_Santo_Domingo.jpg/1280px-Botanischer_Garten_Santo_Domingo.jpg",
                          "alt":  "Jardín Botánico Nacional de Santo Domingo"
                      },
                      {
                          "mini":  "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b3/National_Botanical_Garden_Santo_Domingo_Japanese_Garden.JPG/500px-National_Botanical_Garden_Santo_Domingo_Japanese_Garden.JPG",
                          "grande":  "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b3/National_Botanical_Garden_Santo_Domingo_Japanese_Garden.JPG/1280px-National_Botanical_Garden_Santo_Domingo_Japanese_Garden.JPG",
                          "alt":  "Jardín japonés del Jardín Botánico Nacional"
                      },
                      {
                          "mini":  "https://upload.wikimedia.org/wikipedia/commons/thumb/0/07/Jard%C3%ADn_Bot%C3%A1nico_Nacional_%2833318691991%29.jpg/500px-Jard%C3%ADn_Bot%C3%A1nico_Nacional_%2833318691991%29.jpg",
                          "grande":  "https://upload.wikimedia.org/wikipedia/commons/thumb/0/07/Jard%C3%ADn_Bot%C3%A1nico_Nacional_%2833318691991%29.jpg/960px-Jard%C3%ADn_Bot%C3%A1nico_Nacional_%2833318691991%29.jpg",
                          "alt":  "Jardín japonés y vegetación del Jardín Botánico Nacional"
                      }
                  ],
        "opinionesSemilla":  [
                                 {
                                     "nombre":  "Patricia O.",
                                     "estrellas":  5,
                                     "fecha":  "2026-11-27",
                                     "texto":  "El jardín japonés y las colecciones de palmas son hermosos. Es increíble tener un lugar tan verde y tranquilo dentro de Santo Domingo."
                                 },
                                 {
                                     "nombre":  "Luis Miguel",
                                     "estrellas":  4,
                                     "fecha":  "2026-10-19",
                                     "texto":  "Muy bien para caminar en familia. Recomiendo llevar calzado cómodo porque se recorren varios kilómetros fácilmente."
                                 }
                             ]
    },
    {
        "id":  "catedral",
        "nombre":  "Catedral Primada de América",
        "cat":  "historicos",
        "c":  1,
        "lng":  -69.8825,
        "lat":  18.4722,
        "ubicacion":  "Zona Colonial · Santo Domingo",
        "icono":  "⛪",
        "tagline":  "La primera catedral de América, joya del Renacimiento en el Caribe.",
        "descripcion":  "Comenzada a construir en 1512 y consagrada en 1550, la Catedral Primada de América es la sede catedralicia más antigua del continente. Su fachada de piedra coralina combina arcos isabelinos y elementos góticos y renacentistas.\n\nEn su interior guarda capillas históricas y retablos de gran valor artístico, frente al Parque Colón y rodeada de las calles más emblemáticas de la Ciudad Colonial.",
        "visita":  {
                       "duracion":  "45 a 60 minutos (más caminata por la plaza)",
                       "mejorEpoca":  "Mañanas entre semana para recorrerla con calma",
                       "comoLlegar":  "Calle Arzobispo Meriño, frente al Parque Colón, en el núcleo peatonal de la Zona Colonial.",
                       "consejo":  "Por respeto al templo usa ropa que cubra los hombros y combina la visita con Calle Las Damas y el Alcázar de Colón."
                   },
        "popular":  true,
        "recomendado":  false,
        "ratingBase":  4.8,
        "resenasBase":  2450,
        "fotos":  [
                      {
                          "mini":  "https://upload.wikimedia.org/wikipedia/commons/thumb/2/25/Dominikanische_Republik_Santo_Domingo_Basilica_Catedral_Menor_de_Santa_Maria_02.jpg/500px-Dominikanische_Republik_Santo_Domingo_Basilica_Catedral_Menor_de_Santa_Maria_02.jpg",
                          "grande":  "https://upload.wikimedia.org/wikipedia/commons/thumb/2/25/Dominikanische_Republik_Santo_Domingo_Basilica_Catedral_Menor_de_Santa_Maria_02.jpg/1280px-Dominikanische_Republik_Santo_Domingo_Basilica_Catedral_Menor_de_Santa_Maria_02.jpg",
                          "alt":  "Fachada de la Catedral Primada de América"
                      },
                      {
                          "mini":  "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1e/Dominican_Republic%2C_Santo_Domingo%2C_Cathedral_of_Santo_Domingo.jpg/500px-Dominican_Republic%2C_Santo_Domingo%2C_Cathedral_of_Santo_Domingo.jpg",
                          "grande":  "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1e/Dominican_Republic%2C_Santo_Domingo%2C_Cathedral_of_Santo_Domingo.jpg/1280px-Dominican_Republic%2C_Santo_Domingo%2C_Cathedral_of_Santo_Domingo.jpg",
                          "alt":  "Catedral Primada de América en la Ciudad Colonial"
                      },
                      {
                          "mini":  "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1b/Interior_Catedral_Primada_CCSD_11_2017_7108.jpg/500px-Interior_Catedral_Primada_CCSD_11_2017_7108.jpg",
                          "grande":  "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1b/Interior_Catedral_Primada_CCSD_11_2017_7108.jpg/1280px-Interior_Catedral_Primada_CCSD_11_2017_7108.jpg",
                          "alt":  "Interior de la Catedral Primada de América"
                      }
                  ],
        "opinionesSemilla":  [
                                 {
                                     "nombre":  "Beatriz A.",
                                     "estrellas":  5,
                                     "fecha":  "2026-12-08",
                                     "texto":  "La fachada en piedra coralina y las bóvedas internas son impresionantes. Sentarse en el Parque Colón después a mirarla es un planazo."
                                 },
                                 {
                                     "nombre":  "Sergio M.",
                                     "estrellas":  5,
                                     "fecha":  "2026-10-22",
                                     "texto":  "Una joya histórica imprescindible. Si te gusta la historia americana no puedes dejar de entrar."
                                 }
                             ]
    },
    {
        "id":  "ozama",
        "nombre":  "Fortaleza Ozama",
        "cat":  "historicos",
        "c":  1,
        "lng":  -69.882,
        "lat":  18.4732,
        "ubicacion":  "Río Ozama · Ciudad Colonial",
        "icono":  "🏰",
        "tagline":  "El castillo militar más antiguo de América frente al río Ozama.",
        "descripcion":  "Levantada por orden de Nicolás de Ovando a principios del siglo XVI, la Fortaleza Ozama es la fortificación colonial más antigua del Nuevo Mundo. Su Torre del Homenaje domina la orilla oeste del río Ozama desde la entrada misma de la Ciudad Colonial.\n\nRecorrer sus muros gruesos de coralina y miradores ofrece vistas al río, al puerto y a los tejados coloniales, con muestras que cuentan su papel defensivo y colonial.",
        "visita":  {
                       "duracion":  "1 hora",
                       "mejorEpoca":  "Última hora de la tarde, con luz dorada sobre el río",
                       "comoLlegar":  "Al final de Calle Las Damas, en el extremo este de la Zona Colonial junto a la avenida Marginal del Ozama.",
                       "consejo":  "Combínala en la misma caminata con el Museo de las Casas Reales y la Calle Las Damas, todo está a pocos pasos."
                   },
        "popular":  false,
        "recomendado":  true,
        "ratingBase":  4.7,
        "resenasBase":  1310,
        "fotos":  [
                      {
                          "mini":  "https://upload.wikimedia.org/wikipedia/commons/thumb/3/39/Fortaleza_Ozama_RD_11_2017_6495.jpg/500px-Fortaleza_Ozama_RD_11_2017_6495.jpg",
                          "grande":  "https://upload.wikimedia.org/wikipedia/commons/thumb/3/39/Fortaleza_Ozama_RD_11_2017_6495.jpg/1280px-Fortaleza_Ozama_RD_11_2017_6495.jpg",
                          "alt":  "Murallas de la Fortaleza Ozama"
                      },
                      {
                          "mini":  "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e1/Aerial_view_Fortaleza_Ozama_CCSD_09_2019_0078.jpg/500px-Aerial_view_Fortaleza_Ozama_CCSD_09_2019_0078.jpg",
                          "grande":  "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e1/Aerial_view_Fortaleza_Ozama_CCSD_09_2019_0078.jpg/1280px-Aerial_view_Fortaleza_Ozama_CCSD_09_2019_0078.jpg",
                          "alt":  "Vista aérea de la Fortaleza Ozama"
                      },
                      {
                          "mini":  "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f2/Fortaleza_Ozama.jpg/500px-Fortaleza_Ozama.jpg",
                          "grande":  "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f2/Fortaleza_Ozama.jpg/1280px-Fortaleza_Ozama.jpg",
                          "alt":  "Torre del Homenaje de la Fortaleza Ozama"
                      }
                  ],
        "opinionesSemilla":  [
                                 {
                                     "nombre":  "Federico C.",
                                     "estrellas":  5,
                                     "fecha":  "2026-11-05",
                                     "texto":  "La Torre del Homenaje tiene vistas espectaculares del río Ozama y del puente Francisco del Rosario Sánchez."
                                 },
                                 {
                                     "nombre":  "Luisa P.",
                                     "estrellas":  4,
                                     "fecha":  "2026-09-02",
                                     "texto":  "Muy bien conservada y justo al inicio de la Zona Colonial. Ideal para iniciar el recorrido histórico a pie."
                                 }
                             ]
    },
    {
        "id":  "sanfelipe",
        "nombre":  "Fortaleza San Felipe",
        "cat":  "historicos",
        "c":  18,
        "lng":  -70.69588,
        "lat":  19.80415,
        "ubicacion":  "Malecón · Puerto Plata",
        "icono":  "⚓",
        "tagline":  "Un baluarte español frente al Atlántico y la bahía de Puerto Plata.",
        "descripcion":  "Construida a finales del siglo XVI para proteger el puerto contra piratas y corsarios, la Fortaleza San Felipe se alza sobre una península rocosa bañada por el Atlántico. Sus túneles de piedra, fosos y baterías de cañones cuentan la historia marítima de la costa norte.\n\nHoy funciona como museo y mirador privilegiado del Malecón de Puerto Plata, con el cerro Isabel de Torres dibujado al fondo.",
        "visita":  {
                       "duracion":  "1.5 horas",
                       "mejorEpoca":  "Al final de la tarde para ver el cambio de luz sobre el océano",
                       "comoLlegar":  "En el extremo norte de la avenida General Gregorio Luperón (Malecón de Puerto Plata), entrada señalizada.",
                       "consejo":  "Lleva gorra y agua porque hay poca sombra en los patios; no te pierdas la batería principal de cañones."
                   },
        "popular":  false,
        "recomendado":  true,
        "ratingBase":  4.7,
        "resenasBase":  980,
        "fotos":  [
                      {
                          "mini":  "https://upload.wikimedia.org/wikipedia/commons/thumb/2/24/FortalezaPOP.jpg/500px-FortalezaPOP.jpg",
                          "grande":  "https://upload.wikimedia.org/wikipedia/commons/thumb/2/24/FortalezaPOP.jpg/1280px-FortalezaPOP.jpg",
                          "alt":  "Fortaleza San Felipe en Puerto Plata"
                      },
                      {
                          "mini":  "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a6/Fortaleza_de_San_Felipe_DR_1.jpg/500px-Fortaleza_de_San_Felipe_DR_1.jpg",
                          "grande":  "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a6/Fortaleza_de_San_Felipe_DR_1.jpg/1280px-Fortaleza_de_San_Felipe_DR_1.jpg",
                          "alt":  "Muros históricos de la Fortaleza San Felipe"
                      },
                      {
                          "mini":  "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c6/Fortaleza_de_San_Felipe_DR_3.jpg/500px-Fortaleza_de_San_Felipe_DR_3.jpg",
                          "grande":  "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c6/Fortaleza_de_San_Felipe_DR_3.jpg/1280px-Fortaleza_de_San_Felipe_DR_3.jpg",
                          "alt":  "Fortaleza San Felipe frente a la bahía de Puerto Plata"
                      }
                  ],
        "opinionesSemilla":  [
                                 {
                                     "nombre":  "Denisse G.",
                                     "estrellas":  5,
                                     "fecha":  "2026-11-13",
                                     "texto":  "Las vistas del mar pegando contra las rocas y de la bahía de Puerto Plata son espectaculares. Los túneles son muy interesantes."
                                 },
                                 {
                                     "nombre":  "Iván P.",
                                     "estrellas":  4,
                                     "fecha":  "2026-08-30",
                                     "texto":  "Muy fácil de recorrer en una hora y media. Me encantó el contraste del fuerte antiguo con el azul del Atlántico."
                                 }
                             ]
    },
    {
        "id":  "altos",
        "nombre":  "Altos de Chavón",
        "cat":  "historicos",
        "c":  12,
        "lng":  -68.88991,
        "lat":  18.42153,
        "ubicacion":  "Casa de Campo · La Romana",
        "icono":  "🏛️",
        "tagline":  "Un pueblo mediterráneo de piedra suspendido sobre el río Chavón.",
        "descripcion":  "Altos de Chavón es una recreación artesanal de un pueblo mediterráneo construida piedra a piedra por artesanos locales e italianos en la década de 1970, sobre una terraza rocosa a 90 metros sobre el río Chavón. Sus callejones empedrados guardan galerías, talleres de cerámica, restaurantes y una escuela de diseño.\n\nLa iglesia de San Estanislao y el anfiteatro al aire libre —escenario de grandes conciertos— hacen de este rincón un lugar cinematográfico.",
        "visita":  {
                       "duracion":  "2 a 3 horas (ideal al atardecer)",
                       "mejorEpoca":  "Tardes al atardecer y entrada de la noche iluminada",
                       "comoLlegar":  "Dentro del complejo de Casa de Campo, a unos 10–15 minutos del centro de La Romana por la carretera hacia Higüey.",
                       "consejo":  "Visita el mirador del río y el anfiteatro al bajar hacia la entrada principal; el paseo peatonal es corto pero empinado en partes."
                   },
        "popular":  true,
        "recomendado":  false,
        "ratingBase":  4.8,
        "resenasBase":  1560,
        "fotos":  [
                      {
                          "mini":  "https://upload.wikimedia.org/wikipedia/commons/thumb/1/10/Altos_de_Chav%C3%B3n.jpg/500px-Altos_de_Chav%C3%B3n.jpg",
                          "alt":  "Vista de Altos de Chavón sobre el río Chavón",
                          "grande":  "https://upload.wikimedia.org/wikipedia/commons/thumb/1/10/Altos_de_Chav%C3%B3n.jpg/1280px-Altos_de_Chav%C3%B3n.jpg"
                      },
                      {
                          "mini":  "https://upload.wikimedia.org/wikipedia/commons/thumb/6/60/Altos_de_Chavon-1.JPG/500px-Altos_de_Chavon-1.JPG",
                          "alt":  "Arquitectura mediterránea en Altos de Chavón",
                          "grande":  "https://upload.wikimedia.org/wikipedia/commons/thumb/6/60/Altos_de_Chavon-1.JPG/1280px-Altos_de_Chavon-1.JPG"
                      },
                      {
                          "mini":  "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e9/Altos_de_Chavon_Amphitheater.JPG/500px-Altos_de_Chavon_Amphitheater.JPG",
                          "alt":  "Anfiteatro al aire libre en Altos de Chavón",
                          "grande":  "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e9/Altos_de_Chavon_Amphitheater.JPG/1280px-Altos_de_Chavon_Amphitheater.JPG"
                      }
                  ],
        "opinionesSemilla":  [
                                 {
                                     "nombre":  "Antonella F.",
                                     "estrellas":  5,
                                     "fecha":  "2026-12-04",
                                     "texto":  "Parece sacado de la Toscana pero sobre un río tropical. Las vistas del mirador del Chavón al caer la tarde son de cine."
                                 },
                                 {
                                     "nombre":  "Marcelo B.",
                                     "estrellas":  5,
                                     "fecha":  "2026-11-02",
                                     "texto":  "La arquitectura en piedra y las galerías de arte valen mucho la pena. Cenamos allí y quedamos fascinados."
                                 }
                             ]
    },
    {
        "id":  "monumento",
        "nombre":  "Monumento a los Héroes de la Restauración",
        "cat":  "historicos",
        "c":  25,
        "lng":  -70.69503,
        "lat":  19.4507,
        "ubicacion":  "Cerro del Carmen · Santiago",
        "icono":  "🗽",
        "tagline":  "El gran símbolo de Santiago con vistas al valle del Cibao.",
        "descripcion":  "Coronando la colina del parque Duarte, el Monumento a los Héroes de la Restauración es el punto de referencia más reconocible de Santiago de los Caballeros. Su torre de mármol y sus esculturas conmemoran la gesta de la Restauración de la República.\n\nDesde lo alto se divisa el valle del Cibao y las lomas que rodean la ciudad, y a sus pies se reúne la gente de Santiago para caminar, tomar fotos y disfrutar de la tarde.",
        "visita":  {
                       "duracion":  "1.5 a 2 horas",
                       "mejorEpoca":  "Al atardecer, cuando el sol cae sobre el valle del Cibao",
                       "comoLlegar":  "Sobre la avenida Monumental en el sector La Trinitaria / Los Pepines de Santiago, con acceso por escalinatas y rampas.",
                       "consejo":  "Sube hasta la terraza principal para la foto panorámica y aprovecha para comer en los restaurantes típicos de Santiago cercanos."
                   },
        "popular":  false,
        "recomendado":  true,
        "ratingBase":  4.7,
        "resenasBase":  890,
        "fotos":  [
                      {
                          "mini":  "https://upload.wikimedia.org/wikipedia/commons/thumb/4/49/Monumento_drone.jpg/500px-Monumento_drone.jpg",
                          "alt":  "Vista aérea del Monumento a los Héroes de la Restauración",
                          "grande":  "https://upload.wikimedia.org/wikipedia/commons/thumb/4/49/Monumento_drone.jpg/1280px-Monumento_drone.jpg"
                      },
                      {
                          "mini":  "https://upload.wikimedia.org/wikipedia/commons/thumb/2/2b/Monumento_a_los_heroes_de_la_restauracion_-_panoramio.jpg/500px-Monumento_a_los_heroes_de_la_restauracion_-_panoramio.jpg",
                          "alt":  "Torre del Monumento a los Héroes de la Restauración",
                          "grande":  "https://upload.wikimedia.org/wikipedia/commons/thumb/2/2b/Monumento_a_los_heroes_de_la_restauracion_-_panoramio.jpg/1280px-Monumento_a_los_heroes_de_la_restauracion_-_panoramio.jpg"
                      },
                      {
                          "mini":  "https://upload.wikimedia.org/wikipedia/commons/thumb/5/55/Monumento_a_los_heroes_-_panoramio.jpg/500px-Monumento_a_los_heroes_-_panoramio.jpg",
                          "alt":  "Fachada del Monumento de Santiago",
                          "grande":  "https://upload.wikimedia.org/wikipedia/commons/thumb/5/55/Monumento_a_los_heroes_-_panoramio.jpg/1280px-Monumento_a_los_heroes_-_panoramio.jpg"
                      }
                  ],
        "opinionesSemilla":  [
                                 {
                                     "nombre":  "Yoselin R.",
                                     "estrellas":  5,
                                     "fecha":  "2026-11-29",
                                     "texto":  "Soy santiaguera y nunca me cansa subir. Los relieves del mármol y la vista de toda la ciudad al anochecer son hermosos."
                                 },
                                 {
                                     "nombre":  "Christian P.",
                                     "estrellas":  4,
                                     "fecha":  "2026-10-11",
                                     "texto":  "Muy imponente de cerca. Fuimos al atardecer y el clima fresco de la colina hizo muy agradable la visita."
                                 }
                             ]
    },
    {
        "id":  "damajagua",
        "nombre":  "27 Charcos de Damajagua",
        "cat":  "aventuras",
        "c":  18,
        "lng":  -70.7963,
        "lat":  19.7334,
        "ubicacion":  "Imbert · Puerto Plata",
        "icono":  "💦",
        "tagline":  "Salta, deslízate y nada en piscinas naturales talladas en roca.",
        "descripcion":  "En las laderas de la Cordillera Septentrional, los 27 Charcos de Damajagua son una sucesión de cascadas, toboganes de piedra lisa y pozas turquesas esculpidas por el agua a lo largo de los siglos. Con casco, chaleco salvavidas y guías, bajas el cañón saltando y deslizándote de pozo en pozo.\n\nEs una de las aventuras más divertidas y refrescantes del norte del país, con opciones de recorridos de 7, 12 o 27 charcos.",
        "visita":  {
                       "duracion":  "3 a 4 horas (incluyendo caminata de subida)",
                       "mejorEpoca":  "Todo el año; salidas de mañana de 8:00 a. m. a 12:00 p. m.",
                       "comoLlegar":  "Por la carretera Puerto Plata–Imbert (aprox. 40 min en carro desde Puerto Plata o Sosúa) hasta la recepción de los 27 Charcos.",
                       "consejo":  "Usa calzado acuático cerrado (se alquila en la base) y deja relojes y teléfonos guardados en los casilleros antes de bajar."
                   },
        "popular":  true,
        "recomendado":  false,
        "ratingBase":  4.9,
        "resenasBase":  2240,
        "fotos":  [
                      {
                          "mini":  "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1b/Damajagua_Waterfall.jpg/500px-Damajagua_Waterfall.jpg",
                          "grande":  "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1b/Damajagua_Waterfall.jpg/1280px-Damajagua_Waterfall.jpg",
                          "alt":  "Cascada en los 27 Charcos de Damajagua"
                      },
                      {
                          "mini":  "https://upload.wikimedia.org/wikipedia/commons/thumb/8/84/27_Charcas_rio_Damajagua_-_panoramio.jpg/500px-27_Charcas_rio_Damajagua_-_panoramio.jpg",
                          "grande":  "https://upload.wikimedia.org/wikipedia/commons/thumb/8/84/27_Charcas_rio_Damajagua_-_panoramio.jpg/1280px-27_Charcas_rio_Damajagua_-_panoramio.jpg",
                          "alt":  "Charco natural en el río Damajagua"
                      },
                      {
                          "mini":  "https://upload.wikimedia.org/wikipedia/commons/thumb/9/93/Damajagua_Tours.jpg/500px-Damajagua_Tours.jpg",
                          "grande":  "https://upload.wikimedia.org/wikipedia/commons/thumb/9/93/Damajagua_Tours.jpg/1280px-Damajagua_Tours.jpg",
                          "alt":  "Excursión de aventura en Damajagua"
                      }
                  ],
        "opinionesSemilla":  [
                                 {
                                     "nombre":  "Kevin M.",
                                     "estrellas":  5,
                                     "fecha":  "2026-12-06",
                                     "texto":  "Hicimos los 12 charcos y fue la actividad más divertida de nuestras vacaciones. Los guías te ayudan en cada salto y generan mucha confianza."
                                 },
                                 {
                                     "nombre":  "Samantha D.",
                                     "estrellas":  5,
                                     "fecha":  "2026-10-27",
                                     "texto":  "El agua está heladita pero deliciosa, y los toboganes naturales son increíbles. Nada de miedo si sigues las indicaciones del guía."
                                 }
                             ]
    },
    {
        "id":  "saona",
        "nombre":  "Isla Saona",
        "cat":  "aventuras",
        "c":  12,
        "lng":  -68.67677,
        "lat":  18.15446,
        "ubicacion":  "Parque Nacional Cotubanamá · La Romana",
        "icono":  "⛵",
        "tagline":  "Navega hacia una isla de palmeras y piscinas naturales de ensueño.",
        "descripcion":  "Isla Saona, dentro del Parque Nacional Cotubanamá, es la escapada caribeña por excelencia. Se llega navegando desde Bayahíbe y recibe con arenas blancas, palmeras inclinadas sobre el mar y la famosa piscina natural en medio del océano, donde el agua turquesa apenas llega a la cintura.\n\nMás allá de la playa principal, el pequeño pueblo pesquero de Mano Juan ofrece una mirada tranquila y auténtica de la vida isleña.",
        "visita":  {
                       "duracion":  "Día completo",
                       "mejorEpoca":  "De diciembre a abril para mares más calmados",
                       "comoLlegar":  "Excursiones en catamarán o lancha rápida desde Bayahíbe (La Romana); también existen lanchas locales hacia Mano Juan.",
                       "consejo":  "Lleva efectivo para artesanías locales y recuerda observar la vida marina sin tocarla ni llevártela."
                   },
        "popular":  true,
        "recomendado":  true,
        "ratingBase":  4.9,
        "resenasBase":  3120,
        "fotos":  [
                      {
                          "mini":  "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f0/Saona_Island_December_2020.jpg/500px-Saona_Island_December_2020.jpg",
                          "grande":  "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f0/Saona_Island_December_2020.jpg/1280px-Saona_Island_December_2020.jpg",
                          "alt":  "Playa paradisíaca de Isla Saona"
                      },
                      {
                          "mini":  "https://upload.wikimedia.org/wikipedia/commons/thumb/f/ff/Saona_Island_Beach.jpg/500px-Saona_Island_Beach.jpg",
                          "grande":  "https://upload.wikimedia.org/wikipedia/commons/thumb/f/ff/Saona_Island_Beach.jpg/1280px-Saona_Island_Beach.jpg",
                          "alt":  "Arena blanca en Isla Saona"
                      },
                      {
                          "mini":  "https://upload.wikimedia.org/wikipedia/commons/thumb/e/eb/Saona-playa.JPG/500px-Saona-playa.JPG",
                          "grande":  "https://upload.wikimedia.org/wikipedia/commons/thumb/e/eb/Saona-playa.JPG/1280px-Saona-playa.JPG",
                          "alt":  "Costa de la isla Saona"
                      }
                  ],
        "opinionesSemilla":  [
                                 {
                                     "nombre":  "Daniela y José",
                                     "estrellas":  5,
                                     "fecha":  "2026-12-14",
                                     "texto":  "La parada en la piscina natural fue mágica, el agua cristalina y pocos olas. El catamarán de regreso con música fue super divertido."
                                 },
                                 {
                                     "nombre":  "Armando S.",
                                     "estrellas":  5,
                                     "fecha":  "2026-11-20",
                                     "texto":  "Playas larguísimas de arena fina y sombra de palmeras. Fuimos temprano en lancha rápida y pudimos disfrutarla antes de la marea de botes."
                                 }
                             ]
    },
    {
        "id":  "enriquillo",
        "nombre":  "Lago Enriquillo",
        "cat":  "aventuras",
        "c":  3,
        "lng":  -71.58135,
        "lat":  18.48535,
        "ubicacion":  "Región Enriquillo · Baoruco",
        "icono":  "🐊",
        "tagline":  "Cocodrilos, flamencos e Isla Cabritos en el lago más grande del Caribe.",
        "descripcion":  "El Lago Enriquillo es un inmenso espejo de agua salada de origen tectónico situado bajo el nivel del mar, rodeado de sierras secas de Baoruco e Independencia. En sus aguas brillantes viven cocodrilos americanos e iguanas, mientras flamencos rosados y aves migratorias surcan sus orillas.\n\nEn el centro del lago emerge Isla Cabritos, reserva de cactus y reptiles que se recorre en lancha pequeña acompañada de guías locales.",
        "visita":  {
                       "duracion":  "3 a 4 horas",
                       "mejorEpoca":  "Mañana temprano (antes de las 10:00 a. m.) para ver la fauna y evitar el calor fuerte",
                       "comoLlegar":  "Desde Barahona toma la carretera hacia Tamayo / Neiba y luego hacia La Descubierta hasta el embarcadero de Isla Cabritos.",
                       "consejo":  "Es la zona más calurosa y seca del país: lleva agua abundante, protector solar y sombrero de ala ancha."
                   },
        "popular":  false,
        "recomendado":  true,
        "ratingBase":  4.8,
        "resenasBase":  870,
        "fotos":  [
                      {
                          "mini":  "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6c/Lago_Enriquillo.jpg/500px-Lago_Enriquillo.jpg",
                          "grande":  "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6c/Lago_Enriquillo.jpg/1280px-Lago_Enriquillo.jpg",
                          "alt":  "Lago Enriquillo visto desde Las Caritas"
                      },
                      {
                          "mini":  "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5d/07-05-11LagoEnriquilloDR.jpg/500px-07-05-11LagoEnriquilloDR.jpg",
                          "grande":  "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5d/07-05-11LagoEnriquilloDR.jpg/960px-07-05-11LagoEnriquilloDR.jpg",
                          "alt":  "Orilla sur del Lago Enriquillo y Sierra de Neiba"
                      },
                      {
                          "mini":  "https://upload.wikimedia.org/wikipedia/commons/thumb/2/2e/Lake_Enriquillo_Dominican_Republic_2.jpg/500px-Lake_Enriquillo_Dominican_Republic_2.jpg",
                          "grande":  "https://upload.wikimedia.org/wikipedia/commons/thumb/2/2e/Lake_Enriquillo_Dominican_Republic_2.jpg/960px-Lake_Enriquillo_Dominican_Republic_2.jpg",
                          "alt":  "Paisaje del lago Enriquillo"
                      }
                  ],
        "opinionesSemilla":  [
                                 {
                                     "nombre":  "Rodolfo N.",
                                     "estrellas":  5,
                                     "fecha":  "2026-10-25",
                                     "texto":  "Vimos varios cocodrilos en la orilla y cientos de aves rosadas. Es un paisaje seco y dramático que parece de otro país."
                                 },
                                 {
                                     "nombre":  "Liliana C.",
                                     "estrellas":  4,
                                     "fecha":  "2026-09-15",
                                     "texto":  "Hace mucho calor a mediodía, así que fuimos temprano y fue perfecto. El paseo a Isla Cabritos es corto e increíble."
                                 }
                             ]
    }
];