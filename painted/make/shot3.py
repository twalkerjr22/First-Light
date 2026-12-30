import asyncio,sys,json
from playwright.async_api import async_playwright
async def main(shots,w,h,q):
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox','--disable-background-networking'])
        pg=await b.new_page(viewport=dict(width=w,height=h),device_scale_factor=3); pg.on('console',lambda m:print('C',m.text[:900]) if m.type in('error','warning') and 'GPU stall' not in m.text else None); pg.on('pageerror',lambda e:print('E',e))
        async def rt(route):
            u=route.request.url
            if 'three.module.js' in u: await route.fulfill(path='/home/claude/w/three170.js',content_type='text/javascript')
            else: await route.abort()
        await pg.route('**/*',lambda r: r.continue_() if 'localhost' in r.request.url else rt(r))
        await pg.goto('http://localhost:8123/site/index.html'+q); await pg.wait_for_function("document.getElementById('go').textContent=='Walk in'||document.getElementById('go').textContent.startsWith('It')",timeout=400000)
        print(await pg.evaluate("document.getElementById('go').textContent"))
        await pg.evaluate("window.requestAnimationFrame=()=>0")
        for n,js in shots:
            if js: await pg.evaluate("(()=>{"+js+"})()")
            await pg.screenshot(path=n,timeout=200000); print(n, await pg.evaluate("JSON.stringify([__t.R.info.render.calls,__t.R.info.render.triangles])"))
        await b.close()
a=json.load(open(sys.argv[1])); asyncio.run(main(a['shots'],a.get('w',1280),a.get('h',720),a.get('q','')))
