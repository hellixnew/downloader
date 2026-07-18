const express = require('express');
const axios = require('axios');
const cors = require('cors');
const path = require('path');

const app = express();

app.use(cors());
app.use(express.json());

// Set EJS sebagai template engine
app.set('view engine', 'ejs');
// Konfigurasi path views dan public agar jalan di Vercel
app.set('views', path.join(__dirname, '../views'));
app.use('/public', express.static(path.join(__dirname, '../public')));

// Route Halaman Utama
app.get('/', (req, res) => {
    res.render('index');
});

// Route Proxy API Download
app.get('/api/download', async (req, res) => {
    const { url, platform } = req.query;

    if (!url || !platform) {
        return res.status(400).json({ error: 'URL dan Platform wajib diisi.' });
    }

    let apiUrl = '';
    const baseUrl = 'https://api.hellix.my.id/api/download';

    switch (platform) {
        case 'yt': apiUrl = `${baseUrl}/yt?url=${encodeURIComponent(url)}`; break;
        case 'ig': apiUrl = `${baseUrl}/igdowloader?url=${encodeURIComponent(url)}`; break;
        case 'fb': apiUrl = `${baseUrl}/fbdown?url=${encodeURIComponent(url)}`; break;
        case 'tw': apiUrl = `${baseUrl}/twitter?url=${encodeURIComponent(url)}`; break;
        default: return res.status(400).json({ error: 'Platform tidak didukung.' });
    }

    try {
        const response = await axios.get(apiUrl);
        res.json(response.data);
    } catch (error) {
        res.status(500).json({ error: 'Terjadi kesalahan saat mengambil data dari API pusat.' });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server berjalan di port ${PORT}`));

module.exports = app;
