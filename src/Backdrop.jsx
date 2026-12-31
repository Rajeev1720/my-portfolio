import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { mount } from "./velocity";
export default function Backdrop({ project }) {
  const canvas = useRef(null);
  const [paused, setPaused] = useState(
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [ready, setReady] = useState(false);
  const player = useRef();
  useEffect(() => {
    if (!canvas.current.getContext("2d")) return;
    player.current = mount(canvas.current);
    setReady(true);
    return () => player.current?.dispose();
  }, []);
  useEffect(() => {
    player.current?.select(project);
  }, [project]);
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
