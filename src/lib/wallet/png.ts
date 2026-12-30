import zlib from "zlib";

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
  }
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, "ascii");
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

export function hexToRgb(hex: string, fallback: [number, number, number]): [number, number, number] {
  const cleaned = hex.replace("#", "").trim();
  if (!/^[0-9a-fA-F]{6}$/.test(cleaned)) return fallback;
  return [
    parseInt(cleaned.slice(0, 2), 16),
    parseInt(cleaned.slice(2, 4), 16),
    parseInt(cleaned.slice(4, 6), 16),
  ];
}

function encodePng(width: number, height: number, pixels: Buffer): Buffer {
  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (width * 4 + 1)] = 0; // filter type 0
    pixels.copy(raw, y * (width * 4 + 1) + 1, y * width * 4, (y + 1) * width * 4);
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const compressed = zlib.deflateSync(raw);
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  return Buffer.concat([
    sig,
    chunk("IHDR", ihdr),
    chunk("IDAT", compressed),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

/**
 * Generates a crisp branded square icon PNG (Shop Ink background with Postal Red center seal).
 */
export function generateIconPng(
  size: number,
  bgHex = "#17181B",
  accentHex = "#D9432F"
): Buffer {
  const [br, bg, bb] = hexToRgb(bgHex, [23, 24, 27]);
  const [ar, ag, ab] = hexToRgb(accentHex, [217, 67, 47]);
  const pixels = Buffer.alloc(size * size * 4);
  const cx = size / 2;
  const cy = size / 2;
  const outerR = size * 0.34;
  const innerR = size * 0.22;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const dist = Math.hypot(x - cx, y - cy);
      if (dist <= outerR && dist >= innerR) {
        pixels[idx] = ar;
        pixels[idx + 1] = ag;
        pixels[idx + 2] = ab;
        pixels[idx + 3] = 255;
      } else if (dist < innerR * 0.55) {
        pixels[idx] = 244;
        pixels[idx + 1] = 239;
        pixels[idx + 2] = 230;
        pixels[idx + 3] = 255;
      } else {
        pixels[idx] = br;
        pixels[idx + 1] = bg;
        pixels[idx + 2] = bb;
        pixels[idx + 3] = 255;
      }
    }
  }
  return encodePng(size, size, pixels);
}

/**
 * Generates a crisp Apple Wallet strip image showing filled & unfilled loyalty stamp circles!
 */
export function generateStampStripPng(
  width: number,
  height: number,
  stamps: number,
  total: number,
  accentHex = "#D9432F"
): Buffer {
  const [ar, ag, ab] = hexToRgb(accentHex, [217, 67, 47]);
  // Counter Cream paper background (#F4EFE6)
  const pixels = Buffer.alloc(width * height * 4);
  for (let i = 0; i < width * height; i++) {
    pixels[i * 4] = 244;
    pixels[i * 4 + 1] = 239;
    pixels[i * 4 + 2] = 230;
    pixels[i * 4 + 3] = 255;
  }

  const count = Math.max(3, Math.min(10, total));
  const cols = count <= 5 ? count : Math.ceil(count / 2);
  const rows = count <= 5 ? 1 : 2;
  const padX = Math.round(width * 0.08);
  const padY = Math.round(height * 0.14);
  const cellW = (width - padX * 2) / cols;
  const cellH = (height - padY * 2) / rows;
  const radius = Math.min(cellW, cellH) * 0.36;
  const border = Math.max(2, Math.round(radius * 0.14));

  for (let i = 0; i < count; i++) {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const cx = padX + col * cellW + cellW / 2;
    const cy = padY + row * cellH + cellH / 2;
    const filled = i < stamps;

    const minX = Math.max(0, Math.floor(cx - radius - 2));
    const maxX = Math.min(width - 1, Math.ceil(cx + radius + 2));
    const minY = Math.max(0, Math.floor(cy - radius - 2));
    const maxY = Math.min(height - 1, Math.ceil(cy + radius + 2));

    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const dist = Math.hypot(x - cx, y - cy);
        const idx = (y * width + x) * 4;
        if (filled && dist <= radius) {
          if (dist >= radius - border || dist <= radius * 0.36) {
            pixels[idx] = ar;
            pixels[idx + 1] = ag;
            pixels[idx + 2] = ab;
            pixels[idx + 3] = 255;
          } else {
            pixels[idx] = 251;
            pixels[idx + 1] = 248;
            pixels[idx + 2] = 242;
            pixels[idx + 3] = 255;
          }
        } else if (!filled && dist <= radius && dist >= radius - Math.max(1.5, border * 0.7)) {
          // Ruled Line ring (#DDD6C8 / subtle ink)
          pixels[idx] = 175;
          pixels[idx + 1] = 168;
          pixels[idx + 2] = 156;
          pixels[idx + 3] = 255;
        }
      }
    }
  }

  return encodePng(width, height, pixels);
}
