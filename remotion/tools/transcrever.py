#!/usr/bin/env python3
"""Transcrição com tempo por palavra para as legendas (pedido do usuário, 4/12/2026: trocar pro WhisperX).

WhisperX = Whisper (texto) + alinhamento forçado com wav2vec2 em português, que acerta melhor o início
e o fim de cada palavra (o faster-whisper às vezes adiantava a palavra seguinte, como o "Num" do #009).
Se o WhisperX não estiver instalado, cai no faster-whisper.

  pip install whisperx            (puxa o torch; roda na CPU)
  python3 tools/transcrever.py arquivo.mp3     -> imprime as palavras com tempos

Uso no código:  from transcrever import palavras;  palavras('voz.wav') -> [(texto, inicio, fim), ...]"""
import sys

MODELO = 'small'


def _faster(path):
    from faster_whisper import WhisperModel
    import subprocess, numpy as np
    model = WhisperModel(MODELO, device='cpu', compute_type='int8')
    # decodifica com ffmpeg (a versão do PyAV daqui não aceita o argumento que o faster-whisper passa)
    raw = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', path, '-f', 'f32le', '-ac', '1', '-ar', '16000', '-'])
    segs, _ = model.transcribe(np.frombuffer(raw, np.float32), language='pt', word_timestamps=True)
    return [(x.word.strip(), x.start, x.end) for s in segs for x in s.words]


def _whisperx(path):
    import whisperx
    audio = whisperx.load_audio(path)
    model = whisperx.load_model(MODELO, 'cpu', compute_type='int8', language='pt')
    res = model.transcribe(audio, batch_size=8, language='pt')
    amodel, meta = whisperx.load_align_model(language_code='pt', device='cpu')
    al = whisperx.align(res['segments'], amodel, meta, audio, 'cpu', return_char_alignments=False)
    ws = [w for s in al['segments'] for w in s.get('words', [])]
    out = []
    # palavras sem tempo (números, símbolos): encaixa entre as vizinhas
    for i, w in enumerate(ws):
        s, e = w.get('start'), w.get('end')
        if s is None or e is None:
            prev = out[-1][2] if out else 0.0
            nxt = next((x['start'] for x in ws[i + 1:] if x.get('start') is not None), prev + 0.4)
            s, e = prev, max(prev + 0.1, min(nxt, prev + 0.6))
        out.append((w['word'].strip(), float(s), float(e)))
    return out


def palavras(path):
    try:
        import whisperx  # noqa: F401
    except ImportError:
        print('WhisperX não instalado: usando faster-whisper', file=sys.stderr)
        return _faster(path)
    return _whisperx(path)


if __name__ == '__main__':
    for t, s, e in palavras(sys.argv[1]):
        print(f'{s:7.2f} {e:7.2f}  {t}')
