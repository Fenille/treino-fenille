const CATALOG = [
  {
    "name": "Supino inclinado máquina",
    "group": "Peitoral",
    "code": "inclineMachine",
    "asset": "./exercicios/incline-machine.webp",
    "visual": "feminina",
    "aliases": "press inclinado"
  },
  {
    "name": "Supino com halteres",
    "group": "Peitoral",
    "code": "dumbbellPress",
    "asset": "./exercicios/dumbbell-press.webp",
    "visual": "masculina"
  },
  {
    "name": "Puxada na máquina",
    "group": "Costas",
    "code": "pulldown",
    "asset": "./exercicios/lat-pulldown.webp",
    "visual": "masculina",
    "aliases": "puxador dorsal lat pulldown"
  },
  {
    "name": "Remada fechada no cabo",
    "group": "Costas",
    "code": "cableRow",
    "asset": "./exercicios/cable-row.webp",
    "visual": "feminina",
    "aliases": "remada baixa triangulo"
  },
  {
    "name": "Elevação lateral",
    "group": "Ombros",
    "code": "lateral",
    "asset": "./exercicios/lateral-raise.webp",
    "visual": "feminina"
  },
  {
    "name": "Elevação frontal",
    "group": "Ombros",
    "code": "frontRaise",
    "asset": "./exercicios/front-raise.webp",
    "visual": "masculina"
  },
  {
    "name": "Rosca alternada",
    "group": "Bíceps",
    "code": "curl",
    "asset": "./exercicios/alternating-curl.webp",
    "visual": "feminina",
    "aliases": "bíceps halteres rosca"
  },
  {
    "name": "Tríceps na polia com barra W",
    "group": "Tríceps",
    "code": "tricepsBar",
    "asset": "./exercicios/ez-pushdown.webp",
    "visual": "masculina",
    "aliases": "tríceps pulley barra w polia"
  },
  {
    "name": "Abdominal no banco declinado",
    "group": "Abdômen",
    "code": "declineCrunch",
    "asset": "./exercicios/decline-crunch.webp",
    "visual": "masculina",
    "aliases": "abdominal declinado banco"
  },
  {
    "name": "Leg press 45°",
    "group": "Quadríceps e glúteos",
    "code": "legPress",
    "asset": "./exercicios/leg-press.webp",
    "visual": "feminina",
    "aliases": "press pernas"
  },
  {
    "name": "Hack squat",
    "group": "Quadríceps",
    "code": "hack",
    "asset": "./exercicios/hack-squat.webp",
    "visual": "masculina",
    "aliases": "agachamento hack máquina"
  },
  {
    "name": "Cadeira extensora",
    "group": "Quadríceps",
    "code": "legExtension",
    "asset": "./exercicios/leg-extension.webp",
    "visual": "masculina",
    "aliases": "extensora extensão de joelhos"
  },
  {
    "name": "Mesa flexora",
    "group": "Posteriores",
    "code": "lyingCurl",
    "asset": "./exercicios/lying-curl.webp",
    "visual": "feminina",
    "aliases": "flexora deitada posterior coxa"
  },
  {
    "name": "Panturrilha na máquina",
    "group": "Panturrilhas",
    "code": "standingCalf",
    "asset": "./exercicios/standing-calf.webp",
    "visual": "masculina",
    "aliases": "gêmeos panturrilha em pé"
  },
  {
    "name": "Abdominal na máquina",
    "group": "Abdômen",
    "code": "machineCrunch",
    "asset": "./exercicios/machine-crunch.webp",
    "visual": "feminina",
    "aliases": "abdominal sentado flexão tronco"
  },
  {
    "name": "Supino reto máquina",
    "group": "Peitoral",
    "code": "flatMachine",
    "asset": "./exercicios/flat-machine.webp",
    "visual": "masculina",
    "aliases": "chest press supino reto"
  },
  {
    "name": "Crucifixo máquina",
    "group": "Peitoral",
    "code": "fly",
    "asset": "./exercicios/pec-deck.webp",
    "visual": "feminina",
    "aliases": "peck deck pec deck voador"
  },
  {
    "name": "Puxada frontal neutra",
    "group": "Costas",
    "code": "neutralPull",
    "asset": "./exercicios/neutral-pulldown.webp",
    "visual": "feminina",
    "aliases": "puxador neutro triangulo"
  },
  {
    "name": "Remada máquina com apoio",
    "group": "Costas",
    "code": "supportedRow",
    "asset": "./exercicios/supported-row.webp",
    "visual": "masculina"
  },
  {
    "name": "Crucifixo inverso",
    "group": "Deltoide posterior",
    "code": "reverseFly",
    "asset": "./exercicios/reverse-fly.webp",
    "visual": "feminina",
    "aliases": "voador inverso deltoide posterior"
  },
  {
    "name": "Rosca na polia",
    "group": "Bíceps",
    "code": "cableCurl",
    "asset": "./exercicios/cable-curl.webp",
    "visual": "masculina",
    "aliases": "bíceps pulley rosca cabo"
  },
  {
    "name": "Tríceps corda",
    "group": "Tríceps",
    "code": "tricepsRope",
    "asset": "./exercicios/rope-pushdown.webp",
    "visual": "feminina",
    "aliases": "tríceps pulley polia corda"
  },
  {
    "name": "Cadeira flexora",
    "group": "Posteriores",
    "code": "seatedCurl",
    "asset": "./exercicios/seated-curl.webp",
    "visual": "masculina",
    "aliases": "flexora sentada posterior coxa"
  },
  {
    "name": "Elevação pélvica máquina",
    "group": "Glúteos",
    "code": "hipThrust",
    "asset": "./exercicios/hip-thrust.webp",
    "visual": "masculina",
    "aliases": "hip thrust elevação quadril"
  },
  {
    "name": "Cadeira abdutora",
    "group": "Glúteos",
    "code": "abductor",
    "asset": "./exercicios/hip-abduction.webp",
    "visual": "masculina",
    "aliases": "abdutora abertura pernas"
  },
  {
    "name": "Panturrilha sentada",
    "group": "Panturrilhas",
    "code": "seatedCalf",
    "asset": "./exercicios/seated-calf.webp",
    "visual": "feminina",
    "aliases": "gêmeos panturrilha sentada"
  },
  {
    "name": "Abdominal no solo",
    "group": "Abdômen",
    "code": "floorCrunch",
    "asset": "./exercicios/floor-crunch.webp",
    "visual": "masculina",
    "aliases": "abdominal tradicional crunch"
  },
  {
    "name": "Agachamento livre",
    "group": "Quadríceps e glúteos",
    "code": "squatFree",
    "asset": "./exercicios/free-squat.webp",
    "staticOnly": true,
    "visual": "masculina",
    "aliases": "agachamento com barra livre squat"
  },
  {
    "name": "Panturrilha unilateral em pé",
    "group": "Panturrilhas",
    "code": "standingCalfSingle",
    "asset": "./exercicios/single-leg-calf.webp",
    "staticOnly": true,
    "visual": "masculina",
    "aliases": "gêmeos panturrilha um pé unilateral"
  },
  {
    "name": "Abdominal remador",
    "group": "Abdômen",
    "code": "rowerCrunch",
    "asset": "./exercicios/rower-crunch.webp",
    "staticOnly": true,
    "visual": "masculina",
    "aliases": "remador abdominal v-up"
  },
  {
    "code": "singleDumbbellRow",
    "name": "Remada unilateral com halter",
    "group": "Costas",
    "staticOnly": true,
    "sets": 3,
    "reps": "8–12",
    "warmup": false,
    "asset": "./exercicios/single-dumbbell-row.webp",
    "visual": "masculina",
    "aliases": "serrote remada unilateral halter"
  },
  {
    "code": "romanianDeadlift",
    "name": "Levantamento terra romeno",
    "group": "Posteriores e glúteos",
    "staticOnly": true,
    "sets": 3,
    "reps": "8–12",
    "warmup": false,
    "asset": "./exercicios/romanian-deadlift.webp",
    "visual": "masculina",
    "aliases": "stiff terra romeno posterior coxa"
  },
  {
    "code": "bulgarianSplit",
    "name": "Agachamento búlgaro",
    "group": "Quadríceps e glúteos",
    "staticOnly": true,
    "sets": 3,
    "reps": "8–12",
    "warmup": false,
    "asset": "./exercicios/bulgarian-split.webp",
    "visual": "feminina",
    "aliases": "afundo búlgaro unilateral"
  },
  {
    "code": "sumoGoblet",
    "name": "Agachamento sumô com halter",
    "group": "Quadríceps e glúteos",
    "staticOnly": true,
    "sets": 3,
    "reps": "8–12",
    "warmup": false,
    "asset": "./exercicios/sumo-goblet.webp",
    "visual": "feminina",
    "aliases": "agachamento sumô goblet pernas"
  },
  {
    "code": "gluteKickback",
    "name": "Coice na polia",
    "group": "Glúteos",
    "staticOnly": true,
    "sets": 3,
    "reps": "8–12",
    "warmup": false,
    "asset": "./exercicios/glute-kickback.webp",
    "visual": "feminina",
    "aliases": "extensão quadril glúteo polia"
  },
  {
    "code": "gluteBridge",
    "name": "Ponte de glúteos",
    "group": "Glúteos",
    "staticOnly": true,
    "sets": 3,
    "reps": "8–12",
    "warmup": false,
    "asset": "./exercicios/glute-bridge.webp",
    "visual": "masculina",
    "aliases": "elevação pélvica solo ponte"
  },
  {
    "code": "forwardLunge",
    "name": "Afundo com halteres",
    "group": "Quadríceps e glúteos",
    "staticOnly": true,
    "sets": 3,
    "reps": "8–12",
    "warmup": false,
    "asset": "./exercicios/forward-lunge.webp",
    "visual": "masculina",
    "aliases": "passada avanço afundo"
  },
  {
    "code": "shoulderPress",
    "name": "Desenvolvimento com halteres",
    "group": "Ombros",
    "staticOnly": true,
    "sets": 3,
    "reps": "8–12",
    "warmup": false,
    "asset": "./exercicios/shoulder-press.webp",
    "visual": "feminina",
    "aliases": "desenvolvimento militar shoulder press"
  },
  {
    "code": "hammerCurl",
    "name": "Rosca martelo",
    "group": "Bíceps",
    "staticOnly": true,
    "sets": 3,
    "reps": "8–12",
    "warmup": false,
    "asset": "./exercicios/hammer-curl.webp",
    "visual": "masculina",
    "aliases": "rosca neutra halteres"
  },
  {
    "code": "pushup",
    "name": "Flexão de braços",
    "group": "Peitoral e tríceps",
    "staticOnly": true,
    "sets": 3,
    "reps": "8–12",
    "warmup": false,
    "asset": "./exercicios/pushup.webp",
    "visual": "masculina",
    "aliases": "flexão chão push up"
  },
  {
    "code": "assistedPullup",
    "name": "Barra fixa assistida",
    "group": "Costas",
    "staticOnly": true,
    "sets": 3,
    "reps": "8–12",
    "warmup": false,
    "asset": "./exercicios/assisted-pullup.webp",
    "visual": "feminina",
    "aliases": "graviton barra fixa puxada assistida"
  },
  {
    "code": "plank",
    "name": "Prancha frontal",
    "group": "Abdômen",
    "staticOnly": true,
    "sets": 3,
    "reps": "30–60 s",
    "warmup": false,
    "asset": "./exercicios/plank.webp",
    "visual": "feminina",
    "aliases": "isometria core prancha"
  },
  {
    "code": "sidePlank",
    "name": "Prancha lateral",
    "group": "Abdômen",
    "staticOnly": true,
    "sets": 3,
    "reps": "30–60 s",
    "warmup": false,
    "asset": "./exercicios/side-plank.webp",
    "visual": "masculina",
    "aliases": "isometria core prancha oblíquo"
  }
];
