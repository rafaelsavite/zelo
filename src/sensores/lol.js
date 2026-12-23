'use strict';
// Lê os dados que o próprio League of Legends publica neste PC durante a partida
// (Live Client Data). Usa só o placar de quem está jogando, nada que dê vantagem.
const https = require('https');

function buscar(porta = 2999) {
  return new Promise((ok) => {
    // O jogo usa certificado próprio; aceitar isso só vale para este endereço local.
    const r = https.get(
      { host: '127.0.0.1', port: porta, path: '/liveclientdata/allgamedata', rejectUnauthorized: false, timeout: 1500 },
      (res) => {
        let t = '';
        res.setEncoding('utf8');
        res.on('data', (d) => {
          t += d;
        });
        res.on('end', () => {
          try {
            ok(res.statusCode === 200 ? JSON.parse(t) : null);
          } catch {
            ok(null);
          }
        });
        res.on('error', () => ok(null));
      },
    );
    r.on('timeout', () => r.destroy());
    r.on('error', () => ok(null));
  });
}

class Partida {
  constructor(emitir) {
    this.emitir = emitir;
    this.ativa = false;
    this.falhas = 0;
  }
  processar(d) {
    if (!d?.gameData) {
      if (this.ativa && ++this.falhas >= 3) {
        this.ativa = false;
        this.emitir({ tipo: 'fim' });
      }
      return;
    }
    this.falhas = 0;
    const eu = d.activePlayer || {};
    const id = eu.riotId || eu.summonerName;
    const j = (d.allPlayers || []).find((p) => id && (p.riotId === id || p.summonerName === id));
    if (!j) return; // espectador ou replay
    const fim = (d.events?.Events || []).find((e) => e.EventName === 'GameEnd');
    const { kills = 0, deaths = 0 } = j.scores || {};
    if (!this.ativa) {
      if (fim) return;
      this.ativa = true;
      this.k = kills;
      this.m = deaths;
      this.acabou = false;
      return this.emitir({ tipo: 'inicio' });
    }
    if (fim && !this.acabou) {
      this.acabou = true;
      return this.emitir({ tipo: fim.Result === 'Win' ? 'vitoria' : 'derrota' });
    }
    if (deaths > this.m) this.emitir({ tipo: 'morte', n: deaths });
    else if (kills > this.k) this.emitir({ tipo: 'abate', n: kills });
    this.k = kills;
    this.m = deaths;
  }
  iniciar() {
    const volta = async () => {
      this.processar(await buscar());
      setTimeout(volta, this.ativa ? 2500 : 8000).unref();
    };
    volta();
  }
}
module.exports = { Partida, buscar };
