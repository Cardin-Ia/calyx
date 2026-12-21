"""Rebuild the flower reference embeddings with numpy and onnxruntime."""
import json
from pathlib import Path
import numpy as np
import onnxruntime as ort
import re

src = Path(__file__).resolve().parents[1] / "src"
model = ort.InferenceSession(str(src / 'mini.onnx'))
vocab = {word:i for i,word in enumerate((src / 'mini-vocab.txt').read_text().splitlines())}

def encode(text):
    yield 101
    for token in re.findall(r'[a-z0-9]+|[^a-z0-9\s]', text.lower()):
        pos = 0
        while pos < len(token):
            for end in range(len(token), pos, -1):
                piece = ('##' if pos else '') + token[pos:end]
                if piece in vocab:
                    yield vocab[piece]
                    pos = end
                    break
            else:
                yield 100
                break
    yield 102

vectors = []
groups = [[name + ' flower', description, name + ' flower, ' + description]
          for name, description, *_ in json.loads((src / 'botany.json').read_text())]
groups.extend(row[1:] for row in json.loads((src / 'themes.json').read_text()))
groups.extend(row[1:] for row in json.loads((src / 'structures.json').read_text()))
groups.extend(row[1:] for row in json.loads((src / 'traits.json').read_text()))
for group in groups:
    for text in group:
        ids = np.array([list(encode(text))], dtype=np.int64)
        hidden, = model.run(None, dict(input_ids=ids, attention_mask=np.ones_like(ids), token_type_ids=np.zeros_like(ids)))
        vector = hidden.mean(axis=1)[0]
        vectors.append(vector / np.linalg.norm(vector))
np.array(vectors, dtype='<f4').tofile(src / 'botany.bin')
