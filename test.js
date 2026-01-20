import puppeteer from 'puppeteer';

(async () => {
  const browser = await puppeteer.launch({
    headless: true, // muuta "false", kui vaja protsessi näha
    defaultViewport: { width: 1280, height: 800 },
    args: ['--start-maximized']
  });

  const page = await browser.newPage();
  const baseUrl = 'https://the-internet.herokuapp.com';

  // --- 1. A/B Testimine ---
  await page.goto(`${baseUrl}/abtest`);
  const title = await page.$eval('h3', el => el.textContent);
  console.log('1. Pealkiri:', title);
  await page.screenshot({ path: '1_ab_test.png' });

  // --- 2. Lisa/Eemalda Elemendid ---
  await page.goto(`${baseUrl}/add_remove_elements/`);
  const addBtn = await page.waitForSelector('button[onclick="addElement()"]');
  await addBtn.click();
  await addBtn.click();
  
  let deleteBtns = await page.$$('.added-manually');
  console.log(`2. "Delete" nuppe pärast lisamist: ${deleteBtns.length}`);
  await page.screenshot({ path: '2_lisatud_elemendid.png' });
  
  if (deleteBtns.length > 0) {
    await deleteBtns[0].click();
    console.log(`2. Üks element eemaldatud.`);
  }

  // --- 3. Katkised Pildid ---
  await page.goto(`${baseUrl}/broken_images`);
  const brokenImagesCount = await page.$$eval('img', imgs => {
    return imgs.filter(img => !img.complete || img.naturalWidth === 0).length;
  });
  console.log('3. Katkiseid pilte leitud:', brokenImagesCount);
  await page.screenshot({ path: '3_broken_images.png' });

  // --- 4. Checkboxes ---
  await page.goto(`${baseUrl}/checkboxes`);
  const checkboxes = await page.$$('input[type="checkbox"]');
  for (const cb of checkboxes) {
    const isChecked = await page.evaluate(el => el.checked, cb);
    if (!isChecked) await cb.click();
  }
  console.log('4. Mõlemad kastid märgitud.');
  await page.screenshot({ path: '4_checkboxes.png' });

  // --- 5. Kontekstimenüü ---
  await page.goto(`${baseUrl}/context_menu`);
  page.once('dialog', async dialog => {
    console.log('5. Dialoogi teade:', dialog.message());
    // Ekraanipildi tegemine enne dialoogi sulgemist keeruline. Jäädvustame ala enne klikki
    await dialog.accept();
  });
  await page.screenshot({ path: '5_context_menu_enne.png' });
  await page.click('#hot-spot', { button: 'right' });

  // --- 6. Loe elemendid ---
  await page.goto(`${baseUrl}/disappearing_elements`);
  const menuItems = await page.$$('ul li');
  console.log('6. Navigeerimise menüü elemente:', menuItems.length);
  await page.screenshot({ path: '6_menu_elements.png' });

  // --- 7. Dropdown (Rippmenüü) ---
  await page.goto(`${baseUrl}/dropdown`);
  await page.select('#dropdown', '2');
  const selectedValue = await page.$eval('#dropdown', el => el.value);
  console.log('7. Valitud väärtus:', selectedValue === '2' ? 'Option 2 ✅' : 'Vale valik ❌');
  await page.screenshot({ path: '7_dropdown.png' });

  // Lõpetamine
  console.log('\nKõik ülesanded on täidetud ja ekraanipildid salvestatud!');
  await browser.close();
})();