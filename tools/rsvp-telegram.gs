// Install one "On form submit" trigger, either in Forms or in its response sheet.
function onRsvpSubmit(e) {
  let fields, timestamp;
  if (e && e.response) {
    timestamp = e.response.getTimestamp();
    fields = Object.create(null);
    for (const item of e.response.getItemResponses()) {
      fields[item.getItem().getTitle()] = [item.getResponse()];
    }
  } else if (e && e.namedValues && e.range) {
    fields = e.namedValues;
    timestamp = e.range.getCell(1, 1).getValue();
  } else {
    throw new Error('Install an On form submit trigger. For manual testing run testTelegram.');
  }
  const time = timestamp instanceof Date && !isNaN(timestamp.getTime())
    ? Utilities.formatDate(timestamp, 'Europe/Prague', 'd. M. yyyy HH:mm')
    : answer_(fields, 'Časová pečiatka');
  sendTelegram_(rsvpMessage_(fields, time));
}

function normalize_(text) {
  return text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ').trim();
}

function answer_(fields, title, prefix = false) {
  const match = Object.keys(fields).find(key => {
    const label = normalize_(key);
    return label === normalize_(title) || (prefix && label.startsWith(normalize_(title) + ' '));
  });
  const value = match && fields[match] && fields[match][0];
  if (value instanceof Date) return Utilities.formatDate(value, 'Europe/Prague', 'd. M. yyyy');
  return String(value || '').replace(/\s+/g, ' ').trim().slice(0, 180);
}

function rsvpMessage_(fields, time) {
  const name = [answer_(fields, 'Meno'), answer_(fields, 'Priezvisko')].filter(Boolean).join(' ');
  const attendance = answer_(fields, 'Potvrdenie účasti');
  const stay = answer_(fields, 'Budete potrebovať zabezpečiť ubytovanie', true);
  const arrival = answer_(fields, 'Preferovaný príchod', true);
  const departure = answer_(fields, 'Preferovaný odchod', true);
  const declines = /^(nie|no)\b|\b(neprid\w*|nezucastn\w*|nemozem prist|nemozeme prist|nebudem moct|nebudeme moct)\b/;
  const accepts = /^(ano|yes)\b|\b(pridem|prideme|zucastnim|zucastnime)\b/;
  const decision = normalize_(attendance);
  const declined = declines.test(decision);
  const attending = !declined && accepts.test(decision);
  const lines = [
    '💌 Nová odpoveď na svadobnú pozvánku',
    '👤 ' + (name || 'Meno neuvedené'),
    declined ? '❌ Nepríde' : attending ? '✅ Príde' : '💬 Účasť – ' + (attendance || 'neuvedená'),
    '🕒 Odoslané ' + (time || '– čas neuvedený')
  ];
  // A decline ends the form early. Never treat missing answers alone as a decline.
  if (!declined && (attending || stay || arrival || departure)) {
    const lodging = normalize_(stay);
    const ownStay = /^(nie|no)\b|\b(nepotreb\w*|nechcem\w*|vo vlastnej rezii|po vlastnej osi|samostatne|zabezpecim si|zabezpecime si)\b/.test(lodging);
    const requested = !ownStay && (/^(ano|yes)\b|\b(potrebujem|potrebujeme|prosim o ubytovanie)\b/.test(lodging));
    lines.push('🏨 Ubytovanie – ' + (ownStay ? 'netreba zabezpečiť' :
      requested ? 'prosí zabezpečiť' : stay || 'neuvedené'));
    if (!ownStay && (requested || arrival || departure)) {
      lines.push('📥 Príchod – ' + (arrival || 'neuvedený'),
                 '📤 Odchod – ' + (departure || 'neuvedený'));
    }
  }
  return lines.join('\n');
}

function testTelegram() {
  sendTelegram_('🐾 Skúška upozornení na svadobné odpovede. Toto je len test.');
}

function sendTelegram_(text) {
  const props = PropertiesService.getScriptProperties();
  const token = props.getProperty('TELEGRAM_BOT_TOKEN');
  const chat = props.getProperty('TELEGRAM_CHAT_ID');
  if (!token || !chat) throw new Error('Missing Telegram script properties.');
  let response;
  try {
    response = UrlFetchApp.fetch('https://api.telegram.org/bot' + token + '/sendMessage', {
      method: 'post',
      contentType: 'application/json',
      payload: JSON.stringify({ chat_id: chat, text, link_preview_options: { is_disabled: true } }),
      muteHttpExceptions: true
    });
  } catch {
    throw new Error('Telegram request failed.');
  }
  if (response.getResponseCode() !== 200) throw new Error('Check bot token, chat ID and group permissions.');
}
