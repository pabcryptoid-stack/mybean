# 🔧 BEAN Mining Bot - Advanced Guide

Panduan untuk customize, extend, dan develop bot lebih lanjut.

---

## 📖 Struktur Code

### bot.js Overview

```javascript
// Main sections:
1. IMPORTS & CONFIG     - Setup dependencies & constants
2. INITIALIZATION       - Create bot instance & storage
3. CONTRACT ABIs        - Smart contract interfaces
4. API CALLS            - Fetch data dari minebean.com API
5. FORMATTING           - Format number, grid, rewards
6. COMMAND HANDLERS     - /start, /round, /stats, dll
7. CALLBACK HANDLERS    - Handle button clicks
8. MESSAGE HANDLERS     - Handle free-text messages
9. EVENT LISTENERS      - Hook commands & callbacks
10. STARTUP             - Main bot loop
```

---

## 🎛️ Customization

### 1. Ubah Appearance

#### Ganti Welcome Message

**File**: `bot.js` → `cmdStart()`

```javascript
async function cmdStart(msg) {
  const chatId = msg.chat.id;
  
  // Ubah text ini:
  bot.sendMessage(chatId, 
    '🌾 *BEAN Mining Bot*\n\n' +
    'Selamat datang! 👋\n\n' + 
    // ... rest
  );
}
```

#### Ubah Grid Display

**File**: `bot.js` → `buildGridView()`

```javascript
function buildGridView(blocks) {
  let grid = '```\n🔷 Grid Status 🔷\n\n';
  for (let i = 0; i < 25; i++) {
    const block = blocks.find(b => b.id === i) || { deployed: '0' };
    const eth = formatETH(block.deployed).padStart(8);
    
    // Tambah emoji berdasarkan deployed amount
    const emoji = eth > 0.01 ? '🔴' : eth > 0.001 ? '🟡' : '⚪';
    grid += `${emoji} [${i}] ${eth} ETH\n`;
  }
  return grid + '```';
}
```

### 2. Tambah Command Baru

#### Contoh: Command untuk Calculate EV

**File**: `bot.js` → Sebelum `// ==================== STARTUP ====================`

```javascript
// Calculate expected value
async function cmdEV(msg) {
  const chatId = msg.chat.id;
  
  const [round, price] = await Promise.all([
    fetchRoundData(),
    fetchPrice()
  ]);
  
  if (!round || !price) {
    bot.sendMessage(chatId, '❌ Failed to fetch data');
    return;
  }
  
  // EV calculation
  const beanValueWei = ethers.parseEther(
    (parseFloat(price.bean.priceNative) * 1).toFixed(18)
  );
  const beanpotEV = ethers.parseEther(
    (parseFloat(round.beanpotPoolFormatted) / 777 * parseFloat(price.bean.priceNative)).toFixed(18)
  );
  const houseEdge = parseFloat(round.totalDeployedFormatted) * 0.11;
  const netEV = parseFloat(ethers.formatEther(beanValueWei.add(beanpotEV))) - houseEdge;
  
  bot.sendMessage(chatId, `
*📊 Expected Value Analysis*

BEAN Value: ${ethers.formatEther(beanValueWei)} ETH
Beanpot EV: ${ethers.formatEther(beanpotEV)} ETH
House Edge: ~${houseEdge.toFixed(6)} ETH
Net EV: ${netEV.toFixed(6)} ETH

${netEV > 0 ? '✅ Positive EV!' : '❌ Negative EV'}
  `, { parse_mode: 'Markdown' });
}

// Register command
bot.onText(/\/ev/, cmdEV);
```

Kemudian di `/help`, tambah:
```javascript
'/ev - Calculate round expected value'
```

#### Contoh: Command untuk Top Blocks

```javascript
async function cmdTopBlocks(msg) {
  const chatId = msg.chat.id;
  
  const round = await fetchRoundData();
  if (!round) {
    bot.sendMessage(chatId, '❌ Failed to fetch data');
    return;
  }
  
  // Sort blocks by deployed amount
  const sorted = [...round.blocks]
    .sort((a, b) => parseFloat(b.deployed) - parseFloat(a.deployed))
    .slice(0, 10);
  
  let text = '🏆 *Top 10 Crowded Blocks*\n\n';
  sorted.forEach((b, idx) => {
    text += `${idx + 1}. Block ${b.id}: ${b.deployedFormatted} ETH (${b.minerCount} miners)\n`;
  });
  
  bot.sendMessage(chatId, text, { parse_mode: 'Markdown' });
}

bot.onText(/\/topblocks/, cmdTopBlocks);
```

### 3. Add Notifications

#### Real-time Round Updates (Advanced)

**File**: `bot.js` → Setelah `// ==================== EVENT LISTENERS ====================`

```javascript
// Real-time SSE listener (advanced)
let sseConnection;

async function subscribeToRoundUpdates(userId, chatId) {
  try {
    const url = `${API_BASE}/api/events/rounds`;
    
    sseConnection = new EventSource(url);
    
    sseConnection.addEventListener('deployed', (event) => {
      const data = JSON.parse(event.data);
      console.log(`[SSE] Someone deployed:`, data.user);
      
      // Jika user mau, bisa notify
      // bot.sendMessage(chatId, `⚡ Deploy detected! Pool: ${data.totalDeployedFormatted} ETH`);
    });
    
    sseConnection.addEventListener('roundTransition', (event) => {
      const data = JSON.parse(event.data);
      console.log(`[SSE] Round ${data.newRound.roundId} started`);
      
      // Notify user
      bot.sendMessage(chatId, 
        `🔔 New round! #${data.newRound.roundId}\nBeanpot: ${data.newRound.beanpotPoolFormatted} BEAN`
      );
    });
    
  } catch (error) {
    console.error('SSE error:', error);
  }
}
```

### 4. Tambah Database untuk User Data

**Install**: `npm install sqlite3`

**File**: Buat `database.js`:

```javascript
const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./bot.db');

// Create tables
db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY,
      telegramId INTEGER UNIQUE,
      address TEXT,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
});

module.exports = db;
```

**File**: `bot.js` → Import & gunakan:

```javascript
const db = require('./database');

// Simpan user address
function saveUserAddress(telegramId, address) {
  db.run(`
    INSERT OR REPLACE INTO users (telegramId, address)
    VALUES (?, ?)
  `, [telegramId, address.toLowerCase()]);
}

// Ambil user address
function getUserAddress(telegramId, callback) {
  db.get(
    'SELECT address FROM users WHERE telegramId = ?',
    [telegramId],
    (err, row) => {
      if (err) console.error(err);
      callback(row?.address);
    }
  );
}
```

---

## 📡 Integrate dengan External Services

### 1. Webhook untuk Notifications

**File**: `webhook-server.js`

```javascript
const express = require('express');
const app = express();

app.use(express.json());

// Receive alerts from external service
app.post('/webhook/price-alert', (req, res) => {
  const { price, symbol } = req.body;
  
  // Notify all users yang subscribe
  userSessions.forEach((session) => {
    bot.sendMessage(session.chatId, 
      `🚨 Price Alert!\n${symbol}: $${price}`
    );
  });
  
  res.json({ ok: true });
});

app.listen(process.env.PORT || 3000, () => {
  console.log('Webhook server running on port 3000');
});
```

Jalankan dengan: `node webhook-server.js`

### 2. Integrate dengan CoinGecko untuk Better Prices

```javascript
const CoinGecko = require('coingecko-api-v3');
const cg = new CoinGecko();

async function fetchPriceFromCoingecko() {
  try {
    const data = await cg.simple.price({
      ids: 'bean-token', // atau token ID di coingecko
      vs_currencies: 'usd,eth',
      include_market_cap: true
    });
    return data;
  } catch (error) {
    console.error('CoinGecko error:', error);
    return null;
  }
}
```

### 3. Send to Discord Bot

```javascript
const axios = require('axios');

async function notifyDiscord(message) {
  try {
    await axios.post(process.env.DISCORD_WEBHOOK_URL, {
      content: message
    });
  } catch (error) {
    console.error('Discord webhook error:', error);
  }
}
```

---

## 🔧 Environment Variables (Advanced)

**File**: `.env`

```ini
# Core
BOT_TOKEN=your_token_here
PROVIDER_RPC=https://mainnet.base.org

# Optional: API
API_BASE=https://api.minebean.com
MINEBEAN_SUBGRAPH=https://api.thegraph.com/subgraphs/name/...

# Optional: Notifications
DISCORD_WEBHOOK_URL=https://discordapp.com/api/webhooks/...
TWITTER_API_KEY=...
TELEGRAM_CHANNEL_ID=...

# Optional: Database
DATABASE_URL=sqlite://./bot.db

# Optional: Monitoring
SENTRY_DSN=https://...@sentry.io/...
LOG_LEVEL=debug
```

---

## 🧪 Testing Locally

### Test dengan Telegram Test Bot

```bash
# Install ngrok (untuk expose local bot ke internet)
npm install -g ngrok

# Run bot locally
npm run dev

# Di terminal lain, expose port 3000
ngrok http 3000

# Set webhook di bot
# POST https://api.telegram.org/botTOKEN/setWebhook?url=ngrok_url/webhook
```

### Unit Tests

**File**: `bot.test.js`

```javascript
const assert = require('assert');

// Test formatting
const { formatETH, formatBEAN } = require('./bot');

describe('Formatting', () => {
  it('should format ETH correctly', () => {
    const wei = '1000000000000000000'; // 1 ETH
    assert.equal(formatETH(wei), '1.000000');
  });
});

// Run: npm test
```

---

## 🚀 Deploy Advanced Version

### Add GitHub Actions untuk Auto-Testing

**File**: `.github/workflows/test.yml`

```yaml
name: Test Bot

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: 20
      - run: npm install
      - run: npm test
```

### Multi-Environment Deploy

**File**: `railway-prod.json` (untuk production Railway)

```json
{
  "build": { "builder": "dockerfile" },
  "deploy": {
    "startCommand": "npm start",
    "restartPolicyType": "always"
  }
}
```

---

## 📊 Analytics & Monitoring

### Track User Activity

```javascript
const analytics = new Map(); // userId -> {commands, lastActive}

function trackCommand(userId, command) {
  if (!analytics.has(userId)) {
    analytics.set(userId, { commands: [], lastActive: Date.now() });
  }
  const user = analytics.get(userId);
  user.commands.push({ cmd: command, time: Date.now() });
  user.lastActive = Date.now();
}

// Di setiap command handler:
bot.onText(/\/start/, (msg) => {
  trackCommand(msg.from.id, 'start');
  cmdStart(msg);
});
```

### Send Metrics ke Sentry

```javascript
const Sentry = require("@sentry/node");

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV || 'development'
});

// Auto-capture errors
process.on('uncaughtException', (error) => {
  Sentry.captureException(error);
  console.error(error);
});
```

---

## 🔗 Integration Examples

### Connect ke OpenAI untuk AI Features

```javascript
const { Configuration, OpenAIApi } = require('openai');

const openai = new OpenAIApi(
  new Configuration({ apiKey: process.env.OPENAI_API_KEY })
);

async function cmdAIAdvice(msg) {
  const chatId = msg.chat.id;
  
  const completion = await openai.createChatCompletion({
    model: 'gpt-3.5-turbo',
    messages: [{
      role: 'user',
      content: 'What is the optimal block selection strategy for BEAN mining?'
    }]
  });
  
  bot.sendMessage(chatId, completion.data.choices[0].message.content);
}

bot.onText(/\/ai/, cmdAIAdvice);
```

### Track Portfolio via Etherscan

```javascript
async function fetchPortfolioValue(address) {
  const balance = await ethers.provider.getBalance(address);
  const beanBalance = await bean.balanceOf(address);
  
  return {
    eth: ethers.formatEther(balance),
    bean: ethers.formatEther(beanBalance)
  };
}
```

---

## 📚 Learning Resources

- **Telegram Bot API**: https://core.telegram.org/bots/api
- **ethers.js Docs**: https://docs.ethers.org/v6/
- **Base RPC Docs**: https://docs.base.org/
- **Node.js Best Practices**: https://github.com/goldbergyoni/nodebestpractices

---

## 🎯 Performance Tips

1. **Cache API responses**:
```javascript
const cache = new Map();

async function fetchRoundDataCached(ttl = 5000) {
  if (cache.has('round')) {
    const cached = cache.get('round');
    if (Date.now() - cached.time < ttl) return cached.data;
  }
  
  const data = await fetchRoundData();
  cache.set('round', { data, time: Date.now() });
  return data;
}
```

2. **Batch API calls**:
```javascript
const [stats, price, leaders] = await Promise.all([
  fetchStats(),
  fetchPrice(),
  fetchLeaderboard()
]);
```

3. **Use pagination untuk large datasets**:
```javascript
async function fetchLeaderboardPaginated(page = 1, limit = 20) {
  return await fetchLeaderboard('miners', '24h', limit, (page - 1) * limit);
}
```

---

**Happy coding! 🎉**

Untuk pertanyaan lebih lanjut, buat issue atau tanya di community.
