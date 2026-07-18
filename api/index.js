// api/index.js
const express = require('express');
const axios = require('axios');
const cors = require('cors');
const path = require('path');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public'))); // Serve file statis

// Endpoint API Proxy
app.get('/api/download', async (req, res) => {
    const { url, platform } = req.query;

    if (!url || !platform) {
        return res.status(400).json({ error: 'URL dan Platform wajib diisi.' });
    }

    let apiUrl = '';
    const baseUrl = 'https://api.hellix.my.id/api/download';

    // Menentukan endpoint berdasarkan platform
    switch (platform) {
        case 'yt':
            apiUrl = `${baseUrl}/yt?url=${encodeURIComponent(url)}`;
            break;
        case 'ig':
            apiUrl = `${baseUrl}/igdowloader?url=${encodeURIComponent(url)}`;
            break;
        case 'fb':
            apiUrl = `${baseUrl}/fbdown?url=${encodeURIComponent(url)}`;
            break;
        case 'tw':
            apiUrl = `${baseUrl}/twitter?url=${encodeURIComponent(url)}`;
            break;
        default:
            return res.status(400).json({ error: 'Platform tidak didukung.' });
    }

    try {
        const response = await axios.get(apiUrl);
        res.json(response.data);
    } catch (error) {
        console.error('API Error:', error.message);
        res.status(500).json({ error: 'Terjadi kesalahan saat mengambil data dari API.' });
    }
});

// Jalankan server lokal (Vercel akan menangani ini saat di-deploy)
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server berjalan di http://localhost:${PORT}`);
});

module.exports = app; // Penting untuk Vercel
