/**
 * Textos narrativos de la Cronica, fichas historicas de personajes,
 * Como Jugar y estructura i18n preparada para futuros idiomas.
 */

export const I18N = {
  es: {
    subtitle: 'Una Europa que nunca existio. Una torre que no termina.',
    offlineNotice: 'Modo sin conexion: ranking local',
    newPageNotice: 'Nueva pagina en la Cronica',
    newBestiaryNotice: 'Nuevo registro en el Bestiario'
  }
};

export const CHRONICLE_CHAPTERS = [
  {
    id: 'prologo',
    roman: 'PROLOGO',
    title: 'La Noche en que Aparecio la Corona',
    unlockText: 'Disponible desde el inicio.',
    unlockCondition: { type: 'always' },
    illustration: 'crown',
    marginalia: 'Ano del Hierro Mudo. Testimonio recogido en pergamino quemado.',
    paragraphs: [
      'La corona aparecio una noche de invierno sobre la mesa de todos los reyes a la vez. No la trajo ningun mensajero ni sono campana alguna en las puertas. Era de oro macizo, mellada en siete puntas como una sierra, y dejaba un cerco de ceniza humeda alli donde tocaba la madera.',
      'Quien la miraba escuchaba su propio nombre pronunciado por una garganta que conocia todas sus deudas. Prometia cerrar las guerras que desangraban el continente desde hacia cien anos, a condicion de reclamarla en la cumbre de la Torre-Cripta.'
    ],
    quote: '"Ningun soberano ordeno fundirla. Todos dijeron haberla sonado antes."'
  },
  {
    id: 'cap1',
    roman: 'CAPITULO I',
    title: 'La Guerra que No Acabo',
    unlockText: 'Disponible desde el inicio.',
    unlockCondition: { type: 'always' },
    illustration: 'banner',
    marginalia: 'Extracto de los anales de Westfalia y Castilla.',
    paragraphs: [
      'En tres dias callaron las culebrinas en Flandes, se apagaron las hogueras en el Rin y los tercios bajaron las picas frente a las murallas de Paris. No hubo tratado ni misa de paz. Los capitanes simplemente dejaron de atacar porque las ordenes reales habian cambiado de rumbo.',
      'Ese silencio asusto a los campesinos mas que el asedio. Cuando los ejercitos dejan de matarse sin firmar tregua, es porque han encontrado algo peor contra lo que marchar.'
    ],
    quote: '"El acero no se envaino; solo giro hacia el norte."'
  },
  {
    id: 'cap2',
    roman: 'CAPITULO II',
    title: 'Las Companias de la Corona',
    unlockText: 'Se desbloquea al alcanzar el Piso 3.',
    unlockCondition: { type: 'floor', floor: 3 },
    illustration: 'map',
    marginalia: 'Listas de embarque y soldada de siete reinos.',
    paragraphs: [
      'Cada nacion vio en la corona un espejo distinto. Los hidalgos de Toledo juraron que era la diadema perdida del ultimo rey godo; los lansquenetes del Imperio solo vieron oro con el que pagar diez vidas de taberna; los arqueros de Inglaterra creyeron oir en ella el cuerno de un nuevo Enrique.',
      'Marcharon juntos por caminos embarrados: ordenes disueltas, meigas de aldea, husares sin senor y mercenarios rotos. Muchos vendieron sus tierras para comprar polvora antes de ver siquiera la sombra de la torre.'
    ],
    quote: '"Todos buscaron la misma corona; ninguno recordaba el mismo metal."'
  },
  {
    id: 'cap3',
    roman: 'CAPITULO III',
    title: 'La Torre-Cripta',
    unlockText: 'Se desbloquea al alcanzar el Piso 6.',
    unlockCondition: { type: 'floor', floor: 6 },
    illustration: 'tower',
    marginalia: 'Nota cartografica: las brujulas giran hacia abajo.',
    paragraphs: [
      'La encontraron donde confluyen un rio negro y tres fronteras borradas de los mapas. Por fuera parece un campanario partido por un rayo; por dentro, las escaleras suben hacia profundidades imposibles, mezclando catacumbas parisinas con forjas hundidas y selvas de hierro.',
      'Quienes regresan a medias cuentan que la arquitectura cambia segun la sangre que entra. Cada puerta cerrada detras del caminante borra el pasillo anterior, obligando a subir siempre hacia una cima que ningun cuervo ha sobrevolado.'
    ],
    quote: '"No es un edificio; es un estomago de piedra con almenas."'
  },
  {
    id: 'cap4',
    roman: 'CAPITULO IV',
    title: 'Los Guardianes del Umbral',
    unlockText: 'Se desbloquea al alcanzar el Piso 10 o vencer a un Guardian.',
    unlockCondition: { type: 'floor_or_guardian', floor: 10, guardians: 1 },
    illustration: 'crown',
    marginalia: 'Lista de desaparecidos ilustres de la primera expedicion.',
    paragraphs: [
      'Cada diez pisos aguarda un ser que antaño camino bajo bandera propia o habito los relatos de invierno. Reyes que no quisieron bajar sin botin, almirantes ahogados con sus cartas nauticas y monstruos de feria convertidos en carceleros.',
      'La torre los conserva enteros hasta el cuello y rellena el resto con oro, gusanos o sal. Si caes ante ellos, aprenden tu postura de guardia; si los vences, regresan mas arriba con el nombre corrompido.'
    ],
    quote: '"Quien llega demasiado alto empieza a parecerse a las estatuas."'
  },
  {
    id: 'cap5',
    roman: 'CAPITULO V',
    title: 'La Ceniza y el Santuario',
    unlockText: 'Se desbloquea tras caer por primera vez en la Torre.',
    unlockCondition: { type: 'runs', runs: 1 },
    illustration: 'quill',
    marginalia: 'Inscripcion grabada en el dintel del Santuario.',
    paragraphs: [
      'Cuando un cuerpo se quiebra en las losas, las monedas de oro vuelven al polvo del suelo, pero el aliento quemado se condensa en un punado de Ceniza gris. Esa ceniza recuerda el peso de tu espada incluso cuando tu nombre desaparece de la memoria.',
      'Al pie de la torre existe un Santuario sin techo donde manos antiguas tallaron un retablo de hueso. Quien arroja Ceniza a sus cuencos despierta con mas hierro en los bolsillos, aunque el frio del lugar nunca se marche de los pulmones.'
    ],
    quote: '"El oro compra treguas; la ceniza compra el derecho a morir mas arriba."'
  },
  {
    id: 'cap6',
    roman: 'CAPITULO VI',
    title: 'El Cronista',
    unlockText: 'Se desbloquea al alcanzar el Piso 25.',
    unlockCondition: { type: 'floor', floor: 25 },
    illustration: 'quill',
    marginalia: 'Tinta mezclada con hollin de hueso.',
    paragraphs: [
      'Llevo contando pasos desde que el primer estandarte cruzo el umbral. No empuno acero ni reclamo oro; me basta con recoger los dientes que caen y anotar en que losa se doblo cada rodilla.',
      'Preguntas por que te enseno a leer la intencion de los muertos y a afilar tus naipes. Porque una historia donde todos mueren en el primer peldano no merece ser encuadernada. Sube mas alto: necesito capitulos largos antes de que la corona cierre el libro.'
    ],
    quote: '"No te guio por piedad. Te engordo para el pergamino."'
  },
  {
    id: 'char_hidalgo',
    roman: 'CRONICA DE CAMPO',
    title: 'El Hidalgo de Toledo',
    unlockText: 'Juega una run con El Hidalgo de Toledo.',
    unlockCondition: { type: 'char', charId: 'hidalgo' },
    illustration: 'banner',
    marginalia: 'Solar vendido en 1598 por tres arrobas de hierro.',
    paragraphs: [
      'Empeno los dos ultimos olivares de su casa para pagar una coraza milanesa que ya traia una abolladura ajena. En Castilla decian que la honra no da de comer, pero el juro que si le daba muerte digna.',
      'Antes de cruzar la puerta dejo escrita una carta a su hermana menor pidiendole que quemara los titulos de deuda si no volvia antes de Pascua. Aun guarda la llave del archivo en el gorjal.'
    ],
    quote: '"Primero se parte la costilla que la postura."'
  },
  {
    id: 'char_lansquenete',
    roman: 'CRONICA DE CAMPO',
    title: 'El Lansquenete de la Compania Negra',
    unlockText: 'Juega una run con El Lansquenete.',
    unlockCondition: { type: 'char', charId: 'lansquenete' },
    illustration: 'map',
    marginalia: 'Contrato firmado con pulgar manchado de polvora.',
    paragraphs: [
      'Sobrevivio a tres motines por paga atrasada y aprendio que un senor muerto pesa mas en monedas que uno vivo en promesas. Su jubon acuchillado exhibe sedas robadas a un obispo y remiendos de cuero de mula.',
      'En la ultima taberna antes del rio negro aposto su mano izquierda contra la bolsa del pagador. Gano la bolsa, pero el pagador ya estaba hueco.'
    ],
    quote: '"Quien pelea por fe muere pobre; quien pelea por paga al menos pesa."'
  },
  {
    id: 'char_arquero',
    roman: 'CRONICA DE CAMPO',
    title: 'El Arquero Largo de Azincourt',
    unlockText: 'Juega una run con El Arquero Largo.',
    unlockCondition: { type: 'char', charId: 'arquero' },
    illustration: 'banner',
    marginalia: 'Madera de tejo curada durante cuatro inviernos.',
    paragraphs: [
      'Tiene el hombro derecho mas alto que el izquierdo por sesenta libras de tension diaria. Vio caer caballeros acorazados en el barro hasta que el fango parecia hervir con espuelas rotas.',
      'Cuando su companero de fila cayo enfermo de fiebre roja, deshizo las flechas de aquel para tallarse estacas nuevas. En la torre no hay barro bastante hondo para frenar a los muertos, asi que lo fabrica el.'
    ],
    quote: '"Una armadura cara solo suena mas fuerte cuando entra la bodkin."'
  },
  {
    id: 'char_templario',
    roman: 'CRONICA DE CAMPO',
    title: 'El Templario Sin Orden',
    unlockText: 'Juega una run con El Templario Sin Orden.',
    unlockCondition: { type: 'char', charId: 'templario' },
    illustration: 'crown',
    marginalia: 'Proceso cerrado tras la hoguera de Paris.',
    paragraphs: [
      'Escape de las prisiones reales cuando la orden fue disuelta a golpe de hierro y confesiones arrancadas. Durante anos rezo a un cielo que no respondia, hasta que encontro un altar sin nombre bajo un osario.',
      'Ahora jura votos de silencio y sangre sobre un sello roto. Sabe que lo que responde a sus oraciones no es Dios, pero al menos si sangra cuando el se abre las munecas.'
    ],
    quote: '"Si el cielo cerro sus puertas, rezaremos a lo que golpea desde abajo."'
  },
  {
    id: 'char_ulfhednar',
    roman: 'CRONICA DE CAMPO',
    title: 'El Ulfhednar',
    unlockText: 'Desbloquea y juega una run con El Ulfhednar.',
    unlockCondition: { type: 'char', charId: 'ulfhednar' },
    illustration: 'tower',
    marginalia: 'Piel cosida directamente sobre cicatrices viejas.',
    paragraphs: [
      'Nacio en una aldea costera donde el invierno duraba nueve lunas y los lobos aprendieron a abrir cerraduras. Vistio la piel del ultimo macho alfa tras matarlo a mordiscos con la garganta abierta.',
      'Llego al continente en un barco sin vela buscando una muerte digna de verso. Cuando le hablaron de una torre sin final, rio por primera vez en diez anos.'
    ],
    quote: '"Mientras quede sangre en la boca, el combate acaba de empezar."'
  },
  {
    id: 'char_meiga',
    roman: 'CRONICA DE CAMPO',
    title: 'La Meiga de la Santa Compana',
    unlockText: 'Desbloquea y juega una run con La Meiga.',
    unlockCondition: { type: 'char', charId: 'meiga' },
    illustration: 'quill',
    marginalia: 'Ramo de belladona y hueso de cruce.',
    paragraphs: [
      'En Galicia la llamaban para apartar el mal de ojo y negociar con las procesiones de difuntos que recorrian los caminos de piedra. Una noche la procesion no paso de largo: le entrego una hoz fria y le senalo el este.',
      'Desde entonces camina con tres almas atadas a su sombra. No teme a los muertos de la torre porque lleva anos cobrandoles peaje.'
    ],
    quote: '"Los vivos discuten por tierras; los muertos siempre obedecen a quien lleva la cruz."'
  },
  {
    id: 'char_husar',
    roman: 'CRONICA DE CAMPO',
    title: 'El Husar Alado',
    unlockText: 'Desbloquea y juega una run con El Husar Alado.',
    unlockCondition: { type: 'char', charId: 'husar' },
    illustration: 'banner',
    marginalia: 'Plumas de aguila negra sujetas con alambre.',
    paragraphs: [
      'Perdio su montura en las puertas de la cripta, devorada por la niebla en mitad de un galope. Antes de que el cadaver tocara el suelo, arranco las alas de madera de la silla y se las ato a los hombros.',
      'Aun carga por los pasillos estrechos como si llevara un escuadron detras. Cuando las plumas silban entre columnas, hasta los espectros giran la cabeza.'
    ],
    quote: '"Si no queda caballo, bastan las botas y la furia del golpe."'
  },
  {
    id: 'epilogo',
    roman: 'EPILOGO',
    title: 'Lo que Aguaita sobre las Nubes',
    unlockText: 'Se desbloquea al superar el Piso 50.',
    unlockCondition: { type: 'floor', floor: 50 },
    illustration: 'tower',
    marginalia: 'Ultima hoja arrancada del volumen original.',
    paragraphs: [
      'A partir del quincuagesimo tramo el techo desaparece, pero no hay cielo encima: solo mas peldanos suspendidos entre coronas colgadas de cadenas invisibles. Cada corona pertenece a una Europa distinta que tambien marcho hasta aqui.',
      'El Cronista deja de escribir un instante cuando pasas ese umbral. En el borde del pergamino solo queda una nota temblorosa: la corona nunca estuvo arriba esperando ser tomada; estaba bajando piso a piso para medir quien merecia llevarla puesta.'
    ],
    quote: '"No asciendes hacia el trono. Escalas dentro de su orbita."'
  }
];

export const CHARACTER_CODEX = {
  hidalgo: {
    id: 'hidalgo',
    name: 'El Hidalgo de Toledo',
    origin: 'Reino de Castilla',
    role: 'Tanque y Contraataque',
    hp: 80,
    unlockCost: 0,
    historical: 'Noble empobrecido de la Castilla del siglo XVI, curtido en los Tercios entre Italia y Flandes. Portaba acero toledano famoso por doblarse sin partirse y coraza milanesa heredada o empenada.',
    fate: 'Cruzo la puerta para salvar el honor de una casa arruinada. Ahora su escudo absorbe golpes de muertos sin rostro mientras su hoja transforma la guardia en estocada mortal.',
    mechanicName: 'Temple Toledano',
    mechanicDesc: 'Acumula Bloqueo elevado y conviertelo en dano directo o conservacion parcial entre turnos. Cuanto mas solida es tu defensa, mas letales resultan tus golpes.',
    mechanicExample: 'Ejemplo: Si acumulas 18 de Bloqueo con Rodela y Coraza de Milan, Tercio en Cuadro o Santiago y Cierra Espana descargan ese acero sobre el enemigo.',
    archetype: 'Mazo defensivo de alto bloqueo, Armadura persistente y golpes que escalan con tu defensa.',
    tips: [
      'No desperdicies cartas de bloqueo en turnos donde el enemigo no ataca, salvo que prepares un remate basado en Bloqueo.',
      'Mejora pronto Coraza de Milan o Rodela para sostener los picos de dano de los Guardianes.',
      'Busca reliquias que otorguen Destreza o Espinas para castigar ataques multiples.'
    ],
    startQuote: '"Por mi solar y por mi acero: ningun perro muerto me hara doblar la rodilla."',
    deathQuote: '"La hoja se doblo al fin... anota al menos que cai mirando al frente."'
  },
  lansquenete: {
    id: 'lansquenete',
    name: 'El Lansquenete de la Compania Negra',
    origin: 'Sacro Imperio Romano Germanico',
    role: 'Riesgo, Oro y Dano Masivo',
    hp: 70,
    unlockCost: 0,
    historical: 'Mercenario aleman del Renacimiento armado con zweihander (mandoble a dos manos) y vestido con telas acuchilladas. Luchaba por doble paga en las brechas mas sangrientas.',
    fate: 'Entro en la Torre tras un contrato firmado con un pagador ya difunto. Mata para saquear oro en pleno combate y lo quema para desatar mandobles devastadores.',
    mechanicName: 'Doble Paga',
    mechanicDesc: 'Sus cartas mas brutales exigen pagar oro o HP propio, pero Saqueo y cada enemigo abatido generan monedas extra para financiar el siguiente golpe.',
    mechanicExample: 'Ejemplo: Paga Doble consume 15 de oro para duplicar su dano; si rematas al enemigo con Saqueo recuperas 20 de oro al instante.',
    archetype: 'Mazo agresivo de economia de run, intercambio de HP/Oro por dano explosivo y ataques en area.',
    tips: [
      'Visita al Mercader con frecuencia, pero guarda siempre al menos 30 monedas de reserva para tus cartas de Doble Paga.',
      'Equilibra el gasto de HP con las Hogueras o reliquias de curacion tras combate.',
      'Barrido de Pica limpia grupos de enemigos menores antes de que acumulen afijos.'
    ],
    startQuote: '"Paga por adelantado, acero por detras. Quien pone la primera bolsa?"',
    deathQuote: '"Me deben... tres pagas de sangre... cobraselas al maldito Cronista..."'
  },
  arquero: {
    id: 'arquero',
    name: 'El Arquero Largo de Azincourt',
    origin: 'Reino de Inglaterra',
    role: 'Distancia, Preparacion y Andanadas',
    hp: 64,
    unlockCost: 0,
    historical: 'Arquero yeoman ingles entrenado desde nino con arcos largos de tejo capaces de perforar mallas a doscientos pasos, protegido tras hileras de estacas clavadas en barro.',
    fate: 'Marcho creyendo oir el cuerno de antiguas campanas en Francia. Ahora convierte la Torre en un campo enlodado donde cada flecha preparada multiplica la lluvia final.',
    mechanicName: 'Aluvion',
    mechanicDesc: 'Cartas de preparacion acumulan cargas de Aluvion (flechas en carcaj); al jugar una Andanada o Lluvia de Tejo descargas todas de golpe. Las estacas otorgan Espinas y bloqueo.',
    mechanicExample: 'Ejemplo: Juega Tensar (+3 Aluvion) y Flecha Bodkin (+2 Aluvion) antes de soltar Andanada para disparar 6 impactos consecutivos.',
    archetype: 'Mazo de combinacion por turno, dano multi-impacto (excelente con Fuerza) y control defensivo con Espinas.',
    tips: [
      'Cualquier punto de Fuerza multiplica exponencialmente las andanadas de multiples flechas.',
      'Hilera de Estacas es Innata: usala en turno 1 para castigar a enemigos rapidos.',
      'Aplica Vulnerable antes de descargar tu Aluvion acumulado.'
    ],
    startQuote: '"Mantened la linea y clavadd las estacas. El tejo hara el resto."',
    deathQuote: '"Se rompio la cuerda... y el barro no detuvo este ultimo paso."'
  },
  templario: {
    id: 'templario',
    name: 'El Templario Sin Orden',
    origin: 'Reino de Francia',
    role: 'Fe Quebrada, Sacrificio y Curacion',
    hp: 72,
    unlockCost: 0,
    historical: 'Caballero superviviente de la disolucion de los Templarios en el siglo XIV, perseguido por la corona francesa y reducido a errar sin manto oficial.',
    fate: 'Jura votos sobre un sello partido ante una presencia oscura de la Torre. Sacrifica HP propio para generar Votos y luego los redime con Absolucion.',
    mechanicName: 'Voto y Penitencia',
    mechanicDesc: 'Pagas sangre para acumular Votos que potencian tus ataques sagrados e impios; cartas como Absolucion consumen tus Votos para curarte o danar.',
    mechanicExample: 'Ejemplo: Voto de Sangre cuesta 4 HP pero otorga +2 Energia y +3 Voto; luego Absolucion consume esos Votos para recuperar 9 HP.',
    archetype: 'Control de vida como recurso, escalado por Votos, Debuff de Anatema y exilio selectivo.',
    tips: [
      'No temas perder HP en los primeros turnos si llevas Absolucion o Sacramento Impio para recuperarlo antes de cerrar el combate.',
      'Retener o ciclar rapido tus cartas de curacion evita morir por tus propios sacrificios.',
      'Anatema debilita y vuelve vulnerables a los Guardianes mas resistentes.'
    ],
    startQuote: '"Mi orden ardo en Paris. Lo que queda en mi escudo no pide perdon."',
    deathQuote: '"Ni Dios ni la sombra contestan hoy... buen descanso."'
  },
  ulfhednar: {
    id: 'ulfhednar',
    name: 'El Ulfhednar',
    origin: 'Tierras Nordicas',
    role: 'Frenesi y Supervivencia al Limite',
    hp: 68,
    unlockCost: 45,
    historical: 'Guerrero-lobo escandinavo hermano de los berserkers, que combatia envuelto en piel de lobo en estado de trance feroz ignorando heridas y escudos.',
    fate: 'Llego buscando la muerte gloriosa que los escaldos cantan. Cuanto mas cerca esta de caer, con mayor rabia parten sus hachazos el hueso enemigo.',
    mechanicName: 'Frenesi',
    mechanicDesc: 'Gana acumulaciones de Frenesi y dano extra cuanto menor sea tu porcentaje de vida. Sus cartas infligen Sangrado y roban vida al rematar enemigos.',
    mechanicExample: 'Ejemplo: Por debajo del 50% de HP, Runa de Sangre y Berserker duplican el impacto y Banquete del Cuervo te cura al matar.',
    archetype: 'Mazo de umbral de HP bajo, Sangrado acumulado y ejecuciones curativas.',
    tips: [
      'No te cures al maximo en cada Hoguera si tu mazo vive del umbral de Frenesi; aprende cual es tu piso seguro de vida.',
      'Piel de Lobo aporta Armadura y Destreza temporal para aguantar mientras peleas herido.',
      'Aplica Sangrado al inicio de combates largos contra elites.'
    ],
    startQuote: '"Huelo hierro y miedo bajo estas losas. Vamos a desgarrar la noche."',
    deathQuote: '"Buen golpe... el lobo por fin descansa junto al fuego."'
  },
  meiga: {
    id: 'meiga',
    name: 'La Meiga de la Santa Compana',
    origin: 'Galicia',
    role: 'Veneno y Procesion de Almas',
    hp: 62,
    unlockCost: 60,
    historical: 'Sabia y hechicera rural del noroeste peninsular, conocedora de hierbas mortales, conjuros de cruce de caminos y tratos con la Santa Compana de difuntos.',
    fate: 'Recibio la hoz de la procesion para guiar a los rezagados hacia la cima. Envenena la sangre muerta de la Torre mientras sus almas invocadas atacan o detonan toxinas.',
    mechanicName: 'Compana',
    mechanicDesc: 'Invoca Almas (hasta 5) que golpean al enemigo al cerrar tu turno, o sacrificalas con Cosecha y Maleficio para multiplicar el Veneno existente.',
    mechanicExample: 'Ejemplo: Procesión de Almas invoca 2 Almas y aplica Veneno; luego Cosecha consume las Almas para detonar el Veneno acumulado.',
    archetype: 'Escalado de Veneno, invocacion constante de Almas y desgaste imparable.',
    tips: [
      'El Veneno ignora completamente el bloqueo enemigo: es letal contra enemigos Blindados.',
      'No dejes que las Almas sobren sin objetivo; consumelas para rematar antes de que el enemigo escale.',
      'Cataplasma y Raiz de Mandragora limpian estados propios y prolongan combates largos.'
    ],
    startQuote: '"Dejad paso a la procesion, vivos y muertos, que esta noche pasamos lista."',
    deathQuote: '"Me uno a la fila entonces... guarda mi hoz para la proxima luna."'
  },
  husar: {
    id: 'husar',
    name: 'El Husar Alado',
    origin: 'Mancomunidad Polaco-Lituana',
    role: 'Velocidad, Ciclado y Carga',
    hp: 64,
    unlockCost: 75,
    historical: 'Caballeria pesada de elite polaca famosa por sus arcos de plumas a la espalda que silbaban al cargar, desmoralizando ejercitos enteros antes del choque de lanzas.',
    fate: 'Despojado de su corcel por la niebla negra, carga a pie por los pasillos con alas chamuscadas. Cada carta barata acelera su impetu hacia una estocada imparable.',
    mechanicName: 'Carga e Impetu',
    mechanicDesc: 'Cada carta jugada en el turno suma Impetu (Carga). Las cartas de remate consumen o escalan con el Impetu del turno, mientras su mazo roba y cicla a gran velocidad.',
    mechanicExample: 'Ejemplo: Juega Desenvainar (coste 0, roba 1) y Retirada Fingida (coste 0) para acumular +3 Impetu antes de soltar Carga de Caballeria.',
    archetype: 'Mazo veloz de coste 0-1, robo intenso y un gran golpe final cada turno.',
    tips: [
      'Manten tu mazo ligero eliminando cartas basicas en el Mercader para ciclar tus combos de Carga.',
      'Cuidado con el limite duro de robo por turno (10 cartas extra) y con enemigos de Espinas.',
      'Alas que Silban aplica Debil a todos los enemigos a la vez.'
    ],
    startQuote: '"Cuando oigais silbar las plumas en la oscuridad, ya sera tarde para formar cuadro."',
    deathQuote: '"Las alas se quemaron... pero nadie nego el choque."'
  }
};

export const HOW_TO_PLAY_DATA = {
  objective: 'Sube lo mas alto que puedas por una Torre-Cripta infinita generada por semilla. No hay victoria final: compites por piso maximo, Ceniza y gloria en el ranking.',
  turnSteps: [
    { step: '1. Al Alba', text: 'Tu Bloqueo temporal se disipa (salvo excepciones), robas 5 cartas y recargas 3 de Energia.' },
    { step: '2. Leer Intents', text: 'Observa sobre cada enemigo lo que hara al terminar tu turno: atacar, defender o maldecir.' },
    { step: '3. Jugar Cartas', text: 'Gasta Energia para atacar, bloquear, aplicar estados o activar la mecanica de tu personaje.' },
    { step: '4. Cerrar Turno', text: 'Pulsa Terminar Turno (o Espacio). Las cartas de la mano van al descarte y el enemigo ejecuta su Intent.' },
    { step: '5. Botin y Ascenso', text: 'Al abatir a todos recibes oro, posibles pociones/reliquias y 3 cartas a elegir (o saltar).' }
  ],
  cardFrames: [
    { type: 'Ataque (Rojo sangre)', desc: 'Inflige dano directo y escala con Fuerza o Vulnerable.' },
    { type: 'Defensa (Acero azulado)', desc: 'Otorga Bloqueo para absorber dano hasta tu proximo turno.' },
    { type: 'Habilidad (Verde musgo)', desc: 'Manipula mazo, aplica Veneno/Debil, invoca Almas o genera Energia.' },
    { type: 'Poder (Oro corrupto)', desc: 'Efecto permanente para todo el combate; se consume al jugarse.' },
    { type: 'Maldicion (Purpura oscuro)', desc: 'Carta parasita que entorpece tu mano hasta exiliarla o purgarla.' }
  ],
  rooms: [
    { id: 'combat', name: 'Combate', desc: 'Enfrentamiento estandar por oro y una carta de recompensa.' },
    { id: 'elite', name: 'Elite', desc: 'Enemigo con afijos duros. Garantia de Reliquia y mucha Ceniza.' },
    { id: 'campfire', name: 'Hoguera', desc: 'Elige entre curar 30% de tu HP maximo o mejorar una carta (+).' },
    { id: 'event', name: 'Evento', desc: 'Encuentros narrativos con elecciones morales, pactos y riesgos.' },
    { id: 'shop', name: 'Mercader', desc: 'Compra cartas, reliquias, pociones o elimina cartas del mazo.' },
    { id: 'treasure', name: 'Tesoro', desc: 'Cofre cerrado con oro y una reliquia gratuita.' },
    { id: 'altar', name: 'Altar Maldito', desc: 'Apuesta sangre o maldiciones a cambio de poder inmediato.' },
    { id: 'sealed', name: 'Camara Sellada', desc: 'Combate arduo con doble recompensa de cartas y oro.' },
    { id: 'guardian', name: 'Guardian (cada 10 pisos)', desc: 'Jefe de bioma. Superarlo abre el siguiente tramo y bioma.' }
  ],
  currencies: [
    {
      name: 'Oro de Run',
      icon: 'gold',
      desc: 'Se gana en combates y tesoros, se gasta en el Mercader o en cartas del Lansquenete, y se pierde al morir.'
    },
    {
      name: 'Ceniza',
      icon: 'ash',
      desc: 'Se conserva tras la muerte. Sirve para mejorar el Santuario permanentemente y desbloquear nuevos guerreros.'
    }
  ],
  shortcuts: [
    { key: '1 - 9', action: 'Jugar la carta correspondiente de tu mano.' },
    { key: 'Espacio', action: 'Terminar turno en combate.' },
    { key: 'C', action: 'Abrir o cerrar el Codice (pausa la partida).' },
    { key: 'M', action: 'Silenciar o reactivar el sonido.' },
    { key: 'Esc', action: 'Cerrar paneles superpuestos o volver.' }
  ],
  noviceTips: [
    'No cojas todas las cartas: saltar botin mantiene el mazo fino y fiable.',
    'Mira el Intent enemigo antes de gastar tu primera energia.',
    'Llega a los pisos 10, 20, 30... con al menos la mitad de HP para el Guardian.',
    'En el Mercader, eliminar una carta basica debil suele valer mas que comprar otra mediocre.',
    'El Bloqueo desaparece al empezar tu turno; no sobre-bloquees sin motivo.',
    'Usa tus pociones contra Elites o Guardianes, no las guardes hasta morir con ellas.',
    'Aplica Vulnerable antes de jugar tus ataques mas costosos o multihit.',
    'Si vas a morir en un combate imposible, recuerda que tu Ceniza acumulada permanece.'
  ]
};
