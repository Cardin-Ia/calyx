"""Build CLIP text vectors. Pass paths to tokenizer.json and onnx/text_model_quantized.onnx
from Xenova/clip-vit-base-patch32. Only the vision tower ships with the site."""
import json, sys
from pathlib import Path
import numpy as np
import onnxruntime as ort
from tokenizers import Tokenizer
src = Path(__file__).resolve().parents[1] / 'src'
tokenizer = Tokenizer.from_file(sys.argv[1])
if hasattr(tokenizer,'compile'):
    tokenizer = tokenizer.compile()
opts = ort.SessionOptions()
opts.intra_op_num_threads = 3
model = ort.InferenceSession(sys.argv[2],opts)
def embed(text):
    ids = np.array([tokenizer.encode(text).ids], dtype=np.int64)
    v = model.run(['text_embeds'], {'input_ids':ids})[0][0]
    return v / np.linalg.norm(v)
vectors = []
for file, noun in [('botany','flower'),('structures','plant')]:
    for name,*_ in json.loads((src / (file+'.json')).read_text()):
        term = name.lower()+' '+noun
        v = np.mean([embed(template.format(term)) for template in
                     ['a photo of a {}.', 'a close up of a {}.', 'a botanical illustration of a {}.', 'a {} in nature.']], axis=0)
        vectors.append(v / np.linalg.norm(v))

# Add a small visual prior for illustrations resembling the site's collection.
from PIL import Image
vision = ort.InferenceSession(str(src/'vision.onnx'),opts)
samples = []
for i in [0,1,2,3,4,5,7,8,9]:
    im = Image.open(src.parent/'public'/f'{i}.webp').convert('RGBA')
    im.thumbnail((224,224),Image.Resampling.LANCZOS)
    bg = Image.new('RGB',(224,224),(119,119,119))
    bg.paste(im,((224-im.width)//2,(224-im.height)//2),im)
    a = (np.asarray(bg)/255.-[.48145466,.4578275,.40821073])/[.26862954,.26130258,.27577711]
    v = vision.run(['image_embeds'],{'pixel_values':a.transpose(2,0,1)[None].astype('float32')})[0][0]
    samples.append(v / np.linalg.norm(v))
np.array(vectors+samples, dtype='<f4').tofile(src / 'vision.bin')
