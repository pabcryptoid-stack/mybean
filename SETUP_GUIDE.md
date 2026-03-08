# 🚀 BEAN Mining Bot - Complete Setup Guide

Panduan lengkap cara deploy BEAN Mining Telegram Bot ke Railway dalam 5 menit!

---

## 📋 Persyaratan

Sebelum mulai, pastikan Anda punya:

✅ Akun GitHub (daftar gratis di [github.com](https://github.com))  
✅ Akun Railway (daftar gratis di [railway.app](https://railway.app))  
✅ Akun Telegram  
✅ Token Bot Telegram (dari BotFather)

---

## ⏱️ 5 Menit Setup

### Step 1: Dapatkan Bot Token dari BotFather (2 menit)

1. Buka Telegram dan cari **[@BotFather](https://t.me/BotFather)**
2. Kirim perintah `/newbot`
3. Jawab pertanyaan:
   - **Nama Bot**: "BEAN Mining Bot" (atau nama lain)
   - **Username**: "bean_mining_bot" (harus unik)
4. Salin **token** yang diberikan (contoh: `123456:ABC-DEF1234ghIkl-zyx57W2v1u123ew11`)
5. Simpan token ini — Anda akan butuhkan di step berikutnya

✅ Selesai! Token sudah siap.

---

### Step 2: Push Repository ke GitHub (1 menit)

#### Opsi A: Fork Repository (Recommended)

1. Buka halaman repo (jika ada link)
2. Klik tombol **Fork** di kanan atas
3. GitHub akan membuat copy di akun Anda

#### Opsi B: Create New Repository

1. Pergi ke [github.com/new](https://github.com/new)
2. Nama: `bean-mining-bot`
3. Deskripsi: "Telegram bot for BEAN mining"
4. Pilih **Public** (agar Railway bisa access)
5. Klik **Create repository**

#### Upload Files ke GitHub

Dari terminal lokal (atau GitHub web):

```bash
# Clone repository Anda
git clone https://github.com/YOUR_USERNAME/bean-mining-bot.git
cd bean-mining-bot

# Copy file dari folder ini ke folder repo
# (bot.js, package.json, Dockerfile, README.md, dll)

# Push ke GitHub
git add .
git commit -m "Initial commit: BEAN Mining Bot"
git push origin main
```

Atau **upload files via GitHub web interface**:

1. Pergi ke repo Anda di GitHub
2. Klik **Add file** → **Upload files**
3. Drag & drop semua file
4. Klik **Commit changes**

✅ Selesai! Code sudah di GitHub.

---

### Step 3: Deploy ke Railway (2 menit)

#### 3a. Connect GitHub ke Railway

1. Pergi ke [railway.app](https://railway.app)
2. **Sign in** (atau daftar jika belum punya akun)
3. Klik **+ New Project** → **Deploy from GitHub**
4. Klik **Connect GitHub**
5. Izinkan Railway akses ke akun GitHub Anda
6. Pilih repository `bean-mining-bot`
7. Klik **Deploy**

#### 3b. Set Environment Variables

Setelah deploy dimulai:

1. Pergi ke **Project** → **Settings** → **Variables**
2. Klik **+ Add New Variable**
3. **Name**: `BOT_TOKEN`
4. **Value**: Paste token dari BotFather (step 1)
5. Klik **Add**

Contoh token: `123456:ABC-DEF1234ghIkl-zyx57W2v1u123ew11`

#### 3c. Restart Service

1. Klik **Deployments**
2. Tunggu status menjadi **SUCCESS** (biasanya 3-5 menit)
3. Jika sudah selesai, bot sudah **LIVE** 🎉

---

## ✅ Verifikasi Bot Berjalan

Setelah deploy berhasil:

1. Buka Telegram
2. Cari bot Anda (nama yang Anda beri di BotFather)
3. Kirim `/start`
4. Seharusnya muncul menu dengan tombol-tombol

Jika muncul pesan, **Bot Anda sudah berjalan!** 🚀

---

## 🔍 Troubleshooting

### Bot tidak merespons

**Penyebab**: Bot token salah atau tidak set di Railway

**Solusi**:
1. Cek Railway **Logs** → Cari error message
2. Pastikan `BOT_TOKEN` di Railway sudah benar (copy paste dari BotFather)
3. Klik **Redeploy** di Railway → **Deployments**

### "Cannot connect to API"

**Penyebab**: Network issue atau API temporary down

**Solusi**:
1. Tunggu 1-2 menit, API mungkin sedang update
2. Cek status di [status.minebean.com](https://status.minebean.com)
3. Bot akan otomatis reconnect

### "Invalid token" di logs

**Penyebab**: Token salah atau expired

**Solusi**:
1. Periksa ulang token dari BotFather (jangan ada spasi/typo)
2. Jika token sudah expired, buat token baru di BotFather dengan `/revoketoken`
3. Update di Railway → Settings → Variables

---

## 📱 Cara Menggunakan Bot

### Command Dasar

```
/start      → Mulai & lihat menu utama
/round      → Lihat grid & round sekarang
/stats      → Statistik game global
/price      → Harga BEAN & data market
/myrewards  → Reward pending Anda
/settings   → Set wallet address
/help       → Daftar lengkap command
```

### Contoh Penggunaan

1. **Cek round sekarang:**
   ```
   /round
   ```
   Bot akan tampilkan grid 5×5 dengan ETH per block

2. **Set wallet Anda:**
   ```
   /settings
   ```
   Lalu kirim alamat wallet (0x...)

3. **Lihat reward:**
   ```
   /myrewards
   ```
   Bot akan tampilkan ETH & BEAN pending

4. **Deploy ke blocks:**
   ```
   /play 0,5,10 0.001
   ```
   (Deploy 0.001 ETH ke blocks 0, 5, 10)
   
   **Note**: Deploy sebenarnya harus via [minebean.com](https://minebean.com) atau Etherscan. Bot ini menampilkan info & guide caranya.

---

## 🔄 Update Bot

Setelah deploy, jika ingin update code:

1. Edit file `bot.js` atau yang lain
2. Push ke GitHub:
   ```bash
   git add .
   git commit -m "Update features"
   git push origin main
   ```
3. Railway **otomatis redeploy** (biasanya dalam 2-5 menit)

Atau redeploy manual:
1. Pergi ke Railway → **Deployments**
2. Klik **Redeploy**

---

## 💾 File Structure Dijelaskan

```
bean-mining-bot/
├── bot.js              ← Main bot logic (yang berjalan)
├── package.json        ← Dependencies (npm packages)
├── Dockerfile          ← Container image untuk Railway
├── Procfile            ← Process type untuk Railway
├── railway.json        ← Railway config
├── .env.example        ← Environment template
├── .gitignore          ← Files yang tidak di-upload ke GitHub
├── README.md           ← Documentation
├── LICENSE             ← MIT License
└── .github/workflows/  ← GitHub Actions (auto deploy)
```

**Yang paling penting**: `bot.js` + `package.json` + `Dockerfile`

---

## ⚙️ Advanced: Customize Bot

### Ubah Command atau Features

Edit `bot.js`:

```javascript
// Contoh: Ubah pesan /start
async function cmdStart(msg) {
  const chatId = msg.chat.id;
  
  bot.sendMessage(chatId, 'Selamat datang di BEAN Mining Bot! 🎮');
  // ... rest of code
}
```

Kemudian push ke GitHub → Railway auto-redeploy

### Tambah Command Baru

Di `bot.js`, tambahkan:

```javascript
bot.onText(/\/mycustom/, async (msg) => {
  const chatId = msg.chat.id;
  bot.sendMessage(chatId, 'Custom command response!');
});
```

Push → Deploy otomatis

### Perubahan di .env

1. Edit `.env` lokal
2. Atau langsung di Railway → **Settings** → **Variables**
3. Perubahan `.env` tidak perlu redeploy (akan auto-reload)

---

## 🔐 Security Best Practices

✅ **DO**:
- Keep `BOT_TOKEN` secret (jangan commit ke GitHub!)
- Use `.env` untuk credentials
- Railway auto-hides sensitive variables

❌ **DON'T**:
- Jangan hardcode token di code
- Jangan share token di public channel
- Jangan commit `.env` ke GitHub

---

## 📊 Monitor Bot

### Via Railway Dashboard

1. Pergi ke **Project** → **Logs**
2. Lihat real-time output:
   ```
   ✅ Bot is running. Press Ctrl+C to stop.
   [timestamp] User 123456 /start
   [timestamp] User 123456 /round
   ```

3. Klik **Metrics** untuk CPU, Memory, Network usage

### Via Telegram

Kirim `/start` → Bot akan respond

---

## 🆘 Support & Help

Jika ada masalah:

1. **Cek Logs di Railway**: Logs → cari error message
2. **Verifikasi Token**: BotFather → `/mybots` → select bot → see token
3. **Test Bot**: Kirim `/start` ke bot Anda di Telegram
4. **Restart Service**: Railway → **Deployments** → **Redeploy**

Jika masih stuck:
- Buat issue di GitHub repository
- Atau tanya di BEAN community Discord/Twitter

---

## 📚 Dokumentasi Lengkap

- **Bot Code**: Lihat `README.md` di repo (inline comments di `bot.js`)
- **BEAN API**: https://api.minebean.com/docs (jika ada)
- **Game Rules**: Lihat dokumentasi BEAN Mining official

---

## 🎉 Selesai!

Bot Anda sekarang **LIVE** dan siap digunakan! 

Berikutnya:

1. ✅ Invite teman ke bot Anda
2. ✅ Set wallet address di `/settings`
3. ✅ Monitor rounds dengan `/round`
4. ✅ Track rewards dengan `/myrewards`
5. ✅ Mainkan & menang di BEAN Mining! 🌾

---

**Happy mining! ⛏️**

Jika ada pertanyaan, silakan buat issue atau tanya di community.

*Last updated: March 2024*
