"""
Registra le battute dei video con una voce italiana che gira sul computer, senza abbonamenti.

Modello: Supertonic 3 (pesi OpenRAIL-M, uso commerciale ammesso; bisogna dire che la voce è artificiale).
Preparazione, una volta sola:
  pip install sherpa-onnx==2.0.4 numpy
  scaricare ed estrarre https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/sherpa-onnx-supertonic-3-tts-int8-2026-05-11.tar.bz2
  VOCE_MODELLO=<cartella estratta> VOCE_PYTHON=<python con i pacchetti> node social/crea.mjs
"""
import json, os, subprocess, sys
import numpy as np
import sherpa_onnx as so

# Voce del modello, velocità, semitoni in su o in giù. Mo è una voce giovane alzata: piccola, ma si capisce.
F1, F2, F3, F4, F5, M1, M2, M3, M4, M5 = range(10)
VOICES = {
    'voce': (M1, 0.92, 0), 'mo': (M4, 0.78, 4), 'cameriera': (F4, 0.95, 0), 'cameriere': (M4, 0.92, 0), 'cuoco': (M2, 0.8, 0),
    'voce-a': (M1, 1.0, 0), 'voce-b': (M2, 1.0, 0), 'voce-c': (F3, 1.0, 0), 'voce-d': (F4, 1.0, 0), 'voce-e': (F2, 1.0, 0),
}
folder = os.environ.get('VOCE_MODELLO', 'modello-voce')
part = lambda name: os.path.join(folder, name)
model = so.OfflineTtsSupertonicModelConfig(
    duration_predictor=part('duration_predictor.int8.onnx'), text_encoder=part('text_encoder.int8.onnx'), vector_estimator=part('vector_estimator.int8.onnx'),
    vocoder=part('vocoder.int8.onnx'), tts_json=part('tts.json'), unicode_indexer=part('unicode_indexer.bin'), voice_style=part('voice.bin'))
tts = so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(supertonic=model, num_threads=4)))

for line in json.load(sys.stdin):
    sid, speed, semitones = VOICES[line['who']]
    shift = 2 ** (semitones / 12)
    config = so.GenerationConfig()
    config.sid, config.speed, config.num_steps, config.extra = sid, speed * line['speed'] / shift, 16, {'lang': 'it'}
    audio = tts.generate(line['say'], config)
    samples = np.array(audio.samples, dtype=np.float32)
    loud = np.flatnonzero(np.abs(samples) > 0.01)
    samples = samples[max(0, loud[0] - 600):loud[-1] + 3000]
    # Toglie i rimbombi, avvicina piano e forte, porta tutte le voci allo stesso volume.
    clean = f'asetrate={round(audio.sample_rate * shift)},aresample=48000,highpass=f=80,acompressor=threshold=-20dB:ratio=3:attack=5:release=80,equalizer=f=3200:t=q:w=1:g=2.5'
    done = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(audio.sample_rate), '-ac', '1', '-i', '-', '-af', clean, '-f', 'f32le', '-ar', '48000', '-ac', '1', '-'], input=samples.tobytes(), stdout=subprocess.PIPE, check=True).stdout
    out = np.frombuffer(done, dtype=np.float32)
    spoken = out[np.abs(out) > 0.02]
    out = np.tanh(out * 0.2 / np.sqrt(np.mean(spoken ** 2))) * 0.95
    out.astype(np.float32).tofile(line['file'])
    print(f"{line['who']}: {len(out) / 48000:.2f} s  {line['say']}")
