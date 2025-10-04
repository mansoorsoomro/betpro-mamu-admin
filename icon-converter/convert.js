const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');

async function convertSvgToPng(svgPath, pngPath, size = 512) {
  const browser = await puppeteer.launch();
  const page = await browser.newPage();
  
  // Read SVG content
  const svgContent = fs.readFileSync(svgPath, 'utf8');
  
  // Set viewport
  await page.setViewport({ width: size, height: size });
  
  // Set content with SVG
  await page.setContent(`
    <html>
      <body style="margin: 0; padding: 0;">
        ${svgContent}
      </body>
    </html>
  `);
  
  // Wait for SVG to render
  await page.waitForTimeout(1000);
  
  // Take screenshot
  await page.screenshot({
    path: pngPath,
    type: 'png',
    omitBackground: false
  });
  
  await browser.close();
  console.log(`Converted ${svgPath} to ${pngPath}`);
}

// Convert both SVG files to PNG
async function convertAll() {
  try {
    await convertSvgToPng('../resources/sportwinelite-icon.svg', '../resources/icon.png', 512);
    await convertSvgToPng('../resources/sportwinelite-icon-simple.svg', '../resources/icon-simple.png', 512);
    console.log('All icons converted successfully!');
  } catch (error) {
    console.error('Error converting icons:', error);
  }
}

convertAll(); 