document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('downloadForm');
    const urlInput = document.getElementById('urlInput');
    const submitBtn = document.getElementById('submitBtn');
    const btnText = document.getElementById('btnText');
    const btnIcon = document.getElementById('btnIcon');
    const loadingIcon = document.getElementById('loadingIcon');
    const resultContainer = document.getElementById('resultContainer');

    // 1. FITUR AUTO-DETECT PLATFORM
    urlInput.addEventListener('input', (e) => {
        const url = e.target.value.toLowerCase();
        
        // Deteksi YouTube & Shorts (youtu.be, youtube.com)
        if (/youtu\.be|youtube\.com/.test(url)) {
            document.querySelector('input[value="yt"]').checked = true;
        } 
        // Deteksi Instagram (Reels, Post)
        else if (/instagram\.com/.test(url)) {
            document.querySelector('input[value="ig"]').checked = true;
        } 
        // Deteksi Facebook (fb.com, facebook.com, fb.watch, fb.gg)
        else if (/facebook\.com|fb\.watch|fb\.com/.test(url)) {
            document.querySelector('input[value="fb"]').checked = true;
        } 
        // Deteksi X / Twitter
        else if (/twitter\.com|x\.com/.test(url)) {
            document.querySelector('input[value="tw"]').checked = true;
        }
    });

    // 2. PROSES SUBMIT
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        // Cek apakah ada platform yang dipilih (jaga-jaga pengguna belum ngetik)
        const platformRadio = document.querySelector('input[name="platform"]:checked');
        if (!platformRadio) {
            alert("Silakan ketik URL yang valid atau pilih platform secara manual.");
            return;
        }

        const url = urlInput.value;
        const platform = platformRadio.value;

        // UI State: Loading
        btnText.textContent = "Memproses...";
        btnIcon.classList.add('hidden');
        loadingIcon.classList.remove('hidden');
        submitBtn.disabled = true;
        submitBtn.classList.add('opacity-70', 'cursor-not-allowed');
        resultContainer.innerHTML = '';

        try {
            const response = await fetch(`/api/download?url=${encodeURIComponent(url)}&platform=${platform}`);
            const data = await response.json();

            if (!response.ok) throw new Error(data.error || 'Terjadi kesalahan');
            if (!data.status) throw new Error('API gagal memproses link ini (Mungkin link private/salah).');

            renderResult(data.result, platform);

        } catch (error) {
            resultContainer.innerHTML = `
                <div class="glass-card border border-red-500/50 rounded-xl p-5 text-red-200 flex items-start gap-3">
                    <i class="fas fa-exclamation-triangle mt-1 text-red-400"></i>
                    <div>
                        <h4 class="font-bold text-red-400">Gagal Memproses</h4>
                        <p class="text-sm">${error.message}</p>
                    </div>
                </div>
            `;
        } finally {
            // UI State: Kembali normal
            btnText.textContent = "Proses Video";
            btnIcon.classList.remove('hidden');
            loadingIcon.classList.add('hidden');
            submitBtn.disabled = false;
            submitBtn.classList.remove('opacity-70', 'cursor-not-allowed');
            
            // Scroll otomatis ke hasil (efek smooth)
            if(resultContainer.innerHTML !== '') {
                 resultContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        }
    });

    // 3. RENDER HASIL (Desain Keren)
    function renderResult(result, platform) {
        let html = '';
        const btnClass = "w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 border border-white/20 text-white font-medium py-2.5 px-5 rounded-lg transition-all backdrop-blur-sm";

        if (platform === 'yt') {
            html = `
                <div class="glass-card rounded-2xl p-6 border border-white/10 flex flex-col md:flex-row gap-6 animate-[fadeIn_0.5s_ease-out]">
                    <div class="w-full md:w-5/12 shrink-0 relative">
                        <img src="https://img.youtube.com/vi/${result.id}/maxresdefault.jpg" class="w-full rounded-xl shadow-lg border border-white/10" alt="Thumbnail">
                        <div class="absolute inset-0 bg-black/40 flex items-center justify-center rounded-xl opacity-0 hover:opacity-100 transition-opacity">
                            <i class="fab fa-youtube text-5xl text-red-500 drop-shadow-lg"></i>
                        </div>
                    </div>
                    <div class="w-full space-y-4">
                        <h3 class="text-xl font-bold line-clamp-2">${result.title || 'Video YouTube'}</h3>
                        <div class="flex flex-col gap-3 pt-2">
                            ${result.mp4 ? `<a href="${result.mp4}" target="_blank" class="${btnClass} bg-blue-600/30 border-blue-500/50 hover:bg-blue-600/50"><i class="fas fa-video"></i> Download Video (MP4)</a>` : ''}
                            ${result.mp3 ? `<a href="${result.mp3}" target="_blank" class="${btnClass} bg-purple-600/30 border-purple-500/50 hover:bg-purple-600/50"><i class="fas fa-music"></i> Download Audio (MP3)</a>` : ''}
                        </div>
                    </div>
                </div>`;
        } 
        
        else if (platform === 'ig') {
            html = `<div class="glass-card rounded-2xl p-6 border border-white/10 animate-[fadeIn_0.5s_ease-out]">
                        <h3 class="text-lg font-bold mb-4 flex items-center gap-2"><i class="fab fa-instagram text-pink-500"></i> Hasil Instagram</h3>
                        <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">`;
            result.forEach((item, i) => {
                html += `
                    <div class="relative group rounded-xl overflow-hidden border border-white/10">
                        <img src="${item.thumbnail}" class="w-full aspect-square object-cover" alt="Media ${i}">
                        <div class="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent flex flex-col justify-end p-4">
                            <a href="${item.url}" target="_blank" class="${btnClass} !w-full !py-2 text-sm bg-pink-600/50 border-pink-500/50"><i class="fas fa-download"></i> Unduh</a>
                        </div>
                    </div>`;
            });
            html += `</div></div>`;
        } 
        
        else if (platform === 'fb') {
            if (result.status === 'success' && result.url.urls) {
                html = `
                <div class="glass-card rounded-2xl p-6 border border-white/10 animate-[fadeIn_0.5s_ease-out]">
                    <h3 class="text-xl font-bold mb-5 flex items-center gap-2"><i class="fab fa-facebook text-blue-500"></i> ${result.url.title || 'Video Facebook'}</h3>
                    <div class="flex flex-wrap gap-3">`;
                result.url.urls.forEach(item => {
                    if (item.hd) html += `<a href="${item.hd}" target="_blank" class="${btnClass} bg-blue-600/40 border-blue-500/50"><i class="fas fa-gem"></i> Kualitas HD</a>`;
                    if (item.sd) html += `<a href="${item.sd}" target="_blank" class="${btnClass}"><i class="fas fa-video"></i> Kualitas SD</a>`;
                });
                html += `</div></div>`;
            }
        } 
        
        else if (platform === 'tw') {
            html = `
            <div class="glass-card rounded-2xl p-6 border border-white/10 animate-[fadeIn_0.5s_ease-out]">
                <div class="flex gap-4 items-start mb-5">
                    <i class="fa-brands fa-x-twitter text-3xl mt-1"></i>
                    <p class="text-gray-300 italic line-clamp-3">"${result.title || 'Postingan X'}"</p>
                </div>
                <div class="flex flex-wrap gap-3 pt-4 border-t border-white/10">`;
            if(result.url) {
                result.url.forEach(item => {
                    if (item.hd) html += `<a href="${item.hd}" target="_blank" class="${btnClass}"><i class="fas fa-arrow-down"></i> Resolusi HD</a>`;
                    if (item.sd) html += `<a href="${item.sd}" target="_blank" class="${btnClass}"><i class="fas fa-arrow-down"></i> Resolusi SD</a>`;
                });
            }
            html += `</div></div>`;
        }

        resultContainer.innerHTML = html;
    }
});
