# Lektor lokalnie: Chatterbox Multilingual (MIT, CPU, bez ElevenLabs)

    python3 -m venv ~/tts && . ~/tts/bin/activate && pip install chatterbox-tts faster-whisper
    npx tsx (eksport BEATS do /home/user/beats.json, "Be-em-wu" -> "Be em wu")
    python -I 1-generuj.py          # raw-N.wav, ok. 20 s na scene na 4 CPU
    # odsluch/ASR, zle sceny generowac ponownie (inny seed), wybrane kopiowac jako s1..s6.wav
    python -I 2-czasy-i-montaz.py   # Whisper: granice bitow, 0,22 s przerwy miedzy bitami,
                                    # public/m3-audio/vo-N.mp3 + src/compositions/M3Reel/timing.json

Sciezki w skryptach sa absolutne (/home/user/...), do poprawienia przy uzyciu gdzie indziej.
