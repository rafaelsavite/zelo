'use strict';
// A memória do Zelo: o que a pessoa (ou o Claude dela) pediu para não esquecer.
// Um arquivo por lembrança: vários Claudes podem gravar ao mesmo tempo sem um apagar o do outro,
// e a pessoa consegue abrir, corrigir ou apagar qualquer uma na mão.
const fs = require('fs'),
  path = require('path');
const { randomBytes } = require('crypto');

const ID = /^\d{13}-[0-9a-f]{8}$/; // também impede que um id vire caminho para outra pasta
const MAX_TEXTO = 2000;
const normal = (s) =>
  String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
const palavras = (s) => [...new Set(normal(s).match(/[\p{L}\p{N}]+/gu) || [])];

class Memoria {
  constructor(pasta) {
    this.pasta = pasta;
  }
  // Todas, da mais nova para a mais velha. Arquivo estragado é ignorado, não derruba o resto.
  todas() {
    let nomes = [];
    try {
      nomes = fs.readdirSync(this.pasta);
    } catch {}
    return nomes
      .filter((n) => n.endsWith('.json') && ID.test(n.slice(0, -5)))
      .sort()
      .reverse()
      .flatMap((n) => {
        try {
          const m = JSON.parse(fs.readFileSync(path.join(this.pasta, n), 'utf8').replace(/^\uFEFF/, ''));
          return typeof m?.texto === 'string'
            ? [{ id: n.slice(0, -5), texto: m.texto, projeto: String(m.projeto || ''), criada: String(m.criada || '') }]
            : [];
        } catch {
          return [];
        }
      });
  }
  guardar(texto, projeto = '', agora = Date.now()) {
    texto = String(texto || '').trim();
    projeto = String(projeto || '')
      .trim()
      .slice(0, 80);
    if (!texto) throw new Error('Falta o texto da lembrança.');
    if (texto.length > MAX_TEXTO) throw new Error(`Lembrança longa demais: resuma em até ${MAX_TEXTO} caracteres.`);
    const igual = this.todas().find((m) => normal(m.texto) === normal(texto) && normal(m.projeto) === normal(projeto));
    if (igual) return { ...igual, repetida: true };
    const m = { texto, projeto, criada: new Date(agora).toISOString() },
      id = `${agora}-${randomBytes(4).toString('hex')}`,
      arq = path.join(this.pasta, id + '.json');
    fs.mkdirSync(this.pasta, { recursive: true });
    fs.writeFileSync(arq + '.tmp', JSON.stringify(m, null, 2));
    fs.renameSync(arq + '.tmp', arq);
    return { id, ...m };
  }
  // Quem tem mais palavras da busca vem primeiro; no empate, a mais nova. Sem busca, as mais novas.
  buscar(busca = '', { projeto = '', limite = 10 } = {}) {
    const ps = palavras(busca);
    return this.todas()
      .filter((m) => !projeto || normal(m.projeto) === normal(projeto))
      .map((m) => {
        const alvo = palavras(`${m.texto} ${m.projeto}`);
        return { m, pontos: ps.filter((p) => alvo.some((a) => a === p || (p.length > 2 && a.startsWith(p)))).length };
      })
      .filter((x) => !ps.length || x.pontos)
      .sort((a, b) => b.pontos - a.pontos)
      .slice(0, Math.max(1, Math.min(Math.floor(limite) || 10, 50)))
      .map((x) => x.m);
  }
  esquecer(id) {
    if (!ID.test(id)) return false;
    try {
      fs.unlinkSync(path.join(this.pasta, id + '.json'));
      return true;
    } catch (e) {
      if (e.code === 'ENOENT') return false;
      throw e;
    }
  }
}
module.exports = { Memoria };
