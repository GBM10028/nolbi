import { useEffect, useRef, useState } from "react";
import { Camera, ImagePlus, Loader2, X } from "lucide-react";

const MAX_EDGE = 1024;

function shrink(source, width, height) {
  const scale = Math.min(1, MAX_EDGE / Math.max(width || 1, height || 1));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round((width || 1) * scale));
  canvas.height = Math.max(1, Math.round((height || 1) * scale));
  canvas.getContext("2d").drawImage(source, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.6);
}

export default function CameraCapture({ onImage, busy }) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [live, setLive] = useState(false);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState("");

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    setLive(false);
  };

  useEffect(() => stopCamera, []);

  const startCamera = async () => {
    setError("");
    setStarting(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setLive(true);
    } catch {
      setError("The camera didn't open. Allow camera access, or choose a photo instead.");
    } finally {
      setStarting(false);
    }
  };

  const capture = () => {
    const video = videoRef.current;
    if (!video) return;
    const image = shrink(video, video.videoWidth, video.videoHeight);
    stopCamera();
    onImage(image);
  };

  const pickFile = (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setError("");
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      onImage(shrink(image, image.naturalWidth, image.naturalHeight));
      URL.revokeObjectURL(url);
    };
    image.onerror = () => {
      setError("That photo couldn't be read. Try another one.");
      URL.revokeObjectURL(url);
    };
    image.src = url;
  };

  if (live) {
    return (
      <div className="space-y-3">
        <div className="relative overflow-hidden rounded-xl border border-border bg-black">
          <video ref={videoRef} playsInline muted className="h-56 w-full object-cover" />
          <span className="absolute left-3 top-3 flex items-center gap-2 rounded-full bg-black/70 px-3 py-1.5 text-xs font-semibold text-white">
            <span className="h-2.5 w-2.5 rounded-full bg-red-500" />
            Camera on · checking only
          </span>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={capture}
            className="min-h-[48px] flex-1 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground"
          >
            Check this room
          </button>
          <button
            type="button"
            onClick={stopCamera}
            className="flex min-h-[48px] items-center gap-1.5 rounded-xl border border-border px-4 text-sm font-semibold text-muted-foreground"
          >
            <X className="h-4 w-4" /> Stop
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={startCamera}
          disabled={busy || starting}
          className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-60"
        >
          {starting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Camera className="h-4 w-4" />}
          Use the camera
        </button>
        <label className="inline-flex min-h-[48px] cursor-pointer items-center gap-2 rounded-xl border border-border px-4 text-sm font-semibold text-muted-foreground">
          <ImagePlus className="h-4 w-4" />
          Choose a photo
          <input type="file" accept="image/*" capture="environment" onChange={pickFile} className="sr-only" />
        </label>
      </div>
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
    </div>
  );
}