import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export default function Backdrop({ project }) {
  const canvas = useRef(null);
  const [paused, setPaused] = useState(
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [ready, setReady] = useState(false);
  const player = useRef();
  useEffect(() => {
    const el = canvas.current;
    let disposed = false;
    const module = el.getContext("webgl2", { antialias: true })
      ? import("./velocity")
      : import("./fallback");
    module.then(({ mount }) => {
      if (!disposed) {
        player.current = mount(el);
        setReady(true);
      }
    });
    return () => {
      disposed = true;
      player.current?.dispose();
    };
  }, []);
  useEffect(() => {
    player.current?.select(project);
  }, [project, ready]);
  useEffect(() => {
    player.current?.play(!paused);
  }, [paused, ready]);
  return (
    <>
      <div className="orbit">
        <canvas aria-hidden="true" ref={canvas} />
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
