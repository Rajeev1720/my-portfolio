// Project the light paths outward from the selected project's vanishing point.
export function mount(canvas) {
  const ctx = canvas.getContext("2d");
  let width,
    height,
    elapsed = 0,
    position = 0,
    target = 0,
    last = 0,
    playing = false,
    visible = false,
    frame;
  const colors = ["#623eff", "#f774cc", "#45aaff"];
  function glow(x, y, radius, color) {
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
    gradient.addColorStop(0, color);
    gradient.addColorStop(1, "transparent");
    ctx.fillStyle = gradient;
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }
  function draw() {
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#09051b";
    ctx.fillRect(0, 0, width, height);
    ctx.globalCompositeOperation = "lighter";
    const horizon = 0.56 * height;
    const origin = width * (0.5 + 0.15 * (position - 1));
    glow(origin, horizon, Math.max(width * 0.72, height * 0.57), "#711c9f97");
    glow(origin, horizon, width * 0.15, "#fa5b90");
    ctx.fillStyle = "#ac92da";
    for (let j = 0; j < 550; j++)
      ctx.fillRect(
        width * (0.5 + 0.5 * Math.cos(j * 81.45)),
        horizon * (0.5 + 0.5 * Math.sin(j * j * 6)),
        1.1,
        1.1,
      );
    const bend = elapsed * 0.53 + position;
    const curve = Array.from(
      { length: 91 },
      (_, n) => 0.26 * Math.sin(n / 18 + bend),
    );
    for (const side of [-1, 1])
      for (let j = 0; j < 115; j++) {
        const spread = side * (0.08 + j * 0.011);
        const slope = 0.31 + 0.035 * Math.cos(j * 4);
        function trace(u, offset) {
          ctx.lineTo(
            origin + width * u * (spread + offset),
            horizon + height * u * (slope + 0.055 * Math.sin(10 * u + elapsed)),
          );
        }
        ctx.strokeStyle = colors[j % 3];
        ctx.globalAlpha = 0.23;
        ctx.lineWidth = j % 8 === 0 ? 1.7 : 0.6;
        ctx.beginPath();
        for (let n = 0; n <= 90; n++) trace(n / 90, curve[n]);
        ctx.stroke();
        const pulse = ((j * 0.138 + elapsed * 0.45) % 1) ** 2;
        ctx.globalAlpha = 0.95;
        ctx.beginPath();
        for (const u of [pulse, pulse * 1.08])
          trace(u, 0.26 * Math.sin(5 * u + bend));
        ctx.stroke();
      }
  }
  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const ratio = Math.min(1.75, devicePixelRatio);
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    ctx.scale(ratio, ratio);
    draw();
  }
  function tick(now) {
    if (now - last >= 32) {
      const dt = Math.min(0.06, (now - last) / 1000);
      last = now;
      elapsed += dt;
      position += (target - position) * (1 - Math.exp(-6 * dt));
      draw();
    }
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    if (playing && visible) frame = requestAnimationFrame(tick);
    else {
      position = target;
      draw();
    }
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  const size = new ResizeObserver(resize);
  observer.observe(canvas);
  size.observe(canvas);
  resize();
  return {
    select(i) {
      target = i;
      sync();
    },
    play(value) {
      playing = value;
      sync();
    },
    dispose() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      size.disconnect();
    },
  };
}
