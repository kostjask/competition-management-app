// Short silent PCM audio for the disposable API fixtures.
function wav(samples = 800) {
  const data = Buffer.alloc(44 + samples * 2); data.write('RIFF'); data.writeUInt32LE(data.length - 8, 4); data.write('WAVEfmt ', 8); data.writeUInt32LE(16, 16);
  data.writeUInt16LE(1, 20); data.writeUInt16LE(1, 22); data.writeUInt32LE(8000, 24); data.writeUInt32LE(16000, 28); data.writeUInt16LE(2, 32); data.writeUInt16LE(16, 34); data.write('data', 36); data.writeUInt32LE(samples * 2, 40); return data;
}

function musicUpload({ operationId, expectedRevision, policyRevision }, bytes = wav(), name = 'Synthetic.wav') {
  const form = new FormData();
  form.set('file', new Blob([bytes], { type: 'text/plain' }), name);
  return { form, headers: {
    'X-Operation-Id': operationId, 'X-Music-Revision': String(expectedRevision),
    'X-Policy-Revision': String(policyRevision), 'X-Display-Name': encodeURIComponent(name),
  } };
}

module.exports = { wav, musicUpload };
