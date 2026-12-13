#!/usr/bin/env python3
"""Make the test-tone file for mods/quiet-audio-test-day.html (the RCA voltage test).

The file: 1 s of silence, then 20 bursts of a pure sine (6 s on, 3 s off), about
3 minutes, mono, 44.1 kHz. Long enough to start it at the radio and walk to the amp.
Peak = -0.5 dBFS (just under digital full scale, so the MP3 decoder cannot clip); a
meter reads about 5 % under a 0 dBFS tone, which does not change the test's verdict.
Short fades stop clicks. Bursts give the speakers that still play the tone (rears on
the Eonon's own amp) and your ears a break.

  python3 tools/make_test_tones.py OUTDIR          400 Hz: MP3 (needs ffmpeg) + WAV
  python3 tools/make_test_tones.py OUTDIR --sub    also a 50 Hz sub tone

400 Hz because the DM500 meter reads AC from 40 to 400 Hz (manual p.10) and
50 Hz - 1 kHz sine (p.5); 400 Hz sits inside both. Do not play the 50 Hz tone at
max volume through small speakers: low notes at high power push the cones too far.
"""
import math, os, shutil, struct, subprocess, sys, wave

RATE = 44100
PEAK = int(32767 * 10 ** (-0.5 / 20))  # -0.5 dBFS


def make_wav(path, freq, on=6.0, off=3.0, bursts=20, lead=1.0, fade=0.02):
    frames = bytearray()

    def silence(sec):
        frames.extend(b"\x00\x00" * int(RATE * sec))

    silence(lead)
    n_on, n_f = int(RATE * on), int(RATE * fade)
    burst = bytearray()
    for i in range(n_on):
        g = 1.0
        if i < n_f:
            g = i / n_f
        elif i > n_on - n_f:
            g = (n_on - i) / n_f
        burst.extend(struct.pack("<h", int(round(PEAK * g * math.sin(2 * math.pi * freq * i / RATE)))))
    for _ in range(bursts):
        frames.extend(burst)
        silence(off)
    with wave.open(path, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(RATE)
        w.writeframes(bytes(frames))


def to_mp3(wav, mp3):
    if not shutil.which("ffmpeg"):
        print("ffmpeg not found: kept the WAV only")
        return
    # VBR V0: keeps the tone's level exactly (checked: 128k/192k CBR mono came out
    # 0.4-0.9 dB low) and the file stays small (~1.4 MB), since a pure tone needs few bits.
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", wav, "-c:a", "libmp3lame",
                    "-q:a", "0", "-ac", "1", mp3], check=True)


if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    out = args[0] if args else "."
    os.makedirs(out, exist_ok=True)
    tones = [("400hz-test-tone", 400)]
    if "--sub" in sys.argv:
        tones.append(("50hz-sub-test-tone", 50))
    for name, freq in tones:
        wav = os.path.join(out, name + ".wav")
        make_wav(wav, freq)
        to_mp3(wav, os.path.join(out, name + ".mp3"))
    print("wrote", out)
