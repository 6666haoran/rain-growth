/* 重新打包：生成条目名为 UTF-8 并带 UTF-8 标志位（bit 11）的 zip
   Windows 10 1803+ 资源管理器、7-Zip、WinRAR、macOS、Linux 均能正确识别条目名。
   之前用系统 tar 打的包把条目名写成了 GBK 且无标志位，在非中文环境下会乱码。
   运行：node tools/make-zip.js
   输出：C:/Users/96973/Desktop/嵌入式与智能硬件成长计划.zip */
'use strict';
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const WS = path.resolve(__dirname, '..');
const DESK = 'C:/Users/96973/Desktop';
const ROOT = '嵌入式与智能硬件成长计划';
const OUT = path.join(DESK, ROOT + '.zip');

/* 打包内容：网站本体 + 使用说明（不含 tools/，纯使用者用不到） */
const rels = ['index.html', 'styles.css', 'styles-v2.css', '使用说明.txt']
  .concat(fs.readdirSync(path.join(WS, 'js')).sort().map(f => 'js/' + f));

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

function dosDateTime(d) {
  return {
    time: (d.getHours() << 11) | (d.getMinutes() << 5) | Math.floor(d.getSeconds() / 2),
    date: ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate()
  };
}

const files = rels.map(rel => {
  const full = path.join(WS, rel);
  const data = fs.readFileSync(full);
  return {
    name: ROOT + '/' + rel.split(path.sep).join('/'),
    data,
    crc: crc32(data),
    comp: zlib.deflateRawSync(data, { level: 9 }),
    mtime: fs.statSync(full).mtime
  };
});

const locals = [];
const central = [];
let offset = 0;

for (const f of files) {
  const nameBuf = Buffer.from(f.name, 'utf8');
  const { time, date } = dosDateTime(f.mtime);

  const lh = Buffer.alloc(30);
  lh.writeUInt32LE(0x04034b50, 0);      // local file header
  lh.writeUInt16LE(20, 4);              // version needed: 2.0
  lh.writeUInt16LE(0x0800, 6);          // 通用标志：bit 11 = 文件名为 UTF-8
  lh.writeUInt16LE(8, 8);               // method: deflate
  lh.writeUInt16LE(time, 10);
  lh.writeUInt16LE(date, 12);
  lh.writeUInt32LE(f.crc, 14);
  lh.writeUInt32LE(f.comp.length, 18);
  lh.writeUInt32LE(f.data.length, 22);
  lh.writeUInt16LE(nameBuf.length, 26);
  lh.writeUInt16LE(0, 28);              // extra len
  locals.push(lh, nameBuf, f.comp);

  const ch = Buffer.alloc(46);
  ch.writeUInt32LE(0x02014b50, 0);      // central directory
  ch.writeUInt16LE(0x031e, 4);          // made by: unix 3.0
  ch.writeUInt16LE(20, 6);
  ch.writeUInt16LE(0x0800, 8);          // UTF-8 标志位
  ch.writeUInt16LE(8, 10);
  ch.writeUInt16LE(time, 12);
  ch.writeUInt16LE(date, 14);
  ch.writeUInt32LE(f.crc, 16);
  ch.writeUInt32LE(f.comp.length, 20);
  ch.writeUInt32LE(f.data.length, 24);
  ch.writeUInt16LE(nameBuf.length, 28);
  ch.writeUInt16LE(0, 30);              // extra len
  ch.writeUInt16LE(0, 32);              // comment len
  ch.writeUInt16LE(0, 34);              // disk start
  ch.writeUInt16LE(0, 36);              // internal attrs
  ch.writeUInt32LE((0o100644 << 16) >>> 0, 38); // external attrs: rw-r--r--
  ch.writeUInt32LE(offset, 42);         // local header offset
  central.push(ch, nameBuf);

  offset += 30 + nameBuf.length + f.comp.length;
}

const cdBuf = Buffer.concat(central);
const eocd = Buffer.alloc(22);
eocd.writeUInt32LE(0x06054b50, 0);      // end of central directory
eocd.writeUInt16LE(files.length, 8);    // entries on this disk
eocd.writeUInt16LE(files.length, 10);   // total entries
eocd.writeUInt32LE(cdBuf.length, 12);
eocd.writeUInt32LE(offset, 16);         // cd offset

fs.rmSync(OUT, { force: true });
fs.writeFileSync(OUT, Buffer.concat([...locals, cdBuf, eocd]));
console.log('WRITTEN: ' + OUT);
console.log('SIZE: ' + fs.statSync(OUT).size + ' bytes, ' + files.length + ' files');
for (const f of files) {
  console.log('  ' + f.name + '  ' + f.data.length + 'B -> ' + f.comp.length + 'B  crc=' + f.crc.toString(16));
}
