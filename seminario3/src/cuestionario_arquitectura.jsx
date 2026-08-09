import { useState } from "react";

const preguntasArquitectura = [
  { bloque: "Bloque 1 — Fundamentos de Arquitectura", pregunta: "¿Cuál es la definición de arquitectura de software según Bass, Clements y Kazman (2022)?", opciones: ["A) El conjunto de tecnologías usadas para construir un sistema","B) El conjunto de estructuras necesarias para razonar sobre el sistema","C) El proceso de codificación y prueba del software","D) El diseño visual de la interfaz de usuario"], correcta: 1, explicacion: "Bass, Clements y Kazman (2022) definen la arquitectura como 'el conjunto de estructuras necesarias para razonar sobre el sistema'." },
  { bloque: "Bloque 1 — Fundamentos de Arquitectura", pregunta: "Según Martin Fowler, ¿qué caracteriza a las decisiones arquitectónicas?", opciones: ["A) Son decisiones que se pueden cambiar fácilmente","B) Son decisiones menores que afectan solo al frontend","C) Son las decisiones importantes que son difíciles de cambiar","D) Son únicamente decisiones sobre bases de datos"], correcta: 2, explicacion: "Martin Fowler sostiene que la arquitectura trata de las decisiones importantes que son difíciles de cambiar." },
  { bloque: "Bloque 1 — Fundamentos de Arquitectura", pregunta: "¿Cuál es el orden correcto de la evolución de la arquitectura de software?", opciones: ["A) Microservicios → Monolítico → Cliente-Servidor → SOA → Cloud-Native","B) Monolítico → Cliente-Servidor → Capas → SOA → Microservicios → Cloud-Native","C) SOA → Capas → Monolítico → Microservicios → Cloud-Native","D) Cloud-Native → Microservicios → SOA → Capas → Monolítico"], correcta: 1, explicacion: "La evolución sigue: Monolítico → Cliente-Servidor → Capas (N-Tier) → SOA → Microservicios → Cloud-Native / Serverless." },
  { bloque: "Bloque 1 — Fundamentos de Arquitectura", pregunta: "¿Cuál de las siguientes NO es una responsabilidad clave del arquitecto de software?", opciones: ["A) Diseñar soluciones técnicas alineadas al negocio","B) Escribir todo el código de producción del sistema","C) Gestionar y mitigar riesgos técnicos","D) Evaluar trade-offs entre alternativas de diseño"], correcta: 1, explicacion: "Escribir todo el código no es responsabilidad del arquitecto. Sus responsabilidades incluyen diseño, decisiones tecnológicas, gestión de riesgos y evaluación de trade-offs." },
  { bloque: "Bloque 1 — Fundamentos de Arquitectura", pregunta: "¿Qué tipo de entidades arquitectónicas representan los procesos, hilos y tareas del sistema?", opciones: ["A) Entidades Lógicas","B) Entidades Físicas","C) Entidades Dinámicas","D) Entidades Distribuidas"], correcta: 2, explicacion: "Las Entidades Dinámicas representan procesos, hilos y tareas que muestran el comportamiento del sistema en tiempo de ejecución." },
  { bloque: "Bloque 1 — Fundamentos de Arquitectura", pregunta: "¿Cuál es la prioridad principal de una startup frente a un banco en términos arquitectónicos?", opciones: ["A) Alta disponibilidad del 99.99%","B) Trazabilidad y auditoría completa","C) Velocidad de time-to-market y bajo coste inicial","D) Seguridad y protección de datos estricta"], correcta: 2, explicacion: "Una startup prioriza velocidad de time-to-market, escalabilidad horizontal ágil y bajo coste de infraestructura inicial." },
  { bloque: "Bloque 1 — Fundamentos de Arquitectura", pregunta: "¿Qué permite la arquitectura de software según el material del curso?", opciones: ["A) Eliminar todos los errores del código automáticamente","B) Reducir riesgos, facilitar mantenimiento y mejorar escalabilidad","C) Reemplazar la necesidad de documentación técnica","D) Garantizar que el proyecto se entregue sin retrasos"], correcta: 1, explicacion: "La arquitectura permite organizar el sistema coherentemente, reducir riesgos, facilitar el mantenimiento y la evolución, y mejorar la escalabilidad." },
  { bloque: "Bloque 2 — Drivers y Calidad", pregunta: "¿Qué tipo de requerimiento es 'El sistema debe responder en menos de 2 segundos bajo carga'?", opciones: ["A) Requerimiento funcional","B) Requerimiento no funcional","C) Restricción","D) Driver funcional"], correcta: 1, explicacion: "Es un requerimiento no funcional, ya que describe un atributo de calidad del sistema (rendimiento), no una funcionalidad específica." },
  { bloque: "Bloque 2 — Drivers y Calidad", pregunta: "¿Qué tipo de requerimiento es 'Uso obligatorio de infraestructura AWS'?", opciones: ["A) Requerimiento funcional","B) Requerimiento no funcional","C) Restricción","D) Driver de calidad"], correcta: 2, explicacion: "Es una restricción, ya que es una condición impuesta externamente que limita las opciones de diseño." },
  { bloque: "Bloque 2 — Drivers y Calidad", pregunta: "¿Cuál característica de un buen requerimiento indica que 'no contradice a ningún otro requerimiento'?", opciones: ["A) Claro y sin ambigüedades","B) Verificable","C) Consistente","D) Viable"], correcta: 2, explicacion: "La consistencia garantiza que el requerimiento no contradice a ningún otro requerimiento del sistema." },
  { bloque: "Bloque 2 — Drivers y Calidad", pregunta: "¿Qué son los drivers arquitectónicos?", opciones: ["A) Todos los requerimientos del sistema sin excepción","B) Los requerimientos críticos que influyen directamente en las decisiones arquitectónicas","C) Los componentes de hardware del sistema","D) Los diagramas UML del diseño"], correcta: 1, explicacion: "Los drivers son los requerimientos críticos que, si no se satisfacen, comprometen el éxito del sistema." },
  { bloque: "Bloque 2 — Drivers y Calidad", pregunta: "Según ISO/IEC 25010:2023, ¿qué característica describe la facilidad para modificar y adaptar el sistema eficientemente?", opciones: ["A) Reliability","B) Portability","C) Maintainability","D) Usability"], correcta: 2, explicacion: "Maintainability es la facilidad para modificar, corregir y adaptar el sistema de forma eficiente." },
  { bloque: "Bloque 2 — Drivers y Calidad", pregunta: "¿Cuál es la principal diferencia entre un atributo de calidad bien definido y uno mal definido?", opciones: ["A) El bien definido usa términos técnicos complejos","B) El bien definido es cuantificable y medible","C) El bien definido solo aplica a sistemas grandes","D) El bien definido lo define únicamente el cliente"], correcta: 1, explicacion: "Los atributos deben ser cuantificables. 'Responderá en menos de 500ms el 99% de las solicitudes' es correcto; 'debe ser rápido' no lo es." },
  { bloque: "Bloque 2 — Drivers y Calidad", pregunta: "¿Qué atributo moderno describe el 'ajuste automático de recursos según la carga' en arquitecturas cloud?", opciones: ["A) Escalabilidad","B) Resiliencia","C) Observabilidad","D) Elasticidad"], correcta: 3, explicacion: "La Elasticidad es el ajuste automático de recursos según la carga, a diferencia de la Escalabilidad que es el crecimiento dinámico ante demanda variable." },
  { bloque: "Bloque 2 — Drivers y Calidad", pregunta: "¿Cuántas fases tiene el Quality Attribute Workshop (QAW)?", opciones: ["A) 3 fases","B) 4 fases","C) 5 fases","D) 6 fases"], correcta: 2, explicacion: "El QAW tiene 5 fases: Presentación del sistema, Identificación de atributos, Construcción de escenarios, Priorización y análisis, y Documentación." },
  { bloque: "Bloque 3 — Diseño Arquitectónico", pregunta: "¿Cuáles son los tres niveles del diseño de software?", opciones: ["A) Frontend, Backend y Base de Datos","B) Detallado, Interfaces y Arquitectónico","C) Funcional, No funcional y Restricciones","D) Lógico, Físico y Distribuido"], correcta: 1, explicacion: "Los tres niveles son: Nivel Detallado (clases y algoritmos), Nivel de Interfaces (contratos entre componentes) y Nivel Arquitectónico (estructura general del sistema)." },
  { bloque: "Bloque 3 — Diseño Arquitectónico", pregunta: "¿Qué principio de diseño establece que 'cada módulo agrupa responsabilidades relacionadas'?", opciones: ["A) Acoplamiento Bajo","B) Modularidad","C) Cohesión Alta","D) Separación de Responsabilidades"], correcta: 2, explicacion: "La Cohesión Alta garantiza que cada módulo agrupe únicamente las tareas estrechamente relacionadas entre sí." },
  { bloque: "Bloque 3 — Diseño Arquitectónico", pregunta: "¿Qué principio de diseño se resume como 'soluciones sencillas frente a complejidad innecesaria'?", opciones: ["A) Modularidad","B) Reutilización","C) Separación de Responsabilidades","D) Simplicidad (KISS)"], correcta: 3, explicacion: "El principio KISS (Keep It Simple, Stupid) propone soluciones sencillas frente a complejidad innecesaria." },
  { bloque: "Bloque 3 — Diseño Arquitectónico", pregunta: "¿Qué ventaja de la modularidad permite que 'equipos distintos desarrollen módulos simultáneamente'?", opciones: ["A) Mantenimiento sencillo","B) Trabajo paralelo","C) Reutilización","D) Escalabilidad"], correcta: 1, explicacion: "El trabajo paralelo es la ventaja que permite que equipos distintos desarrollen módulos simultáneamente sin interferirse." },
  { bloque: "Bloque 3 — Diseño Arquitectónico", pregunta: "¿Cuál es la relación correcta entre cohesión y acoplamiento en un buen diseño?", opciones: ["A) Cohesión baja y acoplamiento alto","B) Cohesión alta y acoplamiento bajo","C) Ambos deben ser altos","D) Ambos deben ser bajos"], correcta: 1, explicacion: "Un buen diseño requiere cohesión alta (tareas relacionadas juntas) y acoplamiento bajo (mínimas dependencias entre módulos)." },
  { bloque: "Bloque 4 — Patrones Arquitectónicos", pregunta: "¿Cuál es la principal desventaja del patrón Cliente-Servidor?", opciones: ["A) Dificulta la administración de seguridad","B) No permite actualizar el servidor","C) Dependencia crítica del servidor y punto único de fallo","D) No separa la presentación de la lógica"], correcta: 2, explicacion: "Las principales desventajas son la dependencia crítica del servidor, cuello de botella si se satura y punto único de fallo si no hay redundancia." },
  { bloque: "Bloque 4 — Patrones Arquitectónicos", pregunta: "En la arquitectura en capas, ¿qué responsabilidad tiene la capa de negocio?", opciones: ["A) Gestionar la interfaz de usuario","B) Aplicar las reglas de la aplicación","C) Acceder y persistir la información","D) Gestionar la infraestructura de red"], correcta: 1, explicacion: "La capa de negocio aplica las reglas de la aplicación. La presentación gestiona la UI y la capa de datos accede a la información." },
  { bloque: "Bloque 4 — Patrones Arquitectónicos", pregunta: "En el patrón MVC, ¿cuál componente 'actúa como intermediario entre el usuario y el modelo'?", opciones: ["A) Modelo","B) Vista","C) Controlador","D) Servicio"], correcta: 2, explicacion: "El Controlador actúa como intermediario: recibe la entrada del usuario, invoca al Modelo y selecciona la Vista adecuada." },
  { bloque: "Bloque 4 — Patrones Arquitectónicos", pregunta: "¿Cuál de los siguientes NO es un framework que implementa el patrón MVC?", opciones: ["A) Spring MVC (Java)","B) Django (Python)","C) Docker","D) Laravel (PHP)"], correcta: 2, explicacion: "Docker es una plataforma de contenedores, no un framework MVC. Spring MVC, Django, Laravel y ASP.NET MVC sí implementan MVC." },
  { bloque: "Bloque 4 — Patrones Arquitectónicos", pregunta: "En la arquitectura de microservicios, ¿cómo se comunican los servicios entre sí?", opciones: ["A) Acceso directo a base de datos compartida","B) A través de APIs REST o mensajería asíncrona","C) Mediante llamadas a funciones internas","D) Solo a través de archivos compartidos"], correcta: 1, explicacion: "Los microservicios se comunican a través de APIs REST o mensajería asíncrona, manteniendo su independencia." },
  { bloque: "Bloque 4 — Patrones Arquitectónicos", pregunta: "En la arquitectura Event-Driven, ¿qué componente 'genera y publica eventos en el bus de mensajería'?", opciones: ["A) Consumidor","B) Bus de Eventos","C) Productor","D) Suscriptor"], correcta: 2, explicacion: "El Productor es quien genera y publica eventos. El Bus los enruta y el Consumidor los procesa." },
  { bloque: "Bloque 4 — Patrones Arquitectónicos", pregunta: "¿Cuál es la característica principal del modelo serverless respecto al coste?", opciones: ["A) Se paga una tarifa fija mensual sin importar el uso","B) Es gratuito para cualquier tipo de aplicación","C) Se paga solo por el tiempo de ejecución real","D) El coste es siempre mayor que el modelo tradicional"], correcta: 2, explicacion: "En serverless, sin ejecución no hay coste. Se factura únicamente por el tiempo de ejecución real." },
  { bloque: "Bloque 5 — Arquitectura Moderna", pregunta: "¿Qué filosofía construye sistemas 'resilientes, escalables y automatizados' aprovechando al máximo la nube?", opciones: ["A) SOA","B) Arquitectura en Capas","C) Cloud-Native","D) Cliente-Servidor"], correcta: 2, explicacion: "Cloud-Native es la filosofía que aprovecha al máximo las capacidades de la nube, construyendo sistemas resilientes, escalables y automatizados." },
  { bloque: "Bloque 5 — Arquitectura Moderna", pregunta: "¿Qué integra principalmente DevOps según el material?", opciones: ["A) Solo herramientas de monitoreo y logging","B) Desarrollo, operaciones, automatización y despliegue continuo","C) Únicamente los procesos de pruebas de software","D) El diseño de bases de datos y frontend"], correcta: 1, explicacion: "DevOps integra: Desarrollo (código, revisiones), Operaciones (infraestructura, monitoreo), Automatización y Despliegue continuo." },
  { bloque: "Bloque 5 — Arquitectura Moderna", pregunta: "¿Cuáles son las etapas del pipeline CI/CD en el orden correcto?", opciones: ["A) Pruebas → Código → Integración → Despliegue → Monitoreo","B) Código → Integración → Pruebas → Despliegue → Monitoreo","C) Integración → Código → Despliegue → Pruebas → Monitoreo","D) Monitoreo → Código → Pruebas → Integración → Despliegue"], correcta: 1, explicacion: "El pipeline sigue el orden: Código → Integración → Pruebas → Despliegue → Monitoreo." },
  { bloque: "Bloque 5 — Arquitectura Moderna", pregunta: "¿Qué principio de Secure by Design establece que 'ningún actor se considera confiable por defecto'?", opciones: ["A) Mínimo Privilegio","B) Defensa en Profundidad","C) Zero Trust","D) Seguridad por Capas"], correcta: 2, explicacion: "Zero Trust establece que ningún actor —interno o externo— se considera confiable por defecto, requiriendo verificación continua." },
  { bloque: "Bloque 5 — Arquitectura Moderna", pregunta: "¿Cuál es el porcentaje de incidentes de seguridad relacionados con el OWASP Top 10?", opciones: ["A) Más del 50%","B) Más del 70%","C) Más del 90%","D) El 100%"], correcta: 2, explicacion: "Más del 90% de los incidentes de seguridad en aplicaciones web están relacionados con al menos uno de los riesgos del OWASP Top 10." },
  { bloque: "Bloque 5 — Arquitectura Moderna", pregunta: "¿Qué tecnología se usa para 'hash de contraseñas con factor de coste configurable y resistencia a fuerza bruta'?", opciones: ["A) AES-256","B) OAuth 2.0","C) JWT","D) bcrypt"], correcta: 3, explicacion: "bcrypt es una función de hash adaptativa con factor de coste configurable, resistente a ataques de fuerza bruta y tablas rainbow." },
  { bloque: "Documentación Arquitectónica", pregunta: "¿Qué vista arquitectónica 'mapea el software sobre la infraestructura hardware: servidores, redes y contenedores'?", opciones: ["A) Vista Lógica","B) Vista Física","C) Vista de Comportamiento","D) Vista de Despliegue"], correcta: 1, explicacion: "La Vista Física mapea el software sobre la infraestructura hardware y es fundamental para operaciones y DevOps." },
  { bloque: "Documentación Arquitectónica", pregunta: "¿Cuántos niveles de abstracción tiene el Modelo C4 creado por Simon Brown?", opciones: ["A) 2 niveles","B) 3 niveles","C) 4 niveles","D) 5 niveles"], correcta: 2, explicacion: "El Modelo C4 tiene 4 niveles: Contexto, Contenedores, Componentes y Código." },
  { bloque: "Documentación Arquitectónica", pregunta: "¿Qué registra un Architecture Decision Record (ADR)?", opciones: ["A) Solo el código fuente de la aplicación","B) Las métricas de rendimiento del sistema","C) Qué se decidió, por qué y qué alternativas se descartaron","D) Los casos de prueba del sistema"], correcta: 2, explicacion: "Los ADR registran qué se decidió, por qué y qué alternativas se descartaron, manteniendo la trazabilidad histórica del diseño." },
  { bloque: "Evaluación e Implementación", pregunta: "¿Cuánto más cuesta corregir un problema en producción versus en la fase de diseño?", opciones: ["A) El doble (2x)","B) 5 veces más (5x)","C) 10 veces más (10x)","D) El mismo coste"], correcta: 2, explicacion: "Corregir en diseño cuesta 10 veces menos que en producción. Ignorar riesgos en diseño multiplica el coste por 10." },
  { bloque: "Evaluación e Implementación", pregunta: "¿Cuál método de evaluación 'analiza cómo las decisiones arquitectónicas afectan múltiples atributos de calidad en conflicto'?", opciones: ["A) Revisiones","B) ATAM","C) Prototipos","D) Inspecciones"], correcta: 1, explicacion: "ATAM (Architecture Tradeoff Analysis Method) analiza cómo las decisiones arquitectónicas afectan múltiples atributos de calidad que compiten entre sí." },
  { bloque: "Evaluación e Implementación", pregunta: "¿Qué pregunta responde la VERIFICACIÓN en ingeniería de software?", opciones: ["A) ¿Construimos el producto correcto?","B) ¿Construimos el producto correctamente?","C) ¿Es rentable el producto?","D) ¿Cuándo se entrega el producto?"], correcta: 1, explicacion: "La Verificación responde '¿Construimos el producto correctamente?' comprobando conformidad con especificaciones." },
  { bloque: "Evaluación e Implementación", pregunta: "¿Qué es el Sprint 0 en el contexto de arquitectura ágil?", opciones: ["A) El sprint final de entrega del proyecto","B) La iteración inicial para establecer decisiones arquitectónicas fundacionales","C) Un sprint de corrección de errores","D) El sprint de presentación al cliente"], correcta: 1, explicacion: "El Sprint 0 es una iteración inicial dedicada a establecer la infraestructura, herramientas y decisiones arquitectónicas fundacionales." },
  { bloque: "Evaluación e Implementación", pregunta: "¿Qué es la 'deuda técnica' (Technical Debt) en arquitectura ágil?", opciones: ["A) El presupuesto asignado para tecnología","B) Los errores de código detectados en producción","C) El coste implícito de las decisiones subóptimas tomadas por presión de tiempo","D) Los documentos técnicos pendientes de redactar"], correcta: 2, explicacion: "El Technical Debt es el coste implícito de las decisiones subóptimas tomadas por presión de tiempo." },
  { bloque: "Tendencias y Caso Práctico", pregunta: "En el caso práctico del e-commerce, ¿qué componente actúa como 'punto de entrada único con rate limiting y autenticación JWT'?", opciones: ["A) Frontend Web","B) App Móvil","C) API Gateway","D) Base de datos"], correcta: 2, explicacion: "El API Gateway actúa como punto de entrada único, gestionando rate limiting, autenticación JWT y enrutamiento hacia los microservicios." },
  { bloque: "Tendencias y Caso Práctico", pregunta: "¿Cuál es la tendencia que va más allá del monitoreo usando trazabilidad distribuida y logs estructurados?", opciones: ["A) Edge Computing","B) GitOps","C) Observabilidad","D) Inteligencia Artificial Integrada"], correcta: 2, explicacion: "La Observabilidad va más allá del monitoreo: incluye trazabilidad distribuida, métricas y logs estructurados." },
  { bloque: "Tendencias y Caso Práctico", pregunta: "¿Cuál describe correctamente las consideraciones críticas al integrar IA en arquitecturas?", opciones: ["A) Solo es necesario considerar el rendimiento del modelo","B) Ética, privacidad y gobernanza de datos deben incorporarse desde el diseño","C) La seguridad no es relevante para sistemas de IA","D) La IA solo puede implementarse como monolito"], correcta: 1, explicacion: "La arquitectura con IA debe incorporar desde el diseño: Ética (evitar sesgos, XAI), Privacidad (RGPD) y Gobernanza de datos." },
  { bloque: "Reflexión Final", pregunta: "¿Cuál es la conclusión principal sobre el coste oculto de una mala arquitectura?", opciones: ["A) Solo afecta al rendimiento, no a la seguridad","B) Un código correcto sobre una arquitectura errónea puede igualmente llevar al fracaso del sistema","C) La arquitectura no afecta si el código no tiene bugs","D) Los problemas arquitectónicos siempre se pueden resolver en producción"], correcta: 1, explicacion: "La arquitectura es el esqueleto del sistema. Un código correcto sobre una arquitectura errónea es como un edificio bien pintado con cimientos defectuosos." },
];

const preguntasConstruccion = [
  { bloque: "Modelos de Desarrollo", pregunta: "¿Cuál de los siguientes NO es un modelo de desarrollo de software?", opciones: ["A) Cascada","B) Iterativo","C) Scrum","D) Estructurado"], correcta: 3, explicacion: "'Estructurado' es un paradigma de programación, no un modelo de desarrollo de software. Cascada, Iterativo y Scrum son modelos reconocidos." },
  { bloque: "Pruebas de Software", pregunta: "¿Qué tipo de prueba asegura que el sistema cumple con los requisitos del usuario?", opciones: ["A) Pruebas unitarias","B) Pruebas de integración","C) Pruebas de aceptación","D) Pruebas de rendimiento"], correcta: 2, explicacion: "Las pruebas de aceptación verifican que el sistema cumple con los requisitos del usuario final y validan el producto antes de su entrega." },
  { bloque: "Modelos de Desarrollo", pregunta: "¿Qué característica distingue al modelo en espiral?", opciones: ["A) Un enfoque lineal en el desarrollo","B) La integración de prototipos y evaluación de riesgos","C) La planificación rígida al inicio del proyecto","D) La ejecución incremental sin retroalimentación"], correcta: 1, explicacion: "El modelo en espiral se distingue por integrar prototipos y la evaluación continua de riesgos en cada ciclo." },
  { bloque: "Mantenimiento de Software", pregunta: "¿Cuál es un tipo de mantenimiento de software?", opciones: ["A) Preventivo, correctivo, adaptativo y perfectivo","B) Interno, externo, funcional y operativo","C) Directo, indirecto, reactivo y proactivo","D) Específico, general, incremental y global"], correcta: 0, explicacion: "Los cuatro tipos de mantenimiento son: Correctivo (corrige errores), Adaptativo (adapta a nuevos entornos), Perfectivo (mejora funcionalidades) y Preventivo (evita futuros problemas)." },
  { bloque: "Métricas de Software", pregunta: "¿Qué métrica mide el tamaño de un software en términos funcionales?", opciones: ["A) Puntos por hora","B) Puntos de función","C) Métricas de código","D) Tiempos de ejecución"], correcta: 1, explicacion: "Los Puntos de Función miden el tamaño del software en términos de la funcionalidad que entrega al usuario, independientemente de la tecnología usada." },
  { bloque: "Ciclo de Vida", pregunta: "¿Qué es un ciclo de vida del software?", opciones: ["A) Un modelo para estimar costos","B) La secuencia de etapas por las que pasa un software desde su concepción hasta su retiro","C) Una metodología orientada a objetos","D) Un proceso exclusivo de pruebas y mantenimiento"], correcta: 1, explicacion: "El ciclo de vida del software describe la secuencia de etapas desde la concepción hasta el retiro del sistema." },
  { bloque: "Construcción de Software", pregunta: "¿Qué es la depuración en construcción de software?", opciones: ["A) Un proceso para optimizar el rendimiento","B) Eliminar errores lógicos o de codificación","C) Una actividad que ocurre después de las pruebas del usuario","D) Una técnica para documentar errores"], correcta: 1, explicacion: "La depuración (debugging) consiste en identificar y eliminar errores lógicos o de codificación en el software." },
  { bloque: "Calidad del Software", pregunta: "¿Cuáles son las características operativas del software?", opciones: ["A) Corrección, Usabilidad, Integridad, Fiabilidad, Eficiencia, Seguridad","B) Reutilización, Corrección, Integridad, Usabilidad, Eficiencia","C) Seguridad, Usabilidad, Corrección, Modularidad","D) Depuradores, Seguridad, Eficiencia, Integridad, Corrección"], correcta: 0, explicacion: "Las características operativas son: Corrección, Usabilidad, Integridad, Fiabilidad, Eficiencia y Seguridad." },
  { bloque: "Pruebas de Software", pregunta: "¿Cuál afirmación sobre pruebas funcionales y no funcionales es correcta?", opciones: ["A) Las funcionales verifican el comportamiento según requisitos; las no funcionales se centran en rendimiento, seguridad y usabilidad","B) Las funcionales verifican seguridad; las no funcionales validan funciones","C) Las no funcionales solo se realizan después de las funcionales","D) Las funcionales miden grandes volúmenes de datos"], correcta: 0, explicacion: "Las pruebas funcionales verifican el comportamiento según requisitos del sistema; las no funcionales evalúan rendimiento, seguridad y usabilidad." },
  { bloque: "Reutilización de Software", pregunta: "¿En cuál escenario de reutilización se utiliza una nueva arquitectura con elementos existentes?", opciones: ["A) El proyecto es similar a uno anterior","B) Mismo proyecto con configuración diferente","C) Características de uso basadas en productos existentes","D) Nueva arquitectura con capacidades o elementos existentes"], correcta: 3, explicacion: "Cuando se necesita una nueva arquitectura pero se aprovechan capacidades o elementos de sistemas existentes, se aplica ese escenario de reutilización." },
  { bloque: "Tipos de Software", pregunta: "¿Qué tipo de software permite realizar tareas específicas en negocios?", opciones: ["A) Sistemas Operativos","B) Software de sistema","C) Software de programación","D) Software de aplicación"], correcta: 3, explicacion: "El Software de aplicación permite realizar tareas específicas en negocios y es el más cercano al usuario final." },
  { bloque: "Construcción de Software", pregunta: "¿Qué actividades incluye el proceso de construcción de software?", opciones: ["A) Solo escritura de código y pruebas","B) Escritura de código, diseño de interfaces y pruebas de funcionamiento e interoperabilidad","C) Diseño de interfaces, documentación técnica y pruebas de mantenimiento","D) Escritura de código, gestión de proyectos y diseño de bases de datos"], correcta: 1, explicacion: "La construcción incluye escritura de código, diseño de interfaces y pruebas de funcionamiento e interoperabilidad." },
  { bloque: "Modelos de Desarrollo", pregunta: "¿Cuál es la primera etapa en la elaboración de un modelo de prototipo?", opciones: ["A) Modelaje y desarrollo del código","B) Requisitos de desarrollo","C) Pruebas de software","D) Análisis de escenarios"], correcta: 1, explicacion: "La primera etapa del modelo de prototipo es la recopilación y análisis de Requisitos de desarrollo." },
  { bloque: "Calidad del Software", pregunta: "¿Qué característica se refiere a funcionar sin fallos durante la ejecución?", opciones: ["A) Usabilidad","B) Fiabilidad","C) Eficiencia","D) Seguridad"], correcta: 1, explicacion: "La Fiabilidad se refiere a la capacidad del software de funcionar sin fallos durante su ejecución bajo condiciones normales." },
  { bloque: "Reutilización de Software", pregunta: "¿En cuál escenario se puede requerir reutilización de software?", opciones: ["A) Un proyecto completamente nuevo","B) Un proyecto similar a uno anterior","C) Un proyecto sin requisitos definidos","D) Un proyecto que no utiliza código existente"], correcta: 1, explicacion: "La reutilización se aplica principalmente cuando el proyecto es similar a uno anterior, permitiendo aprovechar código y componentes existentes." },
  { bloque: "Pruebas de Software", pregunta: "¿Qué tipo de pruebas verifica que cada unidad de código funcione correctamente?", opciones: ["A) Pruebas funcionales","B) Pruebas unitarias","C) Pruebas de integración","D) Pruebas de sistema"], correcta: 1, explicacion: "Las Pruebas unitarias verifican que cada unidad individual de código (función, método, clase) funcione correctamente de forma aislada." },
  { bloque: "Calidad del Software", pregunta: "¿Qué aspecto se refiere a la facilidad con que un usuario aprende a usar el software?", opciones: ["A) Corrección","B) Usabilidad","C) Eficiencia","D) Seguridad"], correcta: 1, explicacion: "La Usabilidad se refiere a la facilidad con que los usuarios pueden aprender y usar el software de manera efectiva." },
  { bloque: "Control de Versiones", pregunta: "¿Qué es el control de versiones?", opciones: ["A) Un sistema para automatizar pruebas","B) Un sistema que permite rastrear y gestionar las diferentes versiones del software durante su desarrollo","C) Un sistema de control de acceso colaborativo","D) Una herramienta para crear wikis"], correcta: 1, explicacion: "El control de versiones es un sistema que rastrea y gestiona los cambios en el código fuente a lo largo del tiempo." },
  { bloque: "Control de Versiones", pregunta: "¿Qué herramienta de control de versiones graba 'parches' en lugar de cambios completos?", opciones: ["A) Fossil","B) Bazaar","C) Darcs","D) Monotone"], correcta: 2, explicacion: "Darcs es conocido por grabar parches (patches) en lugar de instantáneas completas del sistema de archivos." },
  { bloque: "Control de Versiones", pregunta: "¿Cuál afirmación sobre Git es verdadera?", opciones: ["A) Es un sistema centralizado","B) Es ampliamente utilizado en proyectos de código abierto y soporta GitHub y GitLab","C) Es conocido por su interfaz amigable","D) Incluye seguimiento de problemas y wiki integrado"], correcta: 1, explicacion: "Git es un sistema distribuido ampliamente usado en proyectos de código abierto, soportado por plataformas como GitHub y GitLab." },
  { bloque: "Pruebas de Software", pregunta: "¿Qué pruebas garantizan que el software cumple las especificaciones del documento SRS?", opciones: ["A) Pruebas de seguridad","B) Pruebas de carga","C) Pruebas funcionales","D) Pruebas de escalabilidad"], correcta: 2, explicacion: "Las pruebas funcionales verifican que el software cumple con las especificaciones definidas en el documento SRS (Software Requirements Specification)." },
  { bloque: "Pruebas de Software", pregunta: "¿Qué diferencia principal existe entre pruebas funcionales y no funcionales?", opciones: ["A) Las funcionales evalúan características no esenciales","B) Las funcionales evalúan funcionalidades específicas; las no funcionales prueban bajo condiciones de carga y estrés","C) Las funcionales son automáticas y las no funcionales manuales","D) No hay diferencias significativas"], correcta: 1, explicacion: "Las pruebas funcionales evalúan funcionalidades específicas del sistema; las no funcionales prueban el comportamiento bajo condiciones de carga, estrés y seguridad." },
];

const MATERIAS = [
  { id: "arq", label: "Arquitectura de Software", emoji: "🏗️", color: "#1e3a5f", accent: "#f97316", preguntas: preguntasArquitectura },
  { id: "con", label: "Construcción de Software", emoji: "🔧", color: "#14532d", accent: "#22c55e", preguntas: preguntasConstruccion },
];

function Quiz({ materia, onVolver }) {
  const preguntas = materia.preguntas;
  const total = preguntas.length;
  const [actual, setActual] = useState(0);
  const [seleccion, setSeleccion] = useState(null);
  const [confirmada, setConfirmada] = useState(false);
  const [puntuacion, setPuntuacion] = useState(0);
  const [finalizado, setFinalizado] = useState(false);
  const letras = ["A", "B", "C", "D"];
  const p = preguntas[actual];

  const handleSeleccion = (idx) => { if (!confirmada) setSeleccion(idx); };
  const handleConfirmar = () => {
    if (seleccion === null) return;
    if (seleccion === p.correcta) setPuntuacion(s => s + 1);
    setConfirmada(true);
  };
  const handleSiguiente = () => {
    if (actual + 1 >= total) { setFinalizado(true); }
    else { setActual(a => a + 1); setSeleccion(null); setConfirmada(false); }
  };
  const reiniciar = () => { setActual(0); setSeleccion(null); setConfirmada(false); setPuntuacion(0); setFinalizado(false); };

  const porcentaje = Math.round((puntuacion / total) * 100);
  const getCalificacion = (pct) => {
    if (pct >= 90) return { texto: "¡Excelente!", color: "#16a34a" };
    if (pct >= 75) return { texto: "Muy bien", color: "#2563eb" };
    if (pct >= 60) return { texto: "Aprobado", color: "#d97706" };
    return { texto: "Necesitas repasar", color: "#dc2626" };
  };

  if (finalizado) {
    const cal = getCalificacion(porcentaje);
    return (
      <div style={{ minHeight: "100vh", background: "#f1f5f9", display: "flex", alignItems: "center", justifyContent: "center", padding: "16px" }}>
        <div style={{ background: "#fff", borderRadius: "16px", padding: "32px", maxWidth: "520px", width: "100%", boxShadow: "0 4px 24px rgba(0,0,0,0.10)", textAlign: "center" }}>
          <div style={{ fontSize: "52px", marginBottom: "8px" }}>🏆</div>
          <h1 style={{ color: "#1e293b", fontSize: "22px", fontWeight: 700, marginBottom: "4px" }}>Cuestionario Finalizado</h1>
          <p style={{ color: "#64748b", marginBottom: "20px", fontSize: "14px" }}>{materia.emoji} {materia.label}</p>
          <div style={{ background: "#f8fafc", borderRadius: "12px", padding: "24px", marginBottom: "20px" }}>
            <div style={{ fontSize: "52px", fontWeight: 800, color: cal.color }}>{porcentaje}%</div>
            <div style={{ fontSize: "20px", fontWeight: 600, color: cal.color, marginBottom: "8px" }}>{cal.texto}</div>
            <div style={{ color: "#475569", fontSize: "15px" }}>Respondiste <strong>{puntuacion}</strong> de <strong>{total}</strong> correctas</div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "10px", marginBottom: "20px" }}>
            <div style={{ background: "#dcfce7", borderRadius: "8px", padding: "12px" }}><div style={{ fontSize: "22px", fontWeight: 700, color: "#16a34a" }}>{puntuacion}</div><div style={{ fontSize: "12px", color: "#166534" }}>Correctas</div></div>
            <div style={{ background: "#fee2e2", borderRadius: "8px", padding: "12px" }}><div style={{ fontSize: "22px", fontWeight: 700, color: "#dc2626" }}>{total - puntuacion}</div><div style={{ fontSize: "12px", color: "#991b1b" }}>Incorrectas</div></div>
            <div style={{ background: "#dbeafe", borderRadius: "8px", padding: "12px" }}><div style={{ fontSize: "22px", fontWeight: 700, color: "#2563eb" }}>{total}</div><div style={{ fontSize: "12px", color: "#1e40af" }}>Total</div></div>
          </div>
          <div style={{ display: "flex", gap: "10px" }}>
            <button onClick={reiniciar} style={{ flex: 1, background: materia.color, color: "#fff", border: "none", borderRadius: "8px", padding: "12px", fontSize: "14px", fontWeight: 600, cursor: "pointer" }}>🔄 Reintentar</button>
            <button onClick={onVolver} style={{ flex: 1, background: "#e2e8f0", color: "#334155", border: "none", borderRadius: "8px", padding: "12px", fontSize: "14px", fontWeight: 600, cursor: "pointer" }}>← Inicio</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", background: "#f1f5f9", display: "flex", alignItems: "center", justifyContent: "center", padding: "16px" }}>
      <div style={{ background: "#fff", borderRadius: "16px", maxWidth: "680px", width: "100%", boxShadow: "0 4px 24px rgba(0,0,0,0.10)", overflow: "hidden" }}>
        <div style={{ background: `linear-gradient(135deg, ${materia.color} 0%, ${materia.color}cc 100%)`, padding: "20px 24px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
            <span style={{ color: "rgba(255,255,255,0.8)", fontSize: "13px", fontWeight: 600 }}>{materia.emoji} {materia.label}</span>
            <span style={{ color: "#fff", fontSize: "13px", background: "rgba(255,255,255,0.15)", padding: "4px 10px", borderRadius: "20px" }}>{actual + 1} / {total}</span>
          </div>
          <div style={{ background: "rgba(255,255,255,0.2)", borderRadius: "4px", height: "6px" }}>
            <div style={{ background: materia.accent, height: "6px", borderRadius: "4px", width: `${((actual + 1) / total) * 100}%`, transition: "width 0.3s" }} />
          </div>
          <div style={{ marginTop: "10px", display: "flex", justifyContent: "space-between" }}>
            <span style={{ color: "rgba(255,255,255,0.7)", fontSize: "12px" }}>{p.bloque}</span>
            <span style={{ color: "#86efac", fontSize: "12px" }}>✓ {puntuacion} correctas</span>
          </div>
        </div>

        <div style={{ padding: "24px" }}>
          <h2 style={{ color: "#1e293b", fontSize: "16px", fontWeight: 700, marginBottom: "20px", lineHeight: 1.5 }}>{actual + 1}. {p.pregunta}</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginBottom: "20px" }}>
            {p.opciones.map((op, idx) => {
              let bg = "#f8fafc", border = "2px solid #e2e8f0", color = "#334155";
              if (confirmada) {
                if (idx === p.correcta) { bg = "#dcfce7"; border = "2px solid #16a34a"; color = "#166534"; }
                else if (idx === seleccion && idx !== p.correcta) { bg = "#fee2e2"; border = "2px solid #dc2626"; color = "#991b1b"; }
                else { color = "#94a3b8"; }
              } else if (seleccion === idx) { bg = "#eff6ff"; border = "2px solid #3b82f6"; color = "#1d4ed8"; }
              return (
                <button key={idx} onClick={() => handleSeleccion(idx)} style={{ background: bg, border, borderRadius: "10px", padding: "12px 16px", textAlign: "left", cursor: confirmada ? "default" : "pointer", color, fontSize: "14px", fontWeight: seleccion === idx || (confirmada && idx === p.correcta) ? 600 : 400, transition: "all 0.2s", display: "flex", alignItems: "center", gap: "10px" }}>
                  <span style={{ minWidth: "24px", height: "24px", borderRadius: "50%", background: confirmada && idx === p.correcta ? "#16a34a" : confirmada && idx === seleccion && idx !== p.correcta ? "#dc2626" : seleccion === idx ? "#3b82f6" : "#cbd5e1", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "12px", fontWeight: 700 }}>
                    {confirmada && idx === p.correcta ? "✓" : confirmada && idx === seleccion && idx !== p.correcta ? "✗" : letras[idx]}
                  </span>
                  {op.substring(3)}
                </button>
              );
            })}
          </div>

          {confirmada && (
            <div style={{ background: seleccion === p.correcta ? "#f0fdf4" : "#fef9f0", border: `1px solid ${seleccion === p.correcta ? "#bbf7d0" : "#fed7aa"}`, borderRadius: "10px", padding: "14px", marginBottom: "20px" }}>
              <div style={{ fontWeight: 700, color: seleccion === p.correcta ? "#15803d" : "#c2410c", marginBottom: "4px", fontSize: "14px" }}>{seleccion === p.correcta ? "✅ ¡Correcto!" : "❌ Incorrecto"}</div>
              <p style={{ color: "#475569", fontSize: "13px", margin: 0, lineHeight: 1.5 }}>{p.explicacion}</p>
            </div>
          )}

          <div style={{ display: "flex", gap: "10px" }}>
            {!confirmada ? (
              <button onClick={handleConfirmar} disabled={seleccion === null} style={{ flex: 1, background: seleccion !== null ? materia.color : "#cbd5e1", color: "#fff", border: "none", borderRadius: "8px", padding: "12px", fontSize: "15px", fontWeight: 600, cursor: seleccion !== null ? "pointer" : "not-allowed" }}>Confirmar respuesta</button>
            ) : (
              <button onClick={handleSiguiente} style={{ flex: 1, background: materia.color, color: "#fff", border: "none", borderRadius: "8px", padding: "12px", fontSize: "15px", fontWeight: 600, cursor: "pointer" }}>
                {actual + 1 >= total ? "Ver resultados 🏆" : "Siguiente pregunta →"}
              </button>
            )}
            <button onClick={onVolver} style={{ background: "#f1f5f9", color: "#64748b", border: "none", borderRadius: "8px", padding: "12px 16px", fontSize: "14px", cursor: "pointer" }}>← Inicio</button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [materiaSeleccionada, setMateriaSeleccionada] = useState(null);

  if (materiaSeleccionada) {
    return <Quiz materia={materiaSeleccionada} onVolver={() => setMateriaSeleccionada(null)} />;
  }

  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(135deg, #0f172a 0%, #1e3a5f 100%)", display: "flex", alignItems: "center", justifyContent: "center", padding: "24px" }}>
      <div style={{ maxWidth: "520px", width: "100%", textAlign: "center" }}>
        <div style={{ fontSize: "48px", marginBottom: "12px" }}>📚</div>
        <h1 style={{ color: "#fff", fontSize: "26px", fontWeight: 800, marginBottom: "8px" }}>Cuestionarios UNEMI</h1>
        <p style={{ color: "#94a3b8", marginBottom: "36px", fontSize: "15px" }}>Selecciona la materia que deseas practicar</p>
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          {MATERIAS.map((m) => (
            <button
              key={m.id}
              onClick={() => setMateriaSeleccionada(m)}
              style={{ background: "#fff", border: "none", borderRadius: "16px", padding: "24px", cursor: "pointer", textAlign: "left", display: "flex", alignItems: "center", gap: "20px", boxShadow: "0 4px 20px rgba(0,0,0,0.2)", transition: "transform 0.15s" }}
              onMouseEnter={e => e.currentTarget.style.transform = "scale(1.02)"}
              onMouseLeave={e => e.currentTarget.style.transform = "scale(1)"}
            >
              <div style={{ width: "56px", height: "56px", borderRadius: "14px", background: m.color, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "26px", flexShrink: 0 }}>{m.emoji}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: "17px", color: "#1e293b", marginBottom: "4px" }}>{m.label}</div>
                <div style={{ color: "#64748b", fontSize: "13px" }}>{m.preguntas.length} preguntas · Opción múltiple A, B, C, D</div>
              </div>
              <div style={{ color: "#94a3b8", fontSize: "20px" }}>→</div>
            </button>
          ))}
        </div>
        <p style={{ color: "#475569", fontSize: "12px", marginTop: "28px" }}>Cada respuesta incluye explicación detallada</p>
      </div>
    </div>
  );
}