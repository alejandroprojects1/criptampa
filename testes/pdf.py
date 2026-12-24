"""Confere o PDF pronto: texto de cada fase e as marcas, lidas por outro programa (OpenCV)."""
import subprocess,cv2,json,os,sys
R=os.path.dirname(os.path.abspath(__file__))+'/../';T=sys.argv[1]
F=json.loads(subprocess.check_output(['node','-e',f"const C=require('{R}gerador/cifra.js');console.log(JSON.stringify(C.FASES.map(f=>({{...f,g:C.cifrar(f.r,f.ch),q2:f.q&&C.cifrar(f.q,f.ch)}}))))"]))
subprocess.run(['pdftoppm','-r','100','-f','4','-l','10','-png',R+'apostila-numeros.pdf',T+'/v']);d=cv2.aruco.ArucoDetector(cv2.aruco.getPredefinedDictionary(cv2.aruco.DICT_4X4_250))
for f in F:
    p=f['n']+4;t=subprocess.check_output(['pdftotext','-f',str(p),'-l',str(p),'-raw',R+'apostila-numeros.pdf','-']).decode();im=cv2.imread(f'{T}/v-{p:02d}.png');c,i,_=d.detectMarkers(im);ids=sorted(i.ravel().tolist());assert ids==[4*f['n']+k for k in range(4)],ids
    n=''.join(t.split());assert all(x in n for x in f['ch']['l']) and (f.get('q') or f['r'] in n),p;assert not f.get('q') or f['r'] not in n
    print('pág',p,'fase',f['n'],'marcas',ids,'ok')
g=''.join(subprocess.check_output(['pdftotext','-f','11','-l','11','-raw',R+'apostila-numeros.pdf','-']).decode().split())
for f in F:assert ''.join(a+b for a,b in zip(f['g'],f['r'])) in g or all(x in g for x in f['g']),f
print('gabarito ok')
