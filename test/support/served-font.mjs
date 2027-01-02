// The letters of a font the pages are served with (src/assets/fonts/pages/, WOFF2, variable): their
// advances at the weight and the width a style asks, as a browser lays them. `advances` of
// test/support/image-texts.mjs reads the TrueType files of the images, which have one weight.

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { brotliDecompressSync } from 'node:zlib';

/** The tables a WOFF2 names by a number, in its order (W3C, WOFF 2.0, § 4.1), as far as those read here. */
const KNOWN = ['cmap', 'head', 'hhea', 'hmtx', 'maxp', 'name', 'OS/2', 'post', 'cvt ', 'fpgm', 'glyf', 'loca', 'prep', 'CFF ', 'VORG', 'EBDT', 'EBLC', 'gasp', 'hdmx', 'kern', 'LTSH', 'PCLT', 'VDMX', 'vhea', 'vmtx', 'BASE', 'GDEF', 'GPOS', 'GSUB', 'EBSC', 'JSTF', 'MATH', 'CBDT', 'CBLC', 'COLR', 'CPAL', 'SVG ', 'sbix', 'acnt', 'avar', 'bdat', 'bloc', 'bsln', 'cvar', 'fdsc', 'feat', 'fmtx', 'fvar', 'gvar', 'hsty', 'just', 'lcar', 'mort', 'morx', 'opbd', 'prop', 'trak', 'Zapf', 'Silf', 'Glat', 'Gloc', 'Feat', 'Sill'];

/** The tables of a WOFF2 file, by their tag. */
function tablesOf(file) {
  const font = readFileSync(file);
  assert.equal(font.toString('latin1', 0, 4), 'wOF2', file);
  let at = 48;
  const number = () => {
    let n = 0;
    for (;;) {
      const byte = font[at++];
      n = n * 128 + (byte & 127);
      if (byte < 128) return n;
    }
  };
  const entries = Array.from({ length: font.readUInt16BE(12) }, () => {
    const flags = font[at++];
    const tag = (flags & 63) === 63 ? font.toString('latin1', at, (at += 4)) : KNOWN[flags & 63];
    const length = number();
    const version = flags >> 6;
    const transformed = ['glyf', 'loca'].includes(tag) ? version !== 3 : version !== 0;
    return { tag, transformed, length: transformed ? number() : length };
  });
  const data = brotliDecompressSync(font.subarray(at, at + font.readUInt32BE(20)));
  let from = 0;
  return Object.fromEntries(entries.map(({ tag, transformed, length }) => [tag, { transformed, data: data.subarray(from, (from += length)) }]));
}

/** The glyph of a character, by a `cmap` of format 4. */
function glyphOf(cmap, code) {
  const subtables = Array.from({ length: cmap.readUInt16BE(2) }, (_, i) => cmap.readUInt32BE(8 + i * 8));
  const at = subtables.find((offset) => cmap.readUInt16BE(offset) === 4);
  const segments = cmap.readUInt16BE(at + 6);
  let end = at + 14;
  while (cmap.readUInt16BE(end) < code) end += 2;
  const start = end + segments + 2;
  const [first, delta, offset] = [start, start + segments, start + 2 * segments].map((p) => cmap.readUInt16BE(p));
  assert.ok(first <= code, `the font has a glyph for ${String.fromCodePoint(code)}`);
  const id = offset ? cmap.readUInt16BE(start + 2 * segments + offset + (code - first) * 2) : code;
  return (id + delta) & 0xffff;
}

const f2dot14 = (table, at) => table.readInt16BE(at) / 16384;
const fixed = (table, at) => table.readInt32BE(at) / 65536;

/** Where a style's axes, `{ wght: 900, wdth: 125 }`, lie on the font's, each from −1 to 1 (`fvar`, then `avar`). */
function coordinates(tables, axes) {
  const fvar = tables.fvar.data;
  const [from, count, size] = [4, 8, 10].map((p) => fvar.readUInt16BE(p));
  const avar = tables.avar?.data;
  let map = 8;
  return Array.from({ length: count }, (_, i) => {
    const at = from + i * size;
    const tag = fvar.toString('latin1', at, at + 4);
    const [min, base, max] = [4, 8, 12].map((p) => fixed(fvar, at + p));
    assert.ok(axes[tag] >= min && axes[tag] <= max, `${tag} ${axes[tag]} is on the font's axis, ${min} to ${max}`);
    const v = axes[tag] < base ? (axes[tag] - base) / (base - min) : max === base ? 0 : (axes[tag] - base) / (max - base);
    if (!avar) return v;
    const pairs = Array.from({ length: avar.readUInt16BE(map) }, (_, k) => [f2dot14(avar, map + 2 + k * 4), f2dot14(avar, map + 4 + k * 4)]);
    map += 2 + pairs.length * 4;
    const next = pairs.findIndex(([x]) => x >= v);
    if (pairs[next]?.[0] === v) return pairs[next][1];
    const [[x0, y0], [x1, y1]] = [pairs[next - 1], pairs[next]];
    return y0 + ((v - x0) / (x1 - x0)) * (y1 - y0);
  });
}

/** What `HVAR` adds to the advance of each glyph at these coordinates, in units of the font. */
function advanceDeltas(hvar, at) {
  const store = hvar.readUInt32BE(4);
  const regions = store + hvar.readUInt32BE(store + 2);
  const axes = hvar.readUInt16BE(regions);
  const weight = (region) =>
    at.reduce((product, v, i) => {
      const [start, peak, end] = [0, 2, 4].map((p) => f2dot14(hvar, regions + 4 + (region * axes + i) * 6 + p));
      if (peak === 0 || v === peak) return product;
      if (v <= start || v >= end) return 0;
      return product * (v < peak ? (v - start) / (peak - start) : (end - v) / (end - peak));
    }, 1);
  const mapping = hvar.readUInt32BE(8);
  const place = (glyph) => {
    if (!mapping) return [0, glyph];
    const [format, entry] = [hvar[mapping], hvar[mapping + 1]];
    const count = format ? hvar.readUInt32BE(mapping + 2) : hvar.readUInt16BE(mapping + 2);
    const size = ((entry >> 4) & 3) + 1;
    const bits = (entry & 15) + 1;
    const value = hvar.readUIntBE(mapping + (format ? 6 : 4) + Math.min(glyph, count - 1) * size, size);
    return [value >> bits, value & ((1 << bits) - 1)];
  };
  return (glyph) => {
    const [outer, inner] = place(glyph);
    const data = store + hvar.readUInt32BE(store + 8 + outer * 4);
    const [words, count] = [2, 4].map((p) => hvar.readUInt16BE(data + p));
    assert.ok(words < 0x8000, 'deltas of 8 and 16 bits');
    let p = data + 6 + count * 2 + inner * (count + words);
    let sum = 0;
    for (let i = 0; i < count; i++) {
      const delta = i < words ? hvar.readInt16BE(p) : hvar.readInt8(p);
      p += i < words ? 2 : 1;
      sum += delta * weight(hvar.readUInt16BE(data + 6 + i * 2));
    }
    return sum;
  };
}

/**
 * The advance of each character of `text`, in em, in a WOFF2 file of src/assets/fonts/pages/, a
 * variable one at `axes` (`{ wght: 900, wdth: 125 }`).
 */
export function servedAdvances(file, text, axes = null) {
  const tables = tablesOf(file);
  for (const tag of ['cmap', 'hmtx', 'hhea', 'head']) assert.ok(tables[tag] && !tables[tag].transformed, `${file}: ${tag} as it is`);
  const metrics = tables.hhea.data.readUInt16BE(34);
  const unitsPerEm = tables.head.data.readUInt16BE(18);
  const delta = axes ? advanceDeltas(tables.HVAR.data, coordinates(tables, axes)) : () => 0;
  return [...text].map((c) => {
    const glyph = glyphOf(tables.cmap.data, c.codePointAt(0));
    return (tables.hmtx.data.readUInt16BE(4 * Math.min(glyph, metrics - 1)) + delta(glyph)) / unitsPerEm;
  });
}
