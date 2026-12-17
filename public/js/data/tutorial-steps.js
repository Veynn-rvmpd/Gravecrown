/**
 * Pasos del tutorial interactivo guiado por El Cronista.
 * Combate reproducible contra "Recluta Hueco" con manos fijadas.
 */

export const TUTORIAL_DECK_HANDS = [
  ['estocada_toledana', 'estocada_toledana', 'rodela', 'anatema_tut', 'coraza_milan'],
  ['estocada_toledana', 'ultima_guardia_tut', 'rodela', 'honra_herida', 'estocada_toledana']
];

export const TUTORIAL_STEPS = [
  {
    id: 'hp_orbs',
    title: 'La Sangre que Queda',
    narrator: 'El Cronista observa tus manos temblar: "Tu orbe izquierdo guarda tu vida; el del frente mide cuanto acero aguanta este cadaver antes de caer."',
    instruction: 'Pulsa sobre tu orbe de vida o el del Recluta Hueco para inspeccionar vuestros puntos de salud.',
    spotlight: '#tut-hp-area',
    action: 'inspect_hp',
    buttonLabel: 'He medido la sangre'
  },
  {
    id: 'energy',
    title: 'El Aliento del Turno',
    narrator: '"Cada turno te concede tres chispas de energia. Nada en esta torre se mueve gratis; ni siquiera un suspiro."',
    instruction: 'Observa el indicador de energia (3/3) y pulsa "Continuar" para blandir tu acero.',
    spotlight: '#tut-energy-orb',
    action: 'ack',
    buttonLabel: 'Empunar el acero'
  },
  {
    id: 'play_attack',
    title: 'Acero contra Hueso',
    narrator: '"El Recluta Hueco lleva una coraza podrida. Hazle probar la punta toledana y mira como canta la cifra sobre su craneo."',
    instruction: 'Juega la carta de Ataque "Estocada Toledana" de tu mano.',
    spotlight: '.hand-card[data-card-id="estocada_toledana"]',
    action: 'play_card_type:attack'
  },
  {
    id: 'play_defense',
    title: 'Levantar la Rodela',
    narrator: '"El hierro no solo muerde: tambien detiene la muerte. Pero recuerda que el bloqueo se disipa al alba de tu siguiente turno."',
    instruction: 'Juega una carta de Defensa ("Rodela") para ganar bloqueo.',
    spotlight: '.hand-card[data-card-id="rodela"]',
    action: 'play_card_type:defense'
  },
  {
    id: 'enemy_intent',
    title: 'Leer la Mano del Enemigo',
    narrator: '"Mira sobre su cabeza: ese signo anuncia exactamente lo que hara al terminar tu turno. No gastes energia a ciegas."',
    instruction: 'Examina el Intent del Recluta Hueco (espada y cifra) y pulsa para seguir.',
    spotlight: '.enemy-intent-badge',
    action: 'ack',
    buttonLabel: 'Comprendo su golpe'
  },
  {
    id: 'end_turn',
    title: 'Cerrar la Guardia',
    narrator: '"Cuando terminas turno, tu mano cae al descarte y el enemigo ejecuta su golpe. Si el mazo se vacia, el descarte se rebaraja solo."',
    instruction: 'Pulsa "Terminar Turno" (o la tecla Espacio) para resistir su acometida.',
    spotlight: '#btn-end-turn',
    action: 'end_turn'
  },
  {
    id: 'status_vulnerable',
    title: 'Abrir la Grieta',
    narrator: '"Un enemigo entero cuesta vidas. Un enemigo Vulnerable recibe la mitad mas de dano por cada estocada."',
    instruction: 'Juega "Marca de Grieta" para aplicar Vulnerable al Recluta Hueco.',
    spotlight: '.hand-card[data-card-id="anatema_tut"]',
    action: 'play_card_id:anatema_tut'
  },
  {
    id: 'keyword_exile',
    title: 'Lo que se Exilia no Vuelve',
    narrator: '"Ciertas cartas llevan el sello Exiliar: arden en este combate para que no estorben ni regresen en el siguiente robo."',
    instruction: 'Juega "Ultima Guardia" (Exiliar) y remata despues al Recluta Hueco.',
    spotlight: '.hand-card[data-card-id="ultima_guardia_tut"]',
    action: 'play_card_id:ultima_guardia_tut'
  },
  {
    id: 'win_loot',
    title: 'El Botin de la Cripta',
    narrator: '"Ha caido. Cada victoria ofrece oro y tres cartas a elegir. A veces rechazar todas es sabio: un mazo delgado roba lo que necesitas."',
    instruction: 'Derrota al Recluta Hueco y elige una carta (o pulsa Saltar botin).',
    spotlight: '#combat-root',
    action: 'finish_reward'
  },
  {
    id: 'tower_map',
    title: 'Salas de la Torre Infinita',
    narrator: '"Espadas: Combate. Calavera con cuernos: Elite. Llama: Hoguera. Interrogacion: Evento. Bolsa: Mercader. Llave: Tesoro. La torre no termina jamas."',
    instruction: 'Observa las rutas generadas por semilla en el mapa.',
    spotlight: '#map-paths',
    action: 'ack',
    buttonLabel: 'Seguir ascendiendo'
  },
  {
    id: 'campfire_merchant',
    title: 'Fuego y Moneda',
    narrator: '"En la Hoguera decides entre curar tus heridas o forjar una carta mejorada. En el Mercader gastas oro de la run; si mueres, ese oro se queda en el suelo."',
    instruction: 'Pulsa para escuchar la ultima advertencia del Cronista.',
    spotlight: '#map-hud',
    action: 'ack',
    buttonLabel: 'Escuchar sentencia'
  },
  {
    id: 'death_meta',
    title: 'Ceniza y Perpetuidad',
    narrator: '"Moriras aqui, como todos los reyes. Pero conservaras la Ceniza para el Santuario y tu piso maximo quedara grabado en el ranking."',
    instruction: 'Completa el tutorial y entra libremente en la Torre.',
    spotlight: '#map-root',
    action: 'complete_tutorial',
    buttonLabel: 'Entrar en la Torre'
  }
];
