// Olay efekti ikonları (SVG). Gerçek illüstrasyon gelince yalnızca bu dosya değişir.
const O = '#1b1a2e';
const svg = (body) =>
  `<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">${body}</svg>`;

export const incidentArt = {
  // Kavga: patlama yıldızı + yumruklar
  fight: svg(`
    <path d="M24 3l5 9 10-4-3 10 10 4-9 6 6 9-11-1-2 10-6-8-6 8-2-10-11 1 6-9-9-6 10-4-3-10 10 4z"
      fill="#ffd13d" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M17 19h8a3 3 0 0 1 0 6h-8a3 3 0 0 1 0-6zM23 25h5a3 3 0 0 1 0 6h-5" fill="#f2b98d" stroke="${O}" stroke-width="2"/>
    <path d="M26 18l3-3M30 21l4-1M14 30l-3 3" stroke="#e2574c" stroke-width="2.4" stroke-linecap="round"/>`),

  // Tıkalı ark: su damlası + çarpı
  water: svg(`
    <path d="M22 6c6 9 12 15 12 22a12 12 0 0 1-24 0c0-7 6-13 12-22z" fill="#5bb8f0" stroke="${O}" stroke-width="2.2"/>
    <path d="M16 28c0 4 3 7 6 7" stroke="#d6efff" stroke-width="2.4" stroke-linecap="round" fill="none"/>
    <circle cx="36" cy="34" r="9" fill="#e2574c" stroke="${O}" stroke-width="2.2"/>
    <path d="M32 30l8 8M40 30l-8 8" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>`),

  // İnat: öfke bulutu
  stubborn: svg(`
    <path d="M10 30a8 8 0 0 1 3-15 10 10 0 0 1 19-3 8 8 0 0 1 8 13 6 6 0 0 1-4 11H14a6 6 0 0 1-4-6z"
      fill="#6b7290" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M17 20l5 3M31 20l-5 3" stroke="${O}" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M19 30c3-3 7-3 10 0" stroke="${O}" stroke-width="2.4" stroke-linecap="round" fill="none"/>
    <path d="M22 37l-3 8 5-4 1 5 3-9" fill="#ffd13d" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/>`),

  // Yem bitti: boş yemlik
  hunger: svg(`
    <path d="M6 22h36l-4 16H10z" fill="#b0763f" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M9 27h30" stroke="#7f4f24" stroke-width="2"/>
    <path d="M14 22c1-3 3-4 4-2M30 22c1-2 2-3 3-1" stroke="#e8c45a" stroke-width="2" stroke-linecap="round" fill="none"/>
    <circle cx="36" cy="12" r="8" fill="#e2574c" stroke="${O}" stroke-width="2.2"/>
    <path d="M36 7v6" stroke="#fff" stroke-width="2.8" stroke-linecap="round"/><circle cx="36" cy="16.5" r="1.6" fill="#fff"/>`),

  // Kırık tekerlek
  broken: svg(`
    <path d="M24 8a16 16 0 0 0-14 23l14-7z" fill="#c98a4b" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M27 9a16 16 0 0 1 10 26l-11-9z" fill="#c98a4b" stroke="${O}" stroke-width="2.2" stroke-linejoin="round" transform="translate(3 2)"/>
    <circle cx="24" cy="24" r="4" fill="#7f4f24" stroke="${O}" stroke-width="2"/>
    <path d="M24 24l-8-11M24 24l-11 4" stroke="${O}" stroke-width="2"/>
    <path d="M18 40l4-5 3 3 4-5" stroke="#e2574c" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`),
  // Grev: elinde pankart, üstünde çarpı
  strike: svg(`
    <path d="M24 44V22" stroke="#8b5a2b" stroke-width="3" stroke-linecap="round"/>
    <rect x="7" y="5" width="34" height="19" rx="2.4" fill="#f4efe6" stroke="${O}" stroke-width="2.2"/>
    <path d="M17 9l14 11M31 9 17 20" stroke="#e2574c" stroke-width="3.2" stroke-linecap="round"/>
    <path d="M14 44c0-5 4-8 10-8s10 3 10 8" fill="#e07b39" stroke="${O}" stroke-width="2"/>`),

  // Sönmüş ocak: soğuk kor ve tüten duman
  fire: svg(`
    <path d="M8 40h32l-3 6H11z" fill="#5d6577" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M12 40c0-4 3-6 6-5 1-3 5-4 7-1 3-2 7 0 7 3 2 0 4 1 4 3z" fill="#3b3f4d" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>
    <circle cx="19" cy="38" r="1.4" fill="#ff8a3d"/><circle cx="28" cy="37.4" r="1.2" fill="#ff8a3d"/>
    <path d="M18 30c-3-4 3-6 0-10s3-6 1-10M28 29c-2-3 2-5 0-8s2-5 1-8" stroke="#9aa3b5" stroke-width="3" stroke-linecap="round" fill="none"/>
    <circle cx="38" cy="12" r="8" fill="#5bb8f0" stroke="${O}" stroke-width="2.2"/>
    <path d="M38 7.4c2.4 3 3.6 4.6 3.6 6.4a3.6 3.6 0 0 1-7.2 0c0-1.8 1.2-3.4 3.6-6.4z" fill="#fff"/>`),

  // Kör testere: kırık dişli bıçak
  saw: svg(`
    <path d="M4 18h28v12l-3 3-3-3-3 3-3-3-3 3-3-3-3 3-3-3-3 3-2-3z" fill="#c9ced8" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M32 16h8a4 4 0 0 1 4 4v8a4 4 0 0 1-4 4h-8z" fill="#c98a4b" stroke="${O}" stroke-width="2.2"/>
    <rect x="35" y="21" width="5" height="6" rx="2" fill="#7f4f24"/>
    <path d="M9 23l6 4M20 21l5 5" stroke="#e2574c" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M6 40l6 4M18 42l2-5M28 40l4 4" stroke="#9aa3b5" stroke-width="2.2" stroke-linecap="round"/>`),

  // Sıkışan değirmen taşı
  jam: svg(`
    <ellipse cx="24" cy="30" rx="18" ry="9" fill="#a8a29a" stroke="${O}" stroke-width="2.2"/>
    <ellipse cx="24" cy="26" rx="18" ry="9" fill="#c9c3ba" stroke="${O}" stroke-width="2.2"/>
    <ellipse cx="24" cy="26" rx="4" ry="2" fill="#5d5a6b" stroke="${O}" stroke-width="1.6"/>
    <path d="M12 23l6 2M30 22l6 2M22 30l3 1" stroke="#a8a29a" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M30 3l-4 9 6-2-3 9" stroke="#ffd13d" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    <path d="M30 3l-4 9 6-2-3 9" stroke="${O}" stroke-width="1" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`),

  // Yakıt bitti: bidon ve boş gösterge
  fuel: svg(`
    <path d="M8 14l6-6h14l6 6v28a3 3 0 0 1-3 3H11a3 3 0 0 1-3-3z" fill="#d9412f" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>
    <rect x="16" y="4" width="9" height="5" rx="1.4" fill="#5d6577" stroke="${O}" stroke-width="1.8"/>
    <path d="M13 22l16 14M29 22 13 36" stroke="#a5301f" stroke-width="2.6" stroke-linecap="round"/>
    <circle cx="37" cy="34" r="9" fill="#f4efe6" stroke="${O}" stroke-width="2.2"/>
    <path d="M37 34l-6-3" stroke="#e2574c" stroke-width="2.6" stroke-linecap="round"/>
    <text x="31" y="41" font-size="5" font-family="sans-serif" font-weight="900" fill="${O}">E</text>`),
  // Vardiya karıştı: saat ve soru işareti
  shift: svg(`
    <circle cx="22" cy="26" r="16" fill="#f4efe6" stroke="${O}" stroke-width="2.4"/>
    <path d="M22 14v2M22 36v2M10 26h2M32 26h2" stroke="${O}" stroke-width="2" stroke-linecap="round"/>
    <path d="M22 26V18M22 26l6 4" stroke="${O}" stroke-width="2.6" stroke-linecap="round"/>
    <circle cx="38" cy="11" r="8" fill="#ffd13d" stroke="${O}" stroke-width="2.2"/>
    <path d="M35.4 9c0-2 1.2-3 2.8-3s2.8 1 2.8 2.6c0 2.4-2.8 2.4-2.8 4.4" stroke="${O}" stroke-width="2" fill="none" stroke-linecap="round"/>
    <circle cx="38.2" cy="16" r="1.2" fill="${O}"/>`),

  // İplik koptu: makara ve kopuk iplik
  thread: svg(`
    <rect x="8" y="8" width="20" height="5" rx="2" fill="#c98a4b" stroke="${O}" stroke-width="2"/>
    <rect x="8" y="35" width="20" height="5" rx="2" fill="#c98a4b" stroke="${O}" stroke-width="2"/>
    <rect x="11" y="13" width="14" height="22" fill="#5b8def" stroke="${O}" stroke-width="2"/>
    <path d="M11 18h14M11 23h14M11 28h14" stroke="#3a6bc8" stroke-width="1.6"/>
    <path d="M25 24c6 0 8 3 10 6" stroke="#5b8def" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <path d="M39 34c2 2 3 5 2 9" stroke="#5b8def" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <path d="M35 32l3-1M37 35l3 0" stroke="#e2574c" stroke-width="2.2" stroke-linecap="round"/>`),

  // Bant sıkıştı: üst üste devrilmiş kutular
  belt: svg(`
    <path d="M3 36h42" stroke="${O}" stroke-width="6" stroke-linecap="round"/>
    <path d="M3 36h42" stroke="#5d6577" stroke-width="3.4" stroke-linecap="round" stroke-dasharray="3 3"/>
    <g stroke="${O}" stroke-width="2"><rect x="10" y="22" width="11" height="12" rx="2" fill="#d9412f"/>
    <rect x="20" y="16" width="11" height="12" rx="2" fill="#3f9a4a" transform="rotate(24 25 22)"/>
    <rect x="29" y="22" width="11" height="12" rx="2" fill="#ffc83d" transform="rotate(-14 34 28)"/></g>
    <path d="M24 4l-2 7M30 5l-4 6M18 6l2 6" stroke="#e2574c" stroke-width="2.4" stroke-linecap="round"/>`),

  // Lastik patladı: yassı lastik ve patlama
  tire: svg(`
    <path d="M6 38c0-14 8-24 18-24s18 10 18 24z" fill="#2f3342" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M13 38c0-9 5-16 11-16s11 7 11 16z" fill="#8a8f9c" stroke="${O}" stroke-width="2"/>
    <circle cx="24" cy="34" r="3" fill="#c9ced8" stroke="${O}" stroke-width="1.6"/>
    <path d="M2 40h44" stroke="${O}" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M36 6l1.6 4 4-1.6-1.6 4 4 1.6-4 1.6 1.6 4-4-1.6-1.6 4-1.6-4-4 1.6 1.6-4-4-1.6 4-1.6-1.6-4 4 1.6z" fill="#ffd13d" stroke="${O}" stroke-width="1.4" stroke-linejoin="round"/>`),

  // Elektrik kesildi: sönük ampul ve kırık yıldırım
  power: svg(`
    <path d="M22 4a12 12 0 0 0-7 22c2 2 2 4 2 6h10c0-2 0-4 2-6A12 12 0 0 0 22 4z" fill="#6b7290" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>
    <rect x="16" y="32" width="12" height="4" rx="1" fill="#9aa3b5" stroke="${O}" stroke-width="1.8"/>
    <rect x="17" y="36" width="10" height="4" rx="1" fill="#9aa3b5" stroke="${O}" stroke-width="1.8"/>
    <path d="M19 18l3 4 3-4" stroke="#3b3f4d" stroke-width="1.8" fill="none"/>
    <circle cx="37" cy="34" r="9" fill="#e2574c" stroke="${O}" stroke-width="2.2"/>
    <path d="M38 27.6l-4 6h3.4l-2 6" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`),
  // Proje gecikti: proje kâğıdı ve kum saati
  blueprint: svg(`
    <rect x="4" y="8" width="28" height="32" rx="2" fill="#3a6bc8" stroke="${O}" stroke-width="2.2"/>
    <path d="M8 14h20M8 20h14M8 26h18M8 32h10" stroke="#bfe6fb" stroke-width="1.6"/>
    <rect x="13" y="22" width="8" height="10" fill="none" stroke="#bfe6fb" stroke-width="1.4"/>
    <path d="M32 18h12M32 44h12M34 18c0 8 8 9 8 13s-8 5-8 13M42 18c0 8-8 9-8 13s8 5 8 13" fill="#ffd13d" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M35 40h6l-3-4z" fill="#c98a12"/>`),

  // Aşırı ısınma: kırmızı termometre ve buhar
  heat: svg(`
    <path d="M20 6a5 5 0 0 1 10 0v22a9 9 0 1 1-10 0z" fill="#f4efe6" stroke="${O}" stroke-width="2.4"/>
    <path d="M25 10v22" stroke="#e2574c" stroke-width="4" stroke-linecap="round"/>
    <circle cx="25" cy="35" r="6" fill="#e2574c" stroke="${O}" stroke-width="2"/>
    <path d="M30 12h4M30 18h4M30 24h4" stroke="${O}" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M10 20c-3-3 2-5-1-8M40 22c3-3-2-5 1-8M8 34c-3-3 2-5-1-8" stroke="#ff8a3d" stroke-width="2.4" stroke-linecap="round" fill="none"/>`),

  // Robot kol arızası: kırık kol ve kıvılcım
  robot: svg(`
    <rect x="6" y="38" width="16" height="6" rx="1.4" fill="#5d6577" stroke="${O}" stroke-width="2"/>
    <path d="M14 38V26l10-8" fill="none" stroke="#ff8a3d" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M14 38V26l10-8" fill="none" stroke="${O}" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" opacity=".6"/>
    <circle cx="14" cy="26" r="3" fill="#5d6577" stroke="${O}" stroke-width="1.6"/>
    <path d="M30 14l8 -6M32 20l9 2" stroke="#ff8a3d" stroke-width="5" stroke-linecap="round"/>
    <path d="M26 13l2 3-3 1 3 2" stroke="#ffd13d" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <g fill="#ffd13d" stroke="${O}" stroke-width="1"><circle cx="28" cy="24" r="1.6"/><circle cx="24" cy="8" r="1.3"/><circle cx="34" cy="28" r="1.2"/></g>`),

  // Raylar kaydı: eğik ray ve uyarı işareti
  rail: svg(`
    <path d="M4 40l18-10M14 44l18-10M28 26l14-6M34 32l10-4" stroke="#5d6577" stroke-width="3" stroke-linecap="round"/>
    <path d="M7 44l6-12M15 40l6-12M23 36l6-12M33 32l3-10M40 30l2-9" stroke="#7a5134" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M24 2l12 20H12z" fill="#ffd13d" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M24 9v6" stroke="${O}" stroke-width="2.6" stroke-linecap="round"/><circle cx="24" cy="18.4" r="1.4" fill="${O}"/>`),

  // Vinç sıkıştı: vinç ve sallanan konteyner
  crane: svg(`
    <path d="M10 46V6h4v40M10 6h32v4H10" fill="#f2c14e" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M10 14l4 5M14 14l-4 5M10 26l4 5M14 26l-4 5" stroke="${O}" stroke-width="1.2"/>
    <path d="M34 10v12" stroke="${O}" stroke-width="1.6"/>
    <rect x="24" y="22" width="20" height="10" fill="#d9412f" stroke="${O}" stroke-width="2" transform="rotate(14 34 27)"/>
    <path d="M38 36l4 4M42 36l-4 4" stroke="#e2574c" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M20 14c2 0 3 1 3 3" stroke="#e2574c" stroke-width="2" fill="none" stroke-linecap="round"/>`),
  // Toplantı uzadı: masa, konuşma balonları ve saat
  meeting: svg(`
    <path d="M4 34h40l-3 6H7z" fill="#c98a4b" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M10 40v6M38 40v6" stroke="${O}" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M4 6h20v12H12l-4 4v-4H4z" fill="#ffffff" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M8 11h12M8 14h8" stroke="#9aa3b5" stroke-width="1.6"/>
    <path d="M44 14H26v10h10l4 4v-4h4z" fill="#ffd13d" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M30 18h4M36 18h4" stroke="${O}" stroke-width="2" stroke-linecap="round"/>
    <circle cx="24" cy="30" r="6" fill="#f4efe6" stroke="${O}" stroke-width="2"/>
    <path d="M24 26.4V30l2.4 1.4" stroke="#e2574c" stroke-width="1.8" stroke-linecap="round" fill="none"/>`),

  // Uçuş ertelendi: uçak ve çarpı
  flight: svg(`
    <g transform="rotate(-20 22 24)">
      <path d="M4 24c0-2 2-3 4-3h24l8 3-8 3H8c-2 0-4-1-4-3z" fill="#ffffff" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M18 21l-5-11h5l10 11zM18 27l-5 11h5l10-11z" fill="#2f6fbf" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>
      <path d="M7 21l-3-6h3l5 6z" fill="#e2302d" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/>
    </g>
    <circle cx="38" cy="36" r="9" fill="#e2574c" stroke="${O}" stroke-width="2.2"/>
    <path d="M34 32l8 8M42 32l-8 8" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>`),

  // Baraj kapağı tıkandı: dolu su ve kapalı kapak
  dam: svg(`
    <path d="M2 10c6 2 10-2 16 0v30H2z" fill="#4f9ad8" stroke="${O}" stroke-width="2"/>
    <path d="M4 18h10M4 26h12M4 34h10" stroke="#bfe6fb" stroke-width="1.6"/>
    <path d="M16 6h14l4 38H16z" fill="#c9ced8" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>
    <rect x="19" y="30" width="10" height="10" fill="#5d6577" stroke="${O}" stroke-width="2"/>
    <path d="M19 30l10 10M29 30 19 40" stroke="#e2574c" stroke-width="2.2"/>
    <path d="M38 14l-4 4M42 20l-6 2M40 8l-4 6" stroke="#ffd13d" stroke-width="2.4" stroke-linecap="round"/>`),

  // Kızak sıkıştı: eğik gemi ve zincir
  ship: svg(`
    <g transform="rotate(10 24 26)">
      <path d="M4 22h36l-6 12H10z" fill="#2c3550" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M6 24h32" stroke="#e2302d" stroke-width="2.4"/>
      <path d="M10 22v-8h10v8z" fill="#f2efe6" stroke="${O}" stroke-width="1.8"/>
    </g>
    <path d="M2 40l44 6" stroke="#7a5134" stroke-width="3" stroke-linecap="round"/>
    <g fill="none" stroke="#9aa3b5" stroke-width="2"><circle cx="40" cy="10" r="2.6"/><circle cx="40" cy="16" r="2.6"/><circle cx="40" cy="22" r="2.6"/></g>
    <path d="M30 4l2 4M34 2v4" stroke="#e2574c" stroke-width="2.2" stroke-linecap="round"/>`),

  // Sunucular çöktü: kabin, kırmızı ışıklar ve uyarı
  server: svg(`
    <rect x="6" y="4" width="24" height="40" rx="2.4" fill="#2f3342" stroke="${O}" stroke-width="2.2"/>
    <g fill="#4a5068" stroke="${O}" stroke-width="1.2"><rect x="9" y="8" width="18" height="7" rx="1"/><rect x="9" y="18" width="18" height="7" rx="1"/><rect x="9" y="28" width="18" height="7" rx="1"/></g>
    <g fill="#e2574c"><circle cx="23" cy="11.5" r="1.4"/><circle cx="23" cy="21.5" r="1.4"/><circle cx="23" cy="31.5" r="1.4"/></g>
    <path d="M12 11.5h6M12 21.5h6M12 31.5h6" stroke="#9aa3b5" stroke-width="1.4"/>
    <path d="M36 20l9 16H27z" fill="#ffd13d" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M36 25.6v4.4" stroke="${O}" stroke-width="2.4" stroke-linecap="round"/><circle cx="36" cy="33" r="1.3" fill="${O}"/>`),

  // Vize krizi: pasaport ve kırmızı ret damgası
  visa: svg(`
    <rect x="6" y="6" width="24" height="34" rx="2.4" fill="#7a2335" stroke="${O}" stroke-width="2.2"/>
    <circle cx="18" cy="20" r="6" fill="none" stroke="#ffc83d" stroke-width="1.8"/>
    <path d="M12 20h12M18 14c-2 3-2 9 0 12M18 14c2 3 2 9 0 12" stroke="#ffc83d" stroke-width="1.2" fill="none"/>
    <path d="M12 32h12" stroke="#ffc83d" stroke-width="1.6"/>
    <g transform="rotate(-16 34 32)">
      <rect x="22" y="26" width="24" height="11" rx="2" fill="#ffffff" stroke="#e2302d" stroke-width="2.4"/>
      <path d="M26 31.5h16" stroke="#e2302d" stroke-width="3" stroke-linecap="round"/>
    </g>`),

  // Sinyal kesildi: uydu ve kırık dalga
  satellite: svg(`
    <g transform="rotate(-24 20 20)">
      <rect x="2" y="16" width="10" height="8" fill="#2f6fbf" stroke="${O}" stroke-width="1.8"/>
      <rect x="26" y="16" width="10" height="8" fill="#2f6fbf" stroke="${O}" stroke-width="1.8"/>
      <rect x="13" y="13" width="12" height="14" rx="2" fill="#e8b84a" stroke="${O}" stroke-width="2"/>
    </g>
    <path d="M30 32q4 2 5 6M33 28q6 3 8 10" stroke="#9aa3b5" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-dasharray="3 3"/>
    <circle cx="38" cy="38" r="8" fill="#e2574c" stroke="${O}" stroke-width="2.2"/>
    <path d="M34.6 34.6l6.8 6.8M41.4 34.6l-6.8 6.8" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>`),

  // Fırtına uyarısı: kara bulut, şimşek ve yağmur
  storm: svg(`
    <path d="M10 26c-5 0-8-3-8-7s3-7 8-7c1-5 6-8 11-8 6 0 10 4 11 9 5 0 9 3 9 7s-4 6-9 6z" fill="#5d6577" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M24 26l-6 10h6l-4 10 12-14h-6l4-6z" fill="#ffd13d" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M8 32l-2 6M14 32l-2 6M36 32l-2 6M42 30l-2 6" stroke="#5bb8f0" stroke-width="2.4" stroke-linecap="round"/>`),

  // Fırlatma ertelendi: roket ve geri sayım saati
  rocket: svg(`
    <path d="M18 4c5 4 7 10 7 18v12H11V22c0-8 2-14 7-18z" fill="#f4efe6" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M11.4 14h13.2" stroke="#e2302d" stroke-width="2.4"/>
    <circle cx="18" cy="22" r="3" fill="#5bb8f0" stroke="${O}" stroke-width="1.6"/>
    <path d="M11 28l-5 8 5-2zM25 28l5 8-5-2z" fill="#e2302d" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M14 34c0 3 2 6 4 8 2-2 4-5 4-8" fill="#9aa3b5" stroke="${O}" stroke-width="1.6"/>
    <circle cx="37" cy="34" r="9" fill="#ffd13d" stroke="${O}" stroke-width="2.2"/>
    <path d="M37 28.4V34l3.6 2.2" stroke="${O}" stroke-width="2" stroke-linecap="round" fill="none"/>`),

  // Algoritma şaştı: kafası karışmış beyin, soru işareti
  ai: svg(`
    <path d="M22 8c-4 0-7 2-8 5-4 0-6 3-6 6 0 3 2 5 4 6 0 3 3 5 6 5 1 1 2 2 4 2s3-1 4-2c3 0 6-2 6-5 2-1 4-3 4-6 0-3-2-6-6-6-1-3-4-5-8-5z" fill="#c49bff" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M22 10v22M22 16h-5v4M22 24h6v3" stroke="#5a3d9a" stroke-width="1.6" fill="none" stroke-linecap="round"/>
    <circle cx="38" cy="36" r="9" fill="#ffd13d" stroke="${O}" stroke-width="2.2"/>
    <path d="M35 33.4c0-2 1.4-3 3-3s3 1 3 2.6c0 2.4-3 2.4-3 4.6" stroke="${O}" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    <circle cx="38" cy="41" r="1.3" fill="${O}"/>
    <path d="M6 40l4-2M8 44l4-4" stroke="#e2574c" stroke-width="2" stroke-linecap="round"/>`),
};
