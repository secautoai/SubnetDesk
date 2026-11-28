export type ProtocolVideoCodec = "vp9" | "h264" | "av1";

export interface SelectedVideoCodec {
  codec: string;
  protocol: ProtocolVideoCodec;
}

export type CodecSupportProbe = (codec: string) => Promise<boolean>;

const VIDEO_CODEC_CANDIDATES: readonly SelectedVideoCodec[] = [
  // Omni's Windows guests often use a virtual display adapter without an H.264
  // encoder. AV1 provided the best measured throughput through WKWebView,
  // while VP9 rendered at only a few frames per second, so prefer AV1 and
  // retain VP9/H.264 as compatibility fallbacks.
  { codec: "av01.0.04M.08", protocol: "av1" },
  { codec: "vp09.00.10.08", protocol: "vp9" },
  { codec: "avc1.42001f", protocol: "h264" },
];

export async function chooseVideoCodec(
  probe: CodecSupportProbe,
): Promise<SelectedVideoCodec | undefined> {
  for (const candidate of VIDEO_CODEC_CANDIDATES) {
    if (await probe(candidate.codec)) return candidate;
  }
  return undefined;
}

export function clampTargetFPS(targetFps: number): number {
  if (!Number.isFinite(targetFps)) return 120;
  return Math.max(1, Math.min(120, Math.round(targetFps)));
}

export function nativeScanoutFallbackFPS(active: boolean, targetFps = 120): number {
  // The native HVF surface owns presentation while it is healthy. Keep one
  // remote frame per second alive underneath it for input/clipboard transport
  // and a quick fallback if the native producer stops advancing.
  return active ? 1 : clampTargetFPS(targetFps);
}

export interface PointerSample {
  clientX: number;
  clientY: number;
  button: number;
  buttons: number;
  altKey: boolean;
  ctrlKey: boolean;
  shiftKey: boolean;
  metaKey: boolean;
}

export function initialPointerSample(): PointerSample | undefined {
  return undefined;
}

export function coalescePointerSample(
  _previous: PointerSample | undefined,
  next: PointerSample,
): PointerSample {
  return { ...next };
}
