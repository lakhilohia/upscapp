const { chromium } = require('playwright'); const assert = require('assert'); const serve = require('./server.js');
(async () => {
  const s1 = await serve(8891, false), s2 = await serve(8892, true);
  const b = await chromium.launch(); const errs = [];
  // ---- A: with backend ----
  let ctx = await b.newContext(); let p = await ctx.newPage(); p.on('pageerror', e => errs.push('A ' + e.message));
  await p.goto('http://localhost:8891/'); await p.waitForTimeout(500);
  assert.strictEqual(await p.textContent('#accessPill'), 'FREE 10/10', 'no free trial, 10 free questions');
  assert.strictEqual(await p.textContent('#bankCount'), String(require('../src/bank.js').count));
  // login needs consent
  await p.fill('#lgName', 'Test User'); await p.fill('#lgPhone', '9876543210'); await p.fill('#lgAddr', 'Nagaon');
  await p.click('text=Login'); assert.ok(await p.isVisible('#loginForm'), 'blocked without consent');
  await p.check('#lgConsent'); await p.click('#loginForm .btn:not(.alt)'); await p.waitForTimeout(300); assert.ok(await p.isVisible('#loggedIn'));
  // paid-only mode is locked for unpaid visitor
  await p.click('nav button[data-tab=play]'); await p.click('text=❤️ Survival'); await p.waitForTimeout(300);
  assert.ok(await p.isVisible('#mPass'), 'Survival locked without payment'); await p.click("#mPass >> text=← Back");
  // Quick 10 = the 10 free questions
  await p.click('text=⚡ Quick 10'); await p.waitForSelector('#qText');
  assert.ok(await p.isVisible('#qText .hq'), 'Hinglish line shown'); await p.screenshot({ path: process.env.SHOT_DIR + '/bilingual.png' });
  assert.strictEqual(await p.inputValue('#lang'), 'hng');
  for (let i = 0; i < 10; i++) { await p.click('#opts .opt >> nth=0'); if (i < 9) await p.click('#nextBtn'); }
  assert.strictEqual(await p.textContent('#accessPill'), 'FREE 0/10');
  await p.click('#nextBtn'); await p.waitForTimeout(300); assert.ok(await p.isVisible('#mPass'), 'locked after 10 free');
  await p.click("#mPass >> text=← Back");
  // back button stays in app
  await p.goBack(); await p.waitForTimeout(200); assert.ok(p.url().startsWith('http://localhost:8891'));
  // reload: still locked, Quick 10 also locked now; fake vipSim (non-admin) gives nothing
  await p.evaluate(() => { const s = JSON.parse(localStorage.ta_state); s.vipSim = true; localStorage.ta_state = JSON.stringify(s); }); await p.reload(); await p.waitForTimeout(400);
  assert.strictEqual(await p.textContent('#accessPill'), 'FREE 0/10', 'vipSim ignored for non-admin');
  await p.click('nav button[data-tab=play]'); await p.click('text=⚡ Quick 10'); await p.waitForTimeout(300);
  assert.ok(await p.isVisible('#mPass'), 'pass modal opens when locked');
  // another device with same phone cannot sync someone else's pass (checked in api-test)
  // UTR fallback -> admin approves -> auto-sync unlock
  await p.click('#mPass summary >> nth=0'); await p.fill('#pUtr', '411122223333'); await p.fill('#pPaid', '3'); await p.click('text=Submit UTR'); await p.waitForTimeout(400);
  assert.match(await p.textContent('#payStatus'), /Submitted/);
  // admin in another page approves
  const ap = await ctx.newPage(); ap.on('pageerror', e => errs.push('ADM ' + e.message));
  await ap.goto('http://localhost:8891/'); await ap.evaluate(() => window.openAdminLogin()); await ap.fill('#aUser', 'LAKHILOHIA'); await ap.fill('#aPass', 'Lohia@2026'); await ap.click('#mAdmin button.btn:not(.alt)'); await ap.waitForTimeout(600);
  assert.strictEqual(await ap.textContent('#accessPill'), 'ADMIN');
  assert.match(await ap.textContent('#admMode'), /server/);
  await ap.waitForSelector('#kpis .kpi');
  await ap.click('#admTabs >> text=Payments'); await ap.waitForSelector('#claimTbl button');
  ap.once('dialog', d => d.accept('3')); await ap.click('#claimTbl >> text=/Approve/'); await ap.waitForTimeout(500);
  // the visitor page polls every 5s while modal open
  await p.waitForFunction(() => document.getElementById('accessPill').textContent === 'VIP' || document.getElementById('accessPill').textContent === 'ADMIN', null, { timeout: 15000 });
  // admin: visitors list shows the user, publish hero live
  await ap.click('#admTabs >> text=Visitors'); await ap.waitForSelector('#visTbl td'); assert.match(await ap.textContent('#visTbl'), /9876543210/);
  await ap.click('#admTabs >> text=Site Editor'); await ap.fill('#stHero', 'Live Hero Test'); await ap.click('#s-site >> text=Publish'); await ap.waitForTimeout(400);
  const np = await ctx.newPage(); await np.goto('http://localhost:8891/'); await np.waitForTimeout(600); assert.strictEqual(await np.textContent('#heroTitle'), 'Live Hero Test');
  await ap.screenshot({ path: process.env.SHOT_DIR + '/admin.png', fullPage: false });
  await p.screenshot({ path: process.env.SHOT_DIR + '/home.png' });
  // legal tab
  await p.click('nav button[data-tab=legal]'); assert.match(await p.textContent('#legalBody'), /Digital Personal Data Protection Act, 2023/);
  // offline: SW cached, reload offline still works
  await p.goto('http://localhost:8891/'); await p.waitForTimeout(1200); await p.reload(); await p.waitForTimeout(800);
  await ctx.setOffline(true); await p.reload(); await p.waitForTimeout(500);
  assert.strictEqual(await p.textContent('#bankCount'), String(require('../src/bank.js').count), 'offline reload works');
  await p.click('nav button[data-tab=play]'); await p.click('text=⚡ Quick 10'); await p.waitForSelector('#qText'); assert.ok((await p.textContent('#qText')).length > 10);
  await ctx.setOffline(false); await ctx.close();
  // ---- B: no backend (preview) ----
  ctx = await b.newContext(); p = await ctx.newPage(); p.on('pageerror', e => errs.push('B ' + e.message));
  await p.goto('http://localhost:8892/'); await p.waitForTimeout(400);
  await p.fill('#lgName', 'X'); await p.fill('#lgPhone', '9876543210'); await p.check('#lgConsent'); await p.click('#loginForm .btn:not(.alt)');
  await p.click('nav button[data-tab=pass]'); await p.click('text=Open payment options'); await p.click('text=Pay via Cashfree (auto-verify)'); await p.waitForTimeout(500);
  assert.match(await p.textContent('#payStatus'), /Gateway unavailable|HTTP 404|no backend/i, 'graceful payment failure');
  assert.ok(await p.isVisible('#cfFormLink')); assert.strictEqual(await p.getAttribute('#cfFormLink', 'href'), 'https://payments.cashfree.com/forms/REALWEALTH');
  await p.click('#mPass >> text=← Back');
  // offline admin via hash
  await p.evaluate(() => window.openAdminLogin()); await p.fill('#aUser', 'lakhilohia'); await p.fill('#aPass', 'Lohia@2026'); await p.click('#mAdmin button.btn:not(.alt)'); await p.waitForTimeout(600);
  assert.strictEqual(await p.textContent('#accessPill'), 'ADMIN'); assert.match(await p.textContent('#admMode'), /offline/);
  await p.click('#admTabs >> text=Test tools'); await p.click('text=Simulate Hermes webhook push'); await p.waitForTimeout(200);
  const until = await p.evaluate(() => JSON.parse(localStorage.ta_state).passUntil); assert.ok(until > Date.now() + 86000e3, 'hermes sim +1 day');
  await b.close(); s1.close(); s2.close();
  if (errs.length) { console.log('PAGE ERRORS', errs); process.exit(1); }
  console.log('ALL BROWSER TESTS PASSED');
})().catch(e => { console.error('FAIL', e); process.exit(1); });
