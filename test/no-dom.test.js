// Core has no browser API of its own: it works with no window or document, and its bundle names none of them.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {test} from 'node:test';
import {Money, Synqt, validatePaymentMethod} from '../src/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

test('core runs in Node with no window or document', async () => {
  assert.equal(globalThis.window, undefined);
  assert.equal(globalThis.document, undefined);
  const calls = [];
  const fetch = async (url) => {
    calls.push(url);
    return new Response('{}', {status: 200});
  };
  const payin = new Synqt('sandbox', {fetch}).payin({token: 't', payinID: 'order-1', money: new Money('1.00', 'ZAR'), returnURL: 'https://x.io/r', callbackURL: 'https://x.io/c'});
  await payin.status();
  assert.deepEqual(calls, ['https://api.sandbox.synqt.io/payins/order-1']);
  assert.doesNotThrow(() => validatePaymentMethod({paymentMethodCode: 'CAPITEC_PAY', phoneNumber: '0821234567', customerName: {lastName: 'Doe'}}));
});

test('the built core bundle names no browser global', () => {
  const bundle = readFileSync(path.join(__dirname, '../dist/core.js'), 'utf8');
  assert.deepEqual(bundle.match(/\b(window|document|navigator|location|localStorage|sessionStorage|alert)\b/g) ?? [], []);
});
