import { useEffect, useRef } from "react";

// Sample a trefoil curve, wrapping a rippled tube of particles around its tangent.
function draw(canvas) {
  const ctx = canvas.getContext("2d");
  const { sin, cos, PI } = Math;
  ctx.translate(600, 600);
  ctx.globalCompositeOperation = "lighter";
  let seed = 37;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 800; i++) {
    const x = random() * 1120 - 560,
      y = random() * 1120 - 560;
    ctx.fillStyle = "rgba(110,183,255," + random() * 0.6 + ")";
    ctx.fillRect(x, y, 2, 2);
  }
  for (let i = 0; i < 520; i++) {
    const t = (i * 2 * PI) / 520;
    const x = sin(t) + 2 * sin(2 * t),
      y = cos(t) - 2 * cos(2 * t);
    const angle = Math.atan2(-sin(t) + 4 * sin(2 * t), cos(t) + 4 * cos(2 * t));
    for (let j = 0; j < 100; j++) {
      const a = (j * 2 * PI) / 100 + t * 3;
      const r =
        91 +
        17 * sin(5 * a + 3 * t) +
        12 * sin(t * 6) +
        (random() < 0.09 ? random() * 85 : 0);
      const z = -sin(3 * t) + 0.58 * sin(a);
      const u = x * 142 - r * cos(a) * sin(angle),
        v = y * 142 + 45 + r * cos(a) * cos(angle);
      const px = u * 0.94 - v * 0.34,
        py = u * 0.34 + v * 0.94;
      const hue = 199 + (37 * px) / 450 + (29 * py) / 450;
      const size = 1.9 + random() * 1.7 + 0.52 * z;
      ctx.fillStyle = "hsla(" + hue + ",98%,62%," + (0.39 + 0.18 * z) + ")";
      ctx.fillRect(px, py, size, size);
      if (random() < 0.004) {
        ctx.fillStyle = "#bdfaff";
        ctx.fillRect(px - 1, py - 1, 5, 5);
      }
    }
  }
}

export default function Orbit() {
  const ref = useRef(null);
  useEffect(() => {
    draw(ref.current);
  }, []);
  return (
    <div
      className="orbit"
      aria-hidden="true"
      onPointerMove={(e) => {
        const box = e.currentTarget.getBoundingClientRect();
        ref.current.style.transform =
          "rotate(" + ((e.clientX - box.left) / box.width - 0.5) * 12 + "deg)";
      }}
      onPointerLeave={() => (ref.current.style.transform = "")}
    >
      <canvas ref={ref} width="1200" height="1200" />
    </div>
  );
}
