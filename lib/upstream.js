import WebSocket from 'ws';

export function connect({ base, key, onFrame, onStatus }) {
  let since = 0, attempt = 0;
  const open = () => {
    const url = `${base.replace(/^http/, 'ws')}/api/customer/ws?dataTypes=Livescore,InPlay&snapshot=true&since=${since}`;
    const ws = new WebSocket(url, { headers: { 'x-customer-key': key } });
    let idle;
    const watch = () => { clearTimeout(idle); idle = setTimeout(() => ws.terminate(), 45000); };
    watch();
    ws.on('open', () => onStatus('Live'));
    ws.on('message', raw => {
      watch(); attempt = 0;
      try {
        const frame = JSON.parse(raw);
        onFrame(frame);
        if (frame.type === 'provider-event' && frame.version) since = frame.version;  // after processing
      } catch (e) { console.error('Bad frame:', e.message); }
    });
    ws.on('error', e => console.error(e.message));
    ws.on('close', code => {
      clearTimeout(idle);
      if (code === 4401 || code === 4403) return onStatus(`Access refused (${code}). Check your key and plan.`);
      onStatus('Reconnecting. Showing the last known data.');
      setTimeout(open, Math.min(30000, 1000 * 2 ** attempt++) + Math.random() * 1000);
    });
  };
  open();
}
