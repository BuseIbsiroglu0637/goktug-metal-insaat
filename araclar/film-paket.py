# yoğun kareler -> aşama başına video -> tarayıcının doğrudan okuyacağı tek dosya
# python3 paket.py <yg|tel> <crf> <G> <çıktı> [x264|av1] [aşama...]
import sys,os,json,struct,subprocess,tempfile,shutil
from concurrent.futures import ThreadPoolExecutor
Z=json.load(open('/home/user/film/zaman.json')); kume,crf,G,cik=sys.argv[1],sys.argv[2],int(sys.argv[3]),sys.argv[4]; kod=sys.argv[5] if len(sys.argv)>5 else 'x264'; asama=[int(x) for x in sys.argv[6:]] or range(5)
os.makedirs(cik,exist_ok=True)
def kareler(k): return [f'/home/user/film/{kume}/{k}-{n:03d}.png' for n in range(len(Z[k])-1)]+[f'/home/user/film/{kume}/{k+1}-000.png' if k<4 else f'/home/user/film/{kume}/4-{len(Z[4])-1:03d}.png']
RENK='-color_primaries bt709 -color_trc iec61966-2-1 -colorspace bt709 -color_range tv'
def kodla(k):
    d=tempfile.mkdtemp(); [os.symlink(f,f'{d}/{i:04d}.png') for i,f in enumerate(kareler(k))]; o=f'{cik}/{k}.mp4'
    v={'x264':f'-c:v libx264 -preset veryslow -profile:v high -crf {crf} -bf 0 -g {G} -keyint_min {G} -sc_threshold 0 -refs 3 -x264-params aq-mode=3:aq-strength=0.8:threads=2',
       'av1':f'-c:v libsvtav1 -preset 3 -crf {crf} -g {G} -svtav1-params tune=0:scd=0:irefresh-type=2:lp=2'}[kod]
    subprocess.run(f'ffmpeg -v error -y -framerate 60 -i {d}/%04d.png -vf scale=out_color_matrix=bt709:out_range=tv:flags=bicubic+accurate_rnd+full_chroma_int,format=yuv420p {v} {RENK} {o}',shell=True,check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL if kod=='av1' else None); shutil.rmtree(d)
    p=subprocess.run(f'ffprobe -v error -select_streams v -show_entries packet=pos,size,flags -of csv=p=0 {o}',shell=True,capture_output=True,text=True).stdout.split()
    P=[(int(a[1]),int(a[0]),'K' in a[2]) for a in (x.strip(',').split(',') for x in p)]; ham=open(o,'rb').read()
    en,boy=map(int,subprocess.run(f'ffprobe -v error -select_streams v -show_entries stream=width,height -of csv=p=0 {o}',shell=True,capture_output=True,text=True).stdout.strip().strip(',').split(',')[:2])
    if kod=='x264': i=ham.index(b'avcC'); n=struct.unpack('>I',ham[i-4:i])[0]; tan=ham[i+4:i-4+n]; ad='avc1.'+tan[1:4].hex()
    else: i=ham.index(b'av1C'); t=ham[i+4:i+8]; tan=b''; ad=f"av01.{t[1]>>5}.{t[1]&31:02d}{'H' if t[2]>>7 else 'M'}.08"
    ad=ad.encode(); bas=b'GFM1'+struct.pack('<HHHHH',en,boy,len(P),len(ad),len(tan))+ad+tan; bas+=b'\0'*(-len(bas)%4)+b''.join(struct.pack('<I',s|(int(a)<<31)) for _,s,a in P)
    open(f'{cik}/{k}.bin','wb').write(bas+b''.join(ham[p:p+s] for p,s,_ in P)); assert len(P)==len(Z[k]),(len(P),len(Z[k]))
    a=[s for _,s,x in P if x]; b=[s for _,s,x in P if not x]; return k,len(P),os.path.getsize(f'{cik}/{k}.bin'),len(a),sum(a)/len(a)/1e3,sum(b)/len(b)/1e3,ad.decode()
with ThreadPoolExecutor(2 if kod=='av1' else 3) as h: S=list(h.map(kodla,asama))
for s in S: print('aşama %d: %d kare, %.2f MB, %d ana kare × %.0f KB, ara kare %.1f KB, %s'%(s[0],s[1],s[2]/1e6,s[3],s[4],s[5],s[6]))
print(kume,kod,'crf',crf,'G',G,'toplam %.2f MB'%(sum(s[2] for s in S)/1e6),flush=True)
