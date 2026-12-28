"""Read licensed reference performances, store only expression weights.
Rebuild from the game root. No images, audio, likeness, camera or face landmarks
are retained by this converter. The source checksums are from Wikimedia Commons.
"""
from pathlib import Path
import hashlib,json
import cv2
import mediapipe as mp
from mediapipe.tasks import python
from mediapipe.tasks.python import vision
model=Path('tmp/face_landmarker.task')
assert hashlib.sha1(model.read_bytes()).hexdigest()=='b1cacb6182437086a7234a9fc77de0499d1804da'
names=['mouthSmile','cheekSquint','mouthDimple','mouthPress','browOuterUp','browDown','eyeSquint','eyeBlink','noseSneer','mouthUpperUp']
channels=[n+d for n in names for d in ('Left','Right')]+['browInnerUp','jawOpen','mouthClose','mouthPucker','mouthShrugLower']
options=vision.FaceLandmarkerOptions(base_options=python.BaseOptions(model_asset_path=str(model)),running_mode=vision.RunningMode.VIDEO,num_faces=1,output_face_blendshapes=True)
for take,sha in [('smiling','7189d1550bd079a6c992f50722c5437edfdc3292'),('blinking','faab2e7a395c4113876f984549312abe3e3c39c9')]:
    path=Path('tmp/'+take+'.webm')
    assert hashlib.sha1(path.read_bytes()).hexdigest()==sha
    movie=cv2.VideoCapture(str(path))
    assert round(movie.get(cv2.CAP_PROP_FPS))==30
    frames=[]
    with vision.FaceLandmarker.create_from_options(options) as detector:
        while True:
            ok,src=movie.read()
            if not ok:break
            frame=mp.Image(image_format=mp.ImageFormat.SRGB,data=cv2.cvtColor(src,cv2.COLOR_BGR2RGB))
            result=detector.detect_for_video(frame,round(1000*len(frames)/30))
            assert len(result.face_blendshapes)==1,(take,len(frames))
            values={i.category_name:i.score for i in result.face_blendshapes[0]}
            frames.append([round(values[c]*10000) for c in channels])
    movie.release()
    print(take,len(frames))
    for i,col in enumerate(zip(*frames)):
        print(channels[i],min(col),max(col),col.index(max(col)),col[0],col[-1])
    Path('art/facial/'+take+'.json').write_text(json.dumps(dict(take=take,sha1=sha,by='Clément Bucco-Lechat',license='CC BY-SA 3.0',processing='MediaPipe '+mp.__version__,fps=30,scale=10000,channels=channels,frames=frames),separators=(',',':')))
