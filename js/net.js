/* global Peer */
// Uppkoppling: WebRTC via PeerJS. Den kostnadsfria PeerJS-tjänsten kopplar ihop enheterna,
// sedan går speldatan mellan mobilerna och tv:n.
const PREFIX = 'sobremesa-hs-';
const local = ['localhost', '127.0.0.1'].includes(location.hostname);
const port = local && new URLSearchParams(location.search).get('peer');
const opts = port ? { host: location.hostname, port: +port, path: '/' } : {};
export const ABC = 'BCDFGHJKLMNPQRSTVWXZ';
export const newCode = () => Array.from({ length: 4 }, () => ABC[Math.floor(Math.random() * ABC.length)]).join('');

export function host(getCode, { onOpen, onTaken, onDown, onConn }) {
  let peer, taken = 0;
  const start = () => {
    peer = new Peer(PREFIX + getCode(), opts);
    peer.on('open', () => { taken = 0; onOpen(); });
    peer.on('connection', onConn);
    peer.on('disconnected', () => { onDown(); setTimeout(() => { if (!peer.destroyed && peer.disconnected) peer.reconnect(); }, 2000); });
    peer.on('error', e => {
      if (e.type === 'unavailable-id') { peer.destroy(); onTaken(++taken); setTimeout(start, 1500); }
      else if (['network', 'server-error', 'socket-error', 'socket-closed'].includes(e.type)) {
        onDown(); setTimeout(() => { if (peer.destroyed) start(); else if (peer.disconnected) peer.reconnect(); }, 3000);
      }
    });
  };
  start();
  addEventListener('pagehide', () => peer.destroy());
}

// Mobilens anslutning. Försöker igen av sig själv om den redan har varit inne i rummet.
export class Link {
  constructor(code, hello, { onMsg, onState }) {
    Object.assign(this, { code, hello, onMsg, onState, was: false, dead: false });
    this.open();
    this.beat = setInterval(() => {
      if (this.dead) return;
      this.send({ t: 'ping' });
      if (this.was && Date.now() - this.seen > 9000) this.retry();
    }, 2500);
    this.vis = () => { if (!document.hidden && this.was && Date.now() - this.seen > 4000) this.retry(); };
    document.addEventListener('visibilitychange', this.vis);
  }
  open() {
    this.seen = Date.now();
    const peer = this.peer = new Peer(opts), mine = () => this.peer === peer && !this.dead;
    this.slow = setTimeout(() => mine() && this.fail('err_net'), 15000);
    peer.on('open', () => {
      if (!mine()) return;
      const c = this.conn = peer.connect(PREFIX + this.code, { reliable: true });
      c.on('open', () => { if (mine()) { clearTimeout(this.slow); this.seen = Date.now(); this.was = true; this.send(this.hello()); } });
      c.on('data', d => { if (mine()) { this.seen = Date.now(); if (d?.t !== 'pong') this.onMsg(d); } });
      c.on('close', () => mine() && this.retry());
    });
    peer.on('error', e => mine() && this.fail(e.type === 'peer-unavailable' ? 'err_room' : 'err_net'));
  }
  fail(why) { if (this.was) this.retry(); else { this.stop(); this.onState(why); } }
  retry() {
    if (this.dead || this.waiting) return;
    this.waiting = true; this.onState('reconnecting'); clearTimeout(this.slow); const p = this.peer; this.peer = null; p?.destroy();
    setTimeout(() => { this.waiting = false; if (!this.dead) this.open(); }, 1500);
  }
  send(m) { if (this.conn?.open) this.conn.send(m); }
  stop() { this.dead = true; clearInterval(this.beat); clearTimeout(this.slow); document.removeEventListener('visibilitychange', this.vis); this.peer?.destroy(); }
}
export function keepAwake() {
  const go = () => { if (!document.hidden) navigator.wakeLock?.request('screen').catch(() => {}); };
  go(); document.addEventListener('visibilitychange', go);
}
