from playwright.sync_api import sync_playwright
import base64,io,os
# Langkah 3: jana ikon app dan gambar kecil organ daripada model itu sendiri (perlu `vite preview` di port 4173)
from PIL import Image
O='public/'
with sync_playwright() as p:
    b=p.chromium.launch(channel=os.environ.get('SALURAN') or None,args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_context(viewport={'width':700,'height':700},reduced_motion='reduce',service_workers='block').new_page();pg.goto('http://localhost:4173/');pg.wait_for_function("window.__a3d?.K && !document.querySelector('#mula')",timeout=90000)
    J="(()=>{const E=__a3d.E;E.render();return E.canvas.toDataURL('image/png')})()"
    def cap():
        return Image.open(io.BytesIO(base64.b64decode(pg.evaluate(J).split(',')[1]))).convert('RGBA')
    def sq(im,pad=1.06,box=None):
        bb=im.getbbox() if not box else box;im=im.crop(bb);n=int(max(im.size)*pad);o=Image.new('RGBA',(n,n));o.paste(im,((n-im.width)//2,(n-im.height)//2));return o
    for v in ['otak','jantung','paru','hati','hadam','buahpinggang','mata','telinga','tengkorak','belakang','bahu','tangan','lutut','kaki','endokrin','pembiakan']:
        if v=='telinga': pg.evaluate("__a3d.masuk('telinga');__a3d.setLap(.13)")
        else: pg.evaluate(f"__a3d.masuk('{v}')")
        pg.wait_for_timeout(1000); pg.wait_for_function('!__a3d.K.fade && !__a3d.E.tw',timeout=60000); pg.wait_for_timeout(500); im=sq(cap()); im.resize((160,160),Image.LANCZOS).save(O+f'organ/{v}.webp',quality=86)
        if v=='jantung':
            for n,s,k,r in(('icon-512.png',512,.8,1),('icon-192.png',192,.8,1),('icon-180.png',180,.76,0),('icon-mask.png',512,.6,0)):
                S=1024;bg=Image.new('RGBA',(S,S),(28,74,76,255));h=im.resize((int(S*k),)*2,Image.LANCZOS);bg.alpha_composite(h,((S-h.width)//2,)*2)
                if r:
                    from PIL import ImageDraw;m=Image.new('L',(S,S));ImageDraw.Draw(m).rounded_rectangle((0,0,S-1,S-1),210,fill=255);bg.putalpha(m)
                bg.resize((s,s),Image.LANCZOS).save(O+n)
