'use strict';
const byId = id => document.getElementById(id);
const root = document.documentElement;
const system = matchMedia('(prefers-color-scheme: dark)');
let theme;
try { theme = localStorage.getItem('theme'); } catch {}
root.dataset.theme = theme || (system.matches ? 'dark' : 'light');
byId('theme').onclick = () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('theme', root.dataset.theme); } catch {}
};
const menu = byId('toggle');
menu.onclick = () => menu.setAttribute('aria-expanded', byId('nav').classList.toggle('visible'));

function parse(path) {
  const match = /^([ubgc])_([a-z2-7]{26})$/i.exec(path);
  if (match) return {kind: {u:'Profile', b:'Bot', g:'Group', c:'Channel'}[match[1].toLowerCase()], path:path.toLowerCase(), id:'@' + path.toLowerCase()};
  const pack = /^(addstickers|addemoji)\/([a-z0-9_]{1,64})$/i.exec(path);
  if (pack) return {kind:pack[1].toLowerCase() === 'addemoji' ? 'Emoji pack' : 'Sticker pack', path:pack[1].toLowerCase() + '/' + pack[2], id:pack[2]};
}
async function copy(element, status) {
  try {
    await navigator.clipboard.writeText(element.textContent);
    status.textContent = 'Copied.';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(element);
    const selection = getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    status.textContent = 'Select Copy in your browser.';
  }
}
function render() {
  const show = location.hash.startsWith('#/');
  byId('content').hidden = show;
  byId('landing').hidden = !show;
  if (!show) return;
  const item = parse(location.hash.slice(2));
  byId('kind').textContent = item?.kind || 'Unavailable link';
  byId('description').textContent = item ? 'Open this link in FTGram Desktop. Access depends on availability and membership.' : 'This link is invalid or unsupported. Private group invitations are not available yet.';
  byId('status').textContent = '';
  byId('value').textContent = item?.id || '';
  byId('open').hidden = byId('copy').hidden = !item;
  byId('open').removeAttribute('href');
  if (item) byId('open').href = 'ftgram://' + item.path;
  byId('copy').onclick = () => copy(byId('value'), byId('status'));
  scrollTo(0,0);
}
addEventListener('hashchange', render);
render();

if (byId('maker')) {
  const result = byId('result'), notice = byId('notice'), share = byId('share');
  byId('id').oninput = () => {
    result.hidden = share.hidden = true;
    notice.textContent = '';
  };
  byId('maker').onsubmit = event => {
    event.preventDefault();
    const item = parse(byId('id').value.trim().replace(/^@/, ''));
    result.hidden = share.hidden = !item;
    notice.textContent = item ? 'Your public link' : 'Enter a public ID or a valid pack path.';
    if (item) result.textContent = result.href = new URL('../#/' + item.path, location.href).href;
  };
  share.onclick = () => copy(result, notice);
}

const check = byId('check');
if (check) check.onclick = async () => {
  const status = byId('release'), link = byId('download');
  const repo = 'ftgram/ftgram-desktop';
  check.disabled = link.hidden = true;
  status.textContent = 'Checking GitHub Releases…';
  try {
    const response = await fetch('https://api.github.com/repos/' + repo + '/releases/latest', {
      credentials:'omit', referrerPolicy:'no-referrer', signal:AbortSignal.timeout(10000)
    });
    if (response.status === 404) {
      status.textContent = 'No public Windows release is available here yet.';
      return;
    }
    if (!response.ok) throw Error();
    const release = await response.json();
    const asset = release.assets.find(a => a.name === 'FTGram.exe' && a.state === 'uploaded');
    if (!asset || !/^[a-z0-9][a-z0-9._-]*$/i.test(release.tag_name)) {
      status.textContent = 'No Windows executable found in the latest release.';
      return;
    }
    link.href = 'https://github.com/' + repo + '/releases/download/' + release.tag_name + '/FTGram.exe';
    status.textContent = release.tag_name + ' · ' + (asset.size / 1048576).toFixed(1) + ' MiB';
    if (/^sha256:[a-f0-9]{64}$/.test(asset.digest)) status.textContent += ' · ' + asset.digest;
    link.hidden = false;
  } catch {
    status.textContent = 'Unable to check releases. Please try again later.';
  } finally { check.disabled = false; }
};
