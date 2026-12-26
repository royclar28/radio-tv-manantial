import { createClient } from '@supabase/supabase-js';
import { DEFAULT_VIDEOS } from '../lib/stationConfig.js';

const supabaseUrl = import.meta.env.PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.PUBLIC_SUPABASE_ANON_KEY || '';

const isCloudEnabled = Boolean(
    supabaseUrl && 
    supabaseAnonKey && 
    !supabaseUrl.includes('tu-proyecto.supabase.co')
);

const supabase = isCloudEnabled ? createClient(supabaseUrl, supabaseAnonKey) : null;

// Mapa de respaldo para categorías cuando no hay conexión a Supabase
const CATEGORY_MAP = {
    1: { name: 'Devocional', color: 'amber' },
    2: { name: 'Noticia', color: 'sky' },
    3: { name: 'Evento', color: 'purple' }
};

// Estado Global de la Plataforma
window.AppRadioState = {
    streamUrl: "https://radio.conectarservidor.com:8014/stream",
    isPlaying: false,
    isAdmin: false,
    adminUser: null,
    isCloudActive: isCloudEnabled,
    marqueeText: '"Ríos de agua viva para salvación" • Sintonízanos en el dial 90.7 FM y señal online 24/7',
    videos: [...DEFAULT_VIDEOS],
    activeVideoId: null,
    activeVideoFilter: 'all',
    posts: [
        {
            id: 1,
            title: "Ríos de Agua Viva para Todas las Naciones",
            category: "Devocional",
            badge_color: "amber",
            author_name: "Dirección Manantial",
            verse: "Juan 7:38",
            content: "El Señor nos promete que aquellos que creen en Él, no pasarán sed jamás, sino que de su interior brotarán manantiales de esperanza y consuelo. Que la paz del Padre llene hoy tu hogar a través de nuestra sintonía.",
            created_at: new Date().toISOString()
        },
        {
            id: 2,
            title: "Bienvenidos a Nuestra Señal Global Online",
            category: "Noticia",
            badge_color: "sky",
            author_name: "Dirección Manantial",
            verse: "Salmos 100:1",
            content: "Damos gracias a Dios por abrir los canales digitales para que la voz de Manantial 90.7 FM cruce fronteras. Si te encuentras fuera de Venezuela, salúdanos a través del botón de WhatsApp en cabina.",
            created_at: new Date().toISOString()
        },
        {
            id: 3,
            title: "Programa Especial en Vivo: Sábados 5:00 PM",
            category: "Evento",
            badge_color: "purple",
            author_name: "Dirección Manantial",
            verse: "1 Tesalonicenses 5:17",
            content: "No te pierdas cada sábado nuestro programa central en directo de 5 a 6 de la tarde. Estaremos orando por tus peticiones familiares y de salud en tiempo real.",
            created_at: new Date().toISOString()
        }
    ]
};

const audioElement = document.getElementById('radioAudioStream');

// Utilidad: Escapar cadenas HTML contra inyecciones XSS
window.escapeHTML = function(str) {
    if (!str) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
};

// Utilidad: Sistema de Notificaciones Flotantes (Toasts)
window.showToast = function(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `p-3.5 rounded-2xl shadow-2xl border text-xs font-bold text-white flex items-center gap-2.5 transition-all pointer-events-auto ${type === 'success' ? 'bg-emerald-600 border-emerald-500' : (type === 'error' ? 'bg-rose-600 border-rose-500' : 'bg-slate-900 border-white/20')}`;
    toast.innerHTML = `
        <i class="fa-solid ${type === 'success' ? 'fa-circle-check text-emerald-200' : (type === 'error' ? 'fa-circle-exclamation text-rose-200' : 'fa-circle-info text-amber-300')} text-sm"></i>
        <span class="flex-1">${window.escapeHTML(message)}</span>
    `;
    container.appendChild(toast);
    setTimeout(() => {
        if (toast.parentNode) toast.parentNode.removeChild(toast);
    }, 3200);
};

// ==============================================================================
// MOTOR DE AUDIO STREAMING
// ==============================================================================
window.togglePlayRadio = function() {
    if (!audioElement) return;

    if (window.AppRadioState.isPlaying) {
        audioElement.pause();
        window.setPlayerUI(false);
    } else {
        window.setConnectingUI();
        audioElement.src = window.AppRadioState.streamUrl + "?nocache=" + Date.now();
        audioElement.play()
            .then(() => {
                window.setPlayerUI(true);
                window.showToast("Conectado a la señal en vivo de Radio TV Manantial 90.7 FM", "success");
            })
            .catch((err) => {
                console.error("Error reproduciendo stream:", err);
                window.setPlayerUI(false);
                window.showToast("No se pudo iniciar la transmisión. Verifica tu conexión a internet.", "error");
            });
    }
};

window.setConnectingUI = function() {
    const statusText = document.getElementById('playerStatusText');
    if (statusText) {
        statusText.textContent = "CONECTANDO A CABINA...";
        statusText.className = "text-xs font-black uppercase tracking-wider text-amber-400";
    }
    const stickyStatus = document.getElementById('stickyStatus');
    if (stickyStatus) stickyStatus.textContent = "Conectando al servidor de streaming...";
};

window.setPlayerUI = function(playing) {
    window.AppRadioState.isPlaying = playing;
    const mainIcon = document.getElementById('mainPlayIcon');
    const headerIcon = document.getElementById('headerPlayIcon');
    const headerText = document.getElementById('headerPlayText');
    const stickyIcon = document.getElementById('stickyPlayIcon');
    const eq = document.getElementById('equalizerContainer');
    const statusText = document.getElementById('playerStatusText');
    const stickyStatus = document.getElementById('stickyStatus');
    const dot = document.getElementById('playerPulseDot');

    if (playing) {
        if (mainIcon) mainIcon.className = "fa-solid fa-pause";
        if (headerIcon) headerIcon.className = "fa-solid fa-pause";
        if (headerText) headerText.textContent = "Pausar Radio";
        if (stickyIcon) stickyIcon.className = "fa-solid fa-pause ml-0";
        if (eq) eq.classList.remove('paused-bars');
        if (statusText) {
            statusText.textContent = "TRANSMITIENDO EN VIVO (AL AIRE)";
            statusText.className = "text-xs font-black uppercase tracking-wider text-emerald-400";
        }
        if (stickyStatus) stickyStatus.textContent = "En Vivo • 90.7 FM y Señal Online";
        if (dot) dot.className = "w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse";
    } else {
        if (mainIcon) mainIcon.className = "fa-solid fa-play ml-1";
        if (headerIcon) headerIcon.className = "fa-solid fa-play";
        if (headerText) headerText.textContent = "Escuchar en Vivo";
        if (stickyIcon) stickyIcon.className = "fa-solid fa-play ml-0.5";
        if (eq) eq.classList.add('paused-bars');
        if (statusText) {
            statusText.textContent = "TRANSMISIÓN EN PAUSA";
            statusText.className = "text-xs font-black uppercase tracking-wider text-slate-400";
        }
        if (stickyStatus) stickyStatus.textContent = "Pausado • Haz clic para reanudar";
        if (dot) dot.className = "w-2.5 h-2.5 rounded-full bg-amber-400";
    }
};

window.changeVolume = function(val) {
    if (!audioElement) return;
    const num = parseFloat(val);
    audioElement.volume = num;
    const pct = Math.round(num * 100) + '%';
    const volumePercent = document.getElementById('volumePercent');
    if (volumePercent) volumePercent.textContent = pct;
    
    const muteIcon = document.getElementById('muteIcon');
    if (muteIcon) {
        if (num === 0) {
            muteIcon.className = "fa-solid fa-volume-xmark";
        } else if (num < 0.5) {
            muteIcon.className = "fa-solid fa-volume-low";
        } else {
            muteIcon.className = "fa-solid fa-volume-high";
        }
    }
};

window.toggleMute = function() {
    if (!audioElement) return;
    if (audioElement.volume > 0) {
        audioElement.dataset.lastVol = audioElement.volume;
        window.changeVolume(0);
        const slider = document.getElementById('volumeSlider');
        if (slider) slider.value = 0;
    } else {
        const prev = parseFloat(audioElement.dataset.lastVol || 0.8);
        window.changeVolume(prev);
        const slider = document.getElementById('volumeSlider');
        if (slider) slider.value = prev;
    }
};

// ==============================================================================
// SINCRONIZACIÓN SUPABASE (CLOUD) CON TABLAS MAESTRAS (3FN)
// ==============================================================================
async function loadPostsFromSource() {
    if (supabase) {
        try {
            const { data, error } = await supabase
                .from('posts')
                .select(`
                    id,
                    title,
                    verse,
                    content,
                    created_at,
                    categories ( id, name, slug, badge_color ),
                    profiles ( id, full_name, role )
                `)
                .order('created_at', { ascending: false });

            if (error) throw error;
            if (data && data.length > 0) {
                window.AppRadioState.posts = data.map(p => ({
                    id: p.id,
                    title: p.title,
                    verse: p.verse,
                    content: p.content,
                    created_at: p.created_at,
                    category: p.categories?.name || 'Devocional',
                    badge_color: p.categories?.badge_color || 'amber',
                    author_name: p.profiles?.full_name || 'Radio TV Manantial'
                }));
                window.renderPosts();
                return;
            }
        } catch (err) {
            console.warn("Supabase fetch failed, falling back to local:", err);
        }
    }
    // Fallback local
    window.loadFromLocalStorage();
    window.renderPosts();
}

async function loadMarqueeFromSource() {
    if (supabase) {
        try {
            const { data, error } = await supabase
                .from('site_settings')
                .select('value')
                .eq('key', 'marquee_text')
                .single();

            if (error) throw error;
            if (data && data.value) {
                window.AppRadioState.marqueeText = data.value;
                const headerMarquee = document.getElementById('headerMarqueeText');
                if (headerMarquee) headerMarquee.textContent = data.value;
                return;
            }
        } catch (err) {
            console.warn("Supabase marquee fetch failed:", err);
        }
    }
}

// Configurar canales en tiempo real si Supabase está activo
function setupRealtimeListeners() {
    if (!supabase) return;

    supabase
        .channel('public:posts')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'posts' }, () => {
            loadPostsFromSource();
            window.showToast("Nuevo devocional o noticia publicada en la emisora", "info");
        })
        .subscribe();

    supabase
        .channel('public:site_settings')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'site_settings' }, () => {
            loadMarqueeFromSource();
            loadVideosFromSource();
        })
        .subscribe();
}

// RENDERIZADO DE NOTICIAS & DEVOCIONALES
window.renderPosts = function() {
    const container = document.getElementById('postsContainer');
    if (!container) return;

    container.innerHTML = '';
    window.AppRadioState.posts.forEach((post) => {
        const safeTitle = window.escapeHTML(post.title);
        const safeCategory = window.escapeHTML(post.category || 'Devocional');
        const safeVerse = window.escapeHTML(post.verse);
        const safeContent = window.escapeHTML(post.content);
        const safeAuthor = window.escapeHTML(post.author_name || 'Radio TV Manantial');
        
        let dateFormatted = 'Hoy';
        if (post.created_at) {
            try {
                dateFormatted = new Date(post.created_at).toLocaleDateString('es-VE', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric'
                });
            } catch (e) {
                dateFormatted = 'Reciente';
            }
        }

        const color = post.badge_color || (post.category === 'Noticia' ? 'sky' : (post.category === 'Evento' ? 'purple' : 'amber'));
        const badgeColor = color === 'sky' 
            ? "bg-sky-500/20 text-sky-300 border-sky-500/30" 
            : (color === 'purple' 
                ? "bg-purple-500/20 text-purple-300 border-purple-500/30" 
                : "bg-amber-500/20 text-amber-300 border-amber-500/30");

        let adminButtons = '';
        if (window.AppRadioState.isAdmin) {
            const safePostId = window.escapeHTML(String(post.id));
            adminButtons = `
                <div class="pt-2 border-t border-white/10 flex justify-end">
                    <button type="button" onclick="window.deletePost('${safePostId}')" class="text-rose-400 hover:text-rose-300 text-xs font-bold transition cursor-pointer">
                        <i class="fa-solid fa-trash mr-1"></i> Eliminar
                    </button>
                </div>
            `;
        }

        container.innerHTML += `
            <article class="bg-celestial-900 border border-white/10 rounded-2xl p-6 flex flex-col justify-between space-y-4 hover:border-amber-400/40 transition group">
                <div class="space-y-2.5">
                    <div class="flex items-center justify-between">
                        <span class="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${badgeColor}">
                            ${safeCategory}
                        </span>
                        ${safeVerse ? `<span class="text-[11px] font-bold text-amber-300 flex items-center gap-1"><i class="fa-solid fa-bible"></i> ${safeVerse}</span>` : ''}
                    </div>
                    <h3 class="font-display font-black text-lg text-white group-hover:text-amber-300 transition">
                        ${safeTitle}
                    </h3>
                    <p class="text-xs text-slate-300 leading-relaxed font-normal">
                        ${safeContent}
                    </p>
                </div>
                <div class="pt-3 border-t border-white/5 flex items-center justify-between text-[11px] text-slate-500">
                    <span class="truncate max-w-[150px]"><i class="fa-solid fa-user-pen mr-1 text-[9px] text-slate-400"></i> ${safeAuthor}</span>
                    <span>${dateFormatted}</span>
                </div>
                ${adminButtons}
            </article>
        `;
    });
};

// FILTRO DE HORARIOS DE PARRILLA
window.filterScheduleDay = function(day) {
    document.querySelectorAll('.sched-day-btn').forEach(btn => {
        btn.className = "px-3 py-1.5 rounded-xl transition sched-day-btn text-slate-400 hover:text-white cursor-pointer";
    });
    const activeBtn = document.getElementById(`sched-day-${day}`);
    if (activeBtn) {
        activeBtn.className = "px-3 py-1.5 rounded-xl transition sched-day-btn bg-amber-500 text-slate-950 font-black cursor-pointer";
    }

    document.querySelectorAll('.sched-card').forEach(card => {
        if (day === 'all' || card.classList.contains(day)) {
            card.style.display = 'flex';
        } else {
            card.style.display = 'none';
        }
    });
};

// ENVÍO DE PETICIÓN POR WHATSAPP
window.sendPrayerWhatsApp = function(e) {
    e.preventDefault();
    const name = document.getElementById('prayerName')?.value.trim();
    const city = document.getElementById('prayerCity')?.value.trim() || 'Venezuela';
    const msg = document.getElementById('prayerMessage')?.value.trim();

    const text = `🙏 *PETICIÓN DE ORACIÓN / SALUDO A CABINA*\n\n*Nombre:* ${name}\n*Lugar:* ${city}\n*Mensaje:* ${msg}\n\n_Enviado desde la página web oficial de Radio TV Manantial 90.7 FM_`;
    
    const phone = document.getElementById('prayerTargetPhone')?.value || "584226690007";
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
    window.showToast("Abriendo WhatsApp para enviar tu petición...", "success");
};

// ==============================================================================
// PANEL ADMINISTRATIVO / DIRECTOR
// ==============================================================================
window.syncAdminUI = function() {
    const videoShortcut = document.getElementById('adminVideoShortcutBtn');
    const devBtnText = document.getElementById('devotionalsAdminBtnText');
    if (videoShortcut) {
        if (window.AppRadioState.isAdmin) {
            videoShortcut.classList.remove('hidden');
        } else {
            videoShortcut.classList.add('hidden');
        }
    }
    if (devBtnText) {
        devBtnText.textContent = window.AppRadioState.isAdmin ? 'Publicar Mensaje' : 'Acceso Dirección';
    }
};

window.switchAdminTab = function(tabName) {
    const tabs = ['videos', 'posts', 'marquee'];
    tabs.forEach((t) => {
        const panel = document.getElementById(`admin-tab-${t}`);
        const btn = document.getElementById(`admin-tab-btn-${t}`);
        if (panel) {
            if (t === tabName) panel.classList.remove('hidden');
            else panel.classList.add('hidden');
        }
        if (btn) {
            if (t === tabName) {
                btn.className = t === 'videos'
                    ? 'admin-tab-btn py-2 px-2 rounded-xl bg-sky-600 text-white font-black transition cursor-pointer flex items-center justify-center gap-1.5'
                    : 'admin-tab-btn py-2 px-2 rounded-xl bg-amber-500 text-slate-950 font-black transition cursor-pointer flex items-center justify-center gap-1.5';
            } else {
                btn.className = 'admin-tab-btn py-2 px-2 rounded-xl text-slate-400 hover:text-white transition cursor-pointer flex items-center justify-center gap-1.5';
            }
        }
    });
};

window.openAdminModal = function(defaultTab = 'videos') {
    const modal = document.getElementById('adminModal');
    if (!modal) return;
    modal.classList.remove('hidden');

    const cloudBadge = document.getElementById('cloudStatusBadge');
    if (cloudBadge) {
        if (supabase) {
            cloudBadge.innerHTML = `<span class="w-2 h-2 rounded-full bg-emerald-400"></span> Conectado y en línea`;
            cloudBadge.className = "text-[10px] font-bold text-emerald-400 flex items-center gap-1.5";
        } else {
            cloudBadge.innerHTML = `<span class="w-2 h-2 rounded-full bg-amber-400"></span> Modo sin conexión`;
            cloudBadge.className = "text-[10px] font-bold text-amber-300 flex items-center gap-1.5";
        }
    }

    if (window.AppRadioState.isAdmin) {
        document.getElementById('adminLoginForm')?.classList.add('hidden');
        document.getElementById('adminControlArea')?.classList.remove('hidden');
        window.switchAdminTab(defaultTab);
        const marqueeInput = document.getElementById('adminMarqueeInput');
        if (marqueeInput) marqueeInput.value = window.AppRadioState.marqueeText;
    } else {
        document.getElementById('adminLoginForm')?.classList.remove('hidden');
        document.getElementById('adminControlArea')?.classList.add('hidden');
        document.getElementById('adminLoginError')?.classList.add('hidden');
    }
};

window.closeAdminModal = function() {
    const modal = document.getElementById('adminModal');
    if (modal) modal.classList.add('hidden');
};

function showAdminLoginError(msg) {
    const box = document.getElementById('adminLoginError');
    const txt = document.getElementById('adminLoginErrorText');
    if (box && txt) {
        txt.textContent = msg;
        box.classList.remove('hidden');
    }
    window.showToast(msg, "error");
}

window.authenticateAdmin = async function() {
    const email = document.getElementById('adminEmailInput')?.value.trim();
    const pass = document.getElementById('adminPassInput')?.value.trim();
    const errBox = document.getElementById('adminLoginError');
    const loginBtn = document.getElementById('adminLoginBtn');

    if (errBox) errBox.classList.add('hidden');

    if (!email || !pass) {
        showAdminLoginError("Ingresa tu correo electrónico y contraseña.");
        return;
    }

    if (!supabase) {
        showAdminLoginError("El acceso en línea no está disponible en este entorno.");
        return;
    }

    if (loginBtn) {
        loginBtn.disabled = true;
        loginBtn.textContent = "Verificando...";
    }
    try {
        const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password: pass
        });

        if (error) throw error;
        window.AppRadioState.isAdmin = true;
        window.AppRadioState.adminUser = data.user;
        window.syncAdminUI();
        window.openAdminModal('videos');
        window.renderPosts();
        window.renderVideoCatalog();
        window.showToast(`Bienvenido Director (${data.user.email})`, "success");
    } catch (err) {
        console.error("Auth error:", err);
        const rawMsg = err?.message || "";
        const friendlyMsg = /invalid login credentials/i.test(rawMsg)
            ? "Correo o contraseña incorrectos. Verifica tus credenciales."
            : "No se pudo iniciar sesión. Intenta nuevamente.";
        showAdminLoginError(friendlyMsg);
    } finally {
        if (loginBtn) {
            loginBtn.disabled = false;
            loginBtn.textContent = "Ingresar al Panel";
        }
    }
};

window.logoutAdmin = async function() {
    if (supabase) {
        await supabase.auth.signOut();
    }
    window.AppRadioState.isAdmin = false;
    window.AppRadioState.adminUser = null;
    window.syncAdminUI();
    window.closeAdminModal();
    window.renderPosts();
    window.renderVideoCatalog();
    window.showToast("Sesión cerrada correctamente", "info");
};

window.saveNewPost = async function() {
    const title = document.getElementById('newPostTitle')?.value.trim();
    const categoryId = parseInt(document.getElementById('newPostCategory')?.value || '1', 10);
    const verse = document.getElementById('newPostVerse')?.value.trim();
    const content = document.getElementById('newPostContent')?.value.trim();

    if (!title || !content) {
        window.showToast("Por favor completa el título y el contenido.", "warning");
        return;
    }

    if (supabase) {
        try {
            const postPayload = {
                title,
                category_id: categoryId,
                verse: verse || null,
                content,
                author_id: window.AppRadioState.adminUser?.id || null
            };

            const { error } = await supabase
                .from('posts')
                .insert([postPayload])
                .select();

            if (error) throw error;
            window.showToast("¡Mensaje publicado con éxito en la emisora!", "success");
            loadPostsFromSource();
        } catch (err) {
            console.error("Error guardando post:", err);
            window.showToast("No se pudo guardar en línea. Se guardó una copia local.", "error");
            savePostLocally(title, categoryId, verse, content);
        }
    } else {
        savePostLocally(title, categoryId, verse, content);
    }

    // Resetear formulario
    if (document.getElementById('newPostTitle')) document.getElementById('newPostTitle').value = '';
    if (document.getElementById('newPostVerse')) document.getElementById('newPostVerse').value = '';
    if (document.getElementById('newPostContent')) document.getElementById('newPostContent').value = '';
};

function savePostLocally(title, categoryId, verse, content) {
    const catInfo = CATEGORY_MAP[categoryId] || { name: 'Devocional', color: 'amber' };
    const newPost = {
        id: Date.now(),
        title,
        category: catInfo.name,
        badge_color: catInfo.color,
        author_name: 'Dirección Manantial',
        verse: verse || null,
        content,
        created_at: new Date().toISOString()
    };
    window.AppRadioState.posts.unshift(newPost);
    window.saveToLocalStorage();
    window.renderPosts();
    window.showToast("¡Mensaje publicado con éxito!", "success");
}

window.deletePost = async function(id) {
    if (!confirm("¿Seguro que deseas eliminar esta publicación de la emisora?")) return;

    if (supabase) {
        try {
            const { error } = await supabase
                .from('posts')
                .delete()
                .eq('id', id);

            if (error) throw error;
            window.showToast("Publicación eliminada", "info");
            loadPostsFromSource();
            return;
        } catch (err) {
            console.error("Error eliminando post:", err);
        }
    }

    // Fallback local
    window.AppRadioState.posts = window.AppRadioState.posts.filter(p => p.id != id);
    window.saveToLocalStorage();
    window.renderPosts();
    window.showToast("Publicación eliminada", "info");
};

window.saveMarqueeText = async function() {
    const text = document.getElementById('adminMarqueeInput')?.value.trim();
    if (!text) return;

    if (supabase) {
        try {
            const { error } = await supabase
                .from('site_settings')
                .upsert({ key: 'marquee_text', value: text, updated_at: new Date().toISOString() });

            if (error) throw error;
            window.AppRadioState.marqueeText = text;
            const headerMarquee = document.getElementById('headerMarqueeText');
            if (headerMarquee) headerMarquee.textContent = text;
            window.showToast("Aviso actualizado en toda la red de oyentes", "success");
            return;
        } catch (err) {
            console.error("Error actualizando aviso en Supabase:", err);
        }
    }

    // Fallback local
    window.AppRadioState.marqueeText = text;
    const headerMarquee = document.getElementById('headerMarqueeText');
    if (headerMarquee) headerMarquee.textContent = text;
    window.saveToLocalStorage();
    window.showToast("Aviso superior actualizado", "success");
};

window.exportRadioData = function() {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(window.AppRadioState, null, 2));
    const dl = document.createElement('a');
    dl.setAttribute("href", dataStr);
    dl.setAttribute("download", `respaldo_manantial907_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(dl);
    dl.click();
    dl.remove();
    window.showToast("Copia de seguridad descargada", "success");
};

window.saveToLocalStorage = function() {
    try {
        localStorage.setItem('manantial_state_v1', JSON.stringify({
            posts: window.AppRadioState.posts,
            marqueeText: window.AppRadioState.marqueeText,
            videos: window.AppRadioState.videos
        }));
    } catch (e) {
        console.warn("Storage full or unavailable");
    }
};

window.loadFromLocalStorage = function() {
    try {
        const saved = localStorage.getItem('manantial_state_v1');
        if (saved) {
            const parsed = JSON.parse(saved);
            if (Array.isArray(parsed.posts) && parsed.posts.length > 0) {
                window.AppRadioState.posts = parsed.posts;
            }
            if (parsed.marqueeText) {
                window.AppRadioState.marqueeText = parsed.marqueeText;
                const headerMarquee = document.getElementById('headerMarqueeText');
                if (headerMarquee) headerMarquee.textContent = parsed.marqueeText;
            }
            if (Array.isArray(parsed.videos) && parsed.videos.length > 0) {
                window.AppRadioState.videos = parsed.videos;
            }
        }
    } catch (e) {
        console.warn("No local state to load");
    }
};

// ==============================================================================
// MOTOR DE VIDEO, PELICULAS Y TV MANANTIAL
// ==============================================================================
let activeHlsInstance = null;

function destroyActiveHls() {
    if (activeHlsInstance) {
        try {
            activeHlsInstance.destroy();
        } catch (e) {
            console.warn("Error destroying HLS:", e);
        }
        activeHlsInstance = null;
    }
}

window.parseVideoSource = function(rawUrl) {
    if (!rawUrl || typeof rawUrl !== 'string') return null;
    const trimmed = rawUrl.trim();
    let parsedUrl;
    try {
        parsedUrl = new URL(trimmed);
    } catch {
        return null;
    }
    if (parsedUrl.protocol !== 'https:' && parsedUrl.protocol !== 'http:') {
        return null;
    }

    const host = parsedUrl.hostname.toLowerCase();
    const path = parsedUrl.pathname;

    // YouTube
    if (host.includes('youtube.com') || host === 'youtu.be') {
        let videoId = '';
        if (host === 'youtu.be') {
            videoId = path.replace(/^\/+/, '').split('/')[0];
        } else if (path.startsWith('/watch')) {
            videoId = parsedUrl.searchParams.get('v') || '';
        } else if (path.startsWith('/embed/') || path.startsWith('/live/') || path.startsWith('/shorts/')) {
            videoId = path.split('/')[2] || '';
        }
        if (/^[a-zA-Z0-9_-]{6,20}$/.test(videoId)) {
            return {
                type: 'iframe',
                label: 'YouTube',
                src: `https://www.youtube.com/embed/${videoId}?rel=0&autoplay=1`,
                thumbnail: `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`
            };
        }
    }

    // Google Drive
    if (host.includes('drive.google.com')) {
        const match = path.match(/\/file\/d\/([^/]+)/);
        const fileId = match ? match[1] : parsedUrl.searchParams.get('id');
        if (fileId && /^[a-zA-Z0-9_-]+$/.test(fileId)) {
            return {
                type: 'iframe',
                label: 'Google Drive',
                src: `https://drive.google.com/file/d/${fileId}/preview`,
                thumbnail: null
            };
        }
    }

    // Vimeo
    if (host.includes('vimeo.com')) {
        const vimeoMatch = path.match(/\/(?:video\/)?(\d+)/);
        if (vimeoMatch) {
            return {
                type: 'iframe',
                label: 'Vimeo',
                src: `https://player.vimeo.com/video/${vimeoMatch[1]}?autoplay=1`,
                thumbnail: null
            };
        }
    }

    // Stream HLS (.m3u8)
    if (path.toLowerCase().endsWith('.m3u8') || trimmed.toLowerCase().includes('.m3u8')) {
        return {
            type: 'hls',
            label: 'Transmisión en Vivo',
            src: trimmed,
            thumbnail: null
        };
    }

    // Video directo HTML5 (.mp4, .webm, .ogg, .m4v, .mov)
    if (/\.(mp4|webm|ogg|m4v|mov)(\?.*)?$/i.test(path)) {
        return {
            type: 'native',
            label: 'Video HD',
            src: trimmed,
            thumbnail: null
        };
    }

    // Fallback iframe seguro (Facebook, Twitch, reproductores externos)
    return {
        type: 'iframe',
        label: 'Reproductor Web',
        src: trimmed,
        thumbnail: null
    };
};

async function loadVideosFromSource() {
    if (supabase) {
        try {
            const { data, error } = await supabase
                .from('site_settings')
                .select('value')
                .eq('key', 'videos_catalog')
                .maybeSingle();

            if (error) throw error;
            if (data && data.value) {
                const parsed = JSON.parse(data.value);
                if (Array.isArray(parsed) && parsed.length > 0) {
                    window.AppRadioState.videos = parsed;
                    window.renderVideoCatalog();
                    return;
                }
            }
        } catch (err) {
            console.warn("Supabase videos fetch failed, using local:", err);
        }
    }
    window.loadFromLocalStorage();
    window.renderVideoCatalog();
}

async function persistVideosCatalog() {
    window.saveToLocalStorage();
    if (supabase) {
        try {
            const { error } = await supabase
                .from('site_settings')
                .upsert({
                    key: 'videos_catalog',
                    value: JSON.stringify(window.AppRadioState.videos),
                    updated_at: new Date().toISOString()
                });
            if (error) throw error;
            return true;
        } catch (err) {
            console.error("Error guardando cartelera en Supabase:", err);
            return false;
        }
    }
    return true;
}

window.filterVideos = function(category) {
    window.AppRadioState.activeVideoFilter = category;
    document.querySelectorAll('.vid-cat-btn').forEach(btn => {
        btn.className = "vid-cat-btn px-3 py-1.5 rounded-xl text-slate-400 hover:text-white transition cursor-pointer";
    });
    const activeBtn = document.getElementById(`vid-cat-${category}`);
    if (activeBtn) {
        activeBtn.className = "vid-cat-btn px-3 py-1.5 rounded-xl bg-amber-500 text-slate-950 font-black transition cursor-pointer";
    }
    window.renderVideoCatalog();
};

window.renderVideoCatalog = function() {
    const grid = document.getElementById('videoCatalogGrid');
    if (!grid) return;

    const filter = window.AppRadioState.activeVideoFilter || 'all';
    const items = window.AppRadioState.videos.filter(v => filter === 'all' || v.category === filter);

    if (items.length === 0) {
        grid.innerHTML = `
            <div class="col-span-full bg-celestial-900/70 border border-white/10 rounded-2xl p-8 text-center space-y-2">
                <i class="fa-solid fa-film text-2xl text-sky-400"></i>
                <p class="font-bold text-sm text-white">Aún no hay contenido en esta categoría</p>
                <p class="text-xs text-slate-400">
                    Próximamente estaremos compartiendo más películas, predicaciones y transmisiones edificantes.
                </p>
            </div>
        `;
        return;
    }

    grid.innerHTML = '';
    items.forEach((video) => {
        const parsed = window.parseVideoSource(video.url);
        const sourceLabel = parsed ? parsed.label : 'Enlace';
        const isActive = String(window.AppRadioState.activeVideoId) === String(video.id);
        const safeTitle = window.escapeHTML(video.title);
        const safeCat = window.escapeHTML(video.category || 'Película');
        const safeDesc = window.escapeHTML(video.description || 'Disponible en Radio TV Manantial 90.7 FM.');
        const safeId = window.escapeHTML(String(video.id));

        const thumbHtml = parsed?.thumbnail
            ? `<img src="${window.escapeHTML(parsed.thumbnail)}" alt="${safeTitle}" class="w-full h-full object-cover group-hover:scale-105 transition duration-300" loading="lazy">`
            : `<div class="w-full h-full bg-gradient-to-br from-celestial-850 via-celestial-900 to-celestial-950 flex items-center justify-center">
                   <i class="fa-solid ${video.category === 'TV en Vivo' ? 'fa-tower-broadcast text-rose-400' : 'fa-clapperboard text-sky-400'} text-3xl opacity-80"></i>
               </div>`;

        const adminDel = window.AppRadioState.isAdmin
            ? `<button type="button" onclick="window.deleteVideo('${safeId}')" class="text-rose-400 hover:text-rose-300 text-xs font-bold transition cursor-pointer">
                   <i class="fa-solid fa-trash mr-1"></i> Quitar
               </button>`
            : '';

        grid.innerHTML += `
            <article class="bg-celestial-900 border ${isActive ? 'border-amber-400 ring-2 ring-amber-400/30' : 'border-white/10 hover:border-sky-400/40'} rounded-2xl overflow-hidden flex flex-col justify-between transition group">
                <div>
                    <div class="relative aspect-video bg-black overflow-hidden cursor-pointer" onclick="window.playVideoById('${safeId}')">
                        ${thumbHtml}
                        <div class="absolute inset-0 bg-black/35 group-hover:bg-black/15 transition flex items-center justify-center">
                            <span class="w-12 h-12 rounded-full bg-amber-500 text-slate-950 flex items-center justify-center text-base shadow-xl group-hover:scale-110 transition">
                                <i class="fa-solid fa-play ml-0.5"></i>
                            </span>
                        </div>
                        <span class="absolute top-2.5 left-2.5 text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-slate-950/85 text-sky-300 border border-white/15">
                            ${safeCat}
                        </span>
                    </div>
                    <div class="p-4 space-y-1.5">
                        <div class="flex items-center justify-between text-[10px] text-slate-400 font-semibold">
                            <span><i class="fa-solid fa-video mr-1 text-amber-400"></i> ${window.escapeHTML(sourceLabel)}</span>
                            ${isActive ? '<span class="text-emerald-400 font-black">REPRODUCIENDO</span>' : ''}
                        </div>
                        <h4 class="font-display font-black text-base text-white group-hover:text-amber-300 transition line-clamp-1">${safeTitle}</h4>
                        <p class="text-xs text-slate-400 line-clamp-2">${safeDesc}</p>
                    </div>
                </div>
                <div class="px-4 pb-4 pt-2 border-t border-white/5 flex items-center justify-between gap-2">
                    <button type="button" onclick="window.playVideoById('${safeId}')" class="px-3.5 py-1.5 bg-sky-600 hover:bg-sky-500 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer">
                        <i class="fa-solid fa-play"></i> Ver ahora
                    </button>
                    ${adminDel}
                </div>
            </article>
        `;
    });
};

window.playVideoById = function(id, options = {}) {
    const { autoPlay = true, scroll = true } = options;
    const video = window.AppRadioState.videos.find(v => String(v.id) === String(id));
    if (!video) return;

    const stage = document.getElementById('videoPlayerStage');
    if (!stage) return;

    const parsed = window.parseVideoSource(video.url);
    if (!parsed) {
        window.showToast("El enlace de video no es válido.", "error");
        return;
    }

    const pauseLiveRadioForVideo = () => {
        if (window.AppRadioState.isPlaying && audioElement) {
            audioElement.pause();
            window.setPlayerUI(false);
            window.showToast("Radio en vivo pausada mientras ves el video", "info");
        }
    };

    // Pausar la radio en vivo para que no se mezcle el audio con la pelicula
    if (autoPlay) {
        pauseLiveRadioForVideo();
    }

    destroyActiveHls();
    window.AppRadioState.activeVideoId = video.id;

    if (parsed.type === 'iframe') {
        const iframeSrc = autoPlay
            ? parsed.src
            : parsed.src.replace(/([?&])autoplay=1(&?)/, (_, p1, p2) => (p2 ? p1 : ''));
        stage.innerHTML = `
            <iframe
                src="${window.escapeHTML(iframeSrc)}"
                title="${window.escapeHTML(video.title)}"
                class="w-full h-full border-0"
                referrerpolicy="strict-origin-when-cross-origin"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                allowfullscreen
            ></iframe>
        `;
    } else if (parsed.type === 'native') {
        stage.innerHTML = `
            <video id="activeHtml5Video" controls playsinline ${autoPlay ? 'autoplay' : ''} preload="metadata" class="w-full h-full bg-black">
                <source src="${window.escapeHTML(parsed.src)}">
                Tu navegador no soporta la reproducción de este video.
            </video>
        `;
        const videoEl = document.getElementById('activeHtml5Video');
        if (videoEl) {
            videoEl.addEventListener('play', pauseLiveRadioForVideo);
        }
    } else if (parsed.type === 'hls') {
        stage.innerHTML = `
            <video id="activeHtml5Video" controls playsinline ${autoPlay ? 'autoplay' : ''} preload="metadata" class="w-full h-full bg-black"></video>
        `;
        const videoEl = document.getElementById('activeHtml5Video');
        if (videoEl) {
            videoEl.addEventListener('play', pauseLiveRadioForVideo);
            if (videoEl.canPlayType('application/vnd.apple.mpegurl')) {
                videoEl.src = parsed.src;
                if (autoPlay) videoEl.play().catch(() => {});
            } else {
                const startHls = () => {
                    if (window.Hls && window.Hls.isSupported()) {
                        activeHlsInstance = new window.Hls();
                        activeHlsInstance.loadSource(parsed.src);
                        activeHlsInstance.attachMedia(videoEl);
                        activeHlsInstance.on(window.Hls.Events.MANIFEST_PARSED, () => {
                            if (autoPlay) videoEl.play().catch(() => {});
                        });
                    } else {
                        videoEl.src = parsed.src;
                    }
                };
                if (window.Hls) {
                    startHls();
                } else {
                    const script = document.createElement('script');
                    script.src = 'https://cdn.jsdelivr.net/npm/hls.js@1/dist/hls.min.js';
                    script.onload = startHls;
                    document.head.appendChild(script);
                }
            }
        }
    }

    const titleEl = document.getElementById('activeVideoTitle');
    const descEl = document.getElementById('activeVideoDesc');
    const badgeEl = document.getElementById('activeVideoBadge');
    const sourceTagEl = document.getElementById('activeVideoSourceTag');
    const stopBtn = document.getElementById('stopVideoBtn');

    if (titleEl) titleEl.textContent = video.title;
    if (descEl) descEl.textContent = video.description || 'Reproduciendo en Radio TV Manantial 90.7 FM';
    if (badgeEl) badgeEl.textContent = video.category || 'Película';
    if (sourceTagEl) sourceTagEl.textContent = parsed.label;
    if (stopBtn) stopBtn.classList.remove('hidden');

    window.renderVideoCatalog();
    if (scroll) {
        document.getElementById('tv')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
};

window.stopActiveVideo = function() {
    destroyActiveHls();
    window.AppRadioState.activeVideoId = null;
    const stage = document.getElementById('videoPlayerStage');
    if (stage) {
        stage.innerHTML = `
            <div class="text-center px-6 py-10 max-w-lg space-y-4">
                <div class="w-16 h-16 mx-auto rounded-2xl bg-sky-500/15 border border-sky-400/30 text-sky-400 flex items-center justify-center text-2xl">
                    <i class="fa-solid fa-tv"></i>
                </div>
                <h3 class="font-display font-black text-xl text-white">Reproductor en Pausa</h3>
                <p class="text-xs sm:text-sm text-slate-400">Elige cualquier película o transmisión de la cartelera inferior para reproducirla aquí.</p>
            </div>
        `;
    }
    const stopBtn = document.getElementById('stopVideoBtn');
    if (stopBtn) stopBtn.classList.add('hidden');
    window.renderVideoCatalog();
};

window.copyVideoPlayerLink = function() {
    const baseUrl = window.location.origin + window.location.pathname;
    const targetUrl = window.AppRadioState.activeVideoId
        ? `${baseUrl}?v=${encodeURIComponent(window.AppRadioState.activeVideoId)}#tv`
        : `${baseUrl}#tv`;

    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(targetUrl)
            .then(() => window.showToast("Enlace del reproductor copiado al portapapeles", "success"))
            .catch(() => window.showToast(targetUrl, "info"));
    } else {
        window.showToast(targetUrl, "info");
    }
};

window.saveNewVideo = async function() {
    const title = document.getElementById('newVideoTitle')?.value.trim();
    const category = document.getElementById('newVideoCategory')?.value || 'Película';
    const url = document.getElementById('newVideoUrl')?.value.trim();
    const description = document.getElementById('newVideoDesc')?.value.trim();

    if (!title || !url) {
        window.showToast("Completa el título y el enlace del video.", "error");
        return;
    }

    if (!window.parseVideoSource(url)) {
        window.showToast("Ingresa un enlace válido (debe comenzar con https://).", "error");
        return;
    }

    const newVideo = {
        id: Date.now(),
        title,
        category,
        url,
        description: description || '',
        created_at: new Date().toISOString()
    };

    window.AppRadioState.videos.unshift(newVideo);
    const okCloud = await persistVideosCatalog();
    window.renderVideoCatalog();

    if (document.getElementById('newVideoTitle')) document.getElementById('newVideoTitle').value = '';
    if (document.getElementById('newVideoUrl')) document.getElementById('newVideoUrl').value = '';
    if (document.getElementById('newVideoDesc')) document.getElementById('newVideoDesc').value = '';

    window.showToast(
        okCloud && supabase
            ? "¡Película o transmisión publicada para todos los oyentes!"
            : "Se guardó una copia local en este navegador.",
        "success"
    );
    window.closeAdminModal();
    window.playVideoById(newVideo.id);
};

window.deleteVideo = async function(id) {
    if (!confirm("¿Seguro que deseas quitar este video de la cartelera?")) return;
    if (String(window.AppRadioState.activeVideoId) === String(id)) {
        window.stopActiveVideo();
    }
    window.AppRadioState.videos = window.AppRadioState.videos.filter(v => String(v.id) !== String(id));
    await persistVideosCatalog();
    window.renderVideoCatalog();
    window.showToast("Video eliminado de la cartelera", "info");
};

// ==============================================================================
// INICIALIZACIÓN
// ==============================================================================
window.addEventListener('DOMContentLoaded', async () => {
    if (supabase) {
        const { data: { session } } = await supabase.auth.getSession();
        if (session) {
            window.AppRadioState.isAdmin = true;
            window.AppRadioState.adminUser = session.user;
        }
    }
    window.syncAdminUI();

    await loadPostsFromSource();
    await loadMarqueeFromSource();
    await loadVideosFromSource();

    const params = new URLSearchParams(window.location.search);
    const requestedVideoId = params.get('v');
    if (requestedVideoId) {
        window.playVideoById(requestedVideoId, { autoPlay: true, scroll: true });
    } else if (window.AppRadioState.videos.length > 0) {
        window.playVideoById(window.AppRadioState.videos[0].id, { autoPlay: false, scroll: false });
    }

    setupRealtimeListeners();
    window.changeVolume(0.9);
});
