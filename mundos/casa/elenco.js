// Elenco del mundo «casa». Las llaves (papa, mama, nino, nina, alexia, claude) son las mismas que el campo `quien` de episodio.json.
// tipo 'humano' se construye con makeHuman(spec) (parámetros en CLAUDE.md), tipo 'bocina' con makeBocina(spec) y tipo 'claude' con makeClaude().
// copias: la misma bocina en otros lugares (misma voz y llave); la coreografía usa cast.alexia.en(lugar).
// Los niños usan escala (tamaño total) y cabeza (cabeza más grande en proporción); su altura de cabeza sale en R.alturaCabeza.
// reposo: la pose de los brazos cuando la coreografía no les pide nada (según su carácter; la coreografía la cambia con P.reposo).
export const ELENCO = {
  papa: { tipo: 'humano', reposo: 'sueltos', casco: false, peinado: 'corto', lentes: 'cuadrados', lentesC: 0x1a1a20,
    skin: 0xc68e62, skinHex: '#c68e62', nose: 0xb47b52, shirt: '#2f6db5', cuello: 0x25599a, pants: 0xbfa678, shoe: 0x5b3a22, belt: 0x3a2a1c, hair: 0x1e1714,
    legX: 0.14, legW: 0.21, torsoW: 0.62, torsoD: 0.4, belly: true, browHex: '#1e1714', browThick: 11, parpadeo: 0.7 },
  mama: { tipo: 'humano', reposo: 'cintura', casco: false, peinado: 'largo', pestanas: true, ojos: 1.06, cejaAlta: 7, cejaCurva: true, sonrisa: 0.6,
    skin: 0xdcaa82, skinHex: '#dcaa82', nose: 0xcc9670, shirt: '#d6336c', pants: 0x3f5f93, shoe: 0x7a2e40, belt: 0x5a3a2a, hair: 0x3a2216,
    legX: 0.12, legW: 0.19, torsoW: 0.52, torsoD: 0.31, browHex: '#3a2216', browThick: 8, parpadeo: 1.6 },
  nino: { tipo: 'humano', reposo: 'sueltos', casco: false, peinado: 'despeinado', pecas: true, escala: 0.66, cabeza: 1.28, ojos: 1.15,
    skin: 0xd29a6c, skinHex: '#d29a6c', nose: 0xc2885a, shirt: '#3dae55', pants: 0x3e6aa8, shoe: 0xf4f4f2, belt: 0x3e6aa8, hair: 0x6b3f22,
    legX: 0.12, legW: 0.2, torsoW: 0.56, torsoD: 0.34, browHex: '#5a331b', browThick: 10, parpadeo: 2.4 },
  nina: { tipo: 'humano', reposo: 'entrelazadas', casco: false, peinado: 'chongos', monoC: 0xff5fa2, pestanas: true, escala: 0.56, cabeza: 1.34,
    ojos: 1.4, ojosRedondos: true, cejaAlta: 5, cejaCurva: true, bocaAncha: 1.3, rubor: 0.5, sonrisa: 0.8,
    skin: 0xdcab84, skinHex: '#dcab84', nose: 0xcd9874, shirt: '#b89be6', pants: 0xf59ac0, shoe: 0xec5b97, belt: 0xf59ac0, hair: 0x4a2a18,
    legX: 0.11, legW: 0.18, torsoW: 0.52, torsoD: 0.32, browHex: '#4a2a18', browThick: 8, parpadeo: 0.2 },
  alexia: { tipo: 'bocina', copias: ['dormitorio'] },   // la misma Alexia tiene otra bocina igual en el buró del dormitorio
  claude: { tipo: 'claude' },
};
