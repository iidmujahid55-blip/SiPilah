const test = require('node:test');
const assert = require('node:assert/strict');
const { resolveDemoAccountConfig } = require('../utils/demoAccount');

test('uses env overrides for demo account', () => {
  const config = resolveDemoAccountConfig({
    DEMO_EMAIL: 'demo@example.com',
    DEMO_PASSWORD: 'secret123'
  });

  assert.equal(config.email, 'demo@example.com');
  assert.equal(config.password, 'secret123');
});

test('falls back to built-in demo credentials', () => {
  const config = resolveDemoAccountConfig({});

  assert.equal(config.email, 'demo@sipilah.app');
  assert.equal(config.password, 'demo12345');
});
