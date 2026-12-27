/*! © 2026 TEKHYAT N11. All rights reserved. Third-party parts belong to their authors: see Crédits. */
// Two ids Windows keeps: one from its installation, one from the mainboard. Copied Windows images share the first, so both count.
const { execFile } = require('node:child_process');
const path = require('node:path');
const SYS = path.join(process.env.SystemRoot || 'C:\\Windows', 'System32');
const run = (exe, args) => new Promise((ok) => execFile(exe, args, { windowsHide: true, timeout: 15000 }, (e, out) => ok(e ? '' : String(out))));
const reg = async (key, name) => new RegExp(`${name}\\s+REG_SZ\\s+(\\S+)`, 'i').exec(await run(path.join(SYS, 'reg.exe'), ['query', key, '/v', name, '/reg:64']))?.[1] ?? '';
const shell = async (script) => (await run(path.join(SYS, 'WindowsPowerShell\\v1.0\\powershell.exe'), ['-NoProfile', '-NonInteractive', '-Command', script])).trim();
const same = (s) => s.toLowerCase().replace(/[^0-9a-f]/g, '');

/** [Windows id, mainboard id]. Throws when one cannot be read: a guess would give the same laptop two numbers. */
async function machineIds() {
  const win = same((await reg('HKLM\\SOFTWARE\\Microsoft\\Cryptography', 'MachineGuid')) || (await shell("(Get-ItemProperty 'HKLM:\\SOFTWARE\\Microsoft\\Cryptography').MachineGuid")));
  const board = same((await reg('HKLM\\SYSTEM\\HardwareConfig', 'LastConfig')) || (await shell("(Get-ItemProperty 'HKLM:\\SYSTEM\\HardwareConfig').LastConfig")));
  if (win.length !== 32 || board.length !== 32) throw new Error(`Machine ids unreadable (${win.length}, ${board.length})`);
  return [win, board];
}
module.exports = { machineIds };
