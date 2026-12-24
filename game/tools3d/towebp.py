# makes ../site/img/tools/*.webp from the renders (render.py) and the glove cut-out.
# python towebp.py <folder with render PNGs> <glove cut-out png>
import cv2,glob,os,sys,numpy as np
O=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../site/img/tools/'); big={'ratchet','torque','breaker','lug','wrench','plugsock','filterw','linew'}
for f in glob.glob(sys.argv[1]+'/*.png'):
    n=os.path.basename(f)[:-4]; i=cv2.imread(f,-1); 
    if n in('gloves','phone2'): continue
    m=700 if n in big else 330; k=min(1,m/max(i.shape[:2])); i=cv2.resize(i,None,fx=k,fy=k,interpolation=cv2.INTER_AREA); cv2.imwrite(O+n+'.webp',i,[cv2.IMWRITE_WEBP_QUALITY,82])
h=cv2.imread(sys.argv[2],-1); w=h.shape[1]; r=np.clip((w-np.arange(w))/(w*.16),0,1); h[:,:,3]=(h[:,:,3]*r[None,:]).astype('uint8'); h=cv2.resize(h,None,fx=.8,fy=.8,interpolation=cv2.INTER_AREA); cv2.imwrite(O+'hand.webp',h,[cv2.IMWRITE_WEBP_QUALITY,84]); print(h.shape)
