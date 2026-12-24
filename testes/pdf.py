"""Confere os PDFs prontos: python3 pdf.py PASTA. Texto de cada fase e as marcas, lidas por outro programa (OpenCV)."""
import subprocess,cv2,json,os,sys
R=os.path.dirname(os.path.abspath(__file__))+'/../';T=sys.argv[1]
F=json.loads(subprocess.check_output(['node','-e',f"const C=require('{R}gerador/cifra.js');console.log(JSON.stringify(C.FASES.map(f=>({{...f,g:C.cifrar(f.r,f.ch),q2:f.q&&C.cifrar(f.q,f.ch)}}))))"]))
subprocess.run(['pdftoppm','-r','100','-f','5','-l','11','-png',R+'apostila-numeros.pdf',T+'/v']);d=cv2.aruco.ArucoDetector(cv2.aruco.getPredefinedDictionary(cv2.aruco.DICT_4X4_250))
for f in F:
    p=f['n']+5;t=subprocess.check_output(['pdftotext','-f',str(p),'-l',str(p),'-raw',R+'apostila-numeros.pdf','-']).decode();im=cv2.imread(f'{T}/v-{p:02d}.png');c,i,_=d.detectMarkers(im);ids=sorted(i.ravel().tolist());assert ids==[4*f['n']+k for k in range(4)],ids
    n=''.join(t.split());assert all(x in n for x in f['ch']['l']) and (f.get('q') or f['r'] in n),p;assert not f.get('q') or f['r'] not in n
    print('pág',p,'fase',f['n'],'marcas',ids,'ok')
g=''.join(subprocess.check_output(['pdftotext','-f','12','-l','12','-raw',R+'apostila-numeros.pdf','-']).decode().split())
for f in F:assert ''.join(a+b for a,b in zip(f['g'],f['r'])) in g or all(x in g for x in f['g']),f
print('gabarito ok')
# apostila das letras: marcas, palavra secreta em cada folha, e nenhuma folha de fase entrega a resposta
F=json.loads(subprocess.check_output(['node','-e',f"console.log(JSON.stringify(require('{R}gerador/cifra.js').CESAR))"]));P=R+'apostila-letras.pdf'
subprocess.run(['pdftoppm','-r','100','-f','5','-l','11','-png',P,T+'/w'])
for k,f in enumerate(F):
    p=k+5;n=''.join(subprocess.check_output(['pdftotext','-f',str(p),'-l',str(p),'-raw',P,'-']).decode().split());_,i,_=[*d.detectMarkers(cv2.imread(f'{T}/w-{p:02d}.png'))];ids=sorted(i.ravel().tolist());assert ids==[4*f['n']+q for q in range(4)],ids
    assert f['s'] in n and f['r'] not in n and (f['m']!=4 or 'chave?' in n and 'chave'+str(f['ch'])+',' not in n),p
g=''.join(subprocess.check_output(['pdftotext','-f','13','-l','13','-raw',P,'-']).decode().split());assert all(f['r'] in g and f"Chave{f['ch']}" in g for f in F);print('letras: marcas, segredos e gabarito ok')
