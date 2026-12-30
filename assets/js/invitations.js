(() => {
  const form = document.querySelector('#invite-form');
  const input = document.querySelector('#invite-code');
  const submit = form.querySelector('button');
  const error = document.querySelector('#invite-error');
  const unavailable = document.querySelector('#invite-unavailable');
  const dialog = document.querySelector('#invite-dialog');
  const greeting = document.querySelector('#invite-greeting');
  const link = document.querySelector('#invite-link');
  const decode = value => Uint8Array.from(atob(value), char => char.charCodeAt(0));

  async function unlock(code) {
    const response = await fetch('assets/invitations.json', { cache: 'no-store' });
    if (!response.ok) throw new Error('Invitations unavailable');
    const { salt, iterations, entries } = await response.json();
    const material = await crypto.subtle.importKey('raw', new TextEncoder().encode(code),
      'PBKDF2', false, ['deriveKey']);
    const key = await crypto.subtle.deriveKey({
      name: 'PBKDF2', salt: decode(salt), iterations, hash: 'SHA-256'
    }, material, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);

    for (const entry of entries) {
      const bytes = decode(entry);
      let clear;
      try {
        clear = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes.slice(0, 12) },
          key, bytes.slice(12));
      } catch (failure) {
        if (failure.name === 'OperationError') continue;
        throw failure;
      }
      const payload = JSON.parse(new TextDecoder().decode(clear));
      const url = new URL(payload.url);
      if (url.protocol !== 'https:' || !['forms.gle', 'docs.google.com'].includes(url.hostname)) {
        throw new Error('Unexpected form destination');
      }
      return payload;
    }
  }

  function resetErrors() {
    error.hidden = unavailable.hidden = true;
    input.removeAttribute('aria-invalid');
    input.removeAttribute('aria-describedby');
  }
  input.addEventListener('input', resetErrors);

  function clearInvitation() {
    link.removeAttribute('href');
    greeting.textContent = '';
  }
  dialog.addEventListener('close', () => {
    clearInvitation();
    input.focus();
  });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (submit.disabled) return;
    resetErrors();
    const code = input.value.toUpperCase().replace(/[\s-]/g, '').normalize('NFC');
    submit.disabled = input.readOnly = true;
    form.setAttribute('aria-busy', 'true');
    try {
      const invite = code && await unlock(code);
      if (!invite) {
        error.hidden = false;
        input.setAttribute('aria-invalid', 'true');
        input.setAttribute('aria-describedby', error.id);
        input.select();
        return;
      }
      input.value = '';
      greeting.textContent = invite.greeting;
      link.href = invite.url;
      dialog.showModal();
    } catch {
      clearInvitation();
      unavailable.hidden = false;
    } finally {
      submit.disabled = input.readOnly = false;
      form.removeAttribute('aria-busy');
      if (!dialog.open) input.focus();
    }
  });
})();
