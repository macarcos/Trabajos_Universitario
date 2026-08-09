-- ============================================================================
-- SEED: EJERCICIOS INICIALES
-- Dataset con licencia MIT (azilRababe/Exercises_Dataset)
-- Atribución: https://github.com/azilRababe/Exercises_Dataset
-- ============================================================================

INSERT INTO ejercicios (
  nombre, nombre_en, descripcion, descripcion_en,
  grupo_muscular, grupos_secundarios, equipamiento,
  dificultad, instrucciones, instrucciones_en,
  fuente, licencia, atribucion
) VALUES

-- ============================================================================
-- PECHO
-- ============================================================================

(
  'Press de banca con barra',
  'Barbell Bench Press',
  'Ejercicio fundamental para desarrollar el pecho, hombros frontales y tríceps.',
  'Fundamental exercise for developing chest, front shoulders and triceps.',
  'pecho',
  ARRAY['hombros', 'triceps']::grupo_muscular[],
  ARRAY['barra', 'banco plano', 'discos'],
  'intermedio',
  ARRAY[
    'Acuéstate en el banco con los pies firmemente en el suelo',
    'Agarra la barra con las manos ligeramente más anchas que los hombros',
    'Baja la barra controladamente hasta tocar el pecho',
    'Empuja la barra hacia arriba hasta extender los brazos',
    'Mantén los omóplatos retraídos durante todo el movimiento'
  ],
  ARRAY[
    'Lie on the bench with feet firmly on the ground',
    'Grip the bar slightly wider than shoulder width',
    'Lower the bar in a controlled manner until it touches your chest',
    'Push the bar up until arms are extended',
    'Keep shoulder blades retracted throughout the movement'
  ],
  'azilRababe/Exercises_Dataset',
  'MIT',
  'Dataset de ejercicios bajo licencia MIT - https://github.com/azilRababe/Exercises_Dataset'
),

(
  'Press de banca inclinado con mancuernas',
  'Incline Dumbbell Press',
  'Variación del press que enfatiza la porción superior del pecho.',
  'Press variation that emphasizes the upper chest portion.',
  'pecho',
  ARRAY['hombros', 'triceps']::grupo_muscular[],
  ARRAY['mancuernas', 'banco inclinado'],
  'intermedio',
  ARRAY[
    'Ajusta el banco a 30-45 grados de inclinación',
    'Siéntate con una mancuerna en cada mano a la altura del pecho',
    'Empuja las mancuernas hacia arriba hasta extender los brazos',
    'Baja controladamente hasta que los codos estén a 90 grados',
    'Mantén los pies firmemente en el suelo'
  ],
  ARRAY[
    'Set the bench at 30-45 degree incline',
    'Sit with a dumbbell in each hand at chest height',
    'Push the dumbbells up until arms are extended',
    'Lower in a controlled manner until elbows are at 90 degrees',
    'Keep feet firmly on the ground'
  ],
  'azilRababe/Exercises_Dataset',
  'MIT',
  'Dataset de ejercicios bajo licencia MIT - https://github.com/azilRababe/Exercises_Dataset'
),

(
  'Aperturas con mancuernas',
  'Dumbbell Flyes',
  'Ejercicio de aislamiento para estirar y contraer las fibras del pecho.',
  'Isolation exercise to stretch and contract chest fibers.',
  'pecho',
  ARRAY['hombros']::grupo_muscular[],
  ARRAY['mancuernas', 'banco plano'],
  'principiante',
  ARRAY[
    'Acuéstate en el banco con una mancuerna en cada mano',
    'Extiende los brazos sobre el pecho con ligera flexión en codos',
    'Abre los brazos hacia los lados en arco controlado',
    'Baja hasta sentir estiramiento en el pecho',
    'Regresa a la posición inicial apretando el pecho'
  ],
  ARRAY[
    'Lie on the bench with a dumbbell in each hand',
    'Extend arms over chest with slight bend in elbows',
    'Open arms to the sides in a controlled arc',
    'Lower until you feel a stretch in the chest',
    'Return to starting position squeezing the chest'
  ],
  'azilRababe/Exercises_Dataset',
  'MIT',
  'Dataset de ejercicios bajo licencia MIT - https://github.com/azilRababe/Exercises_Dataset'
),

(
  'Fondos en paralelas',
  'Parallel Bar Dips',
  'Ejercicio compuesto para pecho inferior, hombros y tríceps.',
  'Compound exercise for lower chest, shoulders and triceps.',
  'pecho',
  ARRAY['triceps', 'hombros']::grupo_muscular[],
  ARRAY['barras paralelas'],
  'intermedio',
  ARRAY[
    'Agarra las barras paralelas y eleva tu cuerpo',
    'Inclina el torso ligeramente hacia adelante',
    'Baja el cuerpo flexionando los codos hasta 90 grados',
    'Empuja hacia arriba hasta extender los brazos',
    'Mantén el core apretado durante todo el movimiento'
  ],
  ARRAY[
    'Grab the parallel bars and lift your body',
    'Lean torso slightly forward',
    'Lower body by bending elbows to 90 degrees',
    'Push up until arms are extended',
    'Keep core tight throughout the movement'
  ],
  'azilRababe/Exercises_Dataset',
  'MIT',
  'Dataset de ejercicios bajo licencia MIT - https://github.com/azilRababe/Exercises_Dataset'
),

(
  'Flexiones de pecho',
  'Push-ups',
  'Ejercicio fundamental de peso corporal para pecho, hombros y tríceps.',
  'Fundamental bodyweight exercise for chest, shoulders and triceps.',
  'pecho',
  ARRAY['triceps', 'hombros', 'abdominales']::grupo_muscular[],
  ARRAY['ninguno'],
  'principiante',
  ARRAY[
    'Colócate en posición de plancha con manos al ancho de hombros',
    'Mantén el cuerpo recto de cabeza a pies',
    'Baja el pecho hacia el suelo flexionando los codos',
    'Empuja hacia arriba hasta extender los brazos',
    'No dejes que las caderas se hundan o se eleven'
  ],
  ARRAY[
    'Get into plank position with hands shoulder-width apart',
    'Keep body straight from head to feet',
    'Lower chest to the ground by bending elbows',
    'Push up until arms are extended',
    'Don''t let hips sag or rise'
  ],
  'azilRababe/Exercises_Dataset',
  'MIT',
  'Dataset de ejercicios bajo licencia MIT - https://github.com/azilRababe/Exercises_Dataset'
),

-- ============================================================================
-- ESPALDA
-- ============================================================================

(
  'Dominadas',
  'Pull-ups',
  'Ejercicio fundamental para espalda, bíceps y antebrazos.',
  'Fundamental exercise for back, biceps and forearms.',
  'espalda',
  ARRAY['biceps', 'antebrazos']::grupo_muscular[],
  ARRAY['barra de dominadas'],
  'intermedio',
  ARRAY[
    'Agarra la barra con las palmas hacia afuera, más ancho que los hombros',
    'Cuélgate con los brazos completamente extendidos',
    'Tira del cuerpo hacia arriba hasta que la barbilla pase la barra',
    'Baja controladamente hasta la posición inicial',
    'Evita balancear el cuerpo'
  ],
  ARRAY[
    'Grab the bar with palms facing away, wider than shoulders',
    'Hang with arms fully extended',
    'Pull body up until chin passes the bar',
    'Lower in a controlled manner to starting position',
    'Avoid swinging the body'
  ],
  'azilRababe/Exercises_Dataset',
  'MIT',
  'Dataset de ejercicios bajo licencia MIT - https://github.com/azilRababe/Exercises_Dataset'
),

(
  'Remo con barra',
  'Barbell Row',
  'Ejercicio compuesto para desarrollar grosor en la espalda.',
  'Compound exercise to develop back thickness.',
  'espalda',
  ARRAY['biceps', 'antebrazos', 'hombros']::grupo_muscular[],
  ARRAY['barra', 'discos'],
  'intermedio',
  ARRAY[
    'De pie con pies al ancho de caderas, agarra la barra',
    'Inclina el torso hacia adelante manteniendo la espalda recta',
    'Tira de la barra hacia el abdomen inferior',
    'Aprieta los omóplatos en la parte superior',
    'Baja la barra controladamente'
  ],
  ARRAY[
    'Stand with feet hip-width apart, grab the bar',
    'Lean torso forward keeping back straight',
    'Pull bar toward lower abdomen',
    'Squeeze shoulder blades at the top',
    'Lower bar in a controlled manner'
  ],
  'azilRababe/Exercises_Dataset',
  'MIT',
  'Dataset de ejercicios bajo licencia MIT - https://github.com/azilRababe/Exercises_Dataset'
),

(
  'Remo con mancuerna a una mano',
  'One-Arm Dumbbell Row',
  'Ejercicio unilateral que permite trabajar cada lado de la espalda independientemente.',
  'Unilateral exercise that allows working each side of the back independently.',
  'espalda',
  ARRAY['biceps', 'antebrazos']::grupo_muscular[],
  ARRAY['mancuerna', 'banco plano'],
  'principiante',
  ARRAY[
    'Apoya una rodilla y mano en el banco',
    'Con la otra mano, agarra la mancuerna desde el suelo',
    'Tira de la mancuerna hacia la cadera',
    'Aprieta el omóplato en la parte superior',
    'Baja controladamente y repite'
  ],
  ARRAY[
    'Rest one knee and hand on the bench',
    'With the other hand, grab the dumbbell from the floor',
    'Pull the dumbbell toward your hip',
    'Squeeze shoulder blade at the top',
    'Lower in a controlled manner and repeat'
  ],
  'azilRababe/Exercises_Dataset',
  'MIT',
  'Dataset de ejercicios bajo licencia MIT - https://github.com/azilRababe/Exercises_Dataset'
),

(
  'Peso muerto',
  'Deadlift',
  'Ejercicio compuesto fundamental que trabaja toda la cadena posterior.',
  'Fundamental compound exercise that works the entire posterior chain.',
  'espalda',
  ARRAY['gluteos', 'isquiotibiales', 'antebrazos']::grupo_muscular[],
  ARRAY['barra', 'discos'],
  'avanzado',
  ARRAY[
    'De pie con pies al ancho de caderas, barra sobre los pies',
    'Flexiona caderas y rodillas, agarra la barra',
    'Mantén la espalda recta y el pecho arriba',
    'Levanta la barra extendiendo caderas y rodillas',
    'Baja la barra controladamente manteniendo la espalda neutra'
  ],
  ARRAY[
    'Stand with feet hip-width apart, bar over feet',
    'Bend hips and knees, grab the bar',
    'Keep back straight and chest up',
    'Lift bar by extending hips and knees',
    'Lower bar in a controlled manner keeping back neutral'
  ],
  'azilRababe/Exercises_Dataset',
  'MIT',
  'Dataset de ejercicios bajo licencia MIT - https://github.com/azilRababe/Exercises_Dataset'
),

(
  'Jalón al pecho',
  'Lat Pulldown',
  'Ejercicio de polea para dorsales, ideal para quienes no pueden hacer dominadas.',
  'Cable exercise for lats, ideal for those who cannot do pull-ups.',
  'espalda',
  ARRAY['biceps', 'antebrazos']::grupo_muscular[],
  ARRAY['máquina de polea alta'],
  'principiante',
  ARRAY[
    'Siéntate en la máquina y ajusta los muslos bajo el soporte',
    'Agarra la barra ancha con palmas hacia afuera',
    'Tira de la barra hacia el pecho superior',
    'Aprieta los omóplatos juntos',
    'Regresa controladamente a la posición inicial'
  ],
  ARRAY[
    'Sit at the machine and adjust thighs under the support',
    'Grab the wide bar with palms facing away',
    'Pull bar to upper chest',
    'Squeeze shoulder blades together',
    'Return in a controlled manner to starting position'
  ],
  'azilRababe/Exercises_Dataset',
  'MIT',
  'Dataset de ejercicios bajo licencia MIT - https://github.com/azilRababe/Exercises_Dataset'
),

-- ============================================================================
-- HOMBROS
-- ============================================================================

(
  'Press militar con barra',
  'Overhead Barbell Press',
  'Ejercicio compuesto fundamental para desarrollar los hombros.',
  'Fundamental compound exercise to develop shoulders.',
  'hombros',
  ARRAY['triceps']::grupo_muscular[],
  ARRAY['barra', 'discos'],
  'intermedio',
  ARRAY[
    'De pie con pies al ancho de hombros',
    'Agarra la barra a la altura de los hombros',
    'Empuja la barra hacia arriba hasta extender los brazos',
    'Baja controladamente hasta los hombros',
    'Mantén el core apretado y no arquees la espalda'
  ],
  ARRAY[
    'Stand with feet shoulder-width apart',
    'Grab bar at shoulder height',
    'Push bar up until arms are extended',
    'Lower in a controlled manner to shoulders',
    'Keep core tight and don''t arch back'
  ],
  'azilRababe/Exercises_Dataset',
  'MIT',
  'Dataset de ejercicios bajo licencia MIT - https://github.com/azilRababe/Exercises_Dataset'
),

(
  'Elevaciones laterales',
  'Lateral Raises',
  'Ejercicio de aislamiento para el deltoides lateral.',
  'Isolation exercise for the lateral deltoid.',
  'hombros',
  NULL,
  ARRAY['mancuernas'],
  'principiante',
  ARRAY[
    'De pie con una mancuerna en cada mano a los lados',
    'Mantén una ligera flexión en los codos',
    'Eleva los brazos hacia los lados hasta la altura del hombro',
    'Pausa brevemente en la parte superior',
    'Baja controladamente'
  ],
  ARRAY[
    'Stand with a dumbbell in each hand at your sides',
    'Keep a slight bend in elbows',
    'Raise arms to sides until shoulder height',
    'Pause briefly at the top',
    'Lower in a controlled manner'
  ],
  'azilRababe/Exercises_Dataset',
  'MIT',
  'Dataset de ejercicios bajo licencia MIT - https://github.com/azilRababe/Exercises_Dataset'
),

(
  'Elevaciones frontales',
  'Front Raises',
  'Ejercicio de aislamiento para el deltoides anterior.',
  'Isolation exercise for the anterior deltoid.',
  'hombros',
  NULL,
  ARRAY['mancuernas'],
  'principiante',
  ARRAY[
    'De pie con una mancuerna en cada mano frente a los muslos',
    'Mantén una ligera flexión en los codos',
    'Eleva los brazos al frente hasta la altura del hombro',
    'Pausa brevemente en la parte superior',
    'Baja controladamente'
  ],
  ARRAY[
    'Stand with a dumbbell in each hand in front of thighs',
    'Keep a slight bend in elbows',
    'Raise arms forward until shoulder height',
    'Pause briefly at the top',
    'Lower in a controlled manner'
  ],
  'azilRababe/Exercises_Dataset',
  'MIT',
  'Dataset de ejercicios bajo licencia MIT - https://github.com/azilRababe/Exercises_Dataset'
),

(
  'Pájaros',
  'Reverse Flyes',
  'Ejercicio de aislamiento para el deltoides posterior.',
  'Isolation exercise for the posterior deltoid.',
  'hombros',
  ARRAY['espalda']::grupo_muscular[],
  ARRAY['mancuernas'],
  'principiante',
  ARRAY[
    'Inclina el torso hacia adelante con mancuernas colgando',
    'Mantén una ligera flexión en los codos',
    'Eleva los brazos hacia los lados apretando los omóplatos',
    'Pausa brevemente en la parte superior',
    'Baja controladamente'
  ],
  ARRAY[
    'Lean torso forward with dumbbells hanging',
    'Keep a slight bend in elbows',
    'Raise arms to sides squeezing shoulder blades',
    'Pause briefly at the top',
    'Lower in a controlled manner'
  ],
  'azilRababe/Exercises_Dataset',
  'MIT',
  'Dataset de ejercicios bajo licencia MIT - https://github.com/azilRababe/Exercises_Dataset'
),

-- ============================================================================
-- BICEPS
-- ============================================================================

(
  'Curl con barra',
  'Barbell Curl',
  'Ejercicio clásico para desarrollar los bíceps.',
  'Classic exercise to develop biceps.',
  'biceps',
  ARRAY['antebrazos']::grupo_muscular[],
  ARRAY['barra', 'discos'],
  'principiante',
  ARRAY[
    'De pie con barra en las manos, palmas hacia arriba',
    'Mantén los codos pegados al cuerpo',
    'Flexiona los codos elevando la barra hacia los hombros',
    'Aprieta los bíceps en la parte superior',
    'Baja controladamente'
  ],
  ARRAY[
    'Stand with bar in hands, palms up',
    'Keep elbows close to body',
    'Flex elbows raising bar toward shoulders',
    'Squeeze biceps at the top',
    'Lower in a controlled manner'
  ],
  'azilRababe/Exercises_Dataset',
  'MIT',
  'Dataset de ejercicios bajo licencia MIT - https://github.com/azilRababe/Exercises_Dataset'
),

(
  'Curl con mancuernas alterno',
  'Alternating Dumbbell Curl',
  'Ejercicio unilateral para bíceps con mancuernas.',
  'Unilateral biceps exercise with dumbbells.',
  'biceps',
  ARRAY['antebrazos']::grupo_muscular[],
  ARRAY['mancuernas'],
  'principiante',
  ARRAY[
    'De pie con una mancuerna en cada mano',
    'Alterna flexionando un brazo mientras el otro baja',
    'Rota la muñeca al subir (supinación)',
    'Mantén los codos estables',
    'Controla el movimiento en ambas direcciones'
  ],
  ARRAY[
    'Stand with a dumbbell in each hand',
    'Alternate flexing one arm while the other lowers',
    'Rotate wrist while lifting (supination)',
    'Keep elbows stable',
    'Control movement in both directions'
  ],
  'azilRababe/Exercises_Dataset',
  'MIT',
  'Dataset de ejercicios bajo licencia MIT - https://github.com/azilRababe/Exercises_Dataset'
),

(
  'Curl martillo',
  'Hammer Curl',
  'Variación del curl que trabaja el braquial y antebrazos.',
  'Curl variation that works the brachialis and forearms.',
  'biceps',
  ARRAY['antebrazos']::grupo_muscular[],
  ARRAY['mancuernas'],
  'principiante',
  ARRAY[
    'De pie con mancuernas a los lados, palmas hacia el cuerpo',
    'Mantén las palmas enfrentadas durante todo el movimiento',
    'Flexiona los codos elevando las mancuernas',
    'Aprieta en la parte superior',
    'Baja controladamente'
  ],
  ARRAY[
    'Stand with dumbbells at sides, palms facing body',
    'Keep palms facing each other throughout movement',
    'Flex elbows raising dumbbells',
    'Squeeze at the top',
    'Lower in a controlled manner'
  ],
  'azilRababe/Exercises_Dataset',
  'MIT',
  'Dataset de ejercicios bajo licencia MIT - https://github.com/azilRababe/Exercises_Dataset'
),

-- ============================================================================
-- TRÍCEPS
-- ============================================================================

(
  'Press francés',
  'Skull Crushers',
  'Ejercicio de aislamiento para los tríceps con barra o mancuernas.',
  'Isolation exercise for triceps with bar or dumbbells.',
  'triceps',
  NULL,
  ARRAY['barra EZ', 'banco plano'],
  'intermedio',
  ARRAY[
    'Acuéstate en el banco con la barra sobre el pecho, brazos extendidos',
    'Baja la barra hacia la frente flexionando solo los codos',
    'Mantén los codos apuntando hacia arriba',
    'Extiende los codos para regresar a la posición inicial',
    'Controla el peso durante todo el movimiento'
  ],
  ARRAY[
    'Lie on bench with bar over chest, arms extended',
    'Lower bar toward forehead by bending only elbows',
    'Keep elbows pointing up',
    'Extend elbows to return to starting position',
    'Control weight throughout movement'
  ],
  'azilRababe/Exercises_Dataset',
  'MIT',
  'Dataset de ejercicios bajo licencia MIT - https://github.com/azilRababe/Exercises_Dataset'
),

(
  'Extensiones de tríceps en polea',
  'Tricep Pushdowns',
  'Ejercicio de polea para aislar los tríceps.',
  'Cable exercise to isolate triceps.',
  'triceps',
  NULL,
  ARRAY['máquina de polea alta', 'barra recta o cuerda'],
  'principiante',
  ARRAY[
    'De pie frente a la polea, agarra la barra o cuerda',
    'Mantén los codos pegados al cuerpo',
    'Extiende los brazos hacia abajo',
    'Aprieta los tríceps en la parte inferior',
    'Regresa controladamente a la posición inicial'
  ],
  ARRAY[
    'Stand facing cable, grab bar or rope',
    'Keep elbows close to body',
    'Extend arms downward',
    'Squeeze triceps at the bottom',
    'Return in controlled manner to starting position'
  ],
  'azilRababe/Exercises_Dataset',
  'MIT',
  'Dataset de ejercicios bajo licencia MIT - https://github.com/azilRababe/Exercises_Dataset'
),

(
  'Fondos en banco',
  'Bench Dips',
  'Ejercicio de peso corporal para tríceps.',
  'Bodyweight exercise for triceps.',
  'triceps',
  ARRAY['hombros', 'pecho']::grupo_muscular[],
  ARRAY['banco'],
  'principiante',
  ARRAY[
    'Siéntate en el borde del banco con las manos junto a las caderas',
    'Desliza las caderas fuera del banco',
    'Baja el cuerpo flexionando los codos a 90 grados',
    'Empuja hacia arriba hasta extender los brazos',
    'Mantén la espalda cerca del banco'
  ],
  ARRAY[
    'Sit on edge of bench with hands next to hips',
    'Slide hips off the bench',
    'Lower body by bending elbows to 90 degrees',
    'Push up until arms are extended',
    'Keep back close to bench'
  ],
  'azilRababe/Exercises_Dataset',
  'MIT',
  'Dataset de ejercicios bajo licencia MIT - https://github.com/azilRababe/Exercises_Dataset'
),

-- ============================================================================
-- PIERNAS - CUÁDRICEPS
-- ============================================================================

(
  'Sentadilla con barra',
  'Barbell Squat',
  'Ejercicio fundamental para desarrollar piernas y glúteos.',
  'Fundamental exercise to develop legs and glutes.',
  'cuadriceps',
  ARRAY['gluteos', 'isquiotibiales']::grupo_muscular[],
  ARRAY['barra', 'rack', 'discos'],
  'intermedio',
  ARRAY[
    'Coloca la barra sobre los trapecios',
    'Pies al ancho de hombros o ligeramente más',
    'Baja flexionando caderas y rodillas hasta paralelo o más',
    'Mantén el pecho arriba y la espalda recta',
    'Empuja desde los talones para subir'
  ],
  ARRAY[
    'Place bar on upper traps',
    'Feet shoulder-width apart or slightly wider',
    'Lower by bending hips and knees to parallel or below',
    'Keep chest up and back straight',
    'Push through heels to rise'
  ],
  'azilRababe/Exercises_Dataset',
  'MIT',
  'Dataset de ejercicios bajo licencia MIT - https://github.com/azilRababe/Exercises_Dataset'
),

(
  'Prensa de piernas',
  'Leg Press',
  'Ejercicio de máquina para cuádriceps con soporte para la espalda.',
  'Machine exercise for quads with back support.',
  'cuadriceps',
  ARRAY['gluteos', 'isquiotibiales']::grupo_muscular[],
  ARRAY['máquina prensa de piernas'],
  'principiante',
  ARRAY[
    'Siéntate en la máquina con la espalda contra el respaldo',
    'Coloca los pies en la plataforma al ancho de hombros',
    'Suelta los seguros y baja la plataforma flexionando las rodillas',
    'Baja hasta que las rodillas formen 90 grados',
    'Empuja para extender las piernas sin bloquear las rodillas'
  ],
  ARRAY[
    'Sit in machine with back against backrest',
    'Place feet on platform shoulder-width apart',
    'Release safety and lower platform by bending knees',
    'Lower until knees form 90 degrees',
    'Push to extend legs without locking knees'
  ],
  'azilRababe/Exercises_Dataset',
  'MIT',
  'Dataset de ejercicios bajo licencia MIT - https://github.com/azilRababe/Exercises_Dataset'
),

(
  'Extensiones de cuádriceps',
  'Leg Extensions',
  'Ejercicio de aislamiento para los cuádriceps.',
  'Isolation exercise for quadriceps.',
  'cuadriceps',
  NULL,
  ARRAY['máquina extensiones de pierna'],
  'principiante',
  ARRAY[
    'Siéntate en la máquina con la espalda contra el respaldo',
    'Coloca los tobillos bajo el rodillo',
    'Extiende las piernas hasta que estén rectas',
    'Aprieta los cuádriceps en la parte superior',
    'Baja controladamente'
  ],
  ARRAY[
    'Sit in machine with back against backrest',
    'Place ankles under the roller',
    'Extend legs until straight',
    'Squeeze quads at the top',
    'Lower in a controlled manner'
  ],
  'azilRababe/Exercises_Dataset',
  'MIT',
  'Dataset de ejercicios bajo licencia MIT - https://github.com/azilRababe/Exercises_Dataset'
),

(
  'Zancadas',
  'Lunges',
  'Ejercicio unilateral para piernas y glúteos.',
  'Unilateral exercise for legs and glutes.',
  'cuadriceps',
  ARRAY['gluteos', 'isquiotibiales']::grupo_muscular[],
  ARRAY['mancuernas', 'ninguno'],
  'principiante',
  ARRAY[
    'De pie con pies juntos',
    'Da un paso hacia adelante con una pierna',
    'Baja el cuerpo hasta que ambas rodillas formen 90 grados',
    'Empuja con la pierna delantera para volver',
    'Alterna las piernas o completa series de cada lado'
  ],
  ARRAY[
    'Stand with feet together',
    'Step forward with one leg',
    'Lower body until both knees form 90 degrees',
    'Push with front leg to return',
    'Alternate legs or complete sets on each side'
  ],
  'azilRababe/Exercises_Dataset',
  'MIT',
  'Dataset de ejercicios bajo licencia MIT - https://github.com/azilRababe/Exercises_Dataset'
),

-- ============================================================================
-- PIERNAS - ISQUIOTIBIALES
-- ============================================================================

(
  'Curl de piernas acostado',
  'Lying Leg Curl',
  'Ejercicio de aislamiento para los isquiotibiales.',
  'Isolation exercise for hamstrings.',
  'isquiotibiales',
  NULL,
  ARRAY['máquina curl de piernas'],
  'principiante',
  ARRAY[
    'Acuéstate boca abajo en la máquina',
    'Coloca los tobillos bajo el rodillo',
    'Flexiona las piernas llevando los talones hacia los glúteos',
    'Aprieta los isquiotibiales en la parte superior',
    'Baja controladamente'
  ],
  ARRAY[
    'Lie face down on the machine',
    'Place ankles under the roller',
    'Curl legs bringing heels toward glutes',
    'Squeeze hamstrings at the top',
    'Lower in a controlled manner'
  ],
  'azilRababe/Exercises_Dataset',
  'MIT',
  'Dataset de ejercicios bajo licencia MIT - https://github.com/azilRababe/Exercises_Dataset'
),

(
  'Peso muerto rumano',
  'Romanian Deadlift',
  'Ejercicio para isquiotibiales y glúteos con énfasis en el estiramiento.',
  'Exercise for hamstrings and glutes with emphasis on stretch.',
  'isquiotibiales',
  ARRAY['gluteos', 'espalda']::grupo_muscular[],
  ARRAY['barra', 'mancuernas'],
  'intermedio',
  ARRAY[
    'De pie con barra en las manos, brazos extendidos',
    'Con las rodillas ligeramente flexionadas, inclina el torso',
    'Baja la barra deslizándola por las piernas',
    'Siente el estiramiento en los isquiotibiales',
    'Sube contrayendo glúteos e isquiotibiales'
  ],
  ARRAY[
    'Stand with bar in hands, arms extended',
    'With knees slightly bent, lean torso forward',
    'Lower bar sliding along legs',
    'Feel stretch in hamstrings',
    'Rise contracting glutes and hamstrings'
  ],
  'azilRababe/Exercises_Dataset',
  'MIT',
  'Dataset de ejercicios bajo licencia MIT - https://github.com/azilRababe/Exercises_Dataset'
),

-- ============================================================================
-- GLÚTEOS
-- ============================================================================

(
  'Hip Thrust',
  'Hip Thrust',
  'Ejercicio específico para desarrollar los glúteos.',
  'Specific exercise to develop glutes.',
  'gluteos',
  ARRAY['isquiotibiales']::grupo_muscular[],
  ARRAY['banco', 'barra', 'discos'],
  'intermedio',
  ARRAY[
    'Siéntate en el suelo con la espalda superior apoyada en un banco',
    'Coloca la barra sobre las caderas con protección',
    'Pies al ancho de caderas, rodillas a 90 grados',
    'Empuja las caderas hacia arriba apretando los glúteos',
    'Baja controladamente y repite'
  ],
  ARRAY[
    'Sit on floor with upper back against bench',
    'Place bar over hips with pad',
    'Feet hip-width apart, knees at 90 degrees',
    'Push hips up squeezing glutes',
    'Lower in controlled manner and repeat'
  ],
  'azilRababe/Exercises_Dataset',
  'MIT',
  'Dataset de ejercicios bajo licencia MIT - https://github.com/azilRababe/Exercises_Dataset'
),

(
  'Patada de glúteo',
  'Glute Kickback',
  'Ejercicio de aislamiento para los glúteos.',
  'Isolation exercise for glutes.',
  'gluteos',
  NULL,
  ARRAY['máquina de cable', 'ninguno'],
  'principiante',
  ARRAY[
    'En cuatro puntos o de pie con cable en el tobillo',
    'Mantén la rodilla ligeramente flexionada',
    'Extiende la cadera llevando la pierna hacia atrás',
    'Aprieta el glúteo en la parte superior',
    'Regresa controladamente'
  ],
  ARRAY[
    'On all fours or standing with cable on ankle',
    'Keep knee slightly bent',
    'Extend hip bringing leg backward',
    'Squeeze glute at the top',
    'Return in controlled manner'
  ],
  'azilRababe/Exercises_Dataset',
  'MIT',
  'Dataset de ejercicios bajo licencia MIT - https://github.com/azilRababe/Exercises_Dataset'
),

-- ============================================================================
-- PANTORRILLAS
-- ============================================================================

(
  'Elevación de talones de pie',
  'Standing Calf Raises',
  'Ejercicio para desarrollar los gemelos.',
  'Exercise to develop calf muscles.',
  'pantorrillas',
  NULL,
  ARRAY['máquina de pantorrillas', 'mancuernas'],
  'principiante',
  ARRAY[
    'De pie en la máquina o borde de un escalón',
    'Baja los talones para estirar las pantorrillas',
    'Eleva los talones lo más alto posible',
    'Aprieta en la parte superior',
    'Baja controladamente'
  ],
  ARRAY[
    'Stand on machine or edge of step',
    'Lower heels to stretch calves',
    'Raise heels as high as possible',
    'Squeeze at the top',
    'Lower in controlled manner'
  ],
  'azilRababe/Exercises_Dataset',
  'MIT',
  'Dataset de ejercicios bajo licencia MIT - https://github.com/azilRababe/Exercises_Dataset'
),

(
  'Elevación de talones sentado',
  'Seated Calf Raises',
  'Ejercicio para desarrollar el sóleo.',
  'Exercise to develop the soleus muscle.',
  'pantorrillas',
  NULL,
  ARRAY['máquina de pantorrillas sentado'],
  'principiante',
  ARRAY[
    'Siéntate en la máquina con las rodillas bajo el soporte',
    'Baja los talones para estirar',
    'Eleva los talones empujando con las pantorrillas',
    'Aprieta en la parte superior',
    'Baja controladamente'
  ],
  ARRAY[
    'Sit in machine with knees under support',
    'Lower heels to stretch',
    'Raise heels pushing with calves',
    'Squeeze at the top',
    'Lower in controlled manner'
  ],
  'azilRababe/Exercises_Dataset',
  'MIT',
  'Dataset de ejercicios bajo licencia MIT - https://github.com/azilRababe/Exercises_Dataset'
),

-- ============================================================================
-- ABDOMINALES
-- ============================================================================

(
  'Crunch abdominal',
  'Abdominal Crunch',
  'Ejercicio básico para el recto abdominal.',
  'Basic exercise for the rectus abdominis.',
  'abdominales',
  NULL,
  ARRAY['ninguno', 'colchoneta'],
  'principiante',
  ARRAY[
    'Acuéstate boca arriba con rodillas flexionadas',
    'Manos detrás de la cabeza o cruzadas en el pecho',
    'Eleva los hombros del suelo contrayendo el abdomen',
    'No tires del cuello',
    'Baja controladamente sin apoyar completamente'
  ],
  ARRAY[
    'Lie on back with knees bent',
    'Hands behind head or crossed on chest',
    'Lift shoulders off ground by contracting abs',
    'Don''t pull on neck',
    'Lower in controlled manner without fully resting'
  ],
  'azilRababe/Exercises_Dataset',
  'MIT',
  'Dataset de ejercicios bajo licencia MIT - https://github.com/azilRababe/Exercises_Dataset'
),

(
  'Plancha',
  'Plank',
  'Ejercicio isométrico para el core completo.',
  'Isometric exercise for the complete core.',
  'abdominales',
  ARRAY['hombros']::grupo_muscular[],
  ARRAY['ninguno', 'colchoneta'],
  'principiante',
  ARRAY[
    'Apóyate en antebrazos y puntas de los pies',
    'Mantén el cuerpo en línea recta de cabeza a pies',
    'Aprieta el core y los glúteos',
    'No dejes que las caderas se hundan o se eleven',
    'Mantén la posición el tiempo indicado'
  ],
  ARRAY[
    'Support on forearms and toes',
    'Keep body in straight line from head to feet',
    'Tighten core and glutes',
    'Don''t let hips sag or rise',
    'Hold position for indicated time'
  ],
  'azilRababe/Exercises_Dataset',
  'MIT',
  'Dataset de ejercicios bajo licencia MIT - https://github.com/azilRababe/Exercises_Dataset'
),

(
  'Elevación de piernas colgado',
  'Hanging Leg Raises',
  'Ejercicio avanzado para abdominales inferiores.',
  'Advanced exercise for lower abs.',
  'abdominales',
  ARRAY['antebrazos']::grupo_muscular[],
  ARRAY['barra de dominadas'],
  'avanzado',
  ARRAY[
    'Cuélgate de la barra con brazos extendidos',
    'Mantén las piernas rectas o ligeramente flexionadas',
    'Eleva las piernas hasta la horizontal o más',
    'Controla el movimiento, evita balanceo',
    'Baja las piernas controladamente'
  ],
  ARRAY[
    'Hang from bar with arms extended',
    'Keep legs straight or slightly bent',
    'Raise legs to horizontal or higher',
    'Control movement, avoid swinging',
    'Lower legs in controlled manner'
  ],
  'azilRababe/Exercises_Dataset',
  'MIT',
  'Dataset de ejercicios bajo licencia MIT - https://github.com/azilRababe/Exercises_Dataset'
),

(
  'Russian twist',
  'Russian Twist',
  'Ejercicio para los oblicuos con rotación.',
  'Exercise for obliques with rotation.',
  'abdominales',
  NULL,
  ARRAY['mancuerna', 'balón medicinal', 'ninguno'],
  'intermedio',
  ARRAY[
    'Siéntate con las rodillas flexionadas, pies elevados o en el suelo',
    'Inclina el torso hacia atrás 45 grados',
    'Sostén el peso frente al pecho',
    'Rota el torso de lado a lado',
    'Mantén el abdomen contraído todo el tiempo'
  ],
  ARRAY[
    'Sit with knees bent, feet raised or on ground',
    'Lean torso back 45 degrees',
    'Hold weight in front of chest',
    'Rotate torso from side to side',
    'Keep abs contracted throughout'
  ],
  'azilRababe/Exercises_Dataset',
  'MIT',
  'Dataset de ejercicios bajo licencia MIT - https://github.com/azilRababe/Exercises_Dataset'
),

-- ============================================================================
-- CARDIO
-- ============================================================================

(
  'Burpees',
  'Burpees',
  'Ejercicio de cuerpo completo de alta intensidad.',
  'High intensity full body exercise.',
  'cardio',
  ARRAY['pecho', 'cuadriceps', 'hombros', 'abdominales']::grupo_muscular[],
  ARRAY['ninguno'],
  'intermedio',
  ARRAY[
    'De pie, baja al suelo en posición de flexión',
    'Realiza una flexión',
    'Lleva los pies hacia las manos de un salto',
    'Salta hacia arriba con los brazos sobre la cabeza',
    'Aterriza suavemente y repite'
  ],
  ARRAY[
    'Standing, drop to floor in push-up position',
    'Do a push-up',
    'Jump feet toward hands',
    'Jump up with arms overhead',
    'Land softly and repeat'
  ],
  'azilRababe/Exercises_Dataset',
  'MIT',
  'Dataset de ejercicios bajo licencia MIT - https://github.com/azilRababe/Exercises_Dataset'
),

(
  'Jumping jacks',
  'Jumping Jacks',
  'Ejercicio cardiovascular de calentamiento.',
  'Cardio warm-up exercise.',
  'cardio',
  NULL,
  ARRAY['ninguno'],
  'principiante',
  ARRAY[
    'De pie con pies juntos y brazos a los lados',
    'Salta abriendo piernas y elevando brazos',
    'Aterriza con piernas separadas y brazos arriba',
    'Salta para volver a la posición inicial',
    'Mantén un ritmo constante'
  ],
  ARRAY[
    'Stand with feet together and arms at sides',
    'Jump opening legs and raising arms',
    'Land with legs apart and arms up',
    'Jump to return to starting position',
    'Keep a steady pace'
  ],
  'azilRababe/Exercises_Dataset',
  'MIT',
  'Dataset de ejercicios bajo licencia MIT - https://github.com/azilRababe/Exercises_Dataset'
),

(
  'Mountain climbers',
  'Mountain Climbers',
  'Ejercicio cardiovascular que también trabaja el core.',
  'Cardio exercise that also works the core.',
  'cardio',
  ARRAY['abdominales', 'cuadriceps', 'hombros']::grupo_muscular[],
  ARRAY['ninguno'],
  'principiante',
  ARRAY[
    'Comienza en posición de plancha alta',
    'Lleva una rodilla hacia el pecho',
    'Alterna rápidamente las piernas',
    'Mantén las caderas bajas y estables',
    'Respira de manera constante'
  ],
  ARRAY[
    'Start in high plank position',
    'Bring one knee toward chest',
    'Quickly alternate legs',
    'Keep hips low and stable',
    'Breathe steadily'
  ],
  'azilRababe/Exercises_Dataset',
  'MIT',
  'Dataset de ejercicios bajo licencia MIT - https://github.com/azilRababe/Exercises_Dataset'
);

-- ============================================================================
-- VERIFICACIÓN
-- ============================================================================

-- Mostrar conteo de ejercicios por grupo muscular
DO $$
DECLARE
  total INTEGER;
BEGIN
  SELECT COUNT(*) INTO total FROM ejercicios;
  RAISE NOTICE 'Total de ejercicios insertados: %', total;
END $$;
