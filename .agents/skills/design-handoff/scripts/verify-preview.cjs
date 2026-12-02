// Usage: node verify-preview.cjs <playwright-module> <index.html> [expected-text]
const {pathToFileURL}=require('node:url');
const {chromium}=require(require('node:path').resolve(process.argv[2]));
(async()=>{
 const browser=await chromium.launch({headless:true,channel:'chrome'});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:900}});
  const errors=[],failed=[],network=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('requestfailed',r=>failed.push({url:r.url(),error:r.failure()?.errorText}));
  await page.route(/^https?:/,route=>{network.push(route.request().url());return route.abort()});
  await page.goto(pathToFileURL(process.argv[3]).href,{waitUntil:'load'});
  await page.waitForFunction(()=>document.getElementById('root')?.children.length>0,{},{timeout:15000});
  await page.waitForTimeout(700);
  const body=await page.locator('body').innerText();
  const brokenImages=await page.locator('img').evaluateAll(imgs=>imgs.filter(i=>!i.complete||!i.naturalWidth).map(i=>i.src));
  const passed=!errors.length&&!failed.length&&!network.length&&!brokenImages.length&&body.trim().length>10&&(!process.argv[4]||body.includes(process.argv[4]));
  console.log(JSON.stringify({passed,protocol:'file:',network_blocked:true,errors,failed,network,brokenImages,text_excerpt:body.slice(0,300),scope:'Initial page render only; not all interactions or production APIs'},null,2));
  if(!passed)process.exitCode=1;
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
