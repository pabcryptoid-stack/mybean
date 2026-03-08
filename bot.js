require('dotenv').config();
const TelegramBot = require('node-telegram-bot-api');
const axios = require('axios');
const ethers = require('ethers');
const EventSource = require('eventsource');

// Configuration
const BOT_TOKEN = process.env.BOT_TOKEN;
const API_BASE = 'https://api.minebean.com';
const PROVIDER_RPC = process.env.PROVIDER_RPC || 'https://mainnet.base.org';

// Contract addresses
const CONTRACTS = {
  GridMining: '0x9632495bDb93FD6B0740Ab69cc6c71C9c01da4f0',
  Bean: '0x5c72992b83E74c4D5200A8E8920fB946214a5A5D',
  Staking: '0xfe177128Df8d336cAf99F787b72183D1E68Ff9c2',
  AutoMiner: '0x31358496900D600B2f523d6EdC4933E78F72De89',
  Treasury: '0x38F6E74148D6904286131e190d879A699fE3Aeb3',
};

// Initialize bot
const bot = new TelegramBot(BOT_TOKEN, { polling: true });

// User sessions
const userSessions = new Map();
const sseConnections = new Map();

// ABIs
const GridMiningABI = [
  'function deploy(uint8[] calldata blockIds) payable',
  'function claimETH()',
  'function claimBEAN()',
  'function getCurrentRoundInfo() view returns (uint64, uint256, uint256, uint256, uint256, bool)',
  'function getTotalPendingRewards(address) view returns (uint256, uint256, uint256, uint64)',
];

const BeanABI = [
  'function approve(address spender, uint256 amount) returns (bool)',
  'function balanceOf(address) view returns (uint256)',
];

// ==================== API CALLS ====================

async function fetchRoundData(userAddress) {
  try {
    const url = userAddress 
      ? `${API_BASE}/api/round/current?user=${userAddress}`
      : `${API_BASE}/api/round/current`;
    const { data } = await axios.get(url);
    return data;
  } catch (error) {
    console.error('Error fetching round data:', error.message);
    return null;
  }
}

async function fetchUserRewards(address) {
  try {
    const { data } = await axios.get(`${API_BASE}/api/user/${address}/rewards`);
    return data;
  } catch (error) {
    console.error('Error fetching user rewards:', error.message);
    return null;
  }
}

async function fetchPrice() {
  try {
    const { data } = await axios.get(`${API_BASE}/api/price`);
    return data;
  } catch (error) {
    console.error('Error fetching price:', error.message);
    return null;
  }
}

async function fetchStats() {
  try {
    const { data } = await axios.get(`${API_BASE}/api/stats`);
    return data;
  } catch (error) {
    console.error('Error fetching stats:', error.message);
    return null;
  }
}

async function fetchStakingInfo(address) {
  try {
    const { data } = await axios.get(`${API_BASE}/api/staking/${address}`);
    return data;
  } catch (error) {
    console.error('Error fetching staking info:', error.message);
    return null;
  }
}

async function fetchLeaderboard(type = 'miners', period = '24h', limit = 10) {
  try {
    const url = `${API_BASE}/api/leaderboard/${type}?period=${period}&limit=${limit}`;
    const { data } = await axios.get(url);
    return data;
  } catch (error) {
    console.error('Error fetching leaderboard:', error.message);
    return null;
  }
}

// ==================== FORMATTING ====================

function formatNumber(num, decimals = 2) {
  return parseFloat(num).toFixed(decimals);
}

function formatETH(wei) {
  return formatNumber(ethers.formatEther(wei), 6);
}

function formatBEAN(wei) {
  return formatNumber(ethers.formatEther(wei), 6);
}

function buildGridView(blocks) {
  if (!blocks || blocks.length === 0) return 'Empty grid';
  
  let grid = '```\nGrid State (5×5):\n\n';
  for (let i = 0; i < 25; i++) {
    const block = blocks.find(b => b.id === i) || { deployed: '0', minerCount: 0 };
    const eth = formatETH(block.deployed).padStart(8);
    const miners = String(block.minerCount).padStart(2);
    grid += `[${i.toString().padStart(2)}] ${eth} ETH | ${miners} miners\n`;
    if ((i + 1) % 5 === 0) grid += '\n';
  }
  grid += '```';
  return grid;
}

// ==================== COMMAND HANDLERS ====================

async function cmdStart(msg) {
  const chatId = msg.chat.id;
  const userId = msg.from.id;
  
  userSessions.set(userId, { chatId, address: null, lastUpdate: Date.now() });
  
  const keyboard = {
    inline_keyboard: [
      [{ text: '📊 Dashboard', callback_data: 'dashboard' }],
      [{ text: '🎮 Play Round', callback_data: 'play_round' }],
      [{ text: '💰 Rewards', callback_data: 'rewards' }],
      [{ text: '📈 Leaderboard', callback_data: 'leaderboard' }],
      [{ text: '🔐 Settings', callback_data: 'settings' }],
    ]
  };
  
  bot.sendMessage(chatId, 
    '🌾 *BEAN Mining Bot*\n\n' +
    'Welcome to BEAN Mining on Base! 🎯\n\n' +
    '⚡ Quick Start:\n' +
    '1. Set your wallet address in /settings\n' +
    '2. Check the current /round\n' +
    '3. Deploy ETH to blocks\n' +
    '4. Claim rewards\n\n' +
    'Use /help for detailed commands\n' +
    'Contract: GridMining\n' +
    'Chain: Base (8453)',
    { parse_mode: 'Markdown', reply_markup: keyboard }
  );
}

async function cmdHelp(msg) {
  const chatId = msg.chat.id;
  
  const helpText = `
🤖 *BEAN Mining Bot - Commands*

*Game Commands:*
/round - Current round & grid state
/play <blockIds> <ethAmount> - Deploy to blocks (e.g. /play 0,5,10 0.001)
/claim_eth - Claim ETH rewards
/claim_bean - Claim BEAN rewards

*Info Commands:*
/stats - Global game statistics
/price - BEAN/ETH price & market data
/leaderboard - Top miners/earners
/myrewards - Your pending rewards
/mystakes - Your staking position

*Account:*
/settings - Set wallet address (required)
/help - Show this message

*Tips:*
• Minimum deploy: 0.0000025 ETH per block
• All 25 blocks have equal win probability
• 1 BEAN per round + beanpot jackpot
• 10% fee on mined BEAN claims (roasted bonus tax-free)
• Stake BEAN for ETH yield from buybacks

Use buttons below or type commands directly.`;

  bot.sendMessage(chatId, helpText, { parse_mode: 'Markdown' });
}

async function cmdRound(msg) {
  const chatId = msg.chat.id;
  const userId = msg.from.id;
  const session = userSessions.get(userId);
  
  const roundData = await fetchRoundData(session?.address);
  
  if (!roundData) {
    bot.sendMessage(chatId, '❌ Failed to fetch round data');
    return;
  }
  
  const msg_text = `
*Round #${roundData.roundId}*
⏱️ Started: <t:${roundData.startTime}:R>
🎯 Ends: <t:${roundData.endTime}:R>

*Pool:*
💰 Total Deployed: ${roundData.totalDeployedFormatted} ETH
🍯 Beanpot: ${roundData.beanpotPoolFormatted} BEAN

${buildGridView(roundData.blocks)}

${session?.address ? `👤 Your Deploy: ${roundData.userDeployedFormatted} ETH` : '⚠️ Set address with /settings'}
`;

  bot.sendMessage(chatId, msg_text, { parse_mode: 'Markdown' });
}

async function cmdSettings(msg) {
  const chatId = msg.chat.id;
  const userId = msg.from.id;
  const session = userSessions.get(userId) || {};
  
  const current = session.address ? `\nCurrent: \`${session.address}\`` : '\n⚠️ Not set';
  
  bot.sendMessage(
    chatId,
    `🔐 *Account Settings*${current}\n\nSend your wallet address (0x...) to update.`,
    { parse_mode: 'Markdown' }
  );
}

async function cmdStats(msg) {
  const chatId = msg.chat.id;
  
  const [stats, price] = await Promise.all([fetchStats(), fetchPrice()]);
  
  if (!stats || !price) {
    bot.sendMessage(chatId, '❌ Failed to fetch stats');
    return;
  }
  
  const statsText = `
*📈 Game Statistics*

*Pool:*
💰 Total Deployed: ${stats.totalDeployed || '0'} ETH
🎮 Active Rounds: ${stats.activeRounds || '0'}
👥 Unique Players: ${stats.uniquePlayers || '0'}

*Token:*
🌾 BEAN Price: $${price.bean.priceUsd} (${price.bean.priceNative} ETH)
📊 Volume 24h: $${price.bean.volume24h}
💧 Liquidity: $${price.bean.liquidity}
📈 Change 24h: ${price.bean.priceChange24h}%

*Supply:*
📉 Max Supply: 3,000,000 BEAN
🔥 Burned: ${stats.totalBurned || '0'}
`;

  bot.sendMessage(chatId, statsText, { parse_mode: 'Markdown' });
}

async function cmdPrice(msg) {
  const chatId = msg.chat.id;
  
  const price = await fetchPrice();
  
  if (!price) {
    bot.sendMessage(chatId, '❌ Failed to fetch price');
    return;
  }
  
  const priceText = `
*💹 BEAN Price*

USD: $${price.bean.priceUsd}
ETH: ${price.bean.priceNative}
FDV: $${price.bean.fdv}

Volume 24h: $${price.bean.volume24h}
Liquidity: $${price.bean.liquidity}
Change 24h: ${price.bean.priceChange24h}%

Last updated: <t:${Math.floor(new Date(price.fetchedAt).getTime() / 1000)}:R>
`;

  bot.sendMessage(chatId, priceText, { parse_mode: 'Markdown' });
}

async function cmdRewards(msg) {
  const chatId = msg.chat.id;
  const userId = msg.from.id;
  const session = userSessions.get(userId);
  
  if (!session?.address) {
    bot.sendMessage(chatId, '⚠️ Please set your wallet with /settings first');
    return;
  }
  
  const rewards = await fetchUserRewards(session.address);
  
  if (!rewards) {
    bot.sendMessage(chatId, '❌ Failed to fetch rewards');
    return;
  }
  
  const rewardsText = `
*💰 Your Rewards*

*ETH:*
Pending: ${formatETH(rewards.pendingETH)} ETH

*BEAN:*
Unroasted: ${rewards.pendingBEAN.unroastedFormatted} BEAN
Roasted Bonus: ${rewards.pendingBEAN.roastedFormatted} BEAN
Total: ${rewards.pendingBEAN.grossFormatted} BEAN

Claim Fee (10%): ${rewards.pendingBEAN.feeFormatted} BEAN
Net Claimable: ${rewards.pendingBEAN.netFormatted} BEAN

💡 Tip: Hold BEAN to earn roasting bonus from others' claims!
`;

  const keyboard = {
    inline_keyboard: [
      [{ text: '💰 Claim ETH', callback_data: 'claim_eth' }],
      [{ text: '🌾 Claim BEAN', callback_data: 'claim_bean' }],
    ]
  };
  
  bot.sendMessage(chatId, rewardsText, { parse_mode: 'Markdown', reply_markup: keyboard });
}

async function cmdLeaderboard(msg) {
  const chatId = msg.chat.id;
  
  const leaders = await fetchLeaderboard('miners', '24h', 10);
  
  if (!leaders) {
    bot.sendMessage(chatId, '❌ Failed to fetch leaderboard');
    return;
  }
  
  let leaderText = '🏆 *Top Miners (24h)*\n\n';
  leaders.forEach((entry, idx) => {
    leaderText += `${idx + 1}. ${entry.user.slice(0, 6)}...${entry.user.slice(-4)}\n`;
    leaderText += `   💰 ${formatETH(entry.totalDeployed)} ETH\n`;
  });
  
  bot.sendMessage(chatId, leaderText, { parse_mode: 'Markdown' });
}

// ==================== CALLBACK HANDLERS ====================

async function handleCallback(query) {
  const chatId = query.message.chat.id;
  const userId = query.from.id;
  const session = userSessions.get(userId);
  
  try {
    switch (query.data) {
      case 'dashboard':
        await cmdRound({ chat: { id: chatId }, from: { id: userId } });
        break;
      case 'play_round':
        bot.sendMessage(chatId, 
          'Send blocks and amount:\n/play 0,5,10 0.001\n\nBlocks: 0-24, Amount: ETH'
        );
        break;
      case 'rewards':
        await cmdRewards({ chat: { id: chatId }, from: { id: userId } });
        break;
      case 'leaderboard':
        await cmdLeaderboard({ chat: { id: chatId }, from: { id: userId } });
        break;
      case 'settings':
        await cmdSettings({ chat: { id: chatId }, from: { id: userId } });
        break;
      case 'claim_eth':
        if (!session?.address) {
          bot.sendMessage(chatId, '⚠️ Set address in /settings first');
        } else {
          bot.sendMessage(chatId, 
            '⚠️ *Manual claiming required*\n\n' +
            'Due to gas requirements, use:\n' +
            '`web3.call(GridMining.claimETH())`\n\n' +
            'Or visit: https://minebean.com',
            { parse_mode: 'Markdown' }
          );
        }
        break;
      case 'claim_bean':
        if (!session?.address) {
          bot.sendMessage(chatId, '⚠️ Set address in /settings first');
        } else {
          bot.sendMessage(chatId, 
            '⚠️ *Manual claiming required*\n\n' +
            'Due to gas requirements, use:\n' +
            '`web3.call(GridMining.claimBEAN())`\n\n' +
            'Or visit: https://minebean.com',
            { parse_mode: 'Markdown' }
          );
        }
        break;
    }
    bot.answerCallbackQuery(query.id);
  } catch (error) {
    console.error('Callback error:', error);
    bot.answerCallbackQuery(query.id, { text: 'Error', show_alert: true });
  }
}

// ==================== MESSAGE HANDLERS ====================

async function handleMessage(msg) {
  const chatId = msg.chat.id;
  const userId = msg.from.id;
  const text = msg.text?.trim() || '';
  
  // Handle wallet address
  if (text.startsWith('0x') && text.length === 42) {
    if (!userSessions.has(userId)) {
      userSessions.set(userId, { chatId, address: null, lastUpdate: Date.now() });
    }
    const session = userSessions.get(userId);
    session.address = text.toLowerCase();
    session.lastUpdate = Date.now();
    
    bot.sendMessage(chatId, `✅ Wallet set: \`${text}\`\n\nYou can now view your rewards and history.`, 
      { parse_mode: 'Markdown' }
    );
    return;
  }
  
  // Handle /play command
  if (text.startsWith('/play ')) {
    const args = text.slice(6).trim().split(' ');
    if (args.length < 2) {
      bot.sendMessage(chatId, 'Usage: /play <blockIds> <ethAmount>\nExample: /play 0,5,10 0.001');
      return;
    }
    
    const blockIds = args[0].split(',').map(Number);
    const ethAmount = parseFloat(args[1]);
    
    if (isNaN(ethAmount) || ethAmount <= 0) {
      bot.sendMessage(chatId, '❌ Invalid ETH amount');
      return;
    }
    
    if (blockIds.some(id => isNaN(id) || id < 0 || id > 24)) {
      bot.sendMessage(chatId, '❌ Invalid block IDs (must be 0-24)');
      return;
    }
    
    const minDeploy = ethers.parseEther('0.0000025');
    const totalRequired = minDeploy.mul(blockIds.length);
    
    if (ethers.parseEther(ethAmount.toString()).lt(totalRequired)) {
      bot.sendMessage(chatId, 
        `❌ Minimum: ${formatETH(totalRequired)} ETH for ${blockIds.length} blocks`
      );
      return;
    }
    
    bot.sendMessage(chatId, 
      `⚠️ *Manual transaction required*\n\n` +
      `Blocks: ${blockIds.join(', ')}\n` +
      `Amount: ${ethAmount} ETH\n\n` +
      `Call: \`GridMining.deploy(${JSON.stringify(blockIds)})\` with ${ethAmount} ETH\n\n` +
      `Visit: https://minebean.com or use Etherscan`,
      { parse_mode: 'Markdown' }
    );
    return;
  }
}

// ==================== EVENT LISTENERS ====================

bot.onText(/\/start/, cmdStart);
bot.onText(/\/help/, cmdHelp);
bot.onText(/\/round/, cmdRound);
bot.onText(/\/stats/, cmdStats);
bot.onText(/\/price/, cmdPrice);
bot.onText(/\/rewards|\/myrewards/, cmdRewards);
bot.onText(/\/leaderboard/, cmdLeaderboard);
bot.onText(/\/settings/, cmdSettings);

bot.on('callback_query', handleCallback);
bot.on('message', handleMessage);

bot.on('polling_error', (error) => {
  console.error('Polling error:', error);
});

// ==================== STARTUP ====================

console.log('🤖 BEAN Mining Bot starting...');
console.log(`📡 API: ${API_BASE}`);
console.log(`⛓️  Chain: Base (8453)`);
console.log(`✅ Bot is running. Press Ctrl+C to stop.`);

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n🛑 Shutting down...');
  bot.stopPolling();
  process.exit(0);
});
