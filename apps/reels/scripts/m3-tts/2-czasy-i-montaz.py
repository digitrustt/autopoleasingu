import json, re, subprocess, torch, torchaudio
from faster_whisper import WhisperModel
asr = WhisperModel("medium", device="cpu", compute_type="int8")
beats = json.load(open("/home/user/beats.json"))
GAP = 0.22
norm = lambda w: re.sub(r"[^\wąćęłńóśźż]", "", w.lower()).replace("ł", "l")
alias = {"pięć": "5", "silnik": "sil"}
timing = []
for i, bs in enumerate(beats):
    src = f"/home/user/ttsout/s{i+1}.wav"
    tmp = f"/home/user/ttsout/t{i+1}.wav"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-af", "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,loudnorm=I=-16:TP=-1.5", "-ar", "44100", tmp], check=True)
    a, sr = torchaudio.load(tmp)
    a16 = torchaudio.functional.resample(a.mean(0, keepdim=True), sr, 16000)[0].numpy()
    segs, _ = asr.transcribe(a16, language="pl", word_timestamps=True)
    words = [w for s in segs for w in s.words]
    dur = a.shape[-1] / sr
    cuts = []
    k = 0
    cum = 0
    for j, b in enumerate(bs[1:], 1):
        cum += len(bs[j - 1].split())
        first = norm(b.split()[0]); first = alias.get(first, first)
        for x in range(max(k + 1, cum - 2), len(words)):
            if norm(words[x].word).startswith(first[:3]):
                k = x; break
        else:
            raise SystemExit(f"scena {i+1}: nie znalazlem '{first}' w {[w.word for w in words]}")
        cuts.append((words[k - 1].end + words[k].start) / 2)
    bounds = [0.0] + cuts + [dur]
    parts, res, t = [], [], 0.0
    sil = torch.zeros(a.shape[0], int(GAP * sr))
    for j in range(len(bs)):
        seg = a[:, int(bounds[j] * sr):int(bounds[j + 1] * sr)]
        if j: parts.append(sil); t += GAP
        parts.append(seg)
        L = seg.shape[-1] / sr
        res.append([round(t, 3), round(t + L, 3)])
        t += L
    torchaudio.save(f"/home/user/ttsout/fin-{i+1}.wav", torch.cat(parts, -1), sr)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"/home/user/ttsout/fin-{i+1}.wav", "-b:a", "160k", f"/home/user/repo/apps/reels/public/m3-audio/vo-{i+1}.mp3"], check=True)
    timing.append(res)
    print(i + 1, res, flush=True)
json.dump(timing, open("/home/user/repo/apps/reels/src/compositions/M3Reel/timing.json", "w"))
