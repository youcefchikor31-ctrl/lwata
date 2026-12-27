/*! © 2026 TEKHYAT N11. All rights reserved. Third-party parts belong to their authors: see Crédits. */
const fs = require('node:fs');
const path = require('node:path');

const CODE = 'ESSS0122';

function activation({ dir, log = () => {} }) {
  const file = path.join(dir, 'offline-activation.txt');
  const normalize = (text) => String(text ?? '').toUpperCase().replace(/[\s-]/g, '');
  let active = false;

  try {
    active = fs.readFileSync(file, 'utf8').trim() === CODE;
  } catch (error) {
    if (error.code !== 'ENOENT') log('activation read', error.message);
  }

  const state = () => active ? 'ok' : 'none';

  async function enter(text) {
    const typed = String(text ?? '').trim();
    if (!typed) return 'empty';
    if (normalize(typed) !== CODE) return 'wrong';

    try {
      const temporary = `${file}.new`;
      fs.writeFileSync(temporary, CODE);
      fs.renameSync(temporary, file);
      active = true;
      return 'ok';
    } catch (error) {
      log('activation save', error.message);
      return 'disk';
    }
  }

  return {
    state,
    enter,
    saved: () => ({ code: active ? CODE : '', why: '', state: state() }),
  };
}

module.exports = { activation };
