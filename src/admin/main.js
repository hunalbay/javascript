import '../styles/tokens.css';
import './admin.css';
import { h } from '../ui/dom.js';
import { GIFT_PUBLIC_KEY } from '../data/giftKey.js';
import {
  generateKeyPair,
  signGiftCode,
  normalizePlayerId,
  cleanLabel,
  isValidLabel,
  MAX_GIFT_GEMS,
  MAX_LABEL_LENGTH,
  EVERYONE,
} from '../systems/giftCodes.js';
import { createAdminStore, keysMatch } from './store.js';

// Yönetici sayfası: anahtar yönetimi, hediye kodu ve yönetici (sınırsız elmas) kodu üretimi.
// Gizli anahtar yalnızca bu tarayıcının yerel deposunda tutulur; hiçbir yere gönderilmez.

const store = createAdminStore();
const root = document.getElementById('admin');

function copyButton(getText) {
  const btn = h('button', { class: 'abtn abtn--ghost', type: 'button', text: 'Kopyala' });
  btn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(getText());
      btn.textContent = 'Kopyalandı ✓';
    } catch {
      btn.textContent = 'Elle kopyala';
    }
    setTimeout(() => (btn.textContent = 'Kopyala'), 1800);
  });
  return btn;
}

function message(text, kind = 'info') {
  return h('p', { class: `amsg amsg--${kind}`, text });
}

function download(name, text) {
  const a = h('a', { href: URL.createObjectURL(new Blob([text], { type: 'application/json' })), download: name });
  document.body.append(a);
  a.click();
  a.remove();
}

// ——— Anahtar bölümü ———
function keySection() {
  const keys = store.loadKeys();
  const box = h('section', { class: 'acard' }, [h('h2', { text: '1. Anahtar' })]);

  if (!keys) {
    const restore = h('textarea', { class: 'abox', rows: 4, placeholder: 'Yedek dosyasının içeriğini buraya yapıştır' });
    const fileInput = h('input', { type: 'file', accept: 'application/json,.json' });
    const feedback = h('p', { class: 'amsg' });
    fileInput.addEventListener('change', async () => {
      restore.value = (await fileInput.files[0]?.text()) ?? '';
    });
    box.append(
      message('Bu tarayıcıda anahtar yok. İlk kez kuruyorsan yeni anahtar oluştur; daha önce oluşturduysan yedekten yükle.'),
      h('div', { class: 'arow' }, [
        h('button', {
          class: 'abtn',
          type: 'button',
          text: 'Yeni anahtar oluştur',
          onClick: async () => {
            store.saveKeys(await generateKeyPair());
            render();
          },
        }),
      ]),
      h('h3', { text: 'Yedekten yükle' }),
      fileInput,
      restore,
      h('div', { class: 'arow' }, [
        h('button', {
          class: 'abtn abtn--ghost',
          type: 'button',
          text: 'Yükle',
          onClick: () => {
            try {
              store.saveKeys(store.parseBackup(restore.value));
              render();
            } catch (err) {
              feedback.textContent = err.message;
              feedback.className = 'amsg amsg--error';
            }
          },
        }),
      ]),
      feedback,
    );
    return box;
  }

  const publicText = JSON.stringify(keys.publicJwk);
  const publicBox = h('textarea', { class: 'abox', rows: 3, readonly: true });
  publicBox.value = publicText;
  let status;
  if (!GIFT_PUBLIC_KEY) {
    status = message(
      'Oyuna henüz açık anahtar eklenmedi. Aşağıdaki AÇIK anahtarı geliştiriciye gönder; oyuna eklenince kodların çalışır.',
      'warn',
    );
  } else if (keysMatch(GIFT_PUBLIC_KEY, keys.publicJwk)) {
    status = message('Anahtar hazır ve oyundaki anahtarla eşleşiyor. Ürettiğin kodlar oyunda çalışır.', 'ok');
  } else {
    status = message('Bu anahtar oyundakiyle EŞLEŞMİYOR. Bu anahtarla ürettiğin kodlar oyunda çalışmaz.', 'error');
  }

  box.append(
    status,
    h('h3', { text: 'Açık anahtar (gizli değil, oyuna eklenir)' }),
    publicBox,
    h('div', { class: 'arow' }, [copyButton(() => publicText)]),
    h('h3', { text: 'Gizli anahtar' }),
    message(
      'Gizli anahtarı kimseyle paylaşma. Bilgisayar değişirse veya tarayıcı verileri silinirse kaybolur: mutlaka yedekle ve yedeği güvenli bir yerde sakla.',
      'warn',
    ),
    h('div', { class: 'arow' }, [
      h('button', {
        class: 'abtn',
        type: 'button',
        text: 'Gizli anahtarı yedekle (dosya indir)',
        onClick: () => download('fabrika-tycoon-yonetici-anahtari.json', store.backupText()),
      }),
      h('button', {
        class: 'abtn abtn--danger',
        type: 'button',
        text: 'Anahtarı bu tarayıcıdan sil',
        onClick: () => {
          if (confirm('Anahtar bu tarayıcıdan silinecek. Yedeğin yoksa bir daha kod üretemezsin. Emin misin?')) {
            store.clearKeys();
            render();
          }
        },
      }),
    ]),
  );
  return box;
}

// ——— Kod üretme bölümleri ———
const EXPIRY_OPTIONS = [
  { label: 'Süresiz', hours: 0 },
  { label: '24 saat', hours: 24 },
  { label: '3 gün', hours: 72 },
  { label: '7 gün', hours: 168 },
  { label: '30 gün', hours: 720 },
];

const formatDate = (ms) => new Date(ms).toLocaleString('tr-TR', { dateStyle: 'medium', timeStyle: 'short' });

/**
 * @param opts.type 'gift' | 'admin'
 * @param opts.allowEveryone hediye kodunda "herkes / tek oyuncu" seçimi
 */
function codeSection({ title, hint, withGems, type, allowEveryone = false }) {
  const keys = store.loadKeys();
  let everyone = allowEveryone;
  const player = h('input', { class: 'ainput', type: 'text', placeholder: 'Örnek: K7Q2-9XMP', autocomplete: 'off', spellcheck: 'false' });
  const playerLabel = h('label', { class: 'alabel', hidden: everyone }, ['Oyuncu kodu', player]);
  const gems = withGems ? h('input', { class: 'ainput', type: 'number', min: 1, max: MAX_GIFT_GEMS, value: 100, inputmode: 'numeric' }) : null;
  const label = allowEveryone
    ? h('input', { class: 'ainput', type: 'text', maxlength: MAX_LABEL_LENGTH, placeholder: 'Örnek: YILBAŞI (isteğe bağlı)', autocomplete: 'off' })
    : null;
  const expiry = allowEveryone
    ? h('select', { class: 'ainput' }, EXPIRY_OPTIONS.map((o, i) => h('option', { value: String(i), text: o.label })))
    : null;
  const output = h('textarea', { class: 'abox', rows: 4, readonly: true, hidden: true });
  const summary = h('p', { class: 'amsg amsg--ok', hidden: true });
  const feedback = h('p', { class: 'amsg', hidden: true });
  const copy = copyButton(() => output.value);
  copy.hidden = true;

  const modeButtons = allowEveryone
    ? [
        { value: true, text: 'Herkes kullanabilir' },
        { value: false, text: 'Tek oyuncuya özel' },
      ].map((m) => {
        const btn = h('button', { class: 'abtn abtn--chip', type: 'button', text: m.text });
        btn.addEventListener('click', () => {
          everyone = m.value;
          syncMode();
        });
        btn.dataset.mode = String(m.value);
        return btn;
      })
    : [];
  function syncMode() {
    for (const b of modeButtons) b.classList.toggle('is-active', b.dataset.mode === String(everyone));
    playerLabel.hidden = everyone;
    hide();
  }

  function hide() {
    output.hidden = true; // eski kod yanlışlıkla gönderilmesin
    copy.hidden = true;
    summary.hidden = true;
  }

  const generate = h('button', {
    class: 'abtn',
    type: 'button',
    text: 'Kod üret',
    disabled: !keys,
    onClick: async () => {
      feedback.hidden = true;
      const playerId = everyone ? EVERYONE : normalizePlayerId(player.value);
      if (!playerId) return fail('Oyuncu kodu geçersiz. Oyuncunun Daha Fazla sekmesindeki 8 karakterlik kodu gir (örnek: K7Q2-9XMP).');
      const amount = withGems ? Number(gems.value) : 0;
      if (withGems && !(Number.isInteger(amount) && amount > 0 && amount <= MAX_GIFT_GEMS)) {
        return fail(`Elmas miktarı 1 ile ${MAX_GIFT_GEMS.toLocaleString('tr-TR')} arasında tam sayı olmalı.`);
      }
      const name = label ? cleanLabel(label.value) : null;
      if (name && !isValidLabel(name)) {
        return fail(`Kod adı en fazla ${MAX_LABEL_LENGTH} karakter olmalı; harf, rakam, boşluk ve - _ . ! kullanılabilir.`);
      }
      const hours = expiry ? EXPIRY_OPTIONS[Number(expiry.value)].hours : 0;
      const expiresAt = hours ? Date.now() + hours * 3600_000 : null;
      const code = await signGiftCode({ type, playerId, gems: amount, label: name, expiresAt }, keys.privateJwk);
      if (!everyone) player.value = playerId;
      output.value = code;
      output.hidden = false;
      copy.hidden = false;
      const who = everyone ? 'Herkes, her oyuncu bir kez' : `Yalnızca ${playerId}, bir kez`;
      const until = expiresAt ? `${formatDate(expiresAt)} tarihine kadar geçerli` : 'süresiz';
      summary.textContent = `${who} · ${until}${name ? ` · Oyunda "${name}" adıyla görünür` : ''}`;
      summary.hidden = false;
      store.addHistory({ type, playerId, gems: amount, label: name, expiresAt, at: Date.now() });
      renderHistory();
    },
  });

  function fail(text) {
    hide();
    feedback.textContent = text;
    feedback.className = 'amsg amsg--error';
    feedback.hidden = false;
  }

  if (allowEveryone) syncMode();

  return h('section', { class: 'acard' }, [
    h('h2', { text: title }),
    message(hint),
    allowEveryone ? h('div', { class: 'arow' }, modeButtons) : null,
    playerLabel,
    withGems ? h('label', { class: 'alabel' }, ['Elmas miktarı', gems]) : null,
    label ? h('label', { class: 'alabel' }, ['Kod adı (oyuncuya gösterilir)', label]) : null,
    expiry ? h('label', { class: 'alabel' }, ['Geçerlilik süresi', expiry]) : null,
    h('div', { class: 'arow' }, [generate]),
    keys ? null : message('Kod üretmek için önce anahtar oluştur veya yükle.', 'warn'),
    feedback,
    summary,
    output,
    h('div', { class: 'arow' }, [copy]),
  ]);
}

const historyList = h('ol', { class: 'ahistory' });
function renderHistory() {
  const items = store.history().slice(-20).reverse();
  historyList.replaceChildren(
    ...items.map((e) =>
      h('li', {
        text: [
          new Date(e.at).toLocaleString('tr-TR'),
          e.playerId === EVERYONE ? 'Herkes' : e.playerId,
          e.type === 'admin' ? 'Yönetici kodu (sınırsız elmas)' : `${e.gems} elmas`,
          e.label ? `"${e.label}"` : null,
          e.expiresAt ? `son: ${formatDate(e.expiresAt)}` : null,
        ]
          .filter(Boolean)
          .join(' · '),
      }),
    ),
  );
  if (!items.length) historyList.append(h('li', { class: 'ahistory__empty', text: 'Henüz kod üretilmedi.' }));
}

function render() {
  root.replaceChildren(
    h('header', { class: 'ahead' }, [
      h('h1', { text: 'Fabrika Tycoon · Yönetici' }),
      h('p', {
        text: 'Hediye kodunu herkese açık üretip duyurabilir ya da tek bir oyuncuya özel üretebilirsin. Her oyuncu bir kodu yalnızca bir kez kullanır.',
      }),
    ]),
    keySection(),
    codeSection({
      title: '2. Hediye kodu (elmas gönder)',
      hint: '"Herkes kullanabilir" seçiliyken üretilen kodu istediğin yerde paylaş; kodu giren her oyuncu bir kez elmas alır. Oyuncu kodu Daha Fazla → Hediye kodu alanına yapıştırır. Not: sunucu olmadığı için "ilk X kişi" sınırı konamıyor; kampanyayı sınırlamak için geçerlilik süresi seç.',
      withGems: true,
      type: 'gift',
      allowEveryone: true,
    }),
    codeSection({
      title: '3. Yönetici kodu (sınırsız elmas)',
      hint: 'Kendi oyuncu kodunu gir. Bu kodu kullanan cihazda elmaslar sınırsız olur ve harcayınca azalmaz. Yalnızca kendin için kullan.',
      withGems: false,
      type: 'admin',
    }),
    h('section', { class: 'acard' }, [h('h2', { text: 'Son üretilen kodlar' }), historyList]),
  );
  renderHistory();
}

render();
