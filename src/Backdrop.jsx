import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export default function Backdrop() {
  const canvas = useRef(null);
  const [paused, setPaused] = useState(
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [ready, setReady] = useState(false);
  const player = useRef();
  useEffect(() => {
    let disposed = false;
    const el = canvas.current;
    if (!el.getContext("webgl2", { alpha: true, antialias: true })) return;
    import("./sculpture").then(({ mount }) => {
      if (disposed) return;
      player.current = mount(el);
      setReady(true);
    });
    return () => {
      disposed = true;
      player.current?.dispose();
    };
  }, []);
  useEffect(() => {
    player.current?.play(!paused);
  }, [paused, ready]);
  return (
    <>
      <div className="orbit">
        {!ready && (
          <img
            className="poster"
            src={import.meta.env.BASE_URL + "poster.webp"}
            alt=""
          />
        )}
        <canvas
          aria-hidden="true"
          ref={canvas}
          style={{ opacity: ready ? 1 : 0 }}
        />
      </div>
      {ready && (
        <button
          className="motion"
          aria-label={paused ? "Play animation" : "Pause animation"}
          onClick={() => setPaused(!paused)}
        >
          {paused ? <Play size={15} /> : <Pause size={15} />}
        </button>
      )}
    </>
  );
}
