/* PVL CargoFlow · textos en castellano. */
window.CF_I18N = window.CF_I18N || {};
window.CF_I18N.es = {
  langName: "Español",
  by: "By Escola Europea",
  module: "Haulier",
  nav: { home: "Inicio", academy: "Academia", calculator: "Mesa de cotización", fcl: "Full loads", simulator: "Carga y viaje", missions: "Misiones", erp: "Click & Cargo", trainer: "Formadores" },
  name: "Tu nombre", team: "Equipo", mail: "Email", pin: "PIN del curso",
  sess: { sign: "Entra en tu curso", title: "Tu sesión", hint: "Se usa en cotizaciones, misiones e informes. Solo se guarda en este navegador.", site: "Web de Play Haulier" },
  promo: { eyebrow: "Novedad v2", title: "Una mesa de cotización real, conectada con el aula", lead: "El alumnado cotiza varias partidas a la vez, ve si cada una paga por metros, volumen o peso, comprueba que el envío cabe en el semirremolque y envía la solicitud. Se guarda en la base de datos del curso y llega por correo, con el formador en copia.", a: "Abrir la mesa de cotización", b: "Visitar la web de Play Haulier", pts: ["Grupaje multipartida", "Hoja de trabajo: tú calculas", "Base de datos + correo", "Tarifa editable para cualquier centro"] }, route: "Ruta", equipment: "Equipo",
  copy: "Copiar", copied: "Copiado.", selected: "Texto seleccionado: pulsa Ctrl+C para copiar.",
  sample: "Datos de ejemplo", minutes: "min", hours: "h",

  home: {
    eyebrow: "PVL.ONE · Módulo Haulier",
    title1: "Dirige la oficina de tráfico de un operador de", hl: "transporte por carretera", title2: ".",
    lead: "PVL CargoFlow sitúa al alumnado en la oficina de tráfico de Play Haulier, el transportista por carretera simulado de la comunidad portuaria de PVL. Tarifican partidas de grupaje, cargan el semirremolque, planifican el viaje respetando los tiempos de conducción, emiten el CMR y facturan al cliente. Después registran la misma operación en el ERP Click & Cargo.",
    tag: "Incluido en Open Lab",
    start: "Empezar la Academia", open: "Abrir el simulador",
    pathEyebrow: "Una operación, cinco pasos", pathTitle: "De la solicitud de cotización a la factura",
    path: [
      ["Aprender", "Diez unidades breves sobre grupaje, equipos, CMR, tiempos de conducción y facturación."],
      ["Cotizar", "Tarifica cada partida por peso bruto, volumétrico o por metros lineales. Compara grupaje y carga completa."],
      ["Cargar", "Coloca las partidas en un semirremolque de 13,6 m, un megatráiler, un contenedor de 40' o un camión rígido."],
      ["Ejecutar", "Comprueba ejes y orden de descarga, planifica el viaje y obtén la ETA de cada parada."],
      ["Facturar", "Emite facturas con el tratamiento de IVA correcto y mide el margen del viaje."]
    ],
    insideEyebrow: "Qué incluye", insideTitle: "Un laboratorio completo de transporte por carretera",
    inside: [
      ["Academia", "10 unidades, ejemplos resueltos y 30 preguntas de comprobación, del peso tasable al IVA en servicios de transporte."],
      ["Mesa de cotización", "Cotización de grupaje multipartida que se guarda en la base de datos del curso y llega por correo, hoja de trabajo de 12 pasos y comparación grupaje vs completo."],
      ["Carga y viaje", "Vista cenital y lateral de la carga, pesos por eje, planificador de tiempos de conducción, cuenta del viaje y facturas."],
      ["Misiones", "Ocho misiones puntuadas con cronómetro e informe para el formador."],
      ["Cuaderno Click & Cargo", "Ocho actividades que llevan la misma operación al ERP: oferta, expediente, CMR, facturas e incidencias."],
      ["Formadores", "Resultados de aprendizaje, planificación de un trimestre completo, rúbrica de evaluación y rutas editables."]
    ],
    whoEyebrow: "Para quién", whoTitle: "Hecho con docentes de la red PVL",
    who: [
      ["Formación Profesional", "Transporte y Logística, Comercio Internacional, Gestión Financiera."],
      ["Universidades y escuelas de negocio", "Asignaturas de logística, cadena de suministro y comercio internacional."],
      ["Empresas y comunidades portuarias", "Incorporación de equipos de tráfico y atención al cliente."]
    ],
    figures: [["10", "unidades"], ["8", "misiones"], ["5", "rutas"], ["4", "tipos de vehículo"]]
  },

  acad: {
    eyebrow: "Academia", title: "El transporte por carretera, unidad a unidad",
    lead: "Cada unidad tiene las ideas clave, un ejemplo resuelto, una comprobación y la actividad de Click & Cargo que la aplica. Responde bien la comprobación para marcar la unidad como completada.",
    progress: "{d} de {t} unidades completadas", unit: "Unidad {n}", example: "Ejemplo resuelto", check: "Comprueba lo aprendido",
    erpLink: "Aplícalo en Click & Cargo", tryIt: "Pruébalo en el simulador", prev: "Anterior", next: "Siguiente unidad",
    right: "Correcto.", wrong: "No exactamente.",
    blocks: ["Fundamentos", "Tarificación", "Carga", "Normativa y documentos", "Economía y finanzas"]
  },
  units: [
    { b: 0, t: "Transporte por carretera y grupaje", lead: "La carretera mueve cerca de tres cuartas partes del transporte terrestre de mercancías en la UE. Los operadores de grupaje consolidan partidas pequeñas de muchos cargadores en camiones completos.",
      sec: [
        ["Tres formas de vender un camión", "<p><strong>Carga completa (FTL)</strong>: un cargador contrata todo el vehículo y paga por viaje. <strong>Carga parcial</strong>: una partida grande comparte camión con una o dos más, normalmente sin pasar por almacén. <strong>Grupaje (LTL)</strong>: muchas partidas pequeñas se recogen, se consolidan en una plataforma o cross-dock y se reparten a lo largo de un corredor.</p>"],
        ["Cómo funciona una red de grupaje", "<ul><li><strong>Recogida</strong>: furgonetas o camiones rígidos recogen las partidas en la zona de origen.</li><li><strong>Consolidación</strong>: en la plataforma se revisan, etiquetan y agrupan por destino.</li><li><strong>Línea</strong>: un semirremolque hace el trayecto principal, a menudo de noche.</li><li><strong>Distribución</strong>: la plataforma de destino o el mismo camión entrega cada partida.</li></ul>"],
        ["Quién hace qué en Play Haulier", "<p>La <strong>oficina de tráfico</strong> tarifica, planifica y sigue cada viaje. El <strong>almacén</strong> recibe, mide y carga la mercancía. El <strong>conductor</strong> responde del vehículo, de la sujeción de la carga y del CMR en cada parada. <strong>Atención al cliente</strong> gestiona cotizaciones, incidencias y facturas. En este laboratorio el alumnado hace de oficina de tráfico.</p>"]
      ],
      ex: ["Una línea de grupaje Irun – París", ["Seis cargadores envían de 2 a 8 palés cada uno a cuatro ciudades francesas.", "Ninguno llena un camión: una carga completa para cada uno serían seis viajes.", "Play Haulier los consolida en un semirremolque de 13,6 m y cobra a cada cargador solo el espacio o el peso que ocupa.", "El camión para cuatro veces. El orden de carga debe ser el inverso al de entrega."]],
      wid: null, erp: ["a1"],
      quiz: [
        ["En grupaje, ¿cómo se cobra normalmente el porte?", ["Por viaje, sea cual sea la carga", "Por partida, según su peso tasable", "Por palé, siempre al mismo precio"], 1, "Cada partida paga por su peso tasable. El precio por viaje solo se aplica a cargas completas."],
        ["¿Qué ocurre en un cross-dock?", ["La mercancía se almacena durante meses", "Las partidas se reciben, se clasifican por destino y se recargan rápidamente", "Se reparan los camiones"], 1, "Un cross-dock pasa la mercancía de los vehículos de entrada a los de salida con poco o ningún almacenaje."],
        ["¿Por qué un transportista acepta grupaje extra en un viaje ya planificado?", ["Para llenar capacidad libre y aumentar el ingreso por km", "Porque así no necesita CMR", "Porque las paradas extra nunca cuestan nada"], 0, "El coste del viaje es casi fijo; cada partida extra que cabe suma ingresos a los mismos kilómetros."]
      ] },

    { b: 1, t: "Peso tasable", lead: "Cada partida de grupaje se cobra por el mayor de tres valores: peso bruto, peso volumétrico y peso por metro lineal.",
      sec: [
        ["¿Por qué no solo el peso?", "<p>Con mercancía ligera, como muebles o envases vacíos, el camión se queda sin <strong>espacio</strong> mucho antes que sin <strong>carga útil</strong>. Si solo contara el peso, las partidas voluminosas ocuparían mucho semirremolque y pagarían muy poco. El peso tasable convierte el espacio en un peso equivalente.</p>"],
        ["Las tres medidas", "<ul><li><strong>Peso bruto</strong>: mercancía, embalaje y palés en la báscula.</li><li><strong>Peso volumétrico</strong> = m³ × factor de conversión. En el grupaje por carretera en Europa es habitual 333 kg/m³ (1 m³ = 333 kg).</li><li><strong>Peso por metro lineal</strong> = LDM × factor. Son habituales factores entre 1.500 y 1.850 kg por LDM; aquí usamos 1.800.</li></ul><p>La tarifa se aplica siempre al valor <strong>mayor</strong>. Los factores forman parte de las condiciones generales del transportista: compruébalos siempre en la hoja de tarifas.</p>"]
      ],
      ex: ["Seis palés de muebles tapizados", ["6 europalés de 1,6 m de alto y 250 kg cada uno.", "Peso bruto: 6 × 250 = 1.500 kg.", "Volumen: 6 × 0,96 m² × 1,6 m = 9,22 m³ → 9,22 × 333 = 3.069 kg.", "Metros lineales: 6 × 0,4 = 2,4 LDM → 2,4 × 1.800 = 4.320 kg.", "Peso tasable = 4.320 kg. Mandan los metros lineales, porque los palés no se pueden remontar."]],
      wid: "lab", erp: ["a1"],
      quiz: [
        ["Una partida de 1,6 m³ pesa 300 kg. Con 333 kg/m³ y sin regla de LDM, ¿cuál es su peso tasable?", ["300 kg", "533 kg", "1,6 kg"], 1, "1,6 × 333 = 533 kg, más que los 300 kg de peso bruto."],
        ["¿Qué medida suele mandar en colchones o cajas de plástico vacías?", ["El peso bruto", "El volumen o los metros lineales", "El número de palés"], 1, "Ocupan mucho espacio con muy poco peso, así que el volumen o los metros fijan el precio."],
        ["¿De dónde salen los factores de conversión?", ["Los fija la ley europea", "De la hoja de tarifas y las condiciones generales del transportista", "Del convenio CMR"], 1, "Cada transportista los fija en sus condiciones. 333 kg/m³ es habitual, pero no es un valor legal."]
      ] },

    { b: 2, t: "Metros lineales, palés y equipos", lead: "Un metro lineal (LDM) es un metro de suelo del semirremolque en todo su ancho. Es la unidad con la que el transportista vende espacio.",
      sec: [
        ["Palés y metros lineales", "<p>La convención de tarificación divide la superficie del palé entre 2,4 m, el ancho interior de un semirremolque estándar.</p><ul><li><strong>Europalé</strong> 1,2 × 0,8 m = 0,96 m² → <strong>0,4 LDM</strong>.</li><li><strong>Palé industrial (ISO)</strong> 1,2 × 1,0 m = 1,2 m² → <strong>0,5 LDM</strong>.</li></ul><p>Si la mercancía es <strong>remontable</strong> y dos alturas caben en la altura interior, dos palés comparten una posición de suelo. Remontar reduce a la mitad el suelo, pero no el peso.</p>"],
        ["La flota de Play Haulier", "<div class=\"tbl-wrap\"><table><thead><tr><th>Equipo</th><th class=\"num\">Interior L × A × H</th><th class=\"num\">Europalés / ISO</th><th class=\"num\">Carga útil</th></tr></thead><tbody><tr><td>Tautliner (lona)</td><td class=\"num\">13,6 × 2,48 × 2,65 m</td><td class=\"num\">33 / 26</td><td class=\"num\">≈ 24 t</td></tr><tr><td>Megatráiler</td><td class=\"num\">13,6 × 2,48 × 3,0 m</td><td class=\"num\">33 / 26</td><td class=\"num\">≈ 23,5 t</td></tr><tr><td>Contenedor 40' high cube sobre chasis</td><td class=\"num\">12,03 × 2,35 × 2,69 m</td><td class=\"num\">25 / 21</td><td class=\"num\">≈ 26,5 t (aplican los límites de carretera)</td></tr><tr><td>Camión rígido 18 t</td><td class=\"num\">7,2 × 2,45 × 2,5 m</td><td class=\"num\">18 / 14</td><td class=\"num\">≈ 9,5 t</td></tr></tbody></table></div><p>Un contenedor de 40' es más estrecho (2,35 m) y más corto (12,03 m) que un semirremolque, así que admite 21 palés ISO en lugar de 26.</p>"],
        ["Espacio, peso y altura", "<p>Comprueba siempre tres límites: <strong>posiciones de suelo</strong>, <strong>carga útil</strong> y <strong>altura interior</strong>. Una carga puede caber en el suelo y pesar demasiado, o caber por peso y ser demasiado alta para remontar.</p>"]
      ],
      ex: ["¿Caben 33 palés ISO de 1,65 m en un contenedor de 40'?", ["Un 40' high cube admite 21 palés ISO en el suelo.", "Dos alturas necesitarían 2 × 1,65 = 3,30 m. La altura interior es 2,69 m: no se pueden remontar.", "Máximo: 21 palés. Los otros 12 necesitan una segunda unidad.", "En un tautliner de 13,6 m esos palés dan 26 posiciones: tampoco bastan para 33."]],
      wid: "fit", erp: ["a3"],
      quiz: [
        ["Seis europalés no remontables ocupan…", ["1,2 LDM", "2,4 LDM", "4,8 LDM"], 1, "6 × 0,4 = 2,4 metros lineales."],
        ["Los mismos seis europalés, remontables y de 1,0 m de alto, ocupan…", ["1,2 LDM", "2,4 LDM", "0,6 LDM"], 0, "Caben dos alturas (2 × 1,0 m < 2,65 m): 3 posiciones × 0,4 = 1,2 LDM."],
        ["¿Cuántos palés ISO de 1,65 m caben en un contenedor de 40' high cube?", ["21", "26", "33"], 0, "21 posiciones de suelo, y no se pueden remontar porque 2 × 1,65 m supera 2,69 m."]
      ] },

    { b: 1, t: "Tarifas, grupaje o completo, y recargos", lead: "Las tarifas de grupaje dan un precio por cada 100 kg de peso tasable, según destino y tramo de peso. Las cargas completas se cotizan por kilómetro o por viaje.",
      sec: [
        ["Cómo leer una tarifa de grupaje", "<ul><li>El peso tasable se redondea <strong>al alza</strong> a los siguientes 100 kg.</li><li>Los tramos más pesados tienen una <strong>tarifa menor</strong> por 100 kg, porque los costes de manipulación se reparten entre más kilos.</li><li>Un <strong>porte mínimo</strong> evita que las partidas pequeñas den pérdidas (45 € en este laboratorio).</li><li>Sobre el porte neto se aplica un <strong>recargo por gasóleo</strong> (%), que se actualiza con el precio del combustible.</li></ul>"],
        ["¿Grupaje o carga completa?", "<p>Cuando una partida crece, su precio de grupaje crece casi en proporción. Llega un punto en que sale más barato contratar un camión completo. Muchos transportistas pasan las partidas grandes (más de 8–10 LDM o 10–12 t) a precio de carga parcial o completa. La calculadora Haulier muestra los dos precios lado a lado.</p>"],
        ["Otros cargos habituales", "<p>Entrega con plataforma elevadora, cita previa, tiempo de espera por encima de la franquicia (a menudo 1–2 horas), manipulación ADR, entregas en domingo o de noche y peajes repercutidos. Deben figurar en la cotización; si no, el cliente puede rechazarlos en la factura.</p>"]
      ],
      ex: ["Porte para 1.240 kg tasables", ["Redondeo: 1.240 kg → 13 × 100 kg.", "Tramo ≤ 2.500 kg, tarifa 9,20 €/100 kg → 13 × 9,20 = 119,60 €.", "Recargo gasóleo 12 % → 119,60 × 1,12 = 133,95 €.", "Supera el mínimo de 45 €: el porte es de 133,95 € antes de IVA."]],
      wid: null, erp: ["a1", "a2"],
      quiz: [
        ["Peso tasable 1.240 kg, tarifa 9,20 €/100 kg, recargo de gasóleo 12 %. ¿Porte?", ["114,08 €", "127,68 €", "133,95 €"], 2, "1.240 kg se redondean a 13 × 100 kg. 13 × 9,20 = 119,60 €. Con el 12 % = 133,95 €."],
        ["¿Por qué baja la tarifa por 100 kg en los tramos más pesados?", ["Los costes de manipulación y gestión se reparten entre más kilos", "La mercancía pesada siempre es más barata de mover", "Lo exige el convenio CMR"], 0, "Cada partida tiene costes fijos de manipulación; una más grande los reparte entre más kilos."],
        ["Un cliente envía 11 LDM a un único destino. ¿Qué debe comprobar primero tráfico?", ["Si el precio de carga completa es más barato que la tarifa de grupaje", "El color de los palés", "El nombre del buque"], 0, "Por encima de 8–10 LDM una carga completa o parcial suele ser más barata y sencilla que el grupaje."]
      ] },

    { b: 2, t: "Plan de carga, sujeción y pesos por eje", lead: "Cómo colocas la carga decide si el camión descarga sin problemas, cumple en cada eje y llega sin daños.",
      sec: [
        ["Orden de carga", "<p>Se carga en <strong>orden inverso de entrega</strong>: la última parada junto al frontal y la primera junto a las puertas. Si no, el conductor tiene que descargar y volver a cargar mercancía de otros clientes en ruta, con pérdida de tiempo y riesgo de daños.</p>"],
        ["Pesos por eje", "<p>El peso de un semirremolque se reparte entre el <strong>pivote</strong> (lo soporta la tractora) y el <strong>grupo de ejes</strong> del semirremolque. Cuanto más adelante va la carga, más peso recae sobre la tractora.</p><ul><li>Límites de referencia (Directiva 96/53/CE): eje motor <strong>11,5 t</strong>, grupo tridem <strong>24 t</strong>, vehículo articulado <strong>40 t</strong> (44 t en varios países y en transporte intermodal).</li><li>En tráfico internacional el eje motor debe soportar al menos el <strong>25 %</strong> del peso total.</li><li>Las partidas pesadas y densas van sobre el grupo de ejes o un poco por delante, nunca todas delante.</li></ul>"],
        ["Sujeción de la carga", "<p>La norma europea <strong>EN 12195-1</strong> calcula la sujeción para fuerzas de 0,8 g hacia delante y 0,5 g hacia atrás y los lados. Una caja de lona certificada <strong>EN 12642 XL</strong> soporta el 50 % de la carga útil en el frontal, el 40 % en los laterales y el 30 % en la trasera, si la carga va pegada a ellos. Los huecos se rellenan o la carga se trinca. La lona por sí sola no sujeta la carga salvo que la caja esté certificada para ello.</p>"]
      ],
      ex: ["El eje motor está a 11,6 t", ["Ruta A → B → C. La partida pesada de C se carga la primera, contra el frontal.", "Eso carga demasiado el pivote y el eje motor supera las 11,5 t.", "Opción 1: retrasar la partida pesada sobre los ejes del semirremolque, si el orden de entrega lo permite.", "Opción 2: intercambiarla con una partida ligera y voluminosa de la misma parada."]],
      wid: null, erp: ["a3", "a5"],
      quiz: [
        ["Ruta A → B → C. ¿Qué partida va contra el frontal?", ["La de A", "La de B", "La de C"], 2, "C se descarga la última, así que se carga la primera, delante."],
        ["El eje motor va sobrecargado. ¿Qué haces?", ["Mover palés pesados hacia las puertas", "Mover palés pesados hacia el frontal", "Añadir más carga delante"], 0, "Desplazar peso hacia atrás pasa carga del pivote a los ejes del semirremolque."],
        ["Según EN 12195-1, ¿qué fuerza hacia delante debe soportar la sujeción?", ["0,2 g", "0,5 g", "0,8 g"], 2, "0,8 g hacia delante y 0,5 g hacia atrás y los lados."]
      ] },

    { b: 3, t: "La carta de porte CMR y el eCMR", lead: "El Convenio CMR regula el contrato de transporte internacional de mercancías por carretera. La carta de porte es su prueba.",
      sec: [
        ["Cuándo se aplica el CMR", "<p>El CMR se aplica al transporte retribuido cuando el lugar de toma de carga y el de entrega están en <strong>dos países distintos</strong>, y al menos uno es Estado contratante (art. 1). El transporte nacional sigue la ley nacional, por ejemplo la Ley 15/2009 en España.</p>"],
        ["La carta de porte", "<p>Se extiende en <strong>tres originales</strong>: el primero para el remitente, el segundo acompaña a la mercancía hasta el destinatario y el tercero se queda el transportista. Casillas clave: remitente, destinatario, lugar y fecha de toma de carga, lugar de entrega, documentos anexos, marcas y número de bultos, naturaleza de la mercancía, peso bruto, volumen, portes e instrucciones, transportista y transportistas sucesivos, y las <strong>reservas</strong> del transportista.</p>"],
        ["Responsabilidad y reclamaciones", "<ul><li>El transportista responde de la pérdida, la avería y el retraso desde la toma de carga hasta la entrega.</li><li>La indemnización por pérdida o avería se limita a <strong>8,33 DEG por kg</strong> de peso bruto faltante (art. 23). El retraso se limita al precio del transporte.</li><li>Reservas: daños aparentes en la entrega; daños no aparentes por escrito en <strong>7 días</strong> (sin contar domingos y festivos); retraso en <strong>21 días</strong> (art. 30).</li><li>Las acciones prescriben en <strong>1 año</strong>, o 3 años en caso de dolo (art. 32).</li></ul>"],
        ["eCMR", "<p>El Protocolo Adicional de 2008 permite una carta de porte electrónica con el mismo valor legal. El Reglamento eFTI (UE) 2020/1056 obliga a las autoridades a aceptar la información de transporte en formato electrónico. En PVL, los datos del CMR que se preparan aquí alimentan la actividad de eCMR en Click & Cargo.</p>"]
      ],
      ex: ["Un palé llega con una esquina aplastada", ["El daño es visible: el destinatario anota una reserva en el CMR en la entrega, firmada por el conductor.", "El 2.º original vuelve a Play Haulier con la reserva.", "Se valora la reclamación: 120 kg de mercancía perdida a 8,33 DEG/kg es el máximo, salvo que se declarara un valor superior.", "Atención al cliente abre una incidencia en BOMB / Quality e informa al remitente."]],
      wid: null, erp: ["a4", "a8"],
      quiz: [
        ["¿Cuántos originales de una carta de porte CMR se extienden?", ["Uno", "Tres", "Cinco"], 1, "Remitente, mercancía (destinatario) y transportista guardan un original cada uno."],
        ["Los daños no aparentes en la entrega deben comunicarse…", ["En 7 días, por escrito", "En 1 año", "Solo en la entrega"], 0, "Art. 30 CMR: 7 días para daños no aparentes, sin contar domingos y festivos."],
        ["El límite de responsabilidad CMR por pérdida o avería es…", ["8,33 DEG por kg de peso bruto", "17 DEG por kg", "Siempre el valor total de la factura"], 0, "Art. 23 CMR. Se puede declarar un valor superior en la carta de porte con un recargo."]
      ] },

    { b: 3, t: "Tiempos de conducción y planificación del viaje", lead: "El Reglamento (CE) 561/2006 fija cuánto puede conducir un conductor y cuánto debe descansar. Toda ETA que prometas debe respetarlo.",
      sec: [
        ["Los límites principales", "<ul><li><strong>Conducción diaria</strong>: 9 horas, ampliable a 10 horas dos veces por semana.</li><li><strong>Pausa</strong>: 45 minutos tras 4,5 horas de conducción (puede dividirse en 15 + 30 minutos).</li><li><strong>Descanso diario</strong>: 11 horas, reducible a 9 horas hasta tres veces entre descansos semanales.</li><li><strong>Conducción semanal</strong>: 56 horas, y no más de 90 horas en dos semanas consecutivas.</li><li><strong>Descanso semanal</strong>: 45 horas, o un descanso reducido de al menos 24 horas con compensación.</li></ul><p>El tacógrafo lo registra todo. Las infracciones recaen sobre el conductor y la empresa.</p>"],
        ["Planificar un viaje de grupaje", "<p>Tiempo de viaje = carga + conducción + pausas + descansos + descarga en cada parada. Este laboratorio usa una velocidad media de 70 km/h para camiones (limitados a 90 km/h, y el tráfico y las fronteras los frenan), 1 hora de carga y 45 minutos por entrega. El planificador de <em>Carga y viaje</em> inserta pausas y descansos automáticamente.</p>"],
        ["Paquete de Movilidad", "<p>Desde 2020 el vehículo debe volver al país de la empresa cada 8 semanas, los conductores deben poder volver a casa cada 4 semanas y los descansos semanales normales no pueden hacerse en la cabina.</p>"]
      ],
      ex: ["Irun → París, 810 km", ["Carga: 1 h. Salida 08:00 → en carretera a las 09:00.", "4,5 h de conducción (315 km), pausa de 45 min, 4,5 h más (otros 315 km). Se alcanzan las 9 h diarias.", "Descanso diario de 11 h y después los 180 km restantes (2,6 h).", "Suma la descarga en las paradas del camino: la última entrega es a la mañana siguiente, no esa misma tarde."]],
      wid: "hours", erp: ["a5"],
      quiz: [
        ["¿Tras cuánto tiempo de conducción hay que hacer una pausa de 45 minutos?", ["2 horas", "4,5 horas", "9 horas"], 1, "45 minutos tras 4,5 horas de conducción, o 15 + 30 minutos."],
        ["¿Cuál es el límite normal de conducción diaria?", ["8 horas", "9 horas", "12 horas"], 1, "9 horas, ampliable a 10 horas dos veces por semana."],
        ["La conducción máxima en dos semanas consecutivas es…", ["56 horas", "90 horas", "112 horas"], 1, "90 horas en dos semanas consecutivas, con un máximo de 56 horas en una sola semana."]
      ] },

    { b: 3, t: "Cabotaje, mercancías peligrosas y fronteras", lead: "El transporte internacional por carretera en Europa tiene sus propias reglas de mercado. Tráfico debe conocerlas antes de aceptar una carga.",
      sec: [
        ["Cabotaje", "<p>El cabotaje es un transporte nacional realizado por un transportista extranjero. Tras una entrega internacional, se pueden hacer hasta <strong>3 operaciones de cabotaje en 7 días</strong> en el país de acogida. Después se aplica un periodo de enfriamiento de <strong>4 días</strong> antes de volver a hacer cabotaje en ese país con el mismo vehículo. Los conductores que hacen cabotaje son trabajadores desplazados y deben cobrar según las normas del país de acogida.</p>"],
        ["Mercancías peligrosas (ADR)", "<p>El acuerdo ADR regula las mercancías peligrosas por carretera: clasificación, embalaje, etiquetas, paneles naranja, certificado de formación del conductor y documento de transporte. Las cantidades pequeñas pueden quedar parcialmente exentas por el ADR 1.1.3.6 (la regla de los 1.000 puntos). En grupaje no se pueden cargar juntas clases incompatibles, y el transportista debe saberlo antes: nunca se acepta una partida ADR sin sus datos.</p>"],
        ["Fronteras dentro y fuera de la UE", "<p>Dentro del mercado único no hay formalidades aduaneras, pero el CMR, el albarán y la factura comercial viajan con la mercancía. Las exportaciones fuera de la UE necesitan declaración de exportación (MRN), y la mercancía circula en tránsito (T1) o TIR. El simulador H1 de PVL trabaja las declaraciones de importación en la UE.</p>"]
      ],
      ex: ["Un camión español en Francia", ["Entrega en París (transporte internacional desde Irun).", "Ahora puede hacer hasta 3 servicios nacionales franceses en 7 días, por ejemplo París → Lille.", "Después debe salir de Francia o esperar: 4 días antes de nuevo cabotaje en Francia con ese vehículo.", "Mejor opción para tráfico: buscar una carga de retorno de Francia a España."]],
      wid: null, erp: ["a8"],
      quiz: [
        ["Tras una entrega internacional, ¿cuántas operaciones de cabotaje se permiten?", ["1 en 3 días", "3 en 7 días", "Ilimitadas"], 1, "Hasta 3 operaciones en 7 días y después 4 días de enfriamiento en ese país."],
        ["¿Qué regula el ADR?", ["Los tiempos de conducción", "El transporte de mercancías peligrosas por carretera", "Los pesos por eje"], 1, "El ADR es el acuerdo europeo sobre transporte internacional de mercancías peligrosas por carretera."],
        ["Una carga de Irun a París necesita…", ["Una declaración de exportación", "CMR y documentos comerciales, sin formalidades aduaneras", "Un cuaderno TIR"], 1, "Los dos países están en el mercado único: sin formalidades aduaneras, pero se aplica el CMR."]
      ] },

    { b: 4, t: "La cuenta del viaje", lead: "Un buen viaje de grupaje va lleno, es legal y es rentable. Los números te dicen qué ofertas aceptar.",
      sec: [
        ["Estructura de costes de un camión", "<ul><li><strong>Costes fijos</strong> (anuales): amortización o renting del vehículo, seguros, impuestos, salario del conductor, gastos generales.</li><li><strong>Costes variables</strong> (por km): combustible (a menudo el 30–35 % del total), neumáticos, mantenimiento, peajes.</li><li>Se suelen expresar en <strong>€ por km</strong>. Aquí usamos 1,30 €/km para un vehículo articulado.</li></ul>"],
        ["Ingresos y margen", "<p><strong>Ingresos</strong> = porte de todas las partidas a bordo. <strong>Coste del viaje</strong> = km hasta la parada más lejana × €/km, más un coste por cada parada extra (35 € aquí). <strong>Margen</strong> = ingresos − coste. El <strong>ingreso por km</strong> ayuda a comparar viajes.</p>"],
        ["Kilómetros en vacío", "<p>Un camión que vuelve vacío duplica su coste por kilómetro cobrado. En grupaje, tráfico busca <strong>cargas de retorno</strong> o planifica viajes triangulares. Las bolsas de cargas ayudan a cubrir esos huecos.</p>"]
      ],
      ex: ["¿Merece la pena el viaje?", ["800 km a 1,30 €/km = 1.040 €. Dos paradas extra × 35 € = 70 €. Coste: 1.110 €.", "Ingresos de seis partidas: 1.900 €.", "Margen: 790 €, el 41,6 % de los ingresos.", "Ingreso por km: 1.900 / 800 = 2,38 €/km."]],
      wid: null, erp: ["a7"],
      quiz: [
        ["Viaje de 800 km a 1,30 €/km y 2 paradas extra a 35 €. Ingresos 1.900 €. ¿Margen?", ["41,6 %", "45,3 %", "58,4 %"], 0, "Coste = 1.040 + 70 = 1.110 €. Margen = 790 €, el 41,6 % de los ingresos."],
        ["¿Cuál suele ser el mayor coste variable de un camión?", ["Los neumáticos", "El combustible", "Los peajes"], 1, "El combustible suele rondar un tercio del coste total."],
        ["Una oferta trae 4,8 t de bobinas de acero en solo 1 LDM. ¿Cuál es el riesgo principal?", ["Quedarse sin suelo", "Los pesos por eje y la carga útil", "Un peso volumétrico mayor"], 1, "La carga densa ocupa poco suelo pero mucha carga útil, y mal colocada puede sobrecargar un eje."]
      ] },

    { b: 4, t: "Facturación y finanzas", lead: "La operación termina cuando el cliente paga. Facturar bien, con el IVA y las condiciones correctas, también es trabajo de tráfico.",
      sec: [
        ["Facturas de venta y de proveedor", "<p>Play Haulier emite una <strong>factura de venta</strong> a quien paga el porte. Si subcontrata parte del viaje, recibe una <strong>factura de proveedor</strong> del subcontratista. Cada línea de la factura sale de la cotización: porte, recargo de gasóleo y extras pactados de antemano.</p>"],
        ["Quién paga: Incoterms y portes", "<p>El Incoterm del contrato de compraventa indica quién paga el transporte principal. Con <strong>EXW o FCA</strong> suele pagar el comprador, así que la factura va al destinatario (porte debido). Con <strong>CPT, CIP, DAP, DPU o DDP</strong> paga el vendedor (porte pagado).</p>"],
        ["IVA en el transporte por carretera en la UE", "<ul><li>En servicios entre empresas (B2B), el lugar de prestación es donde está establecido el <strong>cliente</strong> (art. 44, Directiva 2006/112/CE).</li><li>Cliente del mismo país que el transportista: factura con <strong>IVA local</strong> (21 % en España, 20 % en Francia, 22 % en Italia).</li><li>Cliente de otro país de la UE: factura <strong>sin IVA</strong>, con la mención <em>inversión del sujeto pasivo</em> y los dos NIF-IVA. El cliente liquida el IVA.</li></ul>"],
        ["Plazos de pago e indicadores", "<p>La Directiva de morosidad (2011/7/UE) fija 30 días por defecto entre empresas, y hasta 60 días si se pacta expresamente. Revisa la norma nacional del transporte. Indicadores útiles: margen por viaje, ingreso por km, <strong>DSO</strong> (periodo medio de cobro) y porcentaje de viajes con incidencias.</p>"]
      ],
      ex: ["Factura a un destinatario francés", ["Porte 119,60 € + gasóleo 12 % = 133,95 €.", "Incoterm FCA Irun: el comprador francés paga el porte.", "Cliente empresa de otro país de la UE: sin IVA español, con mención de inversión del sujeto pasivo.", "Total factura: 133,95 €, vencimiento a 30 días."]],
      wid: null, erp: ["a6", "a7"],
      quiz: [
        ["Un transportista español factura a un cargador español un viaje Irun → París. ¿IVA?", ["Sin IVA, inversión del sujeto pasivo", "IVA español, 21 %", "IVA francés, 20 %"], 1, "B2B: el lugar de prestación es el país del cliente. Cliente en España → IVA español."],
        ["El mismo viaje se factura al destinatario francés (FCA Irun). ¿IVA?", ["Sin IVA, inversión del sujeto pasivo", "IVA español, 21 %", "IVA francés repercutido por el transportista español"], 0, "Cliente establecido en otro país de la UE: factura sin IVA con mención de inversión del sujeto pasivo."],
        ["Con EXW o FCA, ¿quién suele pagar el transporte principal?", ["El vendedor", "El comprador", "El transportista"], 1, "Con EXW y FCA el comprador organiza y paga el transporte principal."]
      ] }
  ],

  lab: { title: "Explorador de peso tasable", hint: "Cambia la partida y observa qué medida fija el precio." },
  fit: { title: "¿Cabe?", hint: "Elige equipo y palés. La calculadora comprueba posiciones de suelo, altura para remontar y carga útil.", fits: "Máximo: {n} palés", reason: "{p} posiciones de suelo × {l} altura(s). La carga útil permite {w}.", layers: "alturas" },
  hrs: { title: "Planificador de tiempos de conducción", hint: "La distancia y la velocidad dan el tiempo de conducción. Pausas y descansos diarios se añaden según el Reglamento 561/2006.", km: "Distancia km", speed: "Velocidad media km/h", total: "Tiempo total de viaje", arrive: "Llegada" },

  calc: {
    eyebrow: "Calculadora Haulier", title: "Solicita una cotización de transporte por carretera",
    lead: "Cotiza una partida como grupaje (LTL) y como camión completo (FTL). La cotización indica la fecha de carga solicitada, el tiempo de tránsito y la ETA, para que el cliente pueda planificar.",
    customer: "Cliente", from: "Origen", to: "Destino", loadDate: "Fecha de carga solicitada", goods: "Mercancía",
    ltl: "Grupaje (LTL)", ftl: "Camión completo (FTL)", rec: "Recomendado", cheaper: "{m} es {d} € más barato para esta partida.",
    netFreight: "Porte neto", fuel: "Recargo gasóleo", total: "Total antes de IVA", perKg: "€ por kg",
    chg: "Peso tasable", band: "Tramo", rate: "Tarifa", tt: "Tiempo de tránsito", eta: "ETA", validity: "Válida hasta",
    quote: "Cotización", issue: "Fecha de emisión", ref: "Referencia", dateWarn: "La fecha de carga solicitada es anterior a la fecha de emisión. Elige una fecha posterior.",
    letter: "Carta de cotización", conditions: "Transporte sujeto al Convenio CMR y a las condiciones generales de Play Haulier. Precios sin IVA. Peso tasable: el mayor entre peso bruto, m³ × {v} kg y LDM × {l} kg. El tiempo de espera por encima de 2 horas y los servicios adicionales se facturan aparte.",
    addSim: "Cargarla en el simulador", added: "Añadida al simulador."
  },

  sim: {
    eyebrow: "Carga y viaje", title: "Planifica, carga y ejecuta el viaje",
    free: "Práctica libre", freeHint: "Carga, reordena y calcula el viaje. Abre Misiones para ejercicios puntuados.",
    tabs: { plan: "Plano de carga", trip: "Viaje y ETA", money: "Cuenta del viaje", invoices: "Facturas", docs: "Datos CMR" },
    h1: "Partidas a bordo", h1hint: "El orden de la tabla es el orden de carga: la primera fila va contra el frontal y la última junto a las puertas. Arrastra las filas o usa ▲▼.",
    thClient: "Cliente / destino", thPal: "Palés", thGross: "Bruto kg", thChg: "Tasable kg", thRule: "Manda", thPrice: "Porte €",
    fCli: "Cliente", fDest: "Destino", fType: "Tipo de palé", fN: "Nº palés", fH: "Altura m", fKg: "kg por palé", fStack: "Remontable", fGoods: "Mercancía", fAdd: "Añadir partida", newCli: "Nueva partida",
    eur: "Europalé 1,2 × 0,8", ind: "Palé ISO 1,2 × 1,0",
    h2: "Bolsa de cargas", h2hint: "Ofertas de última hora en la misma ruta. Llenan el camión, pero también pesan sobre los ejes.", accept: "Aceptar y cargar", noOffers: "No quedan ofertas.",
    h3: "Plano de carga", h3hint: "Vista cenital y lateral. El número de cada bloque es su parada de descarga.",
    front: "FRONTAL", doors: "PUERTAS", kingpin: "PIVOTE", axles: "EJES", cg: "CDG CARGA", top: "VISTA CENITAL", side: "VISTA LATERAL", stackedTone: "Tono intenso = remontado",
    kFloor: "Suelo ocupado", kGross: "Carga útil", kGvw: "Peso total", kStops: "Paradas",
    aOver: "La carga necesita {u} m de suelo y el {e} tiene {L} m: sobran {x} m.",
    aPay: "Carga útil superada: {w} kg a bordo y el {e} admite {p} kg.",
    aBlock: "{a} ({sa}) va delante de {b} ({sb}): habría que descargarla y volver a cargar en ruta.", aMore: "Y {n} bloqueos más en el orden de descarga.",
    aAxle: "{ax} sobrecargado: {v} kg (límite {l} kg). Mueve peso hacia {dir}.", dirFront: "el frontal", dirDoors: "las puertas",
    aDrive: "El eje motor soporta solo el {p} % del peso total; en tráfico internacional se exige al menos el 25 %.",
    aGvw: "El peso total de {v} kg supera el límite de {l} kg.",
    aStack: "{c}: los palés de {h} m no se pueden remontar en este equipo (altura interior {ih} m).", aOk: "Carga correcta: cabe, se descarga en orden y todos los ejes están dentro de límites.",
    stacked: "remontado", noStack: "no cabe remontado", empty: "Sin partidas. Añade una abajo o acepta una oferta de la bolsa de cargas.",
    h4: "Pesos por eje", h4hint: "Modelo didáctico simplificado. La carga se reparte entre los dos apoyos según su centro de gravedad.",
    steer: "Eje delantero", drive: "Eje motor", grp: "Grupo de ejes del semirremolque", rigidFront: "Eje delantero", rigidRear: "Eje trasero (motor)", gvw: "Peso total del vehículo",
    h5: "Cuenta del viaje", revStop: "Portes {s}", rev: "Ingresos del viaje", trac: "Tracción {o} → {d} ({k} km × {r} €)", stopsC: "Paradas adicionales ({n} × {c} €)", margin: "Margen del viaje", perKm: "Ingreso por km",
    hParams: "Ajustes de tarificación", pVol: "kg por m³", pLdm: "kg por LDM", pKm: "Coste €/km", pFuel: "Recargo gasóleo %", pGvw: "MMA del conjunto",
    ratesSum: "Editar ruta y tarifas", ratesHint: "Adapta paradas, distancias (km desde el origen) y tarifas en €/100 kg por tramo de peso a tu mercado. Las paradas deben ir en orden de ruta.", rStop: "Parada",
    trip: { title: "Planificador del viaje", hint: "La salida, la velocidad media y las paradas dan la ETA de cada entrega. Pausas y descansos según el Reglamento 561/2006.", dep: "Salida", speed: "Velocidad media km/h", load: "Carga", drive: "Conducción", brk: "Pausa 45 min", rest: "Descanso diario 11 h", unload: "Descarga", arrive: "Llegada", total: "Tiempo total de viaje", drv: "Tiempo de conducción" },
    inv: { title: "Facturas de venta", hint: "Una factura por partida. Elige quién paga el porte: el tratamiento del IVA depende del país del cliente.", payer: "Pagador", sender: "Remitente (porte pagado)", consignee: "Destinatario (porte debido)", net: "Porte neto", fuel: "Recargo gasóleo", base: "Base imponible", vat: "IVA", rc: "Inversión del sujeto pasivo", total: "Total", due: "Vencimiento", terms: "Plazo de pago (días)", sum: "Total facturado", sumNet: "Neto (sin IVA)", sumVat: "IVA repercutido", rcNote: "Sin IVA: inversión del sujeto pasivo, art. 196 Directiva 2006/112/CE.", no: "Factura" },
    hSheet: "Hoja de datos CMR y ERP", hSheetHint: "Todo lo necesario para las casillas del CMR y para los módulos Land y Documents de Click & Cargo.",
    reset: "Reiniciar carga",
    basis: { peso: "Peso", vol: "Volumen", ldm: "Metros" }
  },
  fleet: {
    tautliner: ["Tautliner 13,6 m", "Semirremolque de lona, carga lateral y trasera. El vehículo estándar de grupaje."],
    mega: ["Megatráiler 13,6 m", "3,0 m de altura interior para mercancía ligera y voluminosa que se puede remontar."],
    cont40: ["Contenedor 40' high cube", "Contenedor sobre chasis: más estrecho y corto que un semirremolque. Para importación y exportación vía puerto."],
    rigid: ["Camión rígido 18 t", "Camión de dos ejes para recogidas y distribución urbana."]
  },
  goods: [
    ["Vino embotellado, cajas sobre palé", "Cajas"], ["Recambios en cajas de cartón", "Cajas"], ["Conservas, cajas", "Cajas"],
    ["Papel de impresión, resmas retractiladas", "Palés"], ["Muebles tapizados, embalados", "Bultos"], ["Componentes electrónicos, cajas", "Cajas"],
    ["Electrodomésticos en caja", "Cajas"], ["Bobinas de acero sobre patines", "Bobinas"], ["Confección textil, prendas en cajas", "Cajas"]
  ],
  sheet: { title: "PVL CARGOFLOW · HOJA DE DATOS CMR / ERP", carrier: "Transportista", route: "Ruta", veh: "Vehículo", sender: "Remitente", consignee: "Destinatario", taking: "Lugar de toma de carga", delivery: "Lugar de entrega", marks: "Bultos", nature: "Naturaleza de la mercancía", gross: "Peso bruto", volume: "Volumen", chg: "Peso tasable", freight: "Portes", pos: "Posición en el semirremolque", eta: "ETA", total: "Totales", axles: "Ejes" },

  mis: {
    eyebrow: "Misiones", title: "Misiones puntuadas",
    lead: "Cada misión reinicia la carga, pone en marcha un cronómetro y termina con un informe para tu formador. Las misiones con calculadora se responden con números.",
    start: "Empezar misión", restart: "Reiniciar", finish: "Terminar y ver informe", quit: "Salir de la misión", best: "Mejor: {s} pts", noBest: "Aún sin jugar",
    points: "puntos", lvl: { 1: "Básico", 2: "Intermedio", 3: "Avanzado" },
    ask: "Tu respuesta", check: "Comprobar", ok: "Correcto.", no: "Todavía no. Revisa el cálculo.",
    report: "Informe de la misión", reportHint: "Copia este informe y envíaselo a tu formador.",
    rName: "Alumno/a", rTeam: "Equipo / PIN", rRoute: "Ruta", rMission: "Misión", rScore: "Puntuación", rTime: "Tiempo", rDate: "Fecha", rDone: "conseguido", rNot: "pendiente",
    list: {
      order: { t: "Descargar sin remover", d: "El camión se cargó con prisas. Reordena las partidas para que cada parada se descargue sin mover las demás.", o: { blocked: "Sin bloqueos en el orden de descarga" } },
      axle: { t: "Salva el eje motor", d: "El eje motor está por encima de su límite. Corrige el orden de carga y deja todos los ejes dentro de la ley.", o: { blocked: "Sin bloqueos en el orden de descarga", axles: "Todos los ejes en límite y eje motor ≥ 25 %" } },
      price: { t: "Control de tarificación", d: "Antes de cargar, tráfico necesita el peso tasable de tres partidas. Calcúlalo tú.", o: { q0: "Partida A correcta", q1: "Partida B correcta", q2: "Partida C correcta" } },
      fit: { t: "¿Contenedor o semirremolque?", d: "Un cargador quiere enviar palés ISO de 1,2 × 1,0 × 1,65 m, 450 kg cada uno, no remontables. ¿Cuántos caben en cada unidad?", o: { q0: "Contenedor 40' high cube", q1: "Tautliner 13,6 m", q2: "Europalés de 1,2 m y 300 kg, remontables, en un megatráiler" } },
      fill: { t: "Lleno y legal", d: "Usa la bolsa de cargas para llenar el semirremolque. Tiene que caber, descargarse en orden y cumplir en ejes.", o: { offer: "Aceptar al menos una oferta", fill: "Ocupar al menos 12,4 m de suelo", blocked: "Sin bloqueos en el orden de descarga", axles: "Todos los ejes dentro de límites" } },
      eta: { t: "Promete una ETA real", d: "El cliente de la última parada pregunta cuándo llegará la mercancía. Usa las reglas: 70 km/h, 1 h de carga, 45 min por entrega, pausa de 45 min tras 4,5 h de conducción, descanso de 11 h tras 9 h de conducción.", o: { q0: "Horas desde la salida hasta la llegada a la última parada", q1: "Horas de conducción en total" } },
      invoice: { t: "Factúralo bien", d: "Factura la partida A (primera fila de la carga de ejemplo). Recargo de gasóleo 12 %. Primero paga el remitente del país de origen; después, el destinatario.", o: { q0: "Total factura pagada por el remitente (€)", q1: "Total factura pagada por el destinatario (€)" } },
      margin: { t: "El mejor viaje de la semana", d: "Tu jefe de tráfico quiere al menos un 40 % de margen en este viaje, con una carga legal.", o: { margin: "Margen del viaje ≥ 40 %", fits: "Todo cabe y la carga útil es legal", blocked: "Sin bloqueos en el orden de descarga", axles: "Todos los ejes dentro de límites" } }
    },
    qLabels: { A: "Partida A", B: "Partida B", C: "Partida C" }
  },

  erp: {
    eyebrow: "Cuaderno Click & Cargo", title: "Hazlo otra vez en el ERP",
    lead: "En CargoFlow el alumnado piensa y calcula. En Click & Cargo un transitario registra la operación. Estas actividades llevan el mismo viaje al ERP, módulo a módulo, con la hoja de datos del simulador.",
    note: "CargoFlow no se conecta a Click & Cargo. Cada actividad indica qué módulo del ERP usar, qué datos traer de CargoFlow y qué entregar. Los nombres de módulos siguen el Glosario y guía del ERP de PVL; las pantallas pueden variar entre versiones.",
    module: "Módulo ERP", unit: "Unidad", steps: "Pasos", data: "Datos de CargoFlow", deliver: "Entregable", copyData: "Copiar datos",
    acts: {
      a1: { m: "Commercial", t: "Crea la oferta comercial", s: ["Abre una oferta comercial nueva, modo Road, flujo Export.", "Introduce el cliente y la ruta de la cotización.", "Añade la línea de porte con el peso tasable y la tarifa de su tramo.", "Añade el recargo de gasóleo como línea porcentual.", "Guarda la oferta en estado Draft y envíala al cliente por correo."], d: "PDF de la oferta enviado desde el correo del equipo.", k: "quote" },
      a2: { m: "Master Tables", t: "Da de alta clientes y el transportista subcontratado", s: ["Comprueba que remitente y destinatario existen como clientes; créalos si hace falta con dirección y NIF-IVA.", "Crea el transportista subcontratado como proveedor.", "Registra la tarifa de carretera (precio por 100 kg por tramo) si tu delegación usa tablas de tarifas."], d: "Captura de los registros de cliente y proveedor.", k: "parties" },
      a3: { m: "Land", t: "Abre el expediente de carretera desde la oferta", s: ["Crea el expediente desde la oferta aceptada (Create from Offer).", "En Goods Summarized, introduce bultos, peso bruto, volumen y metros lineales.", "Asigna el equipo elegido en CargoFlow (tautliner, mega, contenedor o rígido).", "Vincula el expediente al grupo de partidas que viajan en el mismo camión."], d: "Número de expediente y resumen de mercancía.", k: "goods" },
      a4: { m: "Documents", t: "Emite el CMR / eCMR", s: ["Desde el expediente, genera la carta de porte.", "Revisa las casillas: remitente, destinatario, lugares y fechas de carga y entrega, bultos, naturaleza de la mercancía, peso bruto, volumen, transportista.", "Añade los documentos anexos (factura comercial, packing list, albarán).", "Previsualiza el PDF y envíalo al conductor y al destinatario."], d: "PDF del CMR o eCMR de cada partida.", k: "cmr" },
      a5: { m: "Land · Trip data", t: "Registra el viaje: vehículo, conductor y ETA", s: ["Cambia los datos del viaje: matrículas de tractora y semirremolque, nombre del conductor.", "Introduce la ETD y la ETA de cada parada calculadas con el planificador de CargoFlow.", "Envía un pre-aviso a cada destinatario con la ETA."], d: "Correos de pre-aviso con ETA.", k: "trip" },
      a6: { m: "Invoicing", t: "Emite facturas de venta y de proveedor", s: ["Crea una factura de venta por partida desde la valoración del expediente.", "Elige el cliente que paga (remitente o destinatario) y aplica el tratamiento de IVA de CargoFlow.", "Registra la factura de proveedor del transportista subcontratado por el coste de tracción.", "Comprueba los vencimientos con el plazo de pago."], d: "Facturas de venta y factura de proveedor.", k: "invoices" },
      a7: { m: "Accounting · Valuation", t: "Comprueba el margen del viaje", s: ["Abre la valoración del grupo de expedientes.", "Compara ingresos y costes con la cuenta del viaje de CargoFlow.", "Explica cualquier diferencia (extras no facturados, esperas, abonos)."], d: "Informe breve de margen (media página).", k: "money" },
      a8: { m: "BOMB · Quality", t: "Gestiona una incidencia", s: ["Tu formador asigna una incidencia de la baraja de abajo, o BOMB genera una.", "Regístrala en Quality con fecha, tipo y descripción.", "Decide la acción y los documentos necesarios (reservas en el CMR, fotos, carta de reclamación).", "Informa al cliente por correo y cierra la incidencia con la solución."], d: "Registro de la incidencia y correo al cliente.", k: "incident" }
    },
    deckTitle: "Baraja de incidencias", deckLead: "Situaciones reales de una operación de grupaje por carretera. Úsalas con la actividad 8 o para debatir en clase.",
    deck: [
      ["Palé dañado en la entrega", "El destinatario de la parada 2 encuentra una caja aplastada. ¿Qué se anota en el CMR y quién reclama a quién?"],
      ["Entrega rechazada", "El destinatario rechaza la mercancía: había pedido otra cosa. ¿Quién decide qué hacer con ella y quién paga la devolución?"],
      ["Tiempo de espera", "El camión espera 3,5 horas para descargar en un almacén. La cotización incluía 2 horas de franquicia. ¿Qué se puede facturar?"],
      ["ETA incumplida", "El tráfico en la frontera retrasa el camión 4 horas. El conductor no llega a la última parada antes de agotar la conducción diaria. ¿Qué le dices al cliente?"],
      ["Mercancía peligrosa no declarada", "Al cargar, el almacén ve etiquetas ADR en una caja declarada como \"recambios\". ¿Qué haces?"],
      ["Sobrepeso en báscula", "La policía pesa el camión: el eje motor está a 12,1 t. ¿Quién es responsable y cómo se corrige en el momento?"]
    ]
  },

  trainer: {
    eyebrow: "Formadores", title: "Enseña transporte por carretera con PVL",
    lead: "CargoFlow sirve para cualquier centro: elige una ruta o crea la tuya, enseña con la Academia, practica en el simulador, evalúa con las misiones y cierra el ciclo en Click & Cargo.",
    outcomes: "Resultados de aprendizaje", out: [
      "Explicar la diferencia entre carga completa, carga parcial y grupaje, y cómo se cobra el grupaje.",
      "Calcular el peso bruto, volumétrico y por metro lineal y determinar el peso tasable.",
      "Elegir el equipo adecuado y comprobar posiciones de suelo, altura para remontar y carga útil.",
      "Tarificar una partida con tramos, porte mínimo y recargo de gasóleo, y comparar grupaje con carga completa.",
      "Planificar una secuencia de carga que respete el orden de descarga, los pesos legales por eje y la sujeción.",
      "Planificar un viaje dentro de los tiempos de conducción y comprometer una ETA realista.",
      "Aplicar el Convenio CMR: carta de porte, reservas y responsabilidad del transportista.",
      "Emitir facturas con el tratamiento de IVA correcto y evaluar el margen de un viaje.",
      "Registrar una operación de grupaje por carretera en un ERP, de la oferta a la factura."],
    plans: "Planificación de sesiones", plan90: "Una sesión · 90 minutos", planTerm: "Un trimestre · 8 sesiones de 2 horas",
    p90: [["0–15", "Unidades 1–3 por parejas. Usad el explorador de peso tasable."], ["15–30", "Calculadora Haulier: cada pareja cotiza una partida en grupaje y en completo."], ["30–50", "Misiones: Descargar sin remover y Salva el eje motor."], ["50–75", "Misiones: Control de tarificación y Lleno y legal."], ["75–90", "Puesta en común con los informes de misión."]],
    pTerm: [["1", "Unidades 1–2. Calculadora: primeras cotizaciones."], ["2", "Unidades 3–4. Misión ¿Contenedor o semirremolque? Actividad Click & Cargo 1 (oferta)."], ["3", "Unidad 5. Simulador: plano de carga y ejes. Misiones Descargar sin remover y Salva el eje motor."], ["4", "Unidad 6. Hoja de datos CMR. Actividades Click & Cargo 2–4 (clientes, expediente, CMR)."], ["5", "Unidades 7–8. Planificador del viaje. Misión Promete una ETA real. Actividad Click & Cargo 5."], ["6", "Unidad 9. Misiones Lleno y legal y El mejor viaje de la semana."], ["7", "Unidad 10, con el equipo de Gestión Financiera. Misión Factúralo bien. Actividades Click & Cargo 6–7."], ["8", "Baraja de incidencias y actividad 8. Evaluación final con la rúbrica."]],
    rubric: "Rúbrica de evaluación", rubricHead: ["Criterio", "En desarrollo", "Competente", "Excelente"],
    rub: [
      ["Tarificación", "Usa solo el peso bruto", "Aplica el peso tasable y el tramo correcto", "Compara grupaje y completo y justifica la elección"],
      ["Carga", "Cabe pero bloquea entregas", "Orden correcto y ejes legales", "Además optimiza ocupación y margen"],
      ["Planificación del viaje", "La ETA ignora los tiempos de conducción", "La ETA respeta pausas y descansos", "Plantea alternativas cuando una ETA no se puede cumplir"],
      ["Documentos", "CMR incompleto", "CMR completo y coherente con el expediente", "Gestiona reservas y reclamaciones correctamente"],
      ["Finanzas", "IVA mal aplicado", "Facturas y vencimientos correctos", "Explica las desviaciones de margen con datos"]],
    adapt: "Adáptalo a tu centro", adaptList: [
      "En <em>Carga y viaje</em>, abre <strong>Editar ruta y tarifas</strong> para cambiar paradas, kilómetros y tarifas de tu mercado.",
      "Con los botones de abajo puedes exportar la ruta actual en JSON, compartirla con otros formadores o importar una.",
      "Para dejar una ruta fija para todos, añádela en <code>assets/data.js</code> del repositorio.",
      "El alumnado escribe su nombre y equipo/PIN arriba; aparece en cada informe de misión."],
    share: "Compartir una ruta", exportBtn: "Copiar ruta en JSON", importBtn: "Importar ruta", importHint: "Pega una ruta exportada desde CargoFlow o elige un archivo .json.", importOk: "Ruta importada y seleccionada.", importErr: "Ese JSON no es una ruta válida de CargoFlow: {e}",
    model: "Supuestos del modelo", modelList: [
      "LDM de tarificación = superficie del palé ÷ 2,4 m. El suelo físico ocupado depende del equipo (posiciones por tipo de palé).",
      "Remontado: dos alturas cuando 2 × altura del palé ≤ altura interior del equipo.",
      "Pesos por eje: viga con dos apoyos. En semirremolques el 80 % de la carga del pivote va al eje motor. Las taras son valores típicos.",
      "Coste del viaje = km hasta la parada más lejana × €/km + 35 € por parada extra. Sin retorno en vacío, peajes ni esperas.",
      "Planificador: velocidad media constante, 1 h de carga, 45 min por entrega, pausa de 45 min cada 4,5 h de conducción, descanso de 11 h tras 9 h de conducción."],
    glossT: "Glosario", gloss: [
      ["Groupage / LTL", "Grupaje / carga fraccionada"], ["FTL (full truck load)", "Carga completa"], ["Part load", "Carga parcial"], ["Chargeable weight", "Peso tasable"],
      ["Volumetric weight", "Peso volumétrico"], ["Loading metre (LDM)", "Metro lineal"], ["Stackable", "Remontable"], ["Curtainsider / tautliner", "Lona / tautliner"],
      ["Kingpin", "Pivote / quinta rueda"], ["Axle group", "Grupo de ejes"], ["Drive axle", "Eje motor"], ["Fuel surcharge", "Recargo por gasóleo"],
      ["Load board", "Bolsa de cargas"], ["Consignment note (CMR)", "Carta de porte (CMR)"], ["Reservation", "Reserva"], ["Cabotage", "Cabotaje"],
      ["Daily rest", "Descanso diario"], ["Reverse charge", "Inversión del sujeto pasivo"], ["Freight prepaid / collect", "Porte pagado / debido"], ["Proof of delivery (POD)", "Prueba de entrega"]]
  },

  footer: "PVL CargoFlow · módulo Haulier de Port Virtual Lab. Play Haulier es una empresa simulada que solo existe en la comunidad portuaria virtual de PVL. Tarifas, distancias, taras y clientes son datos de ejemplo para el aula; las cifras legales siguen la normativa de la UE vigente en 2026 y deben contrastarse con la ley nacional antes de un uso real.",
  legal: "© Escola Europea – Intermodal Transport. Port Virtual Lab® es una marca de The Escola Europea de Short Sea Shipping AEIE. Licencia CC BY-NC-ND 4.0."
};
