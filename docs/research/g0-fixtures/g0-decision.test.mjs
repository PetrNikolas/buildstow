/*
 * Offline illustrative evidence fixture, not implementation or a provider
 * emulator. No network, external packages, sandbox, real keys or cloud APIs.
 * These checks guard the proposed decision from accidental "GO" and exercise
 * representative policy and cost assumptions. T08–T10/T16–T20/T25–T28 must
 * establish actual implementation and deployment evidence independently.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const decision = JSON.parse(readFileSync(new URL('../g0-decision.json', import.meta.url), 'utf8'));
const round = n => Math.round(n * 100) / 100;
const gateFields = [
  'supplierComparisonDocumented', 'priceCalculatorRunnerObserved',
  'ownerSigned', 'accountScopeApproved', 'artifactDigestsAndSbomVerified',
  'providerTermsAndDataRoutesApproved', 'liveIsolationAndLifecycleVerified',
  'gatewaySecurityVerified', 'independentSecurityReviewComplete',
];
const requiredRuntimes = ['codex', 'claude-code', 'google-antigravity', 'mistral-vibe'];

function evaluateGate(d) {
  const hasAllModes = requiredRuntimes.every(runtime =>
    d.approvedAuthModes.some(m => m.runtime === runtime && m.reviewId && m.mode));
  return gateFields.every(k => d.evidence[k] === true)
    && d.driverApproved === true && d.costEnvelope.approved === true
    && d.costEnvelope.fullSharedServiceQuoteApproved === true
    && Number.isFinite(d.costEnvelope.authorizedSpend) && d.costEnvelope.authorizedSpend > 0
    && hasAllModes
    && requiredRuntimes.every(runtime => Boolean(d.versionPins[runtime]))
    && Boolean(d.versionPins.sandbox) && Boolean(d.versionPins.gatewayDecision)
    ? 'GO' : 'BLOCKED';
}

test('actual evidence cannot authorize a launch: STOP, no approved modes or pins', () => {
  assert.equal(evaluateGate(decision), 'BLOCKED');
  assert.equal(decision.decision, 'BLOCKED');
  assert.equal(decision.stopOrGo, 'STOP');
  assert.equal(decision.driverApproved, false);
  assert.equal(decision.costEnvelope.authorizedSpend, 0);
  assert.deepEqual(decision.approvedAuthModes, []);
  assert.deepEqual(decision.versionPins, {});
});

function hypotheticalComplete() {
  const d = structuredClone(decision);
  for (const k of gateFields) d.evidence[k] = true;
  d.driverApproved = true;
  Object.assign(d.costEnvelope, {
    approved: true, authorizedSpend: 100, fullSharedServiceQuoteApproved: true,
  });
  for (const runtime of requiredRuntimes) {
    d.approvedAuthModes.push({ runtime, mode: 'synthetic-mode', reviewId: 'fixture-only' });
    d.versionPins[runtime] = 'synthetic-pin';
  }
  d.versionPins.sandbox = 'synthetic-platform-image';
  d.versionPins.gatewayDecision = 'synthetic-reviewed-native-only';
  return d;
}

test('every missing evidence boolean independently blocks a hypothetical complete gate', () => {
  const complete = hypotheticalComplete();
  assert.equal(evaluateGate(complete), 'GO'); // fixture only, NOT actual gate
  for (const key of gateFields) {
    const incomplete = structuredClone(complete);
    incomplete.evidence[key] = false;
    assert.equal(evaluateGate(incomplete), 'BLOCKED', key);
    delete incomplete.evidence[key];
    assert.equal(evaluateGate(incomplete), 'BLOCKED', key + ' absent');
  }
  for (const runtime of requiredRuntimes) {
    const incomplete = structuredClone(complete);
    incomplete.approvedAuthModes = incomplete.approvedAuthModes.filter(m => m.runtime !== runtime);
    assert.equal(evaluateGate(incomplete), 'BLOCKED', runtime);
  }
  for (const pin of Object.keys(complete.versionPins)) {
    const incomplete = structuredClone(complete);
    delete incomplete.versionPins[pin];
    assert.equal(evaluateGate(incomplete), 'BLOCKED', pin);
  }
  complete.costEnvelope.authorizedSpend = 0;
  assert.equal(evaluateGate(complete), 'BLOCKED');
});

const quote = decision.costEnvelope.calculatorRunnerOnly;
const hourly = quote.vcpu * quote.vcpuHourly + quote.memoryGB * quote.memoryGBHourly
  + Math.max(0, quote.diskGB - quote.includedDiskGB) * quote.extraDiskGBHourly;
test('calculator rate reproduces $116.20; scenarios and reserve reproducible', () => {
  assert.equal(round(hourly * 1000), 116.20);
  assert.equal(round(hourly * quote.billedTaskHours), quote.monthly);
  assert.deepEqual([150, 1000, 10000].map(h => round(h * hourly)), [17.43, 116.20, 1162]);
  assert.deepEqual([150, 1000, 10000].map(h => round(h * hourly * 1.2)), [20.92, 139.44, 1394.40]);
  assert.equal(round((0.000028 + 0.000018) * 3600 * 1000), 165.60);
  assert.equal(round(1050 / hourly), 9036.14);
});

function admit(ledger, req) {
  if (!req.member || !req.entitled || !Number.isInteger(req.reserveCents)
      || req.reserveCents <= 0 || !req.key || !req.session) return 'DENY';
  const existing = ledger.reservations.get(req.key);
  if (existing) return existing.session === req.session && existing.cents === req.reserveCents
    ? 'DUPLICATE' : 'DENY';
  if ([...ledger.reservations.values()].some(entry => entry.session === req.session)) return 'DENY';
  const reserved = [...ledger.reservations.values()].reduce((sum, entry) => sum + entry.cents, 0);
  if (ledger.reservations.size >= ledger.concurrency
      || reserved + ledger.usedCents + req.reserveCents > ledger.capCents) return 'DENY';
  ledger.reservations.set(req.key, { cents: req.reserveCents, session: req.session });
  return 'ADMIT';
}

function settle(ledger, key, observedStopped, actualCents) {
  if (!observedStopped || !ledger.reservations.has(key)
      || !Number.isInteger(actualCents) || actualCents < 0) return 'HOLD';
  ledger.usedCents += actualCents;
  ledger.reservations.delete(key);
  return 'SETTLED';
}

test('synthetic admission denies unentitled, duplicate start or overspend; unknown stop retains reserve', () => {
  const ledger = { reservations: new Map(), capCents: 100, usedCents: 0, concurrency: 2 };
  const request = { key: 'synthetic-intent-1', session: 'session-a', member: true, entitled: true, reserveCents: 60 };
  assert.equal(admit(ledger, { ...request, entitled: false }), 'DENY');
  assert.equal(admit(ledger, request), 'ADMIT');
  assert.equal(admit(ledger, request), 'DUPLICATE');
  assert.equal(admit(ledger, { ...request, member: false }), 'DENY');
  assert.equal(admit(ledger, { ...request, key: 'intent-2' }), 'DENY');
  assert.equal(admit(ledger, { ...request, key: 'intent-b', session: 'session-b' }), 'DENY');
  assert.equal(settle(ledger, request.key, false, 40), 'HOLD');
  assert.equal(ledger.reservations.size, 1);
  assert.equal(settle(ledger, request.key, true, 40), 'SETTLED');
  assert.equal(ledger.reservations.size, 0);
  assert.equal(admit(ledger, { ...request, key: 'intent-b', session: 'session-b' }), 'ADMIT');
});

function canRetryLaunch({ observed, withinTokenWindow, sameIntent, sameParameters }) {
  if (observed === 'running') return 'RECONCILE';
  if (observed === 'unknown') return withinTokenWindow && sameIntent && sameParameters ? 'SAME_TOKEN_ONLY' : 'HOLD';
  return 'RECHECK_FENCE_AND_AUTH';
}

test('ambiguous launch with expired token never allows blind replacement', () => {
  const launch = { observed: 'unknown', withinTokenWindow: true, sameIntent: true, sameParameters: true };
  assert.equal(canRetryLaunch(launch), 'SAME_TOKEN_ONLY');
  assert.equal(canRetryLaunch({ ...launch, withinTokenWindow: false }), 'HOLD');
  assert.equal(canRetryLaunch({ ...launch, sameIntent: false }), 'HOLD');
  assert.equal(canRetryLaunch({ ...launch, sameParameters: false }), 'HOLD');
  assert.equal(canRetryLaunch({ ...launch, observed: 'running' }), 'RECONCILE');
  assert.equal(canRetryLaunch({ ...launch, observed: 'stopped' }), 'RECHECK_FENCE_AND_AUTH');
});

function allowFixtureRoute(grant, request, now) {
  return grant.active && grant.member && now < grant.expiresAt
    && grant.tenant === request.tenant && grant.session === request.session
    && grant.epoch === request.epoch && grant.model === request.model
    && grant.path === request.path && !request.overrideDestination
    && !request.overrideCredential && !request.subscription
    && grant.approvedMode && request.mode === grant.approvedMode;
}

test('synthetic capability denies different tenant/session, stale epoch, revoked, expiry and provider override', () => {
  const grant = { tenant: 'tenant-a', session: 'session-a', epoch: 2,
    model: 'fixture-model', path: '/v1/responses', active: true, member: true,
    expiresAt: 600, approvedMode: 'fixture-api' };
  const request = { tenant: grant.tenant, session: grant.session, epoch: grant.epoch,
    model: grant.model, path: grant.path, mode: grant.approvedMode };
  assert.equal(allowFixtureRoute(grant, request, 599), true);
  for (const change of [{ tenant: 'tenant-b' }, { session: 'session-b' }, { epoch: 1 },
    { model: 'fixture-other' }, { path: '/admin' }, { mode: 'unapproved' },
    { overrideDestination: true }, { overrideCredential: true }, { subscription: true }]) {
    assert.equal(Boolean(allowFixtureRoute(grant, { ...request, ...change }, 599)), false);
  }
  assert.equal(Boolean(allowFixtureRoute(grant, request, 600)), false);
  assert.equal(Boolean(allowFixtureRoute({ ...grant, member: false }, request, 599)), false);
  assert.equal(Boolean(allowFixtureRoute({ ...grant, active: false }, request, 599)), false);
});
