"use client";

/**
 * Âm thanh mở bao tạo bằng Web Audio, không cần file mp3.
 * Trình duyệt chỉ cho phát tiếng sau một lần chạm của người dùng,
 * nên gọi unlockAudio() ngay trong sự kiện bấm, rồi playChime() sau cũng được.
 */
let ctx: AudioContext | null = null;

export function unlockAudio() {
  try {
    ctx ??= new AudioContext();
    if (ctx.state === "suspended") void ctx.resume();
  } catch {
    // Trình duyệt không hỗ trợ: im lặng cho qua.
  }
}

/** Chuỗi "ting ting" đi lên, giống tiếng chuông may mắn. */
export function playChime() {
  if (!ctx) return;
  const notes = [784, 988, 1175, 1568]; // G5 B5 D6 G6
  const start = ctx.currentTime + 0.02;
  notes.forEach((freq, i) => {
    const t = start + i * 0.11;
    const osc = ctx!.createOscillator();
    const gain = ctx!.createGain();
    osc.type = "triangle";
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.25, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
    osc.connect(gain).connect(ctx!.destination);
    osc.start(t);
    osc.stop(t + 0.65);
  });
}
