// Elenco del mundo «taquería» (el puesto se llama Tacos Nene). Las llaves son las mismas que el campo `quien` de episodio.json.
// tipo 'humano' se construye con makeHuman(spec) (parámetros en CLAUDE.md) y tipo 'claude' con makeClaude() (opcional:
// sale solo en algunos episodios). Todos son personajes de bloques como la familia de la casa; solo Chago se basa en una
// persona real (el taquero), los demás son inventados. Cada cliente se distingue por su cara y su silueta, no solo por la ropa.
// atuendos: variantes que un episodio activa en episodio.json → "atuendos": { "chago": ["jersey", "sol"] }.
export const ELENCO = {
  // ---------- elenco fijo ----------
  // Chago, el taquero: complexión media y firme, piel clara, cabello castaño oscuro rapado a los lados, cara rasurada, aretes,
  // playera negra, cadena dorada, jeans oscuros y botas color miel. Variantes: jersey verde de futbol (sin escudo ni marca), camisa de futbol a rayas azul marino y blanco (rayas), lentes de sol
  // y paquete de tortillas.
  chago: { tipo: 'humano', reposo: 'sueltos', casco: false, peinado: 'rapado', aretes: 0xdcdce4,
    skin: 0xe8c09c, skinHex: '#e8c09c', nose: 0xd9ad86, shirt: '#232327', pants: 0x2a3550, shoe: 0xc98a3c, suela: 0x3b2a1a, botas: true, belt: 0x22170f, hair: 0x3a2417,
    cadena: 0xe4b53e, legX: 0.14, legW: 0.21, torsoW: 0.6, torsoD: 0.37, browHex: '#3a2417', browThick: 10, ojos: 0.94, sonrisa: 0.12, parpadeo: 0.9,
    atuendos: {
      jersey: { shirt: '#1d8a4e', cuelloV: [0xd22f2f, 0xffffff], cuff: 0xd22f2f, cadena: null },
      rayas: { shirt: '#f4f4f0', estampado: { tipo: 'rayas', color: '#1b2f4e', rayas: 3, ancho: 0.5 }, cuello: 0x1b2f4e, cuff: 0x1b2f4e, cadena: null },   // camisa de futbol a rayas azul marino y blanco, sin escudo ni marca
      sol: { lentes: 'sol' },
      tortillas: { tortillas: -1 },   // paquete de tortillas en la mano izquierda (R.tortillas; la coreografía lo muestra u oculta)
    } },
  // Brayan, el ayudante: joven (~20 años), larguirucho y un poco encorvado, cuello largo, cara angosta, ojos grandes y boca ancha (muy
  // expresivo), despeinado; playera de color, mezclilla, tenis y mandil. Audífonos opcionales (atuendo «audifonos»).
  brayan: { tipo: 'humano', reposo: 'sueltos', casco: false, peinado: 'despeinado', encorvado: 0.11, cuelloLargo: 0.06, cabezaForma: [0.9, 1.07, 0.95],
    ojos: 1.16, cejaAlta: 5, bocaAncha: 1.18, sonrisa: 0.45, nariz: 'chica',
    skin: 0xd3a27a, skinHex: '#d3a27a', nose: 0xc28f68, shirt: '#2a9d8f', pants: 0x3d5f8f, shoe: 0xf2f2ee, belt: 0x3d5f8f, hair: 0x1a1412, mandil: 0xefe9dc,
    legX: 0.11, legW: 0.17, torsoW: 0.48, torsoD: 0.29, piernas: 1.06, browHex: '#1a1412', browThick: 9, parpadeo: 2.1,
    atuendos: { audifonos: { audifonos: { color: 0x2b2b33, acolchado: 0x55555f } } } },

  // ---------- clientes ----------
  // Trailero: el más alto y ancho, cabeza ancha y cuadrada, mandíbula fuerte, cejas gruesas, bigote grande, nariz ancha, cuello corto.
  trailero: { tipo: 'humano', reposo: 'cintura', casco: false, peinado: 'corto', escala: 1.12, cabezaForma: [1.16, 0.98, 1.05], redondez: 0.05, mandibula: 0.7,
    cuelloLargo: -0.05, browThick: 15, cejaLargo: 1.12, ojos: 0.88, nariz: 'ancha', bigote: 'grueso', barbaHex: '#2a1c14', arrugas: 'frente', brazoGrueso: 1.2,
    gorra: { color: 0x24406e, visera: 0x1b2f52 },
    skin: 0xb57a52, skinHex: '#b57a52', nose: 0xa8684a, shirt: '#b8322f', estampado: { tipo: 'cuadros', colores: ['#1e1e1e', '#f0d9b5'] },
    pants: 0x45597a, shoe: 0x4a3020, botas: true, belt: 0x3a2618, hair: 0x2a1c14,
    legX: 0.16, legW: 0.24, torsoW: 0.76, torsoD: 0.48, belly: true, browHex: '#2a1c14', sonrisa: 0.3, parpadeo: 1.3,
    atuendos: { celular: { celular: -1 } } },   // «celular»: con el celular en la mano izquierda (la derecha queda libre para comer)
  // Oficinista con prisa: delgado y alto, piernas largas, hombros estrechos; cabeza angosta y alta, ojos chicos y juntos,
  // cejas finas levantadas (estrés), ojeras; camisa formal, corbata, gafete, reloj y celular.
  oficinista: { tipo: 'humano', reposo: 'sueltos', casco: false, peinado: 'corto', escala: 1.04, piernas: 1.14, cuelloLargo: 0.04, cabezaForma: [0.84, 1.14, 0.92], redondez: 0.08,
    ojos: 0.8, ojosSep: -2, nariz: 'chica', browThick: 6, cejaLargo: 0.85, cejaAlta: 9, cejaTilt: 0.2, ojeras: true, bocaAncha: 0.78, sonrisa: -0.05, encorvado: -0.03,
    mangaLarga: true, cuello: 0xeef3f9, corbata: 0x9b1d2a, gafete: 0x2f6db5, reloj: 0xc0c4c8, celular: 1,
    skin: 0xe2b48e, skinHex: '#e2b48e', nose: 0xd1a07a, shirt: '#dfe9f5', pants: 0x2c303b, shoe: 0x141414, belt: 0x141414, hair: 0x2b1d14,
    legX: 0.1, legW: 0.17, torsoW: 0.46, torsoD: 0.29, browHex: '#2b1d14', parpadeo: 0.4 },
  // Albañil: bajo y fornido, brazos gruesos; cara cuadrada con mandíbula, barba de días, ojos entrecerrados por el sol (patas
  // de gallo) y sonrisa amplia; ropa con polvo de cemento, gorra al revés y botas. Atuendo «casco»: casco de obra.
  albanil: { tipo: 'humano', reposo: 'sueltos', casco: false, peinado: 'corto', escala: 0.93, piernas: 0.88, brazoGrueso: 1.32,
    cabezaForma: [1.08, 0.94, 1.0], redondez: 0.04, mandibula: 0.67, barbaDias: true, barbaHex: '#2a1f18', parpado: 0.6, arrugas: 'ojos',
    sonrisa: 0.85, bocaAncha: 1.3, browThick: 12, gorra: { color: 0xe36b2a, alReves: true }, polvo: true,
    skin: 0xa86b45, skinHex: '#a86b45', nose: 0x985e3a, shirt: '#7e8a99', pants: 0x6e6552, shoe: 0x6b4a2b, botas: true, belt: 0x3a2e22, hair: 0x161210,
    legX: 0.15, legW: 0.23, torsoW: 0.68, torsoD: 0.42, browHex: '#161210', parpadeo: 2.7,
    atuendos: { casco: { casco: true, hat: 0xf2c11b, gorra: null, peinado: null } } },
  // Señora: estatura media y cadera ancha; cara redonda con mejillas redondas, ojos grandes con pestañas, cejas arqueadas,
  // labios gruesos, un lunar y patas de gallo; vestido sencillo de lunares, chongo y una bolsa grande.
  senora: { tipo: 'humano', reposo: 'sueltos', casco: false, peinado: 'chongo', escala: 0.95, redondez: 0.17, cabezaForma: [1.04, 0.97, 1.0],
    ojos: 1.2, pestanas: true, cejaCurva: true, cejaAlta: 6, browThick: 7, rubor: 0.5, labios: 1.45, lunar: [180, 176], arrugas: 'ojos', sonrisa: 0.45,
    skin: 0xd4a07a, skinHex: '#d4a07a', nose: 0xc38f6a, shirt: '#9c3d6c', estampado: { tipo: 'lunares', color: '#f6e3ec', radio: 4 }, falda: { largo: 0.44 },
    pants: 0xc9956f, shoe: 0x5a2a1e, belt: 0x9c3d6c, hair: 0x2b1a12, bolsa: { lado: -1, color: 0xd8a23f },
    legX: 0.155, legW: 0.2, torsoW: 0.6, torsoD: 0.38, browHex: '#2b1a12', parpadeo: 1.1 },
  // Hijo de la señora: niño de unos 7 años, cabeza grande, ojos muy grandes, pecas y dientes de enfrente grandes; uniforme y mochila.
  hijo: { tipo: 'humano', reposo: 'sueltos', casco: false, peinado: 'hongo', escala: 0.6, cabeza: 1.36, ojos: 1.34, pupila: 1.15, cejaAlta: 4, pecas: true, dientones: true,
    rubor: 0.3, sonrisa: 0.55, nariz: 'chica',
    skin: 0xd8a47c, skinHex: '#d8a47c', nose: 0xc8926a, shirt: '#f4f4f0', cuello: 0xffffff, pants: 0x283a6b, shoe: 0x1d1d1d, belt: 0x283a6b, hair: 0x2b1b12,
    mochila: { color: 0xe2453c, detalle: 0x2f5fbf },
    legX: 0.12, legW: 0.2, torsoW: 0.56, torsoD: 0.34, browHex: '#2b1b12', browThick: 9, parpadeo: 2.9,
    atuendos: { celular: { celular: 1 } } },   // «celular»: con un celular en la mano derecha
  // Estudiante: delgada y de postura relajada; cara ovalada, ojos grandes y algo caídos (cansada), cejas rectas; sudadera con
  // capucha, cola de caballo, mochila y audífonos puestos.
  estudiante: { tipo: 'humano', reposo: 'entrelazadas', casco: false, peinado: 'coleta', monoC: 0xffd166, escala: 0.96, encorvado: 0.06,
    redondez: 0.15, cabezaForma: [0.93, 1.06, 0.95], ojos: 1.2, ojosCaidos: true, parpado: 0.35, pestanas: true, browThick: 8, cejaLargo: 0.92,
    bocaAncha: 0.82, sonrisa: 0.2, nariz: 'chica',
    mangaLarga: true, capucha: true, mochila: { color: 0x2b2b33, detalle: 0x4a4a55 }, audifonos: { color: 0xf4f4f2, acolchado: 0x2b2b33 },
    skin: 0xc79268, skinHex: '#c79268', nose: 0xb78158, shirt: '#7a5cc8', pants: 0x2e3d5c, shoe: 0xf4f4f2, belt: 0x2e3d5c, hair: 0x3a2418,
    legX: 0.11, legW: 0.17, torsoW: 0.5, torsoD: 0.31, browHex: '#3a2418', parpadeo: 0.6 },
  // Corredor: delgado y atlético, piernas largas; cara alargada, nariz larga, orejas grandes y sonrisa enérgica; ropa deportiva,
  // banda en la frente, reloj deportivo y botella de agua.
  corredor: { tipo: 'humano', reposo: 'sueltos', casco: false, peinado: 'corto', escala: 1.0, piernas: 1.12, cabezaForma: [0.88, 1.16, 0.95],
    nariz: 'larga', orejas: 1.55, sonrisa: 0.85, bocaAncha: 1.3, cejaAlta: 5, browThick: 9,
    banda: 0x2ec4e6, short: true, calcetas: 0xf4f4f2, reloj: 0x1a1a1a, relojCara: 0x5ef0a0, botella: { lado: 1 },
    skin: 0x8a5a3c, skinHex: '#8a5a3c', nose: 0x7a4e33, shirt: '#ff6b4a', pants: 0x1f2c44, shoe: 0x4fd36b, belt: 0x1f2c44, hair: 0x16120f,
    legX: 0.12, legW: 0.18, torsoW: 0.52, torsoD: 0.3, browHex: '#16120f', parpadeo: 1.7 },
  // El indeciso: bajo y redondo, cuello corto; cara muy redonda, ojos chicos tras lentes redondos, cejas siempre preocupadas,
  // boca chica, nariz de bola y cachetes; calvo con pelo a los lados. Siempre pensando.
  indeciso: { tipo: 'humano', reposo: 'entrelazadas', casco: false, peinado: 'calvo', escala: 0.92, piernas: 0.86, cuelloLargo: -0.05,
    cabezaForma: [1.12, 0.96, 1.04], redondez: 0.17, ojos: 0.72, cejaTilt: 0.3, cejaAlta: 3, browThick: 7, cejaLargo: 0.85, bocaAncha: 0.6, sonrisa: 0.15,
    rubor: 0.4, nariz: 'redonda', lentes: 'redondos', lentesC: 0x7a4a2a,
    skin: 0xe3b48f, skinHex: '#e3b48f', nose: 0xe09c86, shirt: '#7fc4a8', cuello: 0x5fae8f, pants: 0xa58d68, shoe: 0x6b4a2e, belt: 0x4a3524, hair: 0x6a6058,
    legX: 0.15, legW: 0.23, torsoW: 0.72, torsoD: 0.5, belly: true, browHex: '#5a5048', parpadeo: 2.3 },

  // ---------- repartidores (casco de moto con visera y mochila térmica, sin logotipos) ----------
  // Repartidor 1: alto y delgado; cara angulosa, nariz larga, cejas rectas y serio.
  repartidor1: { tipo: 'humano', reposo: 'sueltos', casco: 'moto', hat: 0xf4f4f2, cascoFranja: 0x16a39a, escala: 1.06, piernas: 1.1,
    cabezaForma: [0.92, 1.1, 0.96], redondez: 0.03, mandibula: 0.64, nariz: 'larga', browThick: 10, cejaLargo: 1.1, cejaTilt: -0.07, parpado: 0.2, sonrisa: 0.05,
    mochila: { tipo: 'termica', color: 0x16a39a, detalle: 0x0d6b65 }, mangaLarga: true, puno: 0x2a2f3a, peinado: 'corto',
    skin: 0xb8835a, skinHex: '#b8835a', nose: 0xa87350, shirt: '#3b4250', pants: 0x2b2f38, shoe: 0x22252b, belt: 0x22252b, hair: 0x1a1410,
    legX: 0.11, legW: 0.18, torsoW: 0.5, torsoD: 0.31, browHex: '#1a1410', parpadeo: 1.5 },
  // Repartidor 2: bajo y robusto, barba, cara ancha y ojos chicos.
  repartidor2: { tipo: 'humano', reposo: 'sueltos', casco: 'moto', hat: 0x1d1d22, cascoFranja: 0x7b4fc4, viseraC: 0x6f7a86, escala: 0.92, piernas: 0.88, cuelloLargo: -0.04,
    cabezaForma: [1.14, 0.96, 1.04], ojos: 0.74, browThick: 13, nariz: 'redonda',
    mochila: { tipo: 'termica', color: 0x7b4fc4, detalle: 0x4b2c86 }, peinado: 'corto', beard: true, beardC: 0x2a1e17, beardHex: '#2a1e17',
    skin: 0xa06a45, skinHex: '#a06a45', nose: 0x8f5d3b, shirt: '#5b6b3a', pants: 0x3a4f78, shoe: 0x2a2a2a, belt: 0x2a2a2a, hair: 0x2a1e17,
    legX: 0.15, legW: 0.23, torsoW: 0.7, torsoD: 0.46, belly: true, browHex: '#2a1e17', sonrisa: 0.5, parpadeo: 2.0 },
  // Repartidor 3 (sin voz, «opcional»: solo se construye en los episodios que lo piden en episodio.json → extras): mediano,
  // casco naranja con franja oscura, mochila térmica naranja, sudadera gris, lentes cuadrados y el celular en la mano.
  repartidor3: { tipo: 'humano', opcional: true, reposo: 'sueltos', casco: 'moto', hat: 0xe8742a, cascoFranja: 0x2b2b30, viseraC: 0x6f7a86, escala: 1.0,
    cabezaForma: [1.0, 1.02, 1.0], nariz: 'chica', lentes: 'cuadrados', lentesC: 0x1e1e22, browThick: 9, sonrisa: 0.2,
    mochila: { tipo: 'termica', color: 0xe8742a, detalle: 0x9c4a14 }, peinado: 'corto', capucha: true, mangaLarga: true, puno: 0x6c7078, celular: 1,
    skin: 0xc99670, skinHex: '#c99670', nose: 0xb8835e, shirt: '#8a8f98', pants: 0x2b2f38, shoe: 0xf2f2ee, belt: 0x2b2f38, hair: 0x1a1410,
    legX: 0.13, legW: 0.2, torsoW: 0.56, torsoD: 0.34, browHex: '#1a1410', parpadeo: 0.6 },

  // La vecina («opcional»: solo sale en los episodios donde habla): joven (~25), de la cuadra; cara ovalada, ojos grandes con
  // pestañas, cejas en arco, labios gruesos, rubor, lunar y aretes dorados; cola de caballo, blusa rosa, jeans, tenis y bolsita.
  vecina: { tipo: 'humano', opcional: true, reposo: 'cintura', casco: false, peinado: 'coleta', monoC: 0xff6f91, escala: 0.95,
    redondez: 0.14, cabezaForma: [0.96, 1.03, 0.97], ojos: 1.22, pestanas: true, cejaCurva: true, cejaAlta: 5, browThick: 7, rubor: 0.55,
    labios: 1.4, lunar: [205, 182], sonrisa: 0.5, aretes: 0xe4b53e, nariz: 'chica',
    skin: 0xc99470, skinHex: '#c99470', nose: 0xb88262, shirt: '#ff6f91', cuello: 0xffffff, pants: 0x3b5b92, shoe: 0xf4f4f2, belt: 0x6b4a2e, hair: 0x2a1610,
    bolsa: { lado: 1, color: 0xf2e6d0 },
    legX: 0.12, legW: 0.17, torsoW: 0.5, torsoD: 0.31, browHex: '#2a1610', parpadeo: 2.1 },

  // ---------- de visita (opcional) ----------
  claude: { tipo: 'claude' },
};
