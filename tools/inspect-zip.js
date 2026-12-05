/* 打包自检：逐条解析桌面 zip，校验条目名编码（UTF-8 标志位）、CRC 与内容
   是否与工作区源文件完全一致。输出纯 ASCII（码点表示），不受终端编码影响。
   运行：node tools/inspect-zip.js */
'use strict';
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const WS = path.resolve(__dirname, '..');
const DESK = 'C:/Users/96973/Desktop';
const ROOT = '嵌入式与智能硬件成长计划';
const ZIP = path.join(DESK, ROOT + '.zip');

function cps(s) {
  return Array.from(s).map(c => c.codePointAt(0).toString(16)).join(' ');
}

let CRC_TABLE = null;
function crc32(buf) {
  if (!CRC_TABLE) {
    CRC_TABLE = new Int32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
      CRC_TABLE[n] = c;
    }
  }
  let c = -1;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ -1) >>> 0;
}

if (!fs.existsSync(ZIP)) {
  console.log('RESULT: FAIL (zip not found)');
  process.exit(1);
}

const buf = fs.readFileSync(ZIP);
console.log('zip: ' + ZIP);
console.log('zip filename cps: ' + cps(path.basename(ZIP)));
console.log('zip size: ' + buf.length + 'B');

let off = 0, n = 0, fails = 0;
while (off + 30 <= buf.length && buf.readUInt32LE(off) === 0x04034b50) {
  const flag = buf.readUInt16LE(off + 6);
  const method = buf.readUInt16LE(off + 8);
  const storedCrc = buf.readUInt32LE(off + 14);
  const compSize = buf.readUInt32LE(off + 18);
  const nameLen = buf.readUInt16LE(off + 26);
  const extraLen = buf.readUInt16LE(off + 28);
  const name = buf.slice(off + 30, off + 30 + nameLen).toString('utf8');

  console.log('entry ' + n + ': flag=0x' + flag.toString(16) + ' utf8flag=' + !!(flag & 0x0800) +
    ' method=' + method + ' namecps=' + cps(name));

  const dataStart = off + 30 + nameLen + extraLen;
  const compBytes = buf.slice(dataStart, dataStart + compSize);
  const raw = method === 8 ? zlib.inflateRawSync(compBytes) : compBytes;

  const crcOk = crc32(raw) === storedCrc;
  const rel = name.startsWith(ROOT + '/') ? name.slice(ROOT.length + 1) : null;
  let match = null;
  if (rel && fs.existsSync(path.join(WS, rel))) {
    match = fs.readFileSync(path.join(WS, rel)).equals(raw);
  } else if (rel === null && name.endsWith('/')) {
    match = true; // 目录条目（本包没有，保险起见放行）
  }

  const lineOk = !!(flag & 0x0800) && !name.includes('\uFFFD') && crcOk && match === true;
  console.log('  crc_ok=' + crcOk + ' matches_source=' + match + ' => ' + (lineOk ? 'PASS' : 'FAIL'));
  if (!lineOk) fails++;

  if (flag & 0x08) { console.log('  (data descriptor present — unexpected in this build)'); break; }
  off = dataStart + compSize;
  n++;
}

console.log('checked_entries=' + n + ' fails=' + fails);
console.log('RESULT: ' + (fails === 0 && n >= 10 ? 'ALL PASS' : 'FAIL'));
process.exit(fails === 0 && n >= 10 ? 0 : 1);
