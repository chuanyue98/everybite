const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 3,
  });
  const page = await context.newPage();

  // Collect console errors
  const consoleErrors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
    }
  });
  page.on('pageerror', err => {
    consoleErrors.push(`PageError: ${err.message}`);
  });

  const screenshotDir = 'C:\\Users\\Administrator\\.trae-cn\\work\\6a3cccb84d16bf9a1c19ce17\\everybite-demo\\screenshots';

  // 1. Navigate to home page
  console.log('Navigating to http://localhost:5173/ ...');
  await page.goto('http://localhost:5173/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(2000);

  // 01 - Home page
  console.log('Taking 01-home.png');
  await page.screenshot({ path: path.join(screenshotDir, '01-home.png'), fullPage: false });

  // 2. Click 时间线 tab
  console.log('Clicking 时间线 tab');
  const timelineTab = await page.locator('text=时间线').first();
  await timelineTab.click();
  await page.waitForTimeout(2000);

  console.log('Taking 02-timeline.png');
  await page.screenshot({ path: path.join(screenshotDir, '02-timeline.png'), fullPage: false });

  // 3. Click 人格 tab
  console.log('Clicking 人格 tab');
  const personalityTab = await page.locator('text=人格').first();
  await personalityTab.click();
  await page.waitForTimeout(2000);

  console.log('Taking 03-personality.png');
  await page.screenshot({ path: path.join(screenshotDir, '03-personality.png'), fullPage: false });

  // 4. Click 地图 tab
  console.log('Clicking 地图 tab');
  const mapTab = await page.locator('text=地图').first();
  await mapTab.click();
  await page.waitForTimeout(2000);

  console.log('Taking 04-map.png');
  await page.screenshot({ path: path.join(screenshotDir, '04-map.png'), fullPage: false });

  // 5. Click 我的 tab
  console.log('Clicking 我的 tab');
  const profileTab = await page.locator('text=我的').first();
  await profileTab.click();
  await page.waitForTimeout(2000);

  console.log('Taking 05-profile.png');
  await page.screenshot({ path: path.join(screenshotDir, '05-profile.png'), fullPage: false });

  // 6. Click 生成 button (orange generate button)
  console.log('Clicking 生成 button');
  const generateBtn = await page.locator('button:has-text("生成")').first();
  const btnCount = await generateBtn.count();
  console.log(`Found ${btnCount} generate buttons`);
  if (btnCount > 0) {
    await generateBtn.click();
    await page.waitForTimeout(3000);
    console.log('Taking 06-poster.png');
    await page.screenshot({ path: path.join(screenshotDir, '06-poster.png'), fullPage: false });
  } else {
    console.log('WARNING: Generate button not found, skipping poster screenshot');
  }

  // Report console errors
  console.log('\n=== Console Errors ===');
  if (consoleErrors.length === 0) {
    console.log('No console errors found.');
  } else {
    consoleErrors.forEach((err, i) => console.log(`Error ${i + 1}: ${err}`));
  }

  await browser.close();
  console.log('Done!');
})();
