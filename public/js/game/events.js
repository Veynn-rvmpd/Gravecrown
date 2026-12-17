/**
 * ~30 Eventos narrativos sombrios con elecciones morales, riesgos y variantes por profundidad.
 */

export const EVENTS = [
  {
    id: 'pozo_monedas',
    title: 'El Pozo de las Monedas Muerden',
    minFloor: 1,
    text: 'En el fondo del aljibe brillan ducados hundidos entre dedos cortados. El agua huele a cobre viejo y bilis.',
    choices: [
      { label: 'Meter el brazo en el agua negra', detail: 'Ganas 45 oro, pierdes 7 HP.', effect: { gold: 45, hp: -7 } },
      { label: 'Arrojar 15 de oro como peaje', detail: 'Pierdes 15 oro, curas 10 HP.', reqGold: 15, effect: { gold: -15, hp: 10 } },
      { label: 'Seguir de largo en silencio', detail: 'Sin cambios.', effect: {} }
    ]
  },
  {
    id: 'altar_hidalgo',
    title: 'El Estandarte Caido',
    minFloor: 1,
    text: 'Un pendon desgarrado cubre una armadura hueca aun de rodillas. Su mano aferra un frasco sellado con cera negra.',
    choices: [
      { label: 'Arrancar el frasco de sus dedos', detail: 'Obtienes una pocion aleatoria, recibes Maldicion.', effect: { randomPotion: true, addCurse: 'maldicion_peso' } },
      { label: 'Cerrar su yelmo por respeto', detail: 'Curas 8 HP y ganas 6 Ceniza.', effect: { hp: 8, ash: 6 } }
    ]
  },
  {
    id: 'herrero_ciego',
    title: 'El Yunque sin Brasa',
    minFloor: 1,
    text: 'Un herrero sin parpados golpea un hierro frio a ciegas. Ofrece templar tu acero si pagas con moneda o sangre.',
    choices: [
      { label: 'Pagar 35 oro por el temple', detail: 'Mejora una carta aleatoria (+).', reqGold: 35, effect: { gold: -35, upgradeRandom: true } },
      { label: 'Templar la hoja con tu propia sangre', detail: 'Pierdes 8 HP, mejoras una carta (+).', effect: { hp: -8, upgradeRandom: true } },
      { label: 'Rechazar el yunque', detail: 'Ganas 12 oro de escoria.', effect: { gold: 12 } }
    ]
  },
  {
    id: 'cronista_ambulante',
    title: 'Mesa del Cronista',
    minFloor: 2,
    text: 'Una vela solitaria ilumina hojas secas donde figura tu nombre escrito a media frase.',
    choices: [
      { label: 'Firmar al pie de la pagina', detail: 'Ganas 15 Ceniza, pierdes 5 HP maximos.', effect: { ash: 15, maxHp: -5 } },
      { label: 'Arrancar una hoja util', detail: 'Obtienes una carta neutral rara y 10 oro.', effect: { randomNeutral: true, gold: 10 } }
    ]
  },
  {
    id: 'confesionario_roto',
    title: 'Confesionario de Cal',
    minFloor: 1,
    text: 'Al otro lado de la celosia alguien mastica cuentas de rosario y espera tus pecados.',
    choices: [
      { label: 'Confesar tus deudas', detail: 'Elimina una carta aleatoria de tu mazo, pierdes 6 HP.', effect: { removeRandom: true, hp: -6 } },
      { label: 'Romper la celosia', detail: 'Ganas 25 oro, pero recibes 1 Maldicion.', effect: { gold: 25, addCurse: 'maldicion_duda' } },
      { label: 'Rezar en voz baja', detail: 'Curas 12 HP.', effect: { hp: 12 } }
    ]
  },
  {
    id: 'carro_peste',
    title: 'Carreta de los Apestados',
    minFloor: 3,
    text: 'Un carro atascado en cera derretida guarda frascos intactos entre mantas manchadas.',
    choices: [
      { label: 'Registrar las mantas', detail: 'Obtienes 2 pociones aleatorias, pierdes 9 HP.', effect: { randomPotion: true, randomPotion2: true, hp: -9 } },
      { label: 'Quemar la carreta desde lejos', detail: 'Ganas 8 Ceniza y +4 HP maximos.', effect: { ash: 8, maxHp: 4 } }
    ]
  },
  {
    id: 'mercader_ahorcado',
    title: 'El Mercader Colgado',
    minFloor: 2,
    text: 'Balanceandose de una viga, su bolsa de cuero tintinea contra sus propios talones.',
    choices: [
      { label: 'Cortar la bolsa', detail: 'Ganas 55 oro, recibes Maldicion Sombra de la Horca.', effect: { gold: 55, addCurse: 'maldicion_sombra' } },
      { label: 'Bajar el cuerpo y enterrarlo', detail: 'Obtienes una reliquia comun, pierdes 20 oro.', reqGold: 20, effect: { gold: -20, randomRelic: 'common' } },
      { label: 'Dejarlo mecerse', detail: 'Sin cambios.', effect: {} }
    ]
  },
  {
    id: 'fuente_vino_negro',
    title: 'Fuente de Vino Agrio',
    minFloor: 1,
    text: 'De una gargola rota cae vino tan espeso que parece hollin liquido.',
    choices: [
      { label: 'Beber a dos manos', detail: 'Curas 22 HP, anades Herida Abierta a tu mazo.', effect: { hp: 22, addCurse: 'maldicion_herida' } },
      { label: 'Llenar un frasco', detail: 'Obtienes Vino de Campana.', effect: { specificPotion: 'pocion_sangre' } },
      { label: 'Lavar tus heridas', detail: 'Curas 8 HP sin riesgo.', effect: { hp: 8 } }
    ]
  },
  {
    id: 'mesa_dados_hueso',
    title: 'Partida de Dados de Falange',
    minFloor: 2,
    text: 'Dos esqueletos sin mandibula lanzan dados tallados con nudillos humanos. Te senalan la silla vacia.',
    choices: [
      { label: 'Apostar 25 oro', detail: '50% ganar 75 oro, 50% perderlos.', reqGold: 25, effect: { gambleGold: 25 } },
      { label: 'Apostar sangre (10 HP)', detail: 'Obtienes una reliquia rara si sobrevives.', effect: { hp: -10, randomRelic: 'rare' } },
      { label: 'Patear la mesa', detail: 'Ganas 15 oro y pierdes 4 HP.', effect: { gold: 15, hp: -4 } }
    ]
  },
  {
    id: 'biblioteca_prohibida',
    title: 'Estante Encadenado',
    minFloor: 4,
    text: 'Un tratado de esgrima y brujeria palpita bajo cadenas oxidadas.',
    choices: [
      { label: 'Estudiar el tratado entero', detail: 'Obtienes 1 carta rara de tu clase y +10 Ceniza.', effect: { randomRareClass: true, ash: 10 } },
      { label: 'Quemar las paginas hereticas', detail: 'Elimina una carta aleatoria de tu mazo.', effect: { removeRandom: true } }
    ]
  },
  {
    id: 'nino_cera',
    title: 'Estatua de Cera Viva',
    minFloor: 3,
    text: 'Una figura de cera con corona de papel te ofrece cambiar un recuerdo por hierro.',
    choices: [
      { label: 'Entregar una carta del mazo', detail: 'Elimina 1 carta y gana +6 HP maximos.', effect: { removeRandom: true, maxHp: 6 } },
      { label: 'Fundir la estatua con tu antorcha', detail: 'Ganas 30 oro y pierdes 5 HP.', effect: { gold: 30, hp: -5 } }
    ]
  },
  {
    id: 'campana_rajada',
    title: 'La Campana Rajada',
    minFloor: 5,
    text: 'Un bronce verde cuelga a ras del suelo. Su badajo tiene incrustada una moneda de siete puntas.',
    choices: [
      { label: 'Tocar la campana', detail: 'Ganas +8 HP maximos y +12 Ceniza, pierdes 10 HP.', effect: { maxHp: 8, ash: 12, hp: -10 } },
      { label: 'Arrancar la moneda del badajo', detail: 'Ganas 60 oro y 1 Maldicion.', effect: { gold: 60, addCurse: 'maldicion_oro' } }
    ]
  },
  {
    id: 'capitan_agonizante',
    title: 'Capitan del Tercio Perdido',
    minFloor: 4,
    text: 'Apoyado en una columna, un veterano sin piernas te tiende su pica rota antes de cerrar los ojos.',
    choices: [
      { label: 'Aceptar su insignia', detail: 'Obtienes reliquia comun y 15 oro.', effect: { randomRelic: 'common', gold: 15 } },
      { label: 'Darle un trago de tu cantimplora', detail: 'Mejoras 1 carta (+) y curas 5 HP.', effect: { upgradeRandom: true, hp: 5 } }
    ]
  },
  {
    id: 'espejo_plomo',
    title: 'Espejo de Plomo Empanado',
    minFloor: 5,
    text: 'Tu reflejo lleva puesta la Corona rota y sonrie con demasiados dientes.',
    choices: [
      { label: 'Tocar el cristal', detail: 'Duplicas una carta aleatoria en tu mazo, pierdes 8 HP.', effect: { duplicateRandom: true, hp: -8 } },
      { label: 'Romper el espejo con el pomo', detail: 'Ganas 12 Ceniza.', effect: { ash: 12 } }
    ]
  },
  {
    id: 'procesion_nocturna',
    title: 'Paso de la Estantigua',
    minFloor: 6,
    text: 'Una fila de penitentes sin rostro cruza el corredor portando cirios apagados.',
    choices: [
      { label: 'Unirse tres pasos a la fila', detail: 'Curas 18 HP, pierdes 20 oro.', reqGold: 20, effect: { hp: 18, gold: -20 } },
      { label: 'Robar un cirio de hueso', detail: 'Obtienes pocion de veneno y 8 Ceniza.', effect: { specificPotion: 'pocion_veneno', ash: 8 } }
    ]
  },
  {
    id: 'osario_armas',
    title: 'Pila de Picas y Corazas',
    minFloor: 2,
    text: 'Restos de tres ejercitos distintos oxidandose juntos bajo goteras frias.',
    choices: [
      { label: 'Buscar una pieza util', detail: 'Obtienes reliquia comun, pierdes 6 HP.', effect: { randomRelic: 'common', hp: -6 } },
      { label: 'Recoger chatarra vendible', detail: 'Ganas 28 oro.', effect: { gold: 28 } }
    ]
  },
  {
    id: 'monje_sin_lengua',
    title: 'Monje del Voto Mudo',
    minFloor: 3,
    text: 'Te senala un cuenco con ceniza gris y un pergamino en blanco.',
    choices: [
      { label: 'Dejar 25 oro en el cuenco', detail: 'Ganas 20 Ceniza permanente.', reqGold: 25, effect: { gold: -25, ash: 20 } },
      { label: 'Vaciar el cuenco', detail: 'Ganas 10 Ceniza y recibes Maldicion Deuda de Sangre.', effect: { ash: 10, addCurse: 'maldicion_deuda' } }
    ]
  },
  {
    id: 'jaula_cuervos',
    title: 'Jaula de Cuervos Amaestrados',
    minFloor: 1,
    text: 'Los pajaros repiten tu nombre con la voz exacta de tu madre.',
    choices: [
      { label: 'Abrir la jaula', detail: 'Obtienes carta neutral Tinta del Cronista y 5 Ceniza.', effect: { specificCard: 'tinta_cronista', ash: 5 } },
      { label: 'Darles racion de pan', detail: 'Curas 10 HP.', effect: { hp: 10 } }
    ]
  },
  {
    id: 'tributo_cruzado',
    title: 'Peaje del Puente Hundido',
    minFloor: 6,
    text: 'Un caballero sentado sobre barriles de polvora exige tributo antes de dejarte bajar al siguiente tramo.',
    choices: [
      { label: 'Pagar 40 oro', detail: 'Obtienes reliquia rara.', reqGold: 40, effect: { gold: -40, randomRelic: 'rare' } },
      { label: 'Amenazar con encender la polvora', detail: 'Ganas 25 oro, pierdes 10 HP.', effect: { gold: 25, hp: -10 } }
    ]
  },
  {
    id: 'hoguera_apagada',
    title: 'Brasas Aun Tibias',
    minFloor: 1,
    text: 'Alguien paso por aqui hace menos de un minuto. Queda un cazo con caldo negro.',
    choices: [
      { label: 'Beber el caldo', detail: 'Curas 16 HP.', effect: { hp: 16 } },
      { label: 'Avivar el fuego y forjar', detail: 'Mejoras una carta aleatoria (+).', effect: { upgradeRandom: true } }
    ]
  },
  {
    id: 'relicario_roto',
    title: 'Urna de Cristal Roto',
    minFloor: 7,
    text: 'Dentro de la urna palpita un dedo con anillo de sello real.',
    choices: [
      { label: 'Tomar el anillo', detail: 'Obtienes reliquia rara, recibes Maldicion Panico.', effect: { randomRelic: 'rare', addCurse: 'maldicion_panico' } },
      { label: 'Cerrar la tapa y recoger polvo', detail: 'Ganas 16 Ceniza.', effect: { ash: 16 } }
    ]
  },
  {
    id: 'boticario_loco',
    title: 'Alambique de Peste',
    minFloor: 4,
    text: 'Un alquimista sin nariz te ofrece probar su ultimo destilado contra el frio de la cripta.',
    choices: [
      { label: 'Beber el destilado verde', detail: '+8 HP maximos, pero pierdes 8 HP actuales.', effect: { maxHp: 8, hp: -8 } },
      { label: 'Comprar dos frascos (30 oro)', detail: 'Obtienes 2 pociones.', reqGold: 30, effect: { gold: -30, randomPotion: true, randomPotion2: true } }
    ]
  },
  {
    id: 'trampa_espinas',
    title: 'Pasillo de Abrojos',
    minFloor: 5,
    text: 'El suelo esta cubierto de puas de hierro y bolsas de soldados caidos.',
    choices: [
      { label: 'Cruzar despacio recogiendo bolsas', detail: 'Ganas 45 oro y pierdes 8 HP.', effect: { gold: 45, hp: -8 } },
      { label: 'Rodear por la cornisa', detail: 'Ganas carta Abrojos de Camino.', effect: { specificCard: 'puas_suelo' } }
    ]
  },
  {
    id: 'sombra_rey',
    title: 'Espectro de la Primera Marcha',
    minFloor: 8,
    text: 'Una figura con armadura dorada derrite las piedras bajo sus botas.',
    choices: [
      { label: 'Inclinar la cabeza', detail: 'Ganas +10 HP maximos y 1 Maldicion.', effect: { maxHp: 10, addCurse: 'maldicion_peso' } },
      { label: 'Escupir a su sombra', detail: 'Ganas 20 Ceniza, pierdes 12 HP.', effect: { ash: 20, hp: -12 } }
    ]
  },
  {
    id: 'escriba_ciego',
    title: 'Taller del Copista',
    minFloor: 6,
    text: 'Pergaminos enrollados con nombres de reyes que nunca existieron.',
    choices: [
      { label: 'Aprender una tecnica olvidada', detail: 'Obtienes 1 carta legendaria de tu clase, pierdes 35 oro.', reqGold: 35, effect: { gold: -35, randomLegendaryClass: true } },
      { label: 'Borrar un nombre del mazo', detail: 'Elimina una carta aleatoria.', effect: { removeRandom: true } }
    ]
  },
  {
    id: 'bodega_polvora',
    title: 'Polvorin Inundado',
    minFloor: 7,
    text: 'Barriles sellados flotan sobre agua aceitosa junto a mechas aun secas.',
    choices: [
      { label: 'Llevar polvora y frascos', detail: 'Obtienes Barrilillo de Polvora y Frasco de Alquitran.', effect: { specificCard: 'polvora_negra', specificPotion: 'pocion_fuego' } },
      { label: 'Volar la puerta sellada', detail: 'Ganas 40 oro y 10 Ceniza.', effect: { gold: 40, ash: 10 } }
    ]
  },
  {
    id: 'altar_hambre',
    title: 'Altar de los Dientes',
    minFloor: 9,
    text: 'Un cuenco lleno de muelas humanas pide una ofrenda para abrir la compuerta.',
    choices: [
      { label: 'Pagar 12 HP de sangre', detail: 'Obtienes una reliquia rara y mejoras 1 carta.', effect: { hp: -12, randomRelic: 'rare', upgradeRandom: true } },
      { label: 'Pagar 50 oro', detail: 'Curas 25 HP.', reqGold: 50, effect: { gold: -50, hp: 25 } }
    ]
  },
  {
    id: 'barco_seco',
    title: 'Casco del Galeon Varado',
    minFloor: 10,
    text: 'En mitad de una sala subterranea descansa la proa partida de un navio espanol.',
    choices: [
      { label: 'Saquear la camara del capitan', detail: 'Ganas 70 oro y pierdes 10 HP.', effect: { gold: 70, hp: -10 } },
      { label: 'Descansar en la litera seca', detail: 'Curas 20 HP y ganas 8 Ceniza.', effect: { hp: 20, ash: 8 } }
    ]
  },
  {
    id: 'cruce_caminos',
    title: 'El Cruceiro de Piedra',
    minFloor: 4,
    text: 'Tres brazos de piedra senalan escaleras distintas mientras sopla viento helado.',
    choices: [
      { label: 'Dejar 15 oro al pie de la cruz', detail: 'Obtienes pocion aleatoria y curas 10 HP.', reqGold: 15, effect: { gold: -15, randomPotion: true, hp: 10 } },
      { label: 'Grabar tu nombre en la base', detail: 'Ganas 14 Ceniza.', effect: { ash: 14 } }
    ]
  },
  {
    id: 'corona_falsa',
    title: 'Vitrina de la Corona Falsa',
    minFloor: 12,
    text: 'Una replica de plomo pintado con pan de oro reposa sobre terciopelo roido.',
    choices: [
      { label: 'Ponertela un instante', detail: 'Obtienes reliquia de Jefe aleatoria y 2 Maldiciones.', effect: { randomRelic: 'boss', addCurse: 'maldicion_peso', addCurse2: 'maldicion_duda' } },
      { label: 'Raspar el pan de oro', detail: 'Ganas 45 oro y 10 Ceniza.', effect: { gold: 45, ash: 10 } }
    ]
  }
];
