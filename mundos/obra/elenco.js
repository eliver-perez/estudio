// Elenco del mundo «obra». Las llaves (jefe, emp, claude) son las mismas que el campo `quien` de episodio.json.
// tipo 'humano' se construye con makeHuman(spec) (ver parámetros en CLAUDE.md); tipo 'claude' con makeClaude().
// Para un personaje nuevo, copia una entrada humana y cambia los valores.
// reposo: la pose de los brazos cuando la coreografía no les pide nada (según su carácter; la coreografía la cambia con P.reposo).
export const ELENCO = {
  jefe: { tipo: 'humano', reposo: 'cintura', skin: 0xc08560, skinHex: '#c08560', nose: 0xb37754, shirt: '#1d2848', pants: 0x2e3445, shoe: 0x5a3d27, belt: 0x2b2118, hair: 0x17110d, hat: 0xf4f3ee,
    legX: 0.15, legW: 0.22, torsoW: 0.66, torsoD: 0.42, belly: true, cuff: 0x4fb3ff, badge: true, beard: true, beardC: 0x241b16, beardHex: '#241b16', browHex: '#17110d', browThick: 13 },
  emp: { tipo: 'humano', reposo: 'sueltos', skin: 0xd9a273, skinHex: '#d9a273', nose: 0xcb9065, shirt: '#7f8996', pants: 0x3d5a8c, shoe: 0x8a5a2b, belt: 0x3b2a1c, hair: 0x4a2e1a, hat: 0xffc21a,
    legX: 0.12, legW: 0.19, torsoW: 0.54, torsoD: 0.32, vest: true, browHex: '#3e2615', browThick: 9 },
  claude: { tipo: 'claude' },
};
