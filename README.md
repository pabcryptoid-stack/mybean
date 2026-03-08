# 🤖 BEAN Mining Telegram Bot

A production-ready Telegram bot for BEAN Mining on Base L2. Monitor rounds, track rewards, view leaderboards, and manage your mining position directly from Telegram.

**Live & easy to deploy via Railway + GitHub**

---

## ✨ Features

- 📊 **Real-time Dashboard**: Current round state, grid visualization
- 💰 **Reward Tracking**: Monitor pending ETH & BEAN rewards
- 🏆 **Leaderboards**: Top miners, earners, stakers
- 💹 **Price Feed**: BEAN/ETH price & market data
- 📈 **Game Stats**: Total deployed, active players, volume
- 🎮 **Deploy Interface**: Quick deploy with block validation
- 🔐 **Wallet Management**: Securely store your address in session
- ⚡ **Zero Configuration**: Deploy to Railway in 2 minutes

---

## 🚀 Quick Start (Railway)

### 1. Fork / Clone Repository

```bash
git clone https://github.com/yourusername/bean-mining-bot.git
cd bean-mining-bot
```

### 2. Create Telegram Bot

1. Message [@BotFather](https://t.me/BotFather) on Telegram
2. `/newbot` → name your bot (e.g., "BEAN Mining Bot")
3. Copy the **BOT_TOKEN** (e.g., `123456:ABC-DEF1234ghIkl-zyx57W2v1u123ew11`)

### 3. Deploy to Railway

#### Option A: Railway Dashboard (Easiest)

1. Go to [railway.app](https://railway.app)
2. Click **+ New Project** → **Deploy from GitHub**
3. Connect your GitHub account & select this repository
4. Add environment variable:
   - `BOT_TOKEN` = your token from BotFather
5. Click **Deploy** ✅

#### Option B: Railway CLI

```bash
# Install Railway CLI
npm i -g @railway/cli

# Login
railway login

# Deploy
railway up
```

Then add `BOT_TOKEN` via Railway dashboard → Project → Variables.

### 4. Verify & Test

Once deployed:

```bash
# Check logs
railway logs

# Bot will be live immediately
```

Send `/start` to your bot on Telegram. You should see the main menu. 🎉

---

## 📋 Local Development

### Prerequisites

- Node.js 18+ ([download](https://nodejs.org))
- Git
- Telegram account

### Setup

```bash
# Install dependencies
npm install

# Copy environment template
cp .env.example .env

# Edit .env with your BOT_TOKEN
nano .env

# Start bot
npm run dev
```

The bot will start polling Telegram for messages.

**Note**: Local bot & Railway bot cannot run simultaneously on the same token. Stop one before starting the other.

---

## 🌍 Environment Variables

| Variable | Required | Example | Notes |
|----------|----------|---------|-------|
| `BOT_TOKEN` | ✅ Yes | `123456:ABC...` | From BotFather |
| `PROVIDER_RPC` | ❌ No | `https://mainnet.base.org` | Defaults to Base mainnet |
| `API_BASE` | ❌ No | `https://api.minebean.com` | Defaults to BEAN API |
| `LOG_LEVEL` | ❌ No | `info`, `debug` | Logging level |

---

## 📱 Bot Commands

### Game Commands

| Command | Usage | Example |
|---------|-------|---------|
| `/start` | Start the bot | `/start` |
| `/round` | View current round & grid | `/round` |
| `/play` | Deploy to blocks | `/play 0,5,10 0.001` |
| `/claim_eth` | Claim ETH rewards | `/claim_eth` |
| `/claim_bean` | Claim BEAN rewards | `/claim_bean` |

### Info Commands

| Command | Description |
|---------|-------------|
| `/stats` | Global game statistics |
| `/price` | BEAN token price & market data |
| `/leaderboard` | Top miners (24h) |
| `/myrewards` | Your pending rewards |
| `/mystakes` | Your staking position |

### Account

| Command | Description |
|---------|-------------|
| `/settings` | Set wallet address |
| `/help` | Full command list |

---

## 🎮 How to Play

### Via Bot

1. `/settings` → Enter your wallet (`0x...`)
2. `/round` → See current grid & total pool
3. `/play 0,5,10 0.001` → Deploy 0.001 ETH split across blocks 0, 5, 10
4. Wait 60 seconds for round to settle
5. Check `/myrewards` → see if you won
6. `/claim_eth` & `/claim_bean` to collect

### Manual Transactions (Required for Now)

The bot displays:
- Grid state ✅
- Reward tracking ✅
- Price data ✅
- Leaderboards ✅

But **actual deploys/claims** require:
- Direct contract calls via [https://minebean.com](https://minebean.com)
- Or Etherscan (GridMining contract)
- Or Web3 wallet (MetaMask, etc.)

**Future**: Direct transaction signing support via WalletConnect

---

## 💡 Strategy Tips

### Expected Value (EV)

Each round has EV when BEAN value + beanpot > fees (~11% house edge):

```
Net EV = (1 BEAN × priceNative) + (beanpot / 777) − (ETH deployed × 0.11)
```

Use `/price` to calculate:
- BEAN price in ETH = `priceNative`
- Beanpot value from `/round`

### Block Selection

All 25 blocks have **equal 1/25 win probability**:

- **Fewer blocks** (1–3): Higher variance, higher reward if you win
- **More blocks** (10–25): Higher win rate, smaller reward per win
- **Smart play**: Deploy to **least crowded blocks** for bigger proportional share

### Timing

Rounds are 60 seconds:

- **Deploy early**: Others see your move via grid updates
- **Deploy late**: Less reaction time, but risk missing the round
- **Optimal**: Watch grid for 40–50 seconds, then deploy to uncrowded blocks

---

## 🔧 Architecture

### Tech Stack

- **Node.js 20** — Fast, lightweight runtime
- **node-telegram-bot-api** — Telegram Bot API wrapper
- **axios** — HTTP client for BEAN API
- **ethers.js** — Ethereum/Base utilities
- **Docker** — Container for Railway

### File Structure

```
.
├── bot.js              # Main bot logic
├── package.json        # Dependencies & scripts
├── Dockerfile          # Container image
├── Procfile            # Process type for Railway
├── railway.json        # Railway config
├── .env.example        # Environment template
├── .gitignore          # Git ignore rules
└── README.md           # This file
```

### Data Flow

```
Telegram User
    ↓ (message)
Bot.js ← (polling)
    ↓ (API call)
api.minebean.com ← (read-only)
    ↓ (JSON response)
Bot formats & sends → Telegram User
```

**Note**: Bot reads from public API. Actual game transactions (deploy/claim) are **user-initiated** via minebean.com or Etherscan.

---

## 🐛 Troubleshooting

### Bot doesn't respond

1. **Check Railway logs:**
   ```bash
   railway logs
   ```
2. **Verify BOT_TOKEN is correct** (from BotFather, no typos)
3. **Ensure only one bot instance is running** (can't run local + Railway simultaneously)

### "Failed to fetch round data"

- API temporarily down (check [status](https://status.minebean.com))
- Bot network connectivity issue
- Retry in a few seconds

### "Set address with /settings first"

- You haven't set your wallet address yet
- Command: `/settings` → send your `0x...` address

### Rewards not updating

- Rewards are checkpointed at: `deploy()`, `claimETH()`, `claimBEAN()`
- If you deployed on-chain but don't see it in the bot, wait 5–10 seconds for API sync

---

## 📊 Monitoring

### Railway Dashboard

- Check **Project → Logs** for real-time output
- View **Metrics** for bot uptime & resource usage
- Set **Alerts** for deployment failures

### Sample Log Output

```
🤖 BEAN Mining Bot starting...
📡 API: https://api.minebean.com
⛓️  Chain: Base (8453)
✅ Bot is running. Press Ctrl+C to stop.

[2024-03-02 12:34:56] User 123456789 /start
[2024-03-02 12:34:58] User 123456789 /round
[2024-03-02 12:35:10] Round transition: roundId=150, winners=3
```

---

## 🔐 Security

### What the Bot Stores

- **Session**: User ID → Telegram Chat ID (ephemeral, RAM only)
- **Wallet Address**: Stored in user's **local session**, NOT in database
- **Tokens**: None — bot is **read-only** (no private keys needed)

### What the Bot Cannot Do

- ❌ Access your private key
- ❌ Sign transactions
- ❌ Spend your ETH/BEAN
- ❌ Reset your password
- ❌ Store sensitive data

### Best Practices

1. Never share your **private key** or seed phrase
2. Use bot for **info only** (leaderboards, rewards, stats)
3. Use [minebean.com](https://minebean.com) or **MetaMask** for actual transactions
4. Verify contract address before interacting: `0x9632495bDb93FD6B0740Ab69cc6c71C9c01da4f0`

---

## 📈 Roadmap

- [ ] WalletConnect integration (direct transaction signing)
- [ ] Real-time grid updates via WebSocket
- [ ] Multi-chain support (Optimism, Arbitrum)
- [ ] Custom alerts (price, leaderboard, beanpot)
- [ ] Referral leaderboard
- [ ] Auto-mining configuration via bot

---

## 🤝 Contributing

Issues & PRs welcome!

```bash
# Fork the repo
git clone https://github.com/yourusername/bean-mining-bot.git

# Create a feature branch
git checkout -b feature/awesome-feature

# Commit & push
git commit -m "Add awesome feature"
git push origin feature/awesome-feature

# Open PR
```

---

## 📄 License

MIT License — See LICENSE file for details.

---

## 🔗 Links

| Resource | URL |
|----------|-----|
| **BEAN App** | https://minebean.com |
| **API Docs** | https://api.minebean.com |
| **Base Explorer** | https://basescan.org |
| **Railway** | https://railway.app |
| **Telegram BotFather** | https://t.me/BotFather |

---

## 💬 Support

- **Docs**: See `bot.js` for inline comments
- **Issues**: [GitHub Issues](https://github.com/yourusername/bean-mining-bot/issues)
- **Community**: [BEAN Discord/Twitter](#)

---

**Happy mining! 🌾⛏️**

*BEAN Mining Bot v1.0.0*
