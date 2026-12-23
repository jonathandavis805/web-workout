import { useEffect, useEffectEvent, useRef, useState } from "react";
import type { PoseLandmarker } from "@mediapipe/tasks-vision";
import wasmLoaderPath from "@mediapipe/tasks-vision/vision_wasm_internal.js?url";
import wasmBinaryPath from "@mediapipe/tasks-vision/vision_wasm_internal.wasm?url";
import { tracker, measure, bestSide, type Move } from "../tracking";

export function Camera({
  move,
  rep,
}: {
  move: Move;
  rep: (score: number) => void;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const [status, setStatus] = useState("Starting camera…");
  const count = useEffectEvent(rep);
  useEffect(() => {
    const element = video.current!;
    let stopped = false,
      frame = 0,
      last = -Infinity,
      videoTime = -1;
    let stream: MediaStream | undefined;
    let model: PoseLandmarker | undefined;
    const track = tracker(move);
    let offset: number | undefined,
      seen = -Infinity;
    function stop() {
      stopped = true;
      cancelAnimationFrame(frame);
      stream?.getTracks().forEach((t) => t.stop());
      element.srcObject = null;
      model?.close();
      model = undefined;
    }
    function fail() {
      if (stopped) return;
      stop();
      setStatus(
        "Tracking unavailable. Check camera permissions and HTTPS, or continue manually.",
      );
    }
    function detect(now: number) {
      if (stopped) return;
      try {
        if (
          model &&
          element.readyState >= 2 &&
          now - last >= 65 &&
          element.currentTime !== videoTime
        ) {
          last = now;
          videoTime = element.currentTime;
          const points = model.detectForVideo(element, now).landmarks[0] ?? [];
          if (now - seen > 500) offset = bestSide(move, points);
          const angle = measure(
            move,
            points,
            element.videoWidth / element.videoHeight,
            offset,
          );
          if (angle !== undefined) seen = now;
          const result = track(angle, now);
          setStatus(
            angle === undefined
              ? result.cue
              : Math.round(angle) + "° · " + result.cue,
          );
          if (result.grade) count(result.grade);
        }
        frame = requestAnimationFrame(detect);
      } catch {
        fail();
      }
    }
    async function start() {
      stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 640 } },
        audio: false,
      });
      if (stopped) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      stream.getVideoTracks()[0].onended = fail;
      element.srcObject = stream;
      await element.play();
      if (stopped) return;
      setStatus("Loading pose tracker…");
      const { PoseLandmarker } = await import("@mediapipe/tasks-vision");
      if (stopped) return;
      model = await PoseLandmarker.createFromOptions(
        { wasmLoaderPath, wasmBinaryPath },
        { baseOptions: { modelAssetPath: "/pose.task" }, runningMode: "VIDEO" },
      );
      if (stopped) {
        model.close();
        return;
      }
      frame = requestAnimationFrame(detect);
    }
    start().catch(fail);
    return stop;
  }, [move]);
  return (
    <div>
      <video
        ref={video}
        muted
        playsInline
        className="mx-auto mt-4 rounded-xl max-h-48 -scale-x-100"
      />
      <p className="mt-2 text-teal-200">{status}</p>
    </div>
  );
}
