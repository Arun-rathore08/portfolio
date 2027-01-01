// Offline inputs: supply paths to the three pinned files in the order below.
// ChatBot@8ad308dbf982ab9a9d0749d931800f197f293f19: myAI/views.py
// web_page@4fb672794652693094bef998ead996776a62a748: team_page.html and style.css
// Requires Node 24, Python 3.11+ and Playwright with Chromium installed.
// node scripts/check-prototype-evidence.cjs views.py team_page.html style.css
const fs = require('node:fs');
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const { execFileSync } = require('node:child_process');
const { chromium } = require('playwright');

function pinned(path, digest) {
  const bytes = fs.readFileSync(path);
  assert.equal(createHash('sha256').update(bytes).digest('hex'), digest, 'Unexpected fixture ' + path);
  return bytes.toString('utf8');
}
const views = pinned(process.argv[2], '8a68a5760fb2266b6ee3537c166997fbd6974d1b61d67d7766433648c065cb5d');
const team = pinned(process.argv[3], 'ae904d1f4ac0ffa3b1bea2f0c91ab29316978e257002f53738b88e66b418c5fd');
const css = pinned(process.argv[4], 'e5781156ea7a11f6e3533daf4941f5e93cf7e511353a6872f1a8754e36fb11c2');

// Extract only the reviewed view and its datetime import. No application startup.
const checkView = `
import ast, sys
from types import SimpleNamespace
from unittest.mock import Mock
body = ast.parse(sys.stdin.read()).body
view, = [x for x in body if isinstance(x, ast.FunctionDef) and x.name == 'chat']
clock, = [x for x in body if isinstance(x, ast.ImportFrom) and x.module == 'datetime']
view.decorator_list = []  # Authentication is outside this test.
ctx = dict(Chat=Mock(), ask_openai=Mock(return_value='fixture reply'),
           render=Mock(), JsonResponse=Mock())
exec(compile(ast.Module(body=[clock, view], type_ignores=[]), 'views.py', 'exec'), ctx)
request = SimpleNamespace(user='reader', method='GET', POST={'message':'hello'})
ctx['chat'](request)
ctx['Chat'].objects.filter.assert_called_once_with(user='reader')
ctx['render'].assert_called_once_with(request, 'chat.html', {'chats':ctx['Chat'].objects.filter.return_value})
ctx['ask_openai'].assert_not_called()
request.method = 'POST'
try:
    ctx['chat'](request)
except AttributeError as error:
    if error.name != 'now' or error.obj is not ctx['timezone']:
        raise
else:
    raise AssertionError('Expected historical clock failure')
ctx['ask_openai'].assert_called_once_with('hello')
ctx['Chat'].assert_not_called()
ctx['Chat'].return_value.save.assert_not_called()
ctx['JsonResponse'].assert_not_called()
print('GET rendered filtered history. POST reached mock reply, then timezone.now failed before save and JSON.')
`;
process.stdout.write(execFileSync('python3', ['-I', '-c', checkView], { input: views }));

async function checkLayout() {
  const browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH || undefined});
  try {
    const page = await browser.newPage({javaScriptEnabled:false, offline:true});
    await page.setContent(team.replace('<link rel="stylesheet" href="style.css">', '<style>' + css + '</style>'));
    console.log('Chromium', browser.version());
    for (const width of [320, 390, 768, 1280]) {
      await page.setViewportSize({width, height:900});
      const result = await page.evaluate(() => ({
        overflow: document.documentElement.scrollWidth - innerWidth,
        groups: Array.from(document.querySelectorAll('.team-members'), group => {
          const rows = new Map();
          for (const card of group.querySelectorAll('.team-member')) {
            const {top} = card.getBoundingClientRect();
            rows.set(top, (rows.get(top) || 0) + 1);
          }
          return [...rows.values()];
        })
      }));
      assert.equal(result.groups.length, 3);
      assert.deepEqual(result.groups.map(rows => rows.reduce((a,b) => a+b,0)), [5,5,7]);
      assert.equal(result.overflow, 0);
      assert.deepEqual(result.groups.map(rows => rows.length), width < 768 ? [5,5,7] : width === 768 ? [2,2,2] : [1,1,2]);
      console.log(width, JSON.stringify(result));
    }
  } finally { await browser.close(); }
}
checkLayout().catch(error => { console.error(error); process.exitCode = 1; });
