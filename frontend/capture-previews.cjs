const { chromium } = require('@playwright/test');
(async () => {
 const browser = await chromium.launch({channel:'chrome',headless:true});
 for (const [slug,url] of [['drivebase','https://drivebase-5uhaeb.vercel.app'],['dynamic-portfolio','https://portfolio-chi-umber-63.vercel.app']]) {
  const page = await browser.newPage({viewport:{width:1440,height:900}});
  await page.goto(url,{waitUntil:'networkidle',timeout:60000});
  await page.screenshot({path:`public/previews/${slug}.jpg`,type:'jpeg',quality:85});
  await page.close();
 }
 await browser.close();
})();
