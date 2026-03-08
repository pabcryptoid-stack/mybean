# 📡 BEAN Mining - API & Contract Reference

Dokumentasi lengkap untuk berinteraksi dengan BEAN Mining via REST API dan Smart Contracts.

---

## 🌐 REST API Reference

**Base URL**: `https://api.minebean.com`

### Rate Limits

- Standard: 60 requests/minute
- RPC-heavy endpoints: 5 requests/minute
- Per-user endpoints: Cached 10 seconds

---

## 📊 Round Endpoints

### Get Current Round State

```bash
GET /api/round/current
```

**Response**:
```json
{
  "roundId": "150",
  "startTime": 1709300000,
  "endTime": 1709300060,
  "totalDeployed": "500000000000000000",
  "totalDeployedFormatted": "0.5",
  "beanpotPool": "45000000000000000000",
  "beanpotPoolFormatted": "45.0",
  "settled": false,
  "blocks": [
    {
      "id": 0,
      "deployed": "20000000000000000",
      "deployedFormatted": "0.02",
      "minerCount": 1
    }
  ],
  "userDeployed": "50000000000000000",
  "userDeployedFormatted": "0.05"
}
```

**With User Address**:
```bash
GET /api/round/current?user=0x742d35Cc6634C0532925a3b844Bc9e7595f42A0b
```
Menambahkan field `userDeployed` & `userDeployedFormatted`

---

### Get Round History

```bash
GET /api/round/{id}
GET /api/rounds?page=1&limit=20
GET /api/rounds?settled=true&page=1&limit=20
```

**Response untuk /api/round/{id}**:
```json
{
  "roundId": "145",
  "startTime": 1709299000,
  "endTime": 1709299060,
  "totalDeployed": "500000000000000000",
  "settled": true,
  "winningBlock": 12,
  "totalWinnings": "450000000000000000"
}
```

---

### Get Per-Miner Rewards (Settled Rounds Only)

```bash
GET /api/round/{id}/miners
```

**Response**:
```json
[
  {
    "address": "0x742d35Cc6634C0532925a3b844Bc9e7595f42A0b",
    "deployed": "50000000000000000",
    "ethReward": "40000000000000000",
    "beanReward": "0.5",
    "beanpotReward": "0",
    "rank": 1
  }
]
```

---

## 💰 User Endpoints

### Get User Rewards

```bash
GET /api/user/{address}/rewards
```

**Response**:
```json
{
  "pendingETH": "50000000000000000",
  "pendingETHFormatted": "0.05",
  "pendingBEAN": {
    "unroasted": "1000000000000000000",
    "unroastedFormatted": "1.0",
    "roasted": "200000000000000000",
    "roastedFormatted": "0.2",
    "gross": "1200000000000000000",
    "grossFormatted": "1.2",
    "fee": "100000000000000000",
    "feeFormatted": "0.1",
    "net": "1100000000000000000",
    "netFormatted": "1.1"
  },
  "uncheckpointedRound": "0"
}
```

**Fields**:
- `unroasted`: BEAN yang belum di-claim (10% fee jika di-claim)
- `roasted`: BEAN bonus dari roasting fee (tax-free)
- `gross`: Total (unroasted + roasted)
- `fee`: Fee yang akan dikenakan jika claim sekarang
- `net`: Amount yang akan diterima setelah fee

---

### Get User Info

```bash
GET /api/user/{address}
```

**Response**:
```json
{
  "address": "0x742d35Cc6634C0532925a3b844Bc9e7595f42A0b",
  "balance": "1500000000000000000",
  "balanceFormatted": "1.5",
  "totalDeployed": "5000000000000000000",
  "totalDeployedFormatted": "5.0",
  "roundsPlayed": 25,
  "wins": 3,
  "winRate": "12%"
}
```

---

### Get User History

```bash
GET /api/user/{address}/history?type=deploy&limit=20&page=1
```

**Response**:
```json
[
  {
    "type": "deploy",
    "roundId": "150",
    "amount": "100000000000000000",
    "amountFormatted": "0.1",
    "blocks": [0, 5, 10],
    "timestamp": 1709300010,
    "txHash": "0x..."
  }
]
```

**Types**: `deploy`, `claim_eth`, `claim_bean`, `reward`

---

## 📈 Stats & Market Data

### Global Statistics

```bash
GET /api/stats
```

**Response**:
```json
{
  "totalDeployed": "50000000000000000000",
  "totalDeployedFormatted": "50.0",
  "totalBurned": "500000000000000000",
  "totalBurnedFormatted": "0.5",
  "totalClaimed": "1500000000000000000",
  "totalClaimedFormatted": "1.5",
  "activeRounds": 3,
  "uniquePlayers": 450,
  "roundsCompleted": 500
}
```

---

### BEAN Price

```bash
GET /api/price
```

**Response**:
```json
{
  "bean": {
    "priceUsd": "0.0234",
    "priceNative": "0.00000812",
    "volume24h": "15234.56",
    "liquidity": "45678.90",
    "priceChange24h": "-2.34",
    "fdv": "70200"
  },
  "fetchedAt": "2024-03-02T12:00:00.000Z"
}
```

**Fields**:
- `priceUsd`: BEAN price dalam USD
- `priceNative`: BEAN price dalam ETH (gunakan untuk EV calculation)
- `volume24h`: 24-hour trading volume (USD)
- `liquidity`: Pool liquidity (USD)
- `priceChange24h`: 24-hour price change (%)
- `fdv`: Fully diluted valuation (USD)

---

## 🎖️ Leaderboard Endpoints

### Top Miners (by deployed amount)

```bash
GET /api/leaderboard/miners?period=24h&limit=20
```

**Periods**: `24h`, `7d`, `30d`, `all`

**Response**:
```json
[
  {
    "rank": 1,
    "user": "0x742d35Cc6634C0532925a3b844Bc9e7595f42A0b",
    "totalDeployed": "5000000000000000000",
    "totalDeployedFormatted": "5.0",
    "roundsPlayed": 50,
    "winRate": "24%"
  }
]
```

---

### Top Earners (by unclaimed BEAN)

```bash
GET /api/leaderboard/earners?limit=20&page=1
```

**Response**:
```json
[
  {
    "rank": 1,
    "user": "0x742d35Cc6634C0532925a3b844Bc9e7595f42A0b",
    "unclaimedBEAN": "100000000000000000",
    "unclaimedBEANFormatted": "100.0",
    "roastingBonus": "50000000000000000",
    "roastingBonusFormatted": "50.0"
  }
]
```

---

### Top Stakers

```bash
GET /api/leaderboard/stakers?limit=20
```

**Response**:
```json
[
  {
    "rank": 1,
    "user": "0x742d35Cc6634C0532925a3b844Bc9e7595f42A0b",
    "staked": "10000000000000000000",
    "stakedFormatted": "10.0",
    "pendingRewards": "500000000000000000",
    "pendingRewardsFormatted": "0.5"
  }
]
```

---

## 💎 Staking Endpoints

### Get Staking Info

```bash
GET /api/staking/{address}
```

**Response**:
```json
{
  "address": "0x742d35Cc6634C0532925a3b844Bc9e7595f42A0b",
  "balance": "10000000000000000000",
  "balanceFormatted": "10.0",
  "pendingRewards": "500000000000000000",
  "pendingRewardsFormatted": "0.5",
  "compoundFeeReserve": "100000000000000000",
  "compoundFeeReserveFormatted": "0.1"
}
```

---

### Staking Stats

```bash
GET /api/staking/stats
```

**Response**:
```json
{
  "totalStaked": "100000000000000000000",
  "totalStakedFormatted": "100.0",
  "tvlUsd": "2340",
  "apr": "7.52",
  "totalYieldDistributed": "10000000000000000000",
  "totalYieldDistributedFormatted": "10.0"
}
```

**Fields**:
- `apr`: Annual percentage rate (already formatted as %, e.g., "7.52" = 7.52%)

---

## ⚙️ AutoMiner Endpoints

### Get AutoMiner Config

```bash
GET /api/automine/{address}
```

**Response**:
```json
{
  "active": true,
  "strategy": 0,
  "strategyName": "Random",
  "numBlocks": 5,
  "numRounds": 20,
  "roundsExecuted": 15,
  "roundsRemaining": 5,
  "costPerRound": "100000000000000000",
  "costPerRoundFormatted": "0.1",
  "refundable": "500000000000000000",
  "refundableFormatted": "0.5",
  "percentComplete": "75%"
}
```

---

## 🔴 Real-Time Events (SSE)

### Subscribe to Global Events

```bash
# Terminal: curl
curl -N https://api.minebean.com/api/events/rounds

# JavaScript
const eventSource = new EventSource('/api/events/rounds');
eventSource.addEventListener('deployed', (event) => {
  console.log('Someone deployed:', JSON.parse(event.data));
});
```

### Event Types

#### `deployed` - Someone deployed ETH

```json
{
  "type": "deployed",
  "data": {
    "roundId": "150",
    "user": "0x742d35...",
    "totalAmount": "50000000000000000",
    "isAutoMine": false,
    "totalDeployed": "500000000000000000",
    "totalDeployedFormatted": "0.5",
    "userDeployed": "100000000000000000",
    "userDeployedFormatted": "0.1",
    "blocks": [
      {
        "id": 0,
        "deployed": "20000000000000000",
        "deployedFormatted": "0.02",
        "minerCount": 2
      }
    ]
  }
}
```

---

#### `roundTransition` - Round ended & new round started

```json
{
  "type": "roundTransition",
  "data": {
    "settled": {
      "roundId": "149",
      "winningBlock": 14,
      "topMiner": "0x742d35...",
      "totalWinnings": "450000000000000000",
      "topMinerReward": "200000000000000000",
      "beanpotAmount": "0",
      "isSplit": false
    },
    "newRound": {
      "roundId": "150",
      "startTime": 1709300000,
      "endTime": 1709300060,
      "beanpotPool": "45000000000000000000",
      "beanpotPoolFormatted": "45.0"
    }
  }
}
```

**Note**: `settled` = `null` untuk empty rounds (no deployments)

---

#### `heartbeat` - Keep-alive (every 30 seconds)

```json
{
  "type": "heartbeat",
  "timestamp": "2024-03-02T12:00:30.000Z"
}
```

---

### Subscribe to User Events

```bash
curl -N https://api.minebean.com/api/user/0x742d35.../events

# JavaScript
const userEventSource = new EventSource(`/api/user/${address}/events`);
userEventSource.addEventListener('checkpointed', (event) => {
  console.log('Rewards checkpointed:', JSON.parse(event.data));
});
```

### User Event Types

| Event | Fields |
|-------|--------|
| `checkpointed` | `roundId`, `ethReward`, `beanReward` |
| `claimedETH` | `amount`, `txHash` |
| `claimedBEAN` | `minedBean`, `roastedBean`, `fee`, `net` |
| `stakeDeposited` | `amount`, `newBalance` |
| `stakeWithdrawn` | `amount`, `newBalance` |
| `yieldClaimed` | `amount` |
| `yieldCompounded` | `amount`, `fee` |

---

## 🔗 Smart Contract Reference

### Contract Addresses (Base Mainnet)

```
GridMining:  0x9632495bDb93FD6B0740Ab69cc6c71C9c01da4f0
Bean Token:  0x5c72992b83E74c4D5200A8E8920fB946214a5A5D
Staking:     0xfe177128Df8d336cAf99F787b72183D1E68Ff9c2
AutoMiner:   0x31358496900D600B2f523d6EdC4933E78F72De89
Treasury:    0x38F6E74148D6904286131e190d879A699fE3Aeb3
```

---

### GridMining Contract

#### Write Functions

**Deploy ETH to Blocks**
```solidity
function deploy(uint8[] calldata blockIds) payable

// Example: Deploy 0.001 ETH to blocks 0, 5, 10
// ETH will be split equally: 0.001 / 3 = 0.000333... per block
```

**Claim ETH Rewards**
```solidity
function claimETH()

// Withdraw all pending ETH rewards
```

**Claim BEAN Rewards**
```solidity
function claimBEAN()

// Withdraw all pending BEAN (after 10% fee on mined portion)
```

#### Read Functions

**Current Round Info**
```solidity
function getCurrentRoundInfo() 
  returns (
    uint64 roundId,
    uint256 startTime,
    uint256 endTime,
    uint256 totalDeployed,
    uint256 timeRemaining,
    bool isActive
  )
```

**Pending Rewards**
```solidity
function getTotalPendingRewards(address user)
  returns (
    uint256 pendingETH,
    uint256 unroastedBEAN,
    uint256 roastedBEAN,
    uint64 uncheckpointedRound
  )
```

**Get Beanpot Value**
```solidity
function beanpotPool() returns (uint256)

// Returns current beanpot pool in wei
```

**Get Round Deployed**
```solidity
function getRoundDeployed(uint64 roundId) 
  returns (uint256[25] memory)

// Returns ETH deployed to each block in a round
```

**Get Miner Info**
```solidity
function getMinerInfo(uint64 roundId, address miner)
  returns (
    uint256 deployedMask,
    uint256 amountPerBlock,
    bool checkpointed
  )
```

---

### Bean Token Contract (ERC20)

```solidity
function approve(address spender, uint256 amount) returns (bool)
function transfer(address to, uint256 amount) returns (bool)
function balanceOf(address account) returns (uint256)
function allowance(address owner, address spender) returns (uint256)
```

---

### Staking Contract

#### Write Functions

**Deposit (Stake) BEAN**
```solidity
function deposit(uint256 amount)

// Requires: approve(stakingAddress, amount) first
// No lock period, instant unstake available
```

**Withdraw (Unstake) BEAN**
```solidity
function withdraw(uint256 amount)

// Instant withdrawal, no penalty
```

**Claim Yield**
```solidity
function claimYield()

// Withdraw all accumulated staking rewards
```

**Compound Yield**
```solidity
function compound()

// Auto-reinvest yield into stake
// No fee for self-compound
```

#### Read Functions

**Get Stake Info**
```solidity
function getStakeInfo(address user)
  returns (
    uint256 balance,
    uint256 pendingRewards,
    uint256 compoundFeeReserve,
    uint256 lastClaimAt,
    uint256 lastDepositAt,
    uint256 lastWithdrawAt,
    bool canCompound
  )
```

**Get Global Stats**
```solidity
function getGlobalStats()
  returns (
    uint256 totalStaked,
    uint256 totalYieldDistributed,
    uint256 accYieldPerShare
  )
```

---

## 🔍 Example Implementations

### Calculate EV (JavaScript)

```javascript
async function calculateEV(deployAmount) {
  const roundData = await fetch('/api/round/current').then(r => r.json());
  const priceData = await fetch('/api/price').then(r => r.json());
  
  const beanValue = 1 * parseFloat(priceData.bean.priceNative);
  const beanpotValue = 
    (parseFloat(roundData.beanpotPoolFormatted) / 777) * 
    parseFloat(priceData.bean.priceNative);
  
  const adminFee = deployAmount * 0.01;
  const vaultFee = (deployAmount - deployAmount) * 0.1; // simplified
  const effectiveHouseEdge = deployAmount * 0.11;
  
  const netEV = (beanValue + beanpotValue) - effectiveHouseEdge;
  
  return {
    beanValue,
    beanpotValue,
    houseEdge: effectiveHouseEdge,
    netEV,
    profitable: netEV > 0
  };
}
```

### Deploy via ethers.js

```javascript
const contract = new ethers.Contract(
  '0x9632495bDb93FD6B0740Ab69cc6c71C9c01da4f0',
  GridMiningABI,
  signer
);

// Deploy 0.001 ETH to blocks 0, 5, 10
const tx = await contract.deploy(
  [0, 5, 10],
  { value: ethers.parseEther('0.001') }
);

await tx.wait();
console.log('Deploy successful:', tx.hash);
```

---

## 📚 Reference Links

- **API Base**: https://api.minebean.com
- **App**: https://minebean.com
- **Base Mainnet RPC**: https://mainnet.base.org
- **Base Explorer**: https://basescan.org
- **OpenAPI Spec** (jika ada): https://api.minebean.com/openapi.json

---

**Happy building! 🚀**
