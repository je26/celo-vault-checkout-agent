// Vault Checkout Agent - public discovery routes for agents and reviewers.
// Wraps the main handler (handler.mjs) so these routes never touch RPC,
// the buy CLI, KV, or any key. Everything else goes to handleRequest.
import { handleRequest, NETWORK } from './handler.mjs';

// Must match DAILY_CAP_USD in handler.mjs (data-service cap, USDC/day).
const DAILY_CAP_USD = 0.5;

const AGENT_CARD = {
  name: 'Vault Checkout Agent',
  description: 'Buys data services on Celo and pays per call in USDC over x402, inside Agent Vault spending rules (allowlist, per-call cap, daily cap).',
  identity: {
    erc8004: {
      chain: 'celo',
      agentId: 10093,
      registry: '0x8004A169FB4a3325136EB29fA0ceB6D2e539a432',
      registrationTx: '0x3eafbed0f0b4a55088b5273ef1853bd6907ce3a175a5e40027e144eb01db1cf1',
    },
    agentWallet: '0x0D89830F241383535c3708b6c521F09Ee7cddb1e',
  },
  dailyCapUsd: DAILY_CAP_USD,
  endpoints: [
    { method: 'GET', path: '/api/health', description: 'Liveness check' },
    { method: 'GET', path: '/api/agent', description: 'This agent card' },
    { method: 'GET', path: '/api/catalog', description: 'Approved services with prices and per-call caps' },
    { method: 'GET', path: '/api/ledger', description: 'Recent payments and spend today' },
    { method: 'GET', path: '/api/wallet', description: 'Agent wallet address and balances' },
    { method: 'POST', path: '/api/quote', description: 'Price check for a service call' },
    { method: 'POST', path: '/api/run', description: 'Pay over x402 and run the call (within caps)' },
    { method: 'GET', path: '/api/corridor-rate', description: 'Stablecoin corridor quote (Textile FX)' },
  ],
};

function sendJson(res, status, obj) {
  res.writeHead(status, { 'content-type': 'application/json', 'cache-control': 'no-store' });
  res.end(JSON.stringify(obj));
}

export async function handleAll(req, res) {
  const { pathname } = new URL(req.url, 'http://localhost');
  const isGet = req.method === 'GET' || req.method === 'HEAD';

  if (isGet && pathname === '/api/health') {
    return sendJson(res, 200, { ok: true, service: 'vault-checkout-agent', network: NETWORK, erc8004AgentId: 10093, time: new Date().toISOString() });
  }
  if (isGet && (pathname === '/api/agent' || pathname === '/.well-known/agent-card.json')) {
    return sendJson(res, 200, { ...AGENT_CARD, network: NETWORK });
  }
  return handleRequest(req, res);
}

export { NETWORK };
