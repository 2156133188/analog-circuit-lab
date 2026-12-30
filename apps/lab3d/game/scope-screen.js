export function drawScopeDisplay(c, view) {
  const left = 30, top = 38, width = 474, height = 386;
  const dx = width / 10, dy = height / 8;
  const colors = ['#ffdf67', '#62d9ff'];
  const yAt = divisions => top + height / 2 - divisions * dy;
  const xAt = fraction => left + width * fraction;

  function text(value, x, y, color = '#d0ddf6', size = 19, maxWidth = 620) {
    c.fillStyle = color;
    c.font = `${size}px Consolas, monospace`;
    c.fillText(value, x, y, maxWidth);
  }

  c.fillStyle = '#111e35';
  c.fillRect(0, 0, 640, 480);
  c.fillStyle = '#263c61';
  c.fillRect(516, 0, 124, 480);
  c.fillRect(0, 432, 516, 48);
  c.save();
  c.strokeStyle = '#617095';
  c.lineWidth = 1;
  c.setLineDash([1, 4]);
  c.beginPath();
  for (let i = 0; i <= 10; i++) { c.moveTo(left + dx * i, top); c.lineTo(left + dx * i, top + height); }
  for (let i = 0; i <= 8; i++) { c.moveTo(left, top + dy * i); c.lineTo(left + width, top + dy * i); }
  c.stroke();
  c.restore();

  c.save();
  c.beginPath();
  c.rect(left, top, width, height);
  c.clip();
  for (const channel of view.channels) {
    if (!channel?.values) continue;
    c.strokeStyle = colors[channel.id - 1];
    c.lineWidth = 2;
    c.beginPath();
    channel.values.forEach((value, i) => {
      const x = xAt((view.time[i] - view.start) / view.span);
      const y = yAt(value / channel.scale + channel.position);
      if (i) c.lineTo(x, y);
      else c.moveTo(x, y);
    });
    c.stroke();
  }
  if (view.cursor.mode !== 'Off') {
    view.cursor.divisions.forEach((division, i) => {
      const active = view.cursor.target === 'Both' || view.cursor.target === ['A', 'B'][i];
      c.strokeStyle = active ? '#f8fafc' : '#a9b6d0';
      c.setLineDash([5, 5]);
      c.beginPath();
      if (view.cursor.mode === 'Time') {
        const x = xAt(.5 + division / 10);
        c.moveTo(x, top);
        c.lineTo(x, top + height);
      } else {
        const y = yAt(division);
        c.moveTo(left, y);
        c.lineTo(left + width, y);
      }
      c.stroke();
    });
  }
  c.restore();

  for (const channel of view.channels) {
    if (channel && Math.abs(channel.position) <= 4) text(`${channel.id}▶`, 8, yAt(channel.position) + 5, colors[channel.id - 1], 13);
  }
  if (view.trigger.x !== null && view.trigger.x >= 0 && view.trigger.x <= 1) text('▼', xAt(view.trigger.x) - 6, top + 13, '#ffae62', 14);
  if (view.trigger.y !== null && Math.abs(view.trigger.y) <= 4) text('◀', left + width - 12, yAt(view.trigger.y) + 4, '#ffae62', 14);
  text('GW INSTEK', 20, 25, '#a5b8d5', 15);
  text(view.status, 400, 26, ['STOP', 'Ready', 'Wait'].includes(view.status) ? '#ffc064' : '#9ad972');
  if (view.cursor.mode !== 'Off') text(`Δ ${view.cursor.text}`, 179, 26, '#f8fafc', 16);
  if (view.fault) {
    c.fillStyle = '#2d2735';
    c.fillRect(144, 390, 238, 30);
    text('CHECK CONNECTION', 164, 412, '#ffaaa1');
  }

  // Align each row with the physical button's leader line on the bezel.
  text(view.menu.title, 525, 458, '#d0ddf6', 18, 109);
  view.menu.keys.forEach((key, i) => {
    if (!key) return;
    const y = 3 + 84 * i;
    const slot = view.slots[i].visible ? view.slots[i] : null;
    const color = slot ? colors[slot.source1 - 1] : '#d0ddf6';
    c.strokeStyle = '#536d95';
    c.strokeRect(520, y, 116, 78);
    text('F' + (i + 1), 527, y + 18, '#a5b8d5', 14);
    if (slot) {
      text(key[1], 556, y + 18, color, 14, 74);
      text(key[0], 527, y + 41, color, 16, 103);
      text(slot.text, 527, y + 66, slot.valid ? '#f5f8ff' : '#a5b8d5', 19, 103);
    } else {
      text(key[0], 527, y + (key[1] ? 41 : 50), color, 16, 103);
      if (key[1]) text(key[1], 527, y + 65, '#f5f8ff', 17, 103);
    }
  });
  if (view.menu.list) {
    c.fillStyle = '#182b48';
    c.fillRect(267, 43, 235, 376);
    c.strokeStyle = '#617095';
    c.strokeRect(267, 43, 235, 376);
    view.menu.list.forEach(({ label, selected }, i) => {
      const y = 50 + 26 * i;
      if (selected) {
        c.fillStyle = '#41638d';
        c.fillRect(270, y, 229, 25);
      }
      text(label, 279, y + 18, selected ? '#fff' : '#d0ddf6', 16);
    });
  }

  view.channels.forEach((channel, i) => {
    if (channel) text(`${channel.id} ${channel.coupling} ${perDiv(channel.scale, 'V')}`, 15 + 149 * i, 458, colors[i], 16, 144);
  });
  text(`M ${perDiv(view.timebase, 's')}`, 317, 458, '#d0ddf6', 16, 112);
  text(`T CH${view.trigger.source}`, 433, 458, '#ffae62', 15, 79);
}

function perDiv(value, unit) {
  if (value >= 1) return `${value} ${unit}`;
  if (value >= .001) return `${Number((value * 1e3).toPrecision(4))} m${unit}`;
  return `${Number((value * 1e6).toPrecision(4))} µ${unit}`;
}
