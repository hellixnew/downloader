// public/script.js
document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('downloadForm');
    const loadingState = document.getElementById('loadingState');
    const resultContainer = document.getElementById('resultContainer');

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const url = document.getElementById('urlInput').value;
        const platform = document.querySelector('input[name="platform"]:checked').value;

        // Reset UI
        resultContainer.innerHTML = '';
        resultContainer.classList.add('hidden');
        loadingState.classList.remove('hidden');

        try {
            // Memanggil backend kita sendiri (proxy)
            const response = await fetch(`/api/download?url=${encodeURIComponent(url)}&platform=${platform}`);
            const data = await response.json();

            loadingState.classList.add('hidden');

            if (!response.ok) {
                throw new Error(data.error || 'Terjadi kesalahan pada server');
            }

            if (!data.status) {
                 throw new Error('API mengembalikan status false atau tidak ditemukan.');
            }

            renderResult(data.result, platform);

        } catch (error) {
            loadingState.classList.add('hidden');
            resultContainer.classList.remove('hidden');
            resultContainer.innerHTML = `
                <div class="bg-red-50 border-l-4 border-red-500 p-4 rounded-md">
                    <div class="flex items-center">
                        <i class="fas fa-exclamation-circle text-red-500 mr-3"></i>
                        <p class="text-red-700 font-medium">Error: ${error.message}</p>
                    </div>
                </div>
            `;
        }
    });

    function renderResult(result, platform) {
        resultContainer.classList.remove('hidden');
        let htmlContent = '';

        // Template helper untuk tombol download
        const createBtn = (url, label, icon = 'fa-download', color = 'indigo') => `
            <a href="${url}" target="_blank" rel="noopener noreferrer" 
               class="inline-flex items-center gap-2 bg-${color}-600 hover:bg-${color}-700 text-white font-semibold py-2 px-4 rounded-lg transition text-sm">
                <i class="fas ${icon}"></i> ${label}
            </a>
        `;

        if (platform === 'yt') {
            htmlContent = `
                <div class="flex flex-col md:flex-row gap-6 items-start">
                    <div class="w-full md:w-1/3">
                        <img src="https://img.youtube.com/vi/${result.id}/maxresdefault.jpg" alt="Thumbnail" class="w-full rounded-lg shadow-sm" onerror="this.src='https://via.placeholder.com/480x270?text=No+Thumbnail'">
                    </div>
                    <div class="w-full md:w-2/3 space-y-4">
                        <h3 class="text-xl font-bold text-gray-800">${result.title || 'Video YouTube'}</h3>
                        <p class="text-sm text-gray-500 break-all"><i class="fas fa-link"></i> ${result.source}</p>
                        <div class="flex flex-wrap gap-3 mt-4">
                            ${result.mp4 ? createBtn(result.mp4, 'Download MP4 (Video)', 'fa-video', 'blue') : ''}
                            ${result.mp3 ? createBtn(result.mp3, 'Download MP3 (Audio)', 'fa-music', 'green') : ''}
                        </div>
                    </div>
                </div>
            `;
        } 
        
        else if (platform === 'ig') {
            // IG mengembalikan array of objects
            if (Array.isArray(result) && result.length > 0) {
                htmlContent = `<h3 class="text-lg font-bold mb-4 text-gray-800"><i class="fab fa-instagram text-pink-600"></i> Hasil Instagram (${result.length} media)</h3>`;
                htmlContent += `<div class="grid grid-cols-1 sm:grid-cols-2 gap-4">`;
                
                result.forEach((item, index) => {
                    htmlContent += `
                        <div class="border rounded-lg p-3 flex flex-col items-center bg-gray-50">
                            <img src="${item.thumbnail}" alt="Media ${index + 1}" class="w-full h-48 object-cover rounded-md mb-3">
                            ${createBtn(item.url, `Download Media ${index + 1}`, 'fa-download', 'pink')}
                        </div>
                    `;
                });
                htmlContent += `</div>`;
            } else {
                 htmlContent = `<p class="text-red-500">Data Instagram tidak valid atau kosong.</p>`;
            }
        } 
        
        else if (platform === 'fb') {
            // FB mengembalikan object { status, url: { title, urls: [{hd}, {sd}] } }
            if (result.status === 'success' && result.url && result.url.urls) {
                htmlContent = `
                    <div class="space-y-4">
                        <h3 class="text-xl font-bold text-gray-800"><i class="fab fa-facebook text-blue-600"></i> ${result.url.title || 'Video Facebook'}</h3>
                        <div class="flex flex-wrap gap-3 mt-4">
                `;
                
                result.url.urls.forEach(item => {
                    if (item.hd) htmlContent += createBtn(item.hd, 'Download Kualitas HD', 'fa-video', 'blue');
                    if (item.sd) htmlContent += createBtn(item.sd, 'Download Kualitas SD', 'fa-video', 'gray');
                });

                htmlContent += `</div></div>`;
            } else {
                htmlContent = `<p class="text-red-500">Gagal mendapatkan link download Facebook.</p>`;
            }
        } 
        
        else if (platform === 'tw') {
            // Twitter mengembalikan object { title, url: [{hd}, {sd}] }
            if (result.url && Array.isArray(result.url)) {
                 htmlContent = `
                    <div class="space-y-4">
                        <h3 class="text-lg font-medium text-gray-800 whitespace-pre-line border-l-4 border-gray-300 pl-4 italic">
                            "${result.title || 'Tweet Video'}"
                        </h3>
                        <div class="flex flex-wrap gap-3 mt-4 pt-4 border-t">
                `;
                
                result.url.forEach(item => {
                    if (item.hd) htmlContent += createBtn(item.hd, 'Download Resolusi Tinggi', 'fa-video', 'gray');
                    if (item.sd) htmlContent += createBtn(item.sd, 'Download Resolusi Standar', 'fa-video', 'gray');
                });

                htmlContent += `</div></div>`;
            } else {
                 htmlContent = `<p class="text-red-500">Gagal mendapatkan link download X/Twitter.</p>`;
            }
        }

        resultContainer.innerHTML = htmlContent;
    }
});
