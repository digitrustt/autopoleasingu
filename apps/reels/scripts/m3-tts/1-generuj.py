import sys, json, time, torchaudio
sys.path.insert(0, "/nonexistent")
from chatterbox.mtl_tts import ChatterboxMultilingualTTS
BEATS = json.load(open("/home/user/beats.json"))
m = ChatterboxMultilingualTTS.from_pretrained(device="cpu")
for i, b in enumerate(BEATS):
    t = time.time()
    wav = m.generate(" ".join(b), language_id="pl", exaggeration=0.6, cfg_weight=0.4)
    torchaudio.save(f"/home/user/ttsout/raw-{i+1}.wav", wav, m.sr)
    print("ok", i + 1, round(time.time() - t), round(wav.shape[-1] / m.sr, 2), flush=True)
