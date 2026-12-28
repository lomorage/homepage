import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {build, output} from '../scripts/build.mjs';

const result=build();
const html=url=>fs.readFileSync(path.join(output,url,'index.html'),'utf8');
test('both static homepages render translated content and native FAQ controls',()=>{
  for(const [url,lang,text] of [['/','en','Life moves fast.'],['/zh/','zh','日子向前，']]){
    const page=html(url);
    assert.ok(page.includes(`<html lang="${lang}">`));
    assert.ok(page.includes(text));
    assert.equal((page.match(/<details>/g)||[]).length,5);
    assert.ok(page.includes('<script src="/js/downloads.js" defer></script>'));
    assert.ok(!/{{|{%/.test(page));
    assert.ok(page.includes('id="download-computer"'));
    assert.ok(page.includes('id="download-phone"'));
    assert.ok(!page.includes('lomosw.lomorage.com'));
    assert.ok(!/href="[^"\s]+\.(?:msi|dmg)/i.test(page));
  }
});
test('Spanish homepage renders translated copy, downloads, language links and sitemap entry',()=>{
  const page=html('/es/');
  assert.ok(page.includes('<html lang="es">'));
  assert.ok(page.includes('La vida pasa rápido.'));
  assert.ok(page.includes('href="/" lang="en"'));
  assert.ok(page.includes('href="/zh/" lang="zh"'));
  assert.ok(page.includes('href="/es/" lang="es"'));
  assert.ok(page.includes('href="https://play.google.com/store/apps/details?id=com.wtao.lomo"'));
  assert.ok(fs.readFileSync(path.join(output,'sitemap.xml'),'utf8').includes('hreflang="es"'));
  assert.ok(!fs.existsSync(path.join(output,'es','blog','index.html')));
});
test('new install commands, app links and QR codes are available without the old domain',()=>{
  const source=JSON.parse(fs.readFileSync(new URL('../data/downloads.json',import.meta.url),'utf8'));
  source.es=JSON.parse(fs.readFileSync(new URL('../data/downloads.es.json',import.meta.url),'utf8'));
  source.es.platforms=source.es.platforms.map((platform,index)=>({...source.en.platforms[index],...platform}));
  for(const lang of ['en','zh','es']){
    const page=html(lang==='zh'?'/zh/':lang==='es'?'/es/':'/');
    for(const platform of source[lang].platforms){
      assert.ok(page.includes(`id="command-${platform.id}"`));
      assert.ok(platform.command.includes('https://lomorage.com/'));
      assert.ok(fs.existsSync(path.join(output,platform.script)));
    }
    for(const app of ['ios','android']){
      assert.ok(page.includes(source[lang][app+'Url']));
      const svg=fs.readFileSync(path.join(output,`img/download/${app}-${lang}.svg`),'utf8');
      assert.ok(svg.includes(`<desc>${source[lang][app+'Url']}</desc>`));
      assert.ok(svg.includes('shape-rendering="crispEdges"'));
    }
    assert.ok(page.includes('/windows/LomoImporter.zip'));
    assert.ok(page.includes('/mac/LomoImporter.zip'));
  }
});
test('migrated downloads match their recorded checksums and release updates stay on the main domain',()=>{
  const migration=JSON.parse(fs.readFileSync(new URL('../migration/download-assets.json',import.meta.url),'utf8'));
  for(const asset of migration.files){
    const bytes=fs.readFileSync(path.join(output,asset.path));
    assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),asset.sha256,asset.path);
    if(asset.path.endsWith('.zip'))assert.equal(bytes.subarray(0,2).toString(),'PK');
  }
  const release=JSON.parse(fs.readFileSync(path.join(output,'release.json'),'utf8'));
  for(const key of ['darwin','windows','android','lomod'])assert.equal(release[key],undefined);
  for(const key of ['windows-cli','macos-cli-arm64','macos-cli-amd64'])assert.match(release[key].SHA256,/^[0-9a-f]{64}$/i);
});
test('historical article URLs and FAQ heading anchors survive migration',()=>{
  assert.ok(html('/blog/2022/02/11/photoprism/').includes('PhotoPrism meets Lomorage'));
  assert.ok(html('/zh/blog/2023/03/02/migrate_from_pi_win/').includes('class="prose"'));
  assert.ok(html('/faq/').includes('id="how-comes-the-name-lomorage"'));
  assert.ok(html('/compare/').includes('<table>'));
  assert.ok(!html('/compare/').includes('{{<'));
  assert.ok(html('/contact/').includes('href="mailto:support@lomorage.com"'));
  assert.ok(html('/blog/page/1/').includes('content="0;url=/blog/"'));
  assert.ok(html('/zh/tags/树莓派/page/1/').includes('http-equiv="refresh"'));
});
test('all homepage assets, anchors and local navigation links resolve',()=>{
  for(const url of ['/','/zh/','/es/']){
    const page=html(url);
    for(const match of page.matchAll(/(?:href|src)="([^"]+)"/g)){
      const href=match[1];
      if(href.startsWith('#')){assert.ok(page.includes(`id="${href.slice(1)}"`),href);continue;}
      if(!href.startsWith('/'))continue;
      const route=decodeURIComponent(href.split('#')[0]);
      const file=path.join(output,route,route.endsWith('/')?'index.html':'');
      assert.ok(fs.existsSync(file),`Missing ${href}`);
    }
  }
});
test('language pairs, custom domain, discovery and error pages are generated',()=>{
  assert.ok(html('/zh/').includes('href="/es/" lang="es"'));
  assert.ok(result.pages.filter(p=>p.isBlog).length>=20);
  assert.equal(fs.readFileSync(path.join(output,'CNAME'),'utf8').trim(),'lomorage.com');
  for(const file of ['sitemap.xml','robots.txt','index.xml','zh/index.xml','404.html'])assert.ok(fs.existsSync(path.join(output,file)));
});
test('setup QR landing page and app link association files are published',()=>{
  const page=html('/s/');
  assert.ok(page.includes('<meta name="robots" content="noindex">'));
  assert.ok(page.includes('<script src="/js/connect.js" defer></script>'));
  assert.ok(!/{{|{%/.test(page));
  const source=JSON.parse(fs.readFileSync(new URL('../data/downloads.json',import.meta.url),'utf8'));
  for(const lang of ['en','zh']){
    assert.ok(page.includes(`data-connect-lang="${lang}"`));
    for(const app of ['ios','android'])assert.ok(page.includes(source[lang][app+'Url']));
  }
  assert.ok(!fs.readFileSync(path.join(output,'sitemap.xml'),'utf8').includes('/s/'));
  const aasa=JSON.parse(fs.readFileSync(path.join(output,'.well-known/apple-app-site-association'),'utf8'));
  assert.ok(aasa.applinks.details[0].appIDs.includes('3GRDMJ5JMM.com.wtao.lomo'));
  assert.ok(aasa.applinks.details[0].components.some(c=>c['/']==='/s/*'));
  const links=JSON.parse(fs.readFileSync(path.join(output,'.well-known/assetlinks.json'),'utf8'));
  assert.equal(links[0].target.package_name,'com.wtao.lomo');
  for(const fp of links[0].target.sha256_cert_fingerprints)assert.match(fp,/^([0-9A-F]{2}:){31}[0-9A-F]{2}$/);
});
test('documentation is hosted with the homepage in both languages',()=>{
  assert.equal(result.docs.length,56);
  for(const [url,lang,title] of [['/docs/','en','Help your memories feel at home'],['/zh/docs/','zh','让全家人的回忆，安心住在家里']]){
    const page=html(url);
    assert.ok(page.includes(`<html lang="${lang}">`));
    assert.ok(page.includes(title));
    assert.ok(page.includes('class="docs-layout wrap"'));
    assert.ok(page.includes('/css/docs.css'));
    assert.ok(page.includes('/js/docs.js'));
    assert.ok(!page.includes('docs.lomorage.com'));
    assert.ok(!/{{<|{{%/.test(page));
  }
  for(const page of result.docs){
    const rendered=html(page.url);
    for(const match of rendered.matchAll(/(?:href|src)="([^"]+)"/g)){
      const href=match[1];
      if(href.startsWith('#')){assert.ok(rendered.includes(`id="${href.slice(1)}"`),`${page.url} ${href}`);continue;}
      if(href.startsWith('//') || /^(?:mailto|tel|data):/.test(href))continue;
      const resolved=new URL(href,'https://lomorage.com'+page.url);
      if(resolved.origin!=='https://lomorage.com')continue;
      const route=decodeURIComponent(resolved.pathname);
      const target=path.join(output,route,route.endsWith('/')?'index.html':'');
      assert.ok(fs.existsSync(target),`${page.url} -> ${href}`);
    }
  }
});

test('documentation notes render Markdown and use the current support channel',()=>{
  const windows=html('/zh/docs/Installation/lomorage-service/installation-win/');
  assert.ok(windows.includes('<aside class="doc-note">'));
  assert.ok(windows.includes('href="https://apps.microsoft.com/detail/9pmmsr1cgpwg"'));
  assert.ok(windows.includes('href="mailto:support@lomorage.com"'));
  assert.ok(!windows.includes('[HEIF'));
  assert.ok(!windows.includes('扫码加微信'));

  const update=html('/zh/docs/Usage/Update/');
  assert.ok(update.includes('href="mailto:support@lomorage.com"'));
  assert.ok(!update.includes('lomorage@gmail.com'));
  assert.ok(!update.includes('lomorage_wechat_qr'));
});

test('documentation uses current mobile apps and clear platform labels',()=>{
  const ios=html('/zh/docs/Installation/lomorage-client/installation-ios/');
  const android=html('/zh/docs/Installation/lomorage-client/installation-android/');
  const platforms=html('/zh/docs/Installation/lomorage-service/');
  assert.ok(ios.includes('apps.apple.com/cn/app/lomomobile/id6771038226'));
  assert.ok(android.includes('play.google.com/store/apps/details?id=com.wtao.lomo'));
  assert.ok(platforms.includes('amd64'));
  assert.ok(platforms.includes('arm64'));
  assert.ok(platforms.includes('armhf'));
  assert.ok(platforms.includes('更多 Linux 系统'));
  for(const page of [ios,android,platforms]){
    assert.ok(!page.includes('View source and history'));
    assert.ok(!page.includes('查看源码与修改记录'));
  }
});

test('articles carry SEO metadata, structured data, related posts and resolvable links',()=>{
  const posts=result.pages.filter(p=>p.isBlog);
  for(const p of posts){
    const page=html(p.url);
    assert.ok(page.includes('<meta property="og:type" content="article">'),p.url);
    assert.ok(page.includes(`<link rel="canonical" href="https://lomorage.com${p.url}">`),p.url);
    const description=page.match(/<meta name="description" content="([^"]*)">/)[1];
    assert.ok(description.length>20 && description.length<=161,`${p.url} description length ${description.length}`);
    const blocks=[...page.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map(m=>JSON.parse(m[1]));
    const graph=blocks.flatMap(b=>b['@graph']||[b]);
    const posting=graph.find(n=>n['@type']==='BlogPosting');
    assert.equal(posting.datePublished,p.date);
    assert.ok(graph.some(n=>n['@type']==='BreadcrumbList'));
    if(p.faq)assert.equal(graph.find(n=>n['@type']==='FAQPage').mainEntity.length,p.faq.length);
    assert.ok(page.includes('class="related-posts"'),p.url);
    for(const match of page.matchAll(/href="(\/[^"#]*)(?:#([^"]+))?"/g)){
      const route=decodeURIComponent(match[1]);
      const target=path.join(output,route,route.endsWith('/')?'index.html':'');
      assert.ok(fs.existsSync(target),`${p.url} -> ${match[1]}`);
      if(match[2])assert.ok(fs.readFileSync(target,'utf8').includes(`id="${match[2]}"`),`${p.url} -> #${match[2]}`);
    }
  }
});
test('homepage structured data and sitemap alternates support search engines',()=>{
  for(const url of ['/','/zh/']){
    const page=html(url);
    const data=JSON.parse(page.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
    const app=data['@graph'].find(n=>n['@type']==='SoftwareApplication');
    assert.deepEqual(app.offers.map(o=>o.price),['0','1.99']);
    assert.ok(page.includes('hreflang="x-default" href="https://lomorage.com/"'));
  }
  const sitemap=fs.readFileSync(path.join(output,'sitemap.xml'),'utf8');
  assert.ok(sitemap.includes('xmlns:xhtml="http://www.w3.org/1999/xhtml"'));
  assert.ok(sitemap.includes('<loc>https://lomorage.com/blog/2026/11/24/google-photos-alternative/</loc><lastmod>2026-11-24</lastmod><xhtml:link rel="alternate" hreflang="en"'));
});
test('taxonomy pages are noindex and stay out of the sitemap',()=>{
  const sitemap=fs.readFileSync(path.join(output,'sitemap.xml'),'utf8');
  assert.ok(!sitemap.includes('/tags/'));
  assert.ok(!sitemap.includes('/categories/'));
  for(const url of ['/tags/','/categories/','/zh/tags/','/zh/categories/'])
    assert.ok(html(url).includes('<meta name="robots" content="noindex,follow">'),url);
});
