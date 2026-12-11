const { chromium } = require('playwright'); const fs = require('fs');
const LOG = __dirname + '/llm.log';
const lines = () => fs.existsSync(LOG) ? fs.readFileSync(LOG, 'utf8').trim().split('\n').filter(Boolean).map(JSON.parse) : [];
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|update failed/.test(m.text())) console.error('[c]', m.text().slice(0, 200)); });
  await p.goto('http://127.0.0.1:8123/');
  await p.waitForFunction(() => document.querySelector('#igm_prompt_llm'), null, { timeout: 60000 });
  await p.waitForTimeout(2000);
  await p.evaluate(async () => {
    const c = SillyTavern.getContext();
    $('#api_button_openai').trigger('click');
    await c.selectCharacterById(c.characters.findIndex(x => x.name === 'Seraphina'));
    await new Promise(r => setTimeout(r, 1500));
    await c.executeSlashCommandsWithOptions('/newchat');
    await new Promise(r => setTimeout(r, 1500));
    await c.executeSlashCommandsWithOptions('/send I limp into the clearing, clutching my bleeding arm. "Please... I need help."');
    await c.executeSlashCommandsWithOptions('/sendas name=Seraphina *Seraphina rushes over, her amber eyes wide with concern. She kneels beside you on the mossy ground and presses glowing hands to your wound.* "Hold still. The forest will mend you." *Soft golden light spills between her fingers as dusk falls over the glade.*');
    await c.executeSlashCommandsWithOptions('/send I wince, then manage a weak smile. "Thank you. Who are you?"');
    await c.executeSlashCommandsWithOptions('/sendas name=Seraphina *She smiles gently, brushing a strand of long pink hair behind her ear, and helps you sit against an ancient oak.* "I am Seraphina, guardian of Eldoria. You are safe here."');
  });
  const modes = ['you', 'face', 'me', 'scene', 'last', 'raw_last', 'background', 'a quiet morning at the forest spring'];
  const out = {};
  for (const conn of ['separate', 'main']) {
    await p.evaluate((conn) => {
      if (conn === 'separate') { $('#igm_prompt_llm_source').val('openai').trigger('change'); $('#igm_prompt_llm_openai_url').val('http://127.0.0.1:7870/v1').trigger('input'); $('#igm_prompt_llm_model').val('mock-llm').trigger('input'); $('#igm_prompt_llm_openai_secret').val('igm-no-key').trigger('change'); }
      else $('#igm_prompt_llm_source').val('default').trigger('change');
    }, conn);
    for (const mode of modes) {
      const before = lines().length;
      await p.evaluate(async (mode) => { await SillyTavern.getContext().executeSlashCommandsWithOptions(`/imagine quiet=true ${mode}`); }, mode);
      await p.waitForTimeout(300);
      const calls = lines().slice(before).filter(e => e.path.endsWith('/chat/completions'));
      out[`${conn}:${mode}`] = calls.map(c => c.body.messages);
      console.log(conn, mode, calls.length, calls[0]?.body.messages.length);
    }
  }
  fs.writeFileSync(__dirname + '/inputs.json', JSON.stringify(out, null, 1));
  await b.close();
})();
