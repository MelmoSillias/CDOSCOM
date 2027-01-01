import test from 'node:test';
import assert from 'node:assert/strict';
import { inSeason, previewMode, visits } from '../public/assets/festive/config.js';

test('Bamako campaign boundaries', () => {
    assert.equal(inSeason(Date.parse('2026-12-31T23:59:59.999Z')), false);
    assert.equal(inSeason(Date.parse('2027-01-01T00:00:00Z')), true);
    assert.equal(inSeason(Date.parse('2027-03-31T23:59:59.999Z')), true);
    assert.equal(inSeason(Date.parse('2027-04-01T00:00:00Z')), false);
});

test('preview requires both dev and loopback', () => {
    for (const mode of ['preview', 'replay', 'decorations', 'off', 'reset']) {
        const params = { hostname: 'localhost', search: '?festive=' + mode };
        assert.equal(previewMode(true, params), mode);
        assert.equal(previewMode(false, params), '');
        assert.equal(previewMode(true, { ...params, hostname: 'cabinetdentaireousmanesow.cloud' }), '');
    }
});

test('every new session, reloads, preview isolation and blocked storage', () => {
    function storage() {
        const map = new Map();
        return { getItem: key => map.get(key), setItem: (key, value) => map.set(key, value), removeItem: key => map.delete(key) };
    }
    Object.defineProperty(globalThis, 'localStorage', { get() { throw new Error('unused'); }, configurable: true });
    for (let i = 1; i <= 10; ++i) {
        Object.defineProperty(globalThis, 'sessionStorage', { value: storage(), configurable: true });
        const store = visits(false);
        assert.equal(store.eligible(), true);
        assert.ok(store.record());
        assert.equal(visits(false).eligible(), false);
    }
    assert.equal(visits(true).eligible(), true);
    assert.ok(visits(true).record());
    visits(true).reset();
    assert.equal(visits(true).eligible(), true);
    assert.equal(visits(false).eligible(), false);
    visits(false).reset();
    assert.equal(visits(false).eligible(), true);
    Object.defineProperty(globalThis, 'sessionStorage', { get() { throw new Error('blocked'); }, configurable: true });
    assert.equal(visits(false).eligible(), false);
    assert.equal(visits(false).record(), false);
});
