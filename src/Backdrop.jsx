import { Pause, Play } from "lucide-react";
import { useState } from "react";

// Interpolate between the edges of each ribbon to form fine contour lines.
function Ribbon({ start, end }) {
  return Array.from({ length: 76 }, (_, i) => {
    const [y, a, b, c, d, e, f, g, h] = start.map(
      (n, j) => n + ((end[j] - n) * i) / 75,
    );
    return (
      <path
        key={i}
        d={`M-100 ${y} C 500 ${a} ${b} ${c} ${d} ${e} S ${f} ${g} 1600 ${h}`}
      />
    );
  });
}
export default function Backdrop() {
  const [paused, setPaused] = useState(false);
  return (
    <>
      <div aria-hidden="true" className={"waves " + (paused ? "paused" : "")}>
        <svg viewBox="0 0 1440 800" preserveAspectRatio="none">
          <defs>
            <linearGradient
              id="spectrum"
              gradientUnits="userSpaceOnUse"
              x1="400"
              x2="1500"
            >
              <stop stopColor="#21cbbb" stopOpacity="0" />
              <stop offset=".28" stopColor="#05bfb9" />
              <stop offset=".5" stopColor="#2473ff" />
              <stop offset=".74" stopColor="#9355ed" />
              <stop offset="1" stopColor="#ff8465" />
            </linearGradient>
          </defs>
          <g fill="none" stroke="url(#spectrum)" strokeWidth="1.3">
            <g className="swell" opacity=".56">
              <Ribbon
                start={[850, 490, 610, 960, 935, 350, 1320, 550, 80]}
                end={[730, 1020, 680, 510, 970, 565, 1190, 20, 320]}
              />
            </g>
            <g className="tide" opacity=".38">
              <Ribbon
                start={[950, 880, 690, 920, 960, 440, 1310, 980, 320]}
                end={[840, 840, 670, 790, 1020, 640, 1320, 100, 10]}
              />
            </g>
          </g>
        </svg>
      </div>
      <button
        className="motion"
        aria-label={paused ? "Play background" : "Pause background"}
        onClick={() => setPaused(!paused)}
      >
        {paused ? <Play size={16} /> : <Pause size={16} />}
      </button>
    </>
  );
}
