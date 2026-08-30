const fs = require('fs');
const path = require('path');

function createPNG(size) {
  const canvas = Buffer.alloc(size * size * 4);
  
  const bgColor = { r: 26, g: 115, b: 232, a: 255 };
  const fgColor = { r: 255, g: 255, b: 255, a: 255 };
  
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      
      const isEnvelope = x >= size * 0.2 && x <= size * 0.8 &&
                         y >= size * 0.25 && y <= size * 0.75;
      
      const isTopFlap = isEnvelope && 
        Math.abs(x - size * 0.5) <= (size * 0.3 * (y - size * 0.25) / (size * 0.25));
      
      if (isEnvelope && !isTopFlap) {
        canvas[idx] = fgColor.r;
        canvas[idx + 1] = fgColor.g;
        canvas[idx + 2] = fgColor.b;
        canvas[idx + 3] = fgColor.a;
      } else {
        canvas[idx] = bgColor.r;
        canvas[idx + 1] = bgColor.g;
        canvas[idx + 2] = bgColor.b;
        canvas[idx + 3] = bgColor.a;
      }
    }
  }
  
  return canvasToPNG(canvas, size, size);
}

function canvasToPNG(rgba, width, height) {
  function crc32(buf) {
    let crc = 0xFFFFFFFF;
    for (let i = 0; i < buf.length; i++) {
      crc ^= buf[i];
      for (let j = 0; j < 8; j++) {
        crc = (crc >>> 1) ^ (crc & 1 ? 0xEDB88320 : 0);
      }
    }
    return (crc ^ 0xFFFFFFFF) >>> 0;
  }

  function adler32(buf) {
    let a = 1, b = 0;
    for (let i = 0; i < buf.length; i++) {
      a = (a + buf[i]) % 65521;
      b = (b + a) % 65521;
    }
    return ((b << 16) | a) >>> 0;
  }

  const raw = Buffer.alloc(height * (1 + width * 4));
  for (let y = 0; y < height; y++) {
    raw[y * (1 + width * 4)] = 0;
    for (let x = 0; x < width; x++) {
      const srcIdx = (y * width + x) * 4;
      const dstIdx = y * (1 + width * 4) + 1 + x * 4;
      raw[dstIdx] = rgba[srcIdx];
      raw[dstIdx + 1] = rgba[srcIdx + 1];
      raw[dstIdx + 2] = rgba[srcIdx + 2];
      raw[dstIdx + 3] = rgba[srcIdx + 3];
    }
  }

  const zlib = require('zlib');
  const compressed = zlib.deflateSync(raw);

  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  
  function makeChunk(type, data) {
    const chunk = Buffer.alloc(4 + 4 + data.length + 4);
    chunk.writeUInt32BE(data.length, 0);
    chunk.write(type, 4);
    data.copy(chunk, 8);
    const crcData = Buffer.concat([Buffer.from(type), data]);
    chunk.writeUInt32BE(crc32(crcData), 8 + data.length);
    return chunk;
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const idat = makeChunk('IDAT', compressed);
  const iend = makeChunk('IEND', Buffer.alloc(0));

  return Buffer.concat([signature, makeChunk('IHDR', ihdr), idat, iend]);
}

const iconsDir = path.join(__dirname, 'icons');

[16, 48, 128].forEach(size => {
  const png = createPNG(size);
  const filePath = path.join(iconsDir, `icon${size}.png`);
  fs.writeFileSync(filePath, png);
  console.log(`Created ${filePath}`);
});

console.log('Icons generated successfully!');
