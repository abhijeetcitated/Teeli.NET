"use strict";

const SIZE = 1449428;
const SHA256 = "fd8c3b959422e1174e637a89eac140f51456dd0ad116a43c18259833ca624649";
const FALLBACK = "This browser could not open the ZIP. Try a current browser or use the offline Python verifier.";

function check(condition) {
  if (!condition) throw new Error("Unexpected geometry or ZIP structure. Use the original archive.");
}

// The verified archive starts with two deflated STLs, each with a local ZIP header.
async function member(data, offset, name) {
  const header = new DataView(data, offset);
  const length = header.getUint16(26, true);
  const start = offset + 30 + length + header.getUint16(28, true);
  const end = start + header.getUint32(18, true);
  check(header.getUint32(0, true) === 0x04034b50 && header.getUint16(8, true) === 8);
  check(new TextDecoder().decode(new Uint8Array(data, offset + 30, length)) === name);
  const stream = new Blob([data.slice(start, end)]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
  const bytes = await new Response(stream).arrayBuffer();
  check(bytes.byteLength === header.getUint32(22, true));
  return [new DataView(bytes), end];
}

function edgeKeys([i, j, k]) {
  return [i + "," + j, i + "," + k, j + "," + k];
}

function compare(gap, patched) {
  const ids = new Map();
  const points = [];
  const changes = new Map();

  function vertex(view, offset) {
    const point = [0, 4, 8].map(n => view.getFloat32(offset + n, true));
    const key = point.join(",");
    if (!ids.has(key)) {
      ids.set(key, points.length);
      points.push(point);
    }
    return ids.get(key);
  }

  function measure(view, sign) {
    const faces = view.getUint32(80, true);
    check(view.byteLength === 84 + 50 * faces);
    const counts = new Map();
    // Skip the 84-byte STL header and the 12-byte normal in each 50-byte record.
    for (let offset = 96; offset < view.byteLength; offset += 50) {
      const face = [0, 12, 24].map(n => vertex(view, offset + n)).sort((a, b) => a - b);
      // Signed counts preserve duplicates while ignoring face order and winding.
      const key = face.join(",");
      const delta = (changes.get(key) || 0) + sign;
      if (delta) changes.set(key, delta);
      else changes.delete(key);
      for (const edge of edgeKeys(face)) counts.set(edge, (counts.get(edge) || 0) + 1);
    }
    const boundary = new Set();
    for (const [edge, count] of counts) if (count === 1) boundary.add(edge);
    return { faces, boundary };
  }

  const before = measure(gap, -1);
  const after = measure(patched, 1);
  check(changes.size === 1 && before.boundary.size === 3 && after.boundary.size === 0);
  const [key, delta] = changes.entries().next().value;
  const face = key.split(",").map(Number);
  check(delta === 1 && edgeKeys(face).every(edge => before.boundary.has(edge)));

  // Half the cross-product magnitude, with one STL unit interpreted as 1 mm.
  const [a, b, c] = face.map(id => points[id]);
  const [u, v, w] = b.map((x, i) => x - a[i]);
  const [p, q, r] = c.map((x, i) => x - a[i]);
  const area = Math.hypot(v * r - w * q, w * p - u * r, u * q - v * p) / 2;
  return "Verified · " + before.faces.toLocaleString("en-US") + " → " + after.faces.toLocaleString("en-US") +
    " triangles. One " + area.toFixed(2) + " mm² face matches all three exposed edges. Boundary edges " +
    before.boundary.size + " → " + after.boundary.size + ".";
}

self.onmessage = async ({ data: file }) => {
  try {
    if (file?.size !== SIZE) throw new Error("Wrong file size. Select the original ZIP without unzipping it.");
    if (!self.crypto?.subtle || !self.DecompressionStream) throw new Error(FALLBACK);
    const data = await file.arrayBuffer();
    const hash = await self.crypto.subtle.digest("SHA-256", data);
    const hex = Array.from(new Uint8Array(hash), b => b.toString(16).padStart(2, "0")).join("");
    if (hex !== SHA256) throw new Error("Fingerprint mismatch. Use the unchanged Vortex 92 ZIP.");
    const [gap, offset] = await member(data, 0, "01-Vortex-gap.stl");
    const [patched] = await member(data, offset, "02-Vortex-patched.stl");
    self.postMessage({ ok: true, message: compare(gap, patched) });
  } catch (error) {
    self.postMessage({ ok: false, message: error instanceof TypeError ? FALLBACK : error.message });
  }
};
