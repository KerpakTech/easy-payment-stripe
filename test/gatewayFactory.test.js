import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const indexSrc = readFileSync(path.join(__dirname, '../index.js'), 'utf8');

describe('@easy-payment/stripe gateway factory (source contract)', () => {
    it('requires SECRET_KEY in the factory', () => {
        assert.match(indexSrc, /SECRET_KEY is mandatory/);
        assert.match(indexSrc, /gateway:\s*function/);
        assert.match(indexSrc, /STRIPE:\s*STRIPE/);
    });

    it('loads the live factory when stripe is installed', async () => {
        try {
            await import('stripe');
        } catch {
            // CI installs deps; local workspace may not have node_modules yet.
            return;
        }
        const stripePackage = (await import('../index.js')).default;
        assert.throws(() => stripePackage.gateway({}), /SECRET_KEY is mandatory/);
        const service = stripePackage.gateway({ SECRET_KEY: 'sk_test_placeholder' });
        assert.ok(service);
        assert.equal(typeof service.payOrder, 'function');
    });
});
