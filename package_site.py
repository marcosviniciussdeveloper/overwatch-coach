import runpy
import pathlib,json,urllib.request,concurrent.futures,base64,re,zipfile
root=pathlib.Path(__file__).parent
runpy.run_path(str(root/'build_offline.py'))
heroes=json.loads((root/'data.js').read_text().removeprefix('window.HEROES = ').strip().removesuffix(';'))
(root/'images').mkdir(exist_ok=True)
def fetch(h):
 p=root/'images'/(h['id']+'.png')
 if not p.exists():
  with urllib.request.urlopen(h['image'],timeout=30) as r:p.write_bytes(r.read())
 assert p.read_bytes().startswith(b'\x89PNG'),h['id']
 return h['id'],p.stat().st_size
with concurrent.futures.ThreadPoolExecutor(max_workers=8) as ex:
 results=list(ex.map(fetch,heroes))
for h in heroes:
 h['imageSource']=h.get('imageSource',h['image']);h['image']='images/'+h['id']+'.png'
(root/'data.js').write_text('window.HEROES = '+json.dumps(heroes,ensure_ascii=False,indent=2)+';\n')
# Versão de arquivo único: usa as mesmas imagens, sem pedir internet para renderizar.
for h in heroes:
 h['image']='data:image/png;base64,'+base64.b64encode((root/h['image']).read_bytes()).decode()
 for d in h.get('abilityDetails',[])+h.get('perks',[]):
  if d.get('icon'):d['icon']='data:image/png;base64,'+base64.b64encode((root/d['icon']).read_bytes()).decode()
css=(root/'style.css').read_text();css=re.sub(r"@import url\([^;]+;",'',css)
for font in (root/'fonts').glob('*.woff2'):
 css=css.replace('fonts/'+font.name,'data:font/woff2;base64,'+base64.b64encode(font.read_bytes()).decode())
page=(root/'index.html').read_text().replace('<link rel="stylesheet" href="style.css">','<style>'+css+'</style>')
page=page.replace('<link rel="stylesheet" href="light.css">','<style>'+(root/'light.css').read_text()+'</style>')
page=page.replace('<script src="data.js"></script>','<script>window.HEROES = '+json.dumps(heroes,ensure_ascii=False).replace('</','<\\/')+';</script>')
for name in ['maps-data.js','maps.js','perks.js','modes.js','pwa.js']:
 page=page.replace('<script src="'+name+'"></script>','<script>'+(root/name).read_text()+'</script>')
page=page.replace('<script src="script.js"></script>','<script>'+(root/'script.js').read_text()+'</script>')
page=re.sub(r'src="(images/[a-z0-9-]+\.png)"',lambda m:'src="data:image/png;base64,'+base64.b64encode((root/m.group(1)).read_bytes()).decode()+'"',page)
(root/'guia-overwatch.html').write_text(page)
with zipfile.ZipFile(root/'overwatch-coach.zip','w',zipfile.ZIP_DEFLATED) as z:
 for p in [root/'index.html',root/'style.css',root/'light.css',root/'data.js',root/'script.js',root/'LEIA-ME.txt',root/'README.md',root/'build_offline.py',root/'package_site.py',*sorted((root/'tests').glob('*.test.cjs')),root/'maps-data.js',root/'maps.js',root/'perks.js',root/'modes.js',root/'pwa.js',root/'sw.js',root/'manifest.webmanifest',*sorted((root/'app-icons').glob('*.png')),*sorted((root/'images').glob('*.png')),*sorted((root/'fonts').glob('*.woff2')),*sorted((root/'media').glob('*.png'))]:z.write(p,'overwatch-coach/'+str(p.relative_to(root)))
print('Retratos:',len(results),'Bytes:',sum(n for _,n in results),'HTML:',(root/'guia-overwatch.html').stat().st_size)
