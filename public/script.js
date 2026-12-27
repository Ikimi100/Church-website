// ==================== LOADING SCREEN ====================
document.addEventListener('DOMContentLoaded', updateCartUI);

function initImageFallbacks() {
    document.querySelectorAll('img').forEach(img => {
        img.addEventListener('error', () => {
            if (!img.dataset.fallbackApplied) {
                img.dataset.fallbackApplied = '1';
                img.src = 'images/opt/hero-1000.webp';
            }
        });
    });
}

function initMobileNav() {
    document.querySelectorAll('nav').forEach(nav => {
        const links = nav.querySelector('.nav-links');
        if (!links) return;
        if (nav.querySelector('.mobile-menu-toggle') || nav.querySelector('.mobile-menu-btn')) return;

        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'mobile-menu-toggle';
        button.setAttribute('aria-label', 'Open mobile menu');
        button.innerHTML = '<i class="fas fa-bars"></i>';

        const closeMenu = () => {
            links.classList.remove('open');
            button.classList.remove('active');
            button.innerHTML = '<i class="fas fa-bars"></i>';
            button.setAttribute('aria-label', 'Open mobile menu');
            document.body.classList.remove('menu-open');
        };

        button.addEventListener('click', () => {
            const isOpen = links.classList.toggle('open');
            button.classList.toggle('active', isOpen);
            button.innerHTML = isOpen ? '<i class="fas fa-times"></i>' : '<i class="fas fa-bars"></i>';
            button.setAttribute('aria-label', isOpen ? 'Close mobile menu' : 'Open mobile menu');
            document.body.classList.toggle('menu-open', isOpen);
        });

        // Close menu when clicking on a link
        links.querySelectorAll('a').forEach(anchor => {
            anchor.addEventListener('click', closeMenu);
        });

        // Close menu when clicking outside
        document.addEventListener('click', (e) => {
            const isMenuOpen = links.classList.contains('open');
            const isClickInsideNav = nav.contains(e.target);
            if (isMenuOpen && !isClickInsideNav) {
                closeMenu();
            }
        });

        // Place the toggle inside the flex .nav-container so it sits to the
        // right of the logo, instead of wrapping onto its own line below it.
        const container = nav.querySelector('.nav-container') || nav;
        container.appendChild(button);
    });
}

function initSite() {
    initParticles();
    initCalendar();
    initTorahPortions();
    initImageFallbacks();
    initMobileNav();
    updateCartUI();
}

// Render as soon as the DOM is ready, rather than waiting for the full
// window 'load' event (which is delayed by the YouTube embed and images).
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSite);
} else {
    initSite();
}

const cartStorageKey = 'whgrm_cart';

function slugify(text) {
    return String(text).toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
}

function getCart() {
    return JSON.parse(localStorage.getItem(cartStorageKey)) || [];
}

function saveCart(cart) {
    localStorage.setItem(cartStorageKey, JSON.stringify(cart));
}

function formatCurrency(amount) {
    return '$' + Number(amount || 0).toFixed(2);
}

function escapeHTML(value) {
    return String(value || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function addToCart(itemOrTitle, price, image) {
    const cart = getCart();
    let item;
    if (typeof itemOrTitle === 'object' && itemOrTitle !== null) {
        item = {
            id: itemOrTitle.id || slugify(itemOrTitle.title),
            title: itemOrTitle.title,
            price: Number(itemOrTitle.price) || 0,
            qty: 1,
            image: itemOrTitle.image || itemOrTitle.coverClass || ''
        };
    } else {
        const title = String(itemOrTitle);
        item = {
            id: slugify(title),
            title,
            price: Number(price) || 0,
            qty: 1,
            image: image || ''
        };
    }

    const existing = cart.find(cartItem => cartItem.id === item.id);
    if (existing) {
        existing.qty += 1;
    } else {
        cart.push(item);
    }

    saveCart(cart);
    updateCartUI();
    showToast(`${item.title} added to cart`);
}

function updateCartUI() {
    const cart = getCart();
    const countEl = document.getElementById('cartCount');
    const itemsContainer = document.getElementById('cartItems');
    const totalEl = document.getElementById('cartTotal');

    if (countEl) {
        const count = cart.reduce((sum, item) => sum + item.qty, 0);
        countEl.textContent = count;
    }

    if (!itemsContainer || !totalEl) return;

    if (cart.length === 0) {
        itemsContainer.innerHTML = '<div style="text-align:center;padding:3rem;color:var(--color-text-muted);"><i class="fas fa-shopping-bag" style="font-size:3rem;display:block;margin-bottom:1rem;opacity:0.3;"></i>Your cart is empty</div>';
        totalEl.textContent = formatCurrency(0);
        return;
    }

    itemsContainer.innerHTML = cart.map(item => `
        <div class="cart-item">
            <div class="cart-item-image" style="display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#1a0f0f,#0f0f1a);">
                <i class="fas fa-book" style="color:var(--color-gold);font-size:1.5rem;"></i>
            </div>
            <div class="cart-item-details">
                <div class="cart-item-title">${escapeHTML(item.title)}</div>
                <div class="cart-item-price">${formatCurrency(item.price)}</div>
                <div class="cart-item-qty">
                    <button class="qty-btn-small" type="button" onclick="updateQty('${escapeHTML(item.id)}', -1)"><i class="fas fa-minus"></i></button>
                    <span>${item.qty}</span>
                    <button class="qty-btn-small" type="button" onclick="updateQty('${escapeHTML(item.id)}', 1)"><i class="fas fa-plus"></i></button>
                </div>
            </div>
            <button class="remove-item" type="button" onclick="removeFromCart('${escapeHTML(item.id)}')"><i class="fas fa-trash"></i></button>
        </div>
    `).join('');

    const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    totalEl.textContent = formatCurrency(total);
}

function toggleCart() {
    const overlay = document.getElementById('cartOverlay');
    const sidebar = document.getElementById('cartSidebar');
    if (overlay) overlay.classList.toggle('open');
    if (sidebar) sidebar.classList.toggle('open');
}

function checkout() {
    const cart = getCart();
    if (cart.length === 0) {
        showToast('Your cart is empty');
        return;
    }
    window.location.href = 'checkout';
}

function removeFromCart(id) {
    const cart = getCart().filter(item => item.id !== id);
    saveCart(cart);
    updateCartUI();
}

function updateQty(id, delta) {
    const cart = getCart();
    const item = cart.find(i => i.id === id);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) {
        removeFromCart(id);
    } else {
        saveCart(cart);
        updateCartUI();
    }
}

function showToast(msg) {
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toastMessage');
    if (!toast || !toastMessage) {
        console.log(msg);
        return;
    }
    toastMessage.textContent = msg;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 3000);
}

// ====== Donation helpers (used by index/give sections) ======
function selectAmount(btn, amt) {
    try {
        const buttons = document.querySelectorAll('#give .amount-btn, .preset-amounts .amount-btn');
        buttons.forEach(b => b.classList && b.classList.remove('active'));
    } catch (e) {}

    let value = amt;
    if (!value && btn) {
        const txt = (btn.textContent || btn.innerText || '');
        const num = txt.replace(/[^0-9\.]/g, '');
        value = parseFloat(num) || 0;
    }

    if (btn && btn.classList) btn.classList.add('active');
    const totalDisplay = document.getElementById('totalDisplay');
    if (totalDisplay) totalDisplay.textContent = (value || 0).toLocaleString();
    try { localStorage.setItem('mm_donate_amount_tmp', String(value || '')); } catch (e) {}
    return value;
}

function clearPresets() {
    document.querySelectorAll('.amount-btn').forEach(b => b.classList.remove('active'));
    const val = document.getElementById('customAmount')?.value;
    if (val) {
        localStorage.setItem('mm_donate_amount_tmp', String(val));
        const totalDisplay = document.getElementById('totalDisplay');
        if (totalDisplay) totalDisplay.textContent = Number(val).toLocaleString();
    }
}

function selectFreq(btn, freq) {
    document.querySelectorAll('.freq-btn').forEach(b => b.classList.remove('active'));
    if (btn && btn.classList) btn.classList.add('active');
    try { localStorage.setItem('mm_donate_freq_tmp', freq); } catch (e) {}
}

function openDonateModal(category) {
    const stored = localStorage.getItem('mm_donate_amount_tmp');
    let amount = stored || '';
    try {
        const active = document.querySelector('#give .amount-btn.active, .preset-amounts .amount-btn.active');
        if (active) {
            const parsed = (active.textContent || '').replace(/[^0-9\.]/g, '');
            if (parsed) amount = parsed;
        }
    } catch (e) {}

    const params = new URLSearchParams();
    if (category) params.set('category', category);
    if (amount) params.set('amount', amount);
    const freq = localStorage.getItem('mm_donate_freq_tmp');
    if (freq) params.set('freq', freq);
    window.location.href = 'donate' + (params.toString() ? ('?' + params.toString()) : '');
}

// ==================== TESTIMONIAL CAROUSEL ====================
let currentSlide = 0;
const slides = document.querySelectorAll('.testimonial-slide');
const dots = document.querySelectorAll('.carousel-dots .dot');

function goToSlide(index) {
    slides.forEach((slide, i) => {
        slide.classList.remove('active');
        if (dots[i]) dots[i].classList.remove('active');
    });
    if (slides[index]) slides[index].classList.add('active');
    if (dots[index]) dots[index].classList.add('active');
    currentSlide = index;
}

// Auto-advance testimonials
setInterval(() => {
    const next = (currentSlide + 1) % slides.length;
    goToSlide(next);
}, 6000);

// ==================== MODAL ====================
function quickView(title) {
    const modal = document.getElementById('modal');
    const modalTitle = document.getElementById('modalTitle');
    const modalBody = document.getElementById('modalBody');
    if (modalTitle) modalTitle.textContent = title;
    if (modalBody) modalBody.textContent = 'Quick view coming soon for ' + title;
    if (modal) modal.classList.add('open');
}

function closeModal() {
    const modal = document.getElementById('modal');
    if (modal) modal.classList.remove('open');
}

function toggleWishlist(btn) {
    btn.classList.toggle('active');
    const isActive = btn.classList.contains('active');
    showToast(isActive ? 'Added to wishlist' : 'Removed from wishlist');
}

function playVideo() {
    showToast('Live stream starting...');
}

// ==================== SCROLL TOP ====================
const scrollTopBtn = document.getElementById('scrollTop');
if (scrollTopBtn) {
    window.addEventListener('scroll', () => {
        if (window.scrollY > 500) {
            scrollTopBtn.classList.add('visible');
        } else {
            scrollTopBtn.classList.remove('visible');
        }
    });
}

// ==================== NAVBAR SCROLL ====================
const navbar = document.getElementById('navbar');
if (navbar) {
    window.addEventListener('scroll', () => {
        if (window.scrollY > 100) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });
}

// ==================== TORAH PORTIONS DATA ====================
const torahPortions = [
    // 2026–27 cycle (5787 — a leap year, so several double portions are read separately)
    { week: "Bereisheet", hebrew: "בראשית", torah: "Genesis 1:1–6:8", prophets: "Isaiah 42:5–43:10", gospel: "John 1:1-18", date: "October 10, 2026" },
    { week: "Noach", hebrew: "נח", torah: "Genesis 6:9–11:32", prophets: "Isaiah 54:1–55:5", gospel: "Matthew 24:36-46", date: "October 17, 2026" },
    { week: "Lech Lecha", hebrew: "לך לך", torah: "Genesis 12:1–17:27", prophets: "Isaiah 40:27–41:16", gospel: "Romans 4:1-25", date: "October 24, 2026" },
    { week: "Vayera", hebrew: "וירא", torah: "Genesis 18:1–22:24", prophets: "2 Kings 4:1-37", gospel: "Luke 17:26-37", date: "October 31, 2026" },
    { week: "Chayei Sarah", hebrew: "חיי שרה", torah: "Genesis 23:1–25:18", prophets: "1 Kings 1:1-31", gospel: "Matthew 1:1-17", date: "November 7, 2026" },
    { week: "Toldot", hebrew: "תולדות", torah: "Genesis 25:19–28:9", prophets: "Malachi 1:1–2:7", gospel: "Romans 9:1-31", date: "November 14, 2026" },
    { week: "Vayetzei", hebrew: "ויצא", torah: "Genesis 28:10–32:3", prophets: "Hosea 12:12–14:9", gospel: "John 1:19-51", date: "November 21, 2026" },
    { week: "Vayishlach", hebrew: "וישלח", torah: "Genesis 32:4–36:43", prophets: "Obadiah 1:1-21", gospel: "Hebrews 11:11-20", date: "November 28, 2026" },
    { week: "Vayeshev", hebrew: "וישב", torah: "Genesis 37:1–40:23", prophets: "Amos 2:6–3:8", gospel: "Matthew 1:1-6", date: "December 5, 2026" },
    { week: "Miketz", hebrew: "מקץ", torah: "Genesis 41:1–44:17", prophets: "1 Kings 3:15–4:1", gospel: "Romans 10:1-13", date: "December 12, 2026" },
    { week: "Vayigash", hebrew: "ויגש", torah: "Genesis 44:18–47:27", prophets: "Ezekiel 37:15-28", gospel: "Ephesians 2:1-10", date: "December 19, 2026" },
    { week: "Vayechi", hebrew: "ויחי", torah: "Genesis 47:28–50:26", prophets: "1 Kings 2:1-12", gospel: "Hebrews 11:21-22", date: "December 26, 2026" },
    { week: "Shemot", hebrew: "שמות", torah: "Exodus 1:1–6:1", prophets: "Isaiah 27:6–28:13; 29:22-23", gospel: "Acts 7:17-35", date: "January 2, 2027" },
    { week: "Va'era", hebrew: "וארא", torah: "Exodus 6:2–9:35", prophets: "Ezekiel 28:25–29:21", gospel: "Romans 9:14-33", date: "January 9, 2027" },
    { week: "Bo", hebrew: "בא", torah: "Exodus 10:1–13:16", prophets: "Jeremiah 46:13-28", gospel: "Luke 22:7-30", date: "January 16, 2027" },
    { week: "Beshalach", hebrew: "בשלח", torah: "Exodus 13:17–17:16", prophets: "Judges 4:4–5:31", gospel: "John 6:15-71", date: "January 23, 2027" },
    { week: "Yitro", hebrew: "יתרו", torah: "Exodus 18:1–20:26", prophets: "Isaiah 6:1–7:6; 9:5-6", gospel: "Matthew 8:5-20", date: "January 30, 2027" },
    { week: "Mishpatim", hebrew: "משפטים", torah: "Exodus 21:1–24:18", prophets: "Jeremiah 34:8-22; 33:25-26", gospel: "Matthew 5:38-42", date: "February 6, 2027" },
    { week: "Terumah", hebrew: "תרומה", torah: "Exodus 25:1–27:19", prophets: "1 Kings 5:26–6:13", gospel: "2 Corinthians 9:1-15", date: "February 13, 2027" },
    { week: "Tetzaveh", hebrew: "תצוה", torah: "Exodus 27:20–30:10", prophets: "Ezekiel 43:10-27", gospel: "Hebrews 13:10-17", date: "February 20, 2027" },
    { week: "Ki Tisa", hebrew: "כי תשא", torah: "Exodus 30:11–34:35", prophets: "1 Kings 18:1-39", gospel: "2 Corinthians 3:1-18", date: "February 27, 2027" },
    { week: "Vayakhel", hebrew: "ויקהל", torah: "Exodus 35:1–38:20", prophets: "1 Kings 7:40-50", gospel: "1 Corinthians 3:11-18", date: "March 6, 2027" },
    { week: "Pekudei", hebrew: "פקודי", torah: "Exodus 38:21–40:38", prophets: "1 Kings 7:51-8:21", gospel: "1 Corinthians 3:11-18", date: "March 13, 2027" },
    { week: "Vayikra", hebrew: "ויקרא", torah: "Leviticus 1:1–5:26", prophets: "Isaiah 43:21–44:23", gospel: "Hebrews 10:1-18", date: "March 20, 2027" },
    { week: "Tzav", hebrew: "צו", torah: "Leviticus 6:1–8:36", prophets: "Jeremiah 7:21–8:3; 9:22-23", gospel: "Hebrews 7:23-8:6", date: "March 27, 2027" },
    { week: "Shemini", hebrew: "שמיני", torah: "Leviticus 9:1–11:47", prophets: "2 Samuel 6:1–7:17", gospel: "Hebrews 8:1-6", date: "April 3, 2027" },
    { week: "Tazria", hebrew: "תזריע", torah: "Leviticus 12:1–13:59", prophets: "2 Kings 4:42-5:19", gospel: "Matthew 8:1-17", date: "April 10, 2027" },
    { week: "Metzora", hebrew: "מצרע", torah: "Leviticus 14:1–15:33", prophets: "2 Kings 7:3-20", gospel: "Matthew 8:1-17", date: "April 17, 2027" },
    { week: "Acharei Mot", hebrew: "אחרי מות", torah: "Leviticus 16:1–18:30", prophets: "Amos 9:7-15", gospel: "1 Peter 1:13-16", date: "May 1, 2027" },
    { week: "Kedoshim", hebrew: "קדשים", torah: "Leviticus 19:1–20:27", prophets: "Ezekiel 22:1-19", gospel: "1 Peter 1:13-16", date: "May 8, 2027" },
    { week: "Emor", hebrew: "אמור", torah: "Leviticus 21:1–24:23", prophets: "Ezekiel 44:15-31", gospel: "1 Peter 2:4-10", date: "May 15, 2027" },
    { week: "Behar", hebrew: "בהר", torah: "Leviticus 25:1–26:2", prophets: "Jeremiah 32:6-27", gospel: "Luke 4:16-21", date: "May 22, 2027" },
    { week: "Bechukotai", hebrew: "בחקתי", torah: "Leviticus 26:3–27:34", prophets: "Jeremiah 16:19-17:14", gospel: "Luke 4:16-21", date: "May 29, 2027" },
    { week: "Bamidbar", hebrew: "במדבר", torah: "Numbers 1:1–4:20", prophets: "Hosea 1:1–2:22", gospel: "Romans 9:22-33", date: "June 5, 2027" },
    { week: "Nasso", hebrew: "נשא", torah: "Numbers 4:21–7:89", prophets: "Judges 13:2-5", gospel: "Acts 21:17-26", date: "June 19, 2027" },
    { week: "Beha'alotcha", hebrew: "בהעלותך", torah: "Numbers 8:1–12:16", prophets: "Zechariah 2:10–4:7", gospel: "1 Corinthians 10:6-13", date: "June 26, 2027" },
    { week: "Shelach", hebrew: "שלח", torah: "Numbers 13:1–15:41", prophets: "Joshua 2:1-24", gospel: "Hebrews 3:7–4:1", date: "July 3, 2027" },
    { week: "Korach", hebrew: "קרח", torah: "Numbers 16:1–18:32", prophets: "1 Samuel 11:14–12:22", gospel: "Romans 13:1-7", date: "July 10, 2027" },
    { week: "Chukat-Balak", hebrew: "חקת-בלק", torah: "Numbers 19:1–25:9", prophets: "Judges 11:1-33; Micah 5:6–6:8", gospel: "John 3:10-21", date: "July 17, 2027" },
    { week: "Pinchas", hebrew: "פינחס", torah: "Numbers 25:10–30:1", prophets: "1 Kings 18:46–19:21", gospel: "Romans 11:2-32", date: "July 24, 2027" },
    { week: "Mattot-Massei", hebrew: "מטות-מסעי", torah: "Numbers 30:1–36:13", prophets: "Jeremiah 1:1–2:28; 3:4; 4:1-2", gospel: "Matthew 5:33-37", date: "July 31, 2027" },
    { week: "Devarim", hebrew: "דברים", torah: "Deuteronomy 1:1–3:22", prophets: "Isaiah 1:1-27", gospel: "Acts 9:1-21", date: "August 7, 2027" },
    { week: "Va'etchanan", hebrew: "ואתחנן", torah: "Deuteronomy 3:23–7:11", prophets: "Isaiah 40:1-26", gospel: "Mark 12:28-34", date: "August 14, 2027" },
    { week: "Ekev", hebrew: "עקב", torah: "Deuteronomy 7:12–11:25", prophets: "Isaiah 49:14–51:3", gospel: "Romans 8:31-39", date: "August 21, 2027" },
    { week: "Re'eh", hebrew: "ראה", torah: "Deuteronomy 11:26–16:17", prophets: "Isaiah 54:11–55:5", gospel: "John 7:37-52", date: "August 28, 2027" },
    { week: "Shoftim", hebrew: "שפטים", torah: "Deuteronomy 16:18–21:9", prophets: "Isaiah 51:12–52:12", gospel: "Acts 3:22-23", date: "September 4, 2027" },
    { week: "Ki Tetze", hebrew: "כי תצא", torah: "Deuteronomy 21:10–25:19", prophets: "Isaiah 53:1–54:10", gospel: "1 Corinthians 5:1-5", date: "September 11, 2027" },
    { week: "Ki Tavo", hebrew: "כי תבוא", torah: "Deuteronomy 26:1–29:8", prophets: "Isaiah 60:1-22", gospel: "Ephesians 1:3-6", date: "September 18, 2027" },
    { week: "Nitzavim-Vayelech", hebrew: "נצבים-וילך", torah: "Deuteronomy 29:9–31:30", prophets: "Isaiah 55:6–56:8; 61:10–63:9", gospel: "Romans 10:1-12", date: "September 25, 2027" },
    { week: "Ha'Azinu", hebrew: "האזינו", torah: "Deuteronomy 32:1-52", prophets: "2 Samuel 22:1-51", gospel: "Romans 10:14–11:12", date: "October 9, 2027" },
    { week: "Vezot Ha'Bracha", hebrew: "וזאת הברכה", torah: "Deuteronomy 33:1–34:12", prophets: "Joshua 1:1-18", gospel: "Revelation 22:1-5", date: "October 24, 2027" }
];

// ==================== TORAH PORTIONS — SEARCHABLE GRID ====================
// Cards shown in the default (non-search) view: 3 on desktop, 2 on phone.
const torahPhoneQuery = window.matchMedia('(max-width: 768px)');
function getTorahVisibleCount() {
    return torahPhoneQuery.matches ? 6 : 3;
}

function parseTorahDate(str) {
    const d = new Date(str);
    return isNaN(d) ? null : d;
}

// The week (Sunday to Saturday) is named after the portion read on the coming Shabbat,
// as in the synagogue calendar and at First Fruits of Zion. On Shabbat itself it is that
// day's portion; from Sunday it moves on to the next one.
function getCurrentTorahIndex() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    for (let i = 0; i < torahPortions.length; i++) {
        const d = parseTorahDate(torahPortions[i].date);
        if (d && d >= today) return i;
    }
    return torahPortions.length - 1;
}

// In a festival week (Pesach, Shavuot, Sukkot) the coming Shabbat has its own reading, so the
// next regular portion is more than six days away: call it the next reading, not this week's.
function torahIsThisWeek(index) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const d = parseTorahDate(torahPortions[index].date);
    return !!d && d >= today && (d - today) / 86400000 <= 6;
}

// Weekly study pages that actually exist in the project.
const torahPageSlugs = new Set([
    "bereisheet", "noach", "lech-lecha", "vayera", "chayei-sarah", "toldot",
    "vayetzei", "vayishlach", "vayeshev", "miketz", "vayigash", "vayechi",
    "shemot", "va-era", "bo", "beshalach", "yitro", "mishpatim",
    "terumah", "tetzaveh", "ki-tisa", "vayakhel",
    "vayikra", "tzav", "shemini", "tazria-metzora", "acharei-mot-kedoshim",
    "emor", "behar-bechukotai",
    "bamidbar", "nasso", "behaalotcha", "shelach", "korach", "chukat-balak",
    "pinchas", "mattot-massei",
    "devarim", "vaetchanan", "ekev", "reeh", "shoftim", "ki-tetze", "ki-tavo",
    "nitzavim-vayelech", "haazinu", "vezot-habracha"
]);
// Names whose generated slug differs from the page filename.
const torahSlugAlias = {
    "vaera": "va-era", "vayakhel-pekudei": "vayakhel", "pekudei": "vayakhel",
    "tazria": "tazria-metzora", "metzora": "tazria-metzora", "acharei-mot": "acharei-mot-kedoshim", "kedoshim": "acharei-mot-kedoshim",
    "behar": "behar-bechukotai", "bechukotai": "behar-bechukotai"
};

function torahSlug(week) {
    let s = week.toLowerCase().replace(/'/g, '').replace(/\s+/g, '-');
    return torahSlugAlias[s] || s;
}

function torahCardHTML(portion, index, isCurrent) {
    const slug = torahSlug(portion.week);
    const hasPage = torahPageSlugs.has(slug);
    const cta = hasPage
        ? `<a href="weekly-${slug}" class="torah-study-link">Read Weekly Study →</a>`
        : `<span class="torah-study-link soon">Study guide coming soon</span>`;
    return `
        <div class="torah-card${isCurrent ? ' current' : ''}">
            ${isCurrent ? `<div class="torah-current-badge">${torahIsThisWeek(index) ? 'This Week' : 'Next reading'}</div>` : ''}
            <div class="torah-week-badge"><i class="fas fa-scroll"></i> Week ${index + 1} of ${torahPortions.length}</div>
            <div class="torah-hebrew-name">${portion.hebrew}</div>
            <h3>${portion.week}</h3>
            <div class="torah-readings">
                <div class="torah-reading torah"><div class="torah-reading-icon"><i class="fas fa-book"></i></div><div class="torah-reading-content"><div class="torah-reading-label">Torah</div><div class="torah-reading-text">${portion.torah}</div></div></div>
                <div class="torah-reading prophets"><div class="torah-reading-icon"><i class="fas fa-fire"></i></div><div class="torah-reading-content"><div class="torah-reading-label">Prophets</div><div class="torah-reading-text">${portion.prophets}</div></div></div>
                <div class="torah-reading gospel"><div class="torah-reading-icon"><i class="fas fa-cross"></i></div><div class="torah-reading-content"><div class="torah-reading-label">Gospel</div><div class="torah-reading-text">${portion.gospel}</div></div></div>
            </div>
            <div class="torah-date"><i class="fas fa-calendar-alt"></i><span>${portion.date}</span></div>
            ${cta}
        </div>
    `;
}

function renderTorah() {
    const grid = document.getElementById('torahGrid');
    if (!grid) return;
    const input = document.getElementById('torahSearch');
    const resetBtn = document.getElementById('torahReset');
    const empty = document.getElementById('torahEmpty');
    const term = (input ? input.value : '').trim().toLowerCase();

    const currentIdx = getCurrentTorahIndex();
    let items;

    if (term) {
        // Search by week name, Hebrew name, or date (month/year)
        items = torahPortions
            .map((p, i) => ({ p, i }))
            .filter(({ p }) =>
                p.week.toLowerCase().includes(term) ||
                p.hebrew.includes(term) ||
                p.date.toLowerCase().includes(term)
            );
        if (resetBtn) resetBtn.style.display = 'inline-flex';
    } else {
        // Default: this week's reading plus the ones after it.
        const visible = getTorahVisibleCount();
        let start = currentIdx;
        if (start + visible > torahPortions.length) {
            start = Math.max(0, torahPortions.length - visible);
        }
        items = torahPortions
            .map((p, i) => ({ p, i }))
            .slice(start, start + visible);
        if (resetBtn) resetBtn.style.display = 'none';
    }

    grid.innerHTML = items.map(({ p, i }) => torahCardHTML(p, i, i === currentIdx && !term)).join('');
    if (empty) empty.style.display = items.length ? 'none' : 'block';
}

function resetTorah() {
    const input = document.getElementById('torahSearch');
    if (input) input.value = '';
    renderTorah();
}

// Kept name for the load handler; now renders the searchable grid.
function initTorahPortions() {
    renderTorah();
}

// Re-render when crossing the phone/desktop breakpoint so the card count adjusts.
if (torahPhoneQuery.addEventListener) {
    torahPhoneQuery.addEventListener('change', renderTorah);
} else if (torahPhoneQuery.addListener) {
    torahPhoneQuery.addListener(renderTorah);
}

// ==================== CALENDAR ====================
const calendarEvents = [
    // 2026–27 biblical feasts. Dates are the first full day (each feast begins at sundown the evening before).
    {id:1,page:"hanukkah",name:"Feast of Dedication",hebrewName:"Hanukkah",date:"2026-12-05",end:"2026-12-12",month:"DEC",day:"05-12",year:"2026",description:"Eight days remembering the rededication of the Temple and the light that would not go out — the feast Yeshua kept in Jerusalem.",scripture:"John 10:22-23"},
    {id:2,page:"purim",name:"Feast of Lots",hebrewName:"Purim",date:"2027-03-23",month:"MAR",day:"23",year:"2027",description:"Celebrating God's hidden hand in delivering His people through the courage of Queen Esther.",scripture:"Esther 9:20-28"},
    {id:3,page:"passover",name:"Passover",hebrewName:"Pesach",date:"2027-04-21",month:"APR",day:"21",year:"2027",description:"Commemorating the liberation of the Israelites from Egypt. A feast of redemption and new beginnings.",scripture:"Exodus 12:1-28"},
    {id:4,page:"unleavened-bread",name:"Feast of Unleavened Bread",hebrewName:"Chag HaMatzot",date:"2027-04-22",end:"2027-04-28",month:"APR",day:"22-28",year:"2027",description:"Seven days of eating unleavened bread, symbolizing purity and separation from sin.",scripture:"Leviticus 23:6-8"},
    {id:9,page:"firstfruits",name:"Firstfruits",hebrewName:"Reishit Katzir",date:"2027-04-23",month:"APR",day:"23",year:"2027",description:"The first sheaf of the barley harvest is lifted before God, and the fifty-day count to Shavuot begins. Messiah rose as the firstfruits from the dead.",scripture:"1 Corinthians 15:20"},
    {id:5,page:"shavuot",name:"Pentecost",hebrewName:"Shavuot",date:"2027-06-11",month:"JUN",day:"11",year:"2027",description:"The giving of the Torah and the outpouring of the Holy Spirit upon the believers.",scripture:"Acts 2:1-4"},
    {id:6,page:"trumpets",name:"Feast of Trumpets",hebrewName:"Rosh Hashanah",date:"2027-10-02",month:"OCT",day:"02",year:"2027",description:"The blowing of the shofar announces the new year and calls the people to repentance.",scripture:"Leviticus 23:23-25"},
    {id:7,page:"atonement",name:"Day of Atonement",hebrewName:"Yom Kippur",date:"2027-10-11",month:"OCT",day:"11",year:"2027",description:"The holiest day of the year. A time of fasting, prayer, and seeking forgiveness.",scripture:"Leviticus 23:26-32"},
    {id:8,page:"tabernacles",name:"Feast of Tabernacles",hebrewName:"Sukkot",date:"2027-10-16",end:"2027-10-22",month:"OCT",day:"16-22",year:"2027",description:"Dwelling in temporary shelters to remember God's provision in the wilderness.",scripture:"Leviticus 23:33-43"},
    {id:10,page:"shemini-atzeret",name:"The Eighth Day",hebrewName:"Shemini Atzeret · Simchat Torah",date:"2027-10-23",end:"2027-10-24",month:"OCT",day:"23-24",year:"2027",description:"One more day with God after Sukkot, and the joy of finishing the Torah and beginning it again with \u201cIn the beginning.\u201d",scripture:"John 1:1"},
    {id:11,page:"hanukkah",name:"Feast of Dedication",hebrewName:"Hanukkah",date:"2027-12-25",end:"2028-01-01",month:"DEC",day:"25-01",year:"2027",description:"Eight nights of light remembering the Temple rededicated, the feast at which Yeshua walked in Solomon\u2019s porch.",scripture:"John 10:22-23"}
];

// Upcoming / status are worked out from today's date, so the calendar never goes stale mid-year.
function calendarState() {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const sorted = calendarEvents.slice().sort((a, b) => a.date.localeCompare(b.date));
    let next = true;
    sorted.forEach(e => {
        const end = new Date((e.end || e.date) + 'T23:59:59');
        const start = new Date(e.date + 'T00:00:00');
        e.type = end >= today ? 'upcoming' : 'past';
        if (e.type === 'past') e.status = 'Past';
        else if (start <= today) { e.status = 'Now'; next = false; }
        else if (next) { e.status = 'Next'; next = false; }
        else e.status = 'Coming';
    });
    return sorted;
}

let currentFilter = 'upcoming';

function initCalendar() {
    renderCalendar('upcoming');
}

function renderCalendar(filter) {
    const grid = document.getElementById('calendarGrid');
    if (!grid) return;
    grid.innerHTML = '';

    const all = calendarState();
    const filtered = filter === 'all' ? all : all.filter(e => e.type === 'upcoming');

    filtered.forEach((event, i) => {
        const card = document.createElement('div');
        card.className = 'calendar-card fade-in';
        card.style.animationDelay = i * 0.1 + 's';
        card.innerHTML = `
            ${event.status ? `<div class="calendar-status">${event.status}</div>` : ''}
            <div class="calendar-date-badge">
                <span class="calendar-month">${event.month}</span>
                <span class="calendar-day">${event.day}</span>
                <span class="calendar-year">${event.year}</span>
            </div>
            <div class="calendar-hebrew">${event.hebrewName}</div>
            <h3>${event.name}</h3>
            <p class="calendar-description">${event.description}</p>
            <div class="calendar-scripture"><i class="fas fa-book-open"></i><span>${event.scripture}</span></div>
            ${event.page ? `<a class="calendar-link" href="feast-${event.page}">About this feast</a>` : ''}
        `;
        grid.appendChild(card);
    });
}

function filterCalendar(filter) {
    currentFilter = filter;
    document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.toggle('active', btn.dataset.filter === filter));
    renderCalendar(filter);
}

// ==================== PARTICLES & CURSOR ====================
function initParticles() {
    const c = document.getElementById('particles');
    if (!c) return;
    for (let i = 0; i < 30; i++) {
        const p = document.createElement('div');
        p.className = 'particle';
        p.style.left = Math.random()*100 + '%';
        p.style.animationDelay = Math.random()*15 + 's';
        p.style.animationDuration = (15 + Math.random()*10) + 's';
        c.appendChild(p);
    }
}

const cursor = document.getElementById('cursor');
const cursorDot = document.getElementById('cursorDot');
if (cursor && cursorDot && window.matchMedia("(min-width: 1024px)").matches) {
    let mx=0,my=0,cx=0,cy=0,dx=0,dy=0;
    document.addEventListener('mousemove', e=>{mx=e.clientX;my=e.clientY;});
    function animate() {
        cx += (mx-cx)*0.1; cy += (my-cy)*0.1;
        dx += (mx-dx)*0.5; dy += (my-dy)*0.5;
        cursor.style.left = cx+'px'; cursor.style.top = cy+'px';
        cursorDot.style.left = dx+'px'; cursorDot.style.top = dy+'px';
        requestAnimationFrame(animate);
    }
    animate();
}

// ==================== BASIC SCROLL FUNCTIONS ====================
function scrollToTop() { window.scrollTo({top:0, behavior:'smooth'}); }
function scrollToStore() { document.getElementById('store')?.scrollIntoView({behavior:'smooth'}); }
function scrollToGive() { document.getElementById('give')?.scrollIntoView({behavior:'smooth'}); }

function renderCheckoutPage() {
    const cart = getCart();
    const itemsContainer = document.getElementById('checkoutItems');
    const summaryTotal = document.getElementById('summaryTotal');
    const checkoutForm = document.getElementById('checkoutForm');

    if (!itemsContainer || !summaryTotal) return;

    if (cart.length === 0) {
        itemsContainer.innerHTML = '<div class="empty-checkout">Your cart is empty. <a href="items">Continue shopping</a></div>';
        summaryTotal.textContent = formatCurrency(0);
        if (checkoutForm) checkoutForm.style.display = 'none';
        return;
    }

    let subtotal = 0;
    itemsContainer.innerHTML = cart.map(item => {
        const itemTotal = item.price * item.qty;
        subtotal += itemTotal;
        return `
            <div class="summary-item">
                <div>
                    <h4>${escapeHTML(item.title)}</h4>
                    <div class="summary-meta">${item.qty} × ${formatCurrency(item.price)}</div>
                </div>
                <div class="summary-price">${formatCurrency(itemTotal)}</div>
            </div>
        `;
    }).join('');

    summaryTotal.textContent = formatCurrency(subtotal);
}

function placeOrder(event) {
    event.preventDefault();
    const cart = getCart();
    if (cart.length === 0) {
        showToast('Your cart is empty');
        renderCheckoutPage();
        return;
    }
    const name = document.getElementById('billingName')?.value.trim();
    const email = document.getElementById('billingEmail')?.value.trim();
    if (!name || !email) {
        showToast('Please complete the form');
        return;
    }

    localStorage.removeItem(cartStorageKey);
    updateCartUI();

    const checkoutResult = document.getElementById('checkoutResult');
    const checkoutForm = document.getElementById('checkoutForm');
    if (checkoutForm) checkoutForm.style.display = 'none';
    if (checkoutResult) {
        checkoutResult.innerHTML = `
            <div class="purchase-success">
                <h3>Order Confirmed</h3>
                <p>Thank you, ${escapeHTML(name)}. Your order is secured and is now being processed.</p>
                <p>A confirmation email will be sent to <strong>${escapeHTML(email)}</strong>.</p>
                <a href="items" class="btn-secondary">Return to Store</a>
            </div>
        `;
    }
    renderCheckoutPage();
}

/* ============================================================
   MOBILE MANIFESTO — static crossfade carousel
   On phones (<=768px) the horizontal ticker reads poorly because
   each phrase is wider than the screen. Here we stop the scroll and
   show ONE full, wrapped phrase at a time, fading to the next every 10s.
   Desktop is untouched (this only runs when the media query matches).
   ============================================================ */
(function () {
    function initManifestoFade() {
        var ticker = document.querySelector('.manifesto-ticker');
        if (!ticker) return;
        var track = ticker.querySelector('.ticker-track');
        if (!track) return;

        // The track holds two identical halves (for the desktop loop) — keep
        // only the first occurrence of each phrase for the fade carousel.
        var seen = {};
        var items = Array.prototype.slice
            .call(track.querySelectorAll('.ticker-item'))
            .filter(function (el) {
                var key = (el.textContent || '').replace(/\s+/g, ' ').trim();
                if (!key || seen[key]) return false;
                seen[key] = true;
                return true;
            });
        if (items.length < 2) return;

        var mql = window.matchMedia('(max-width: 768px)');
        var timer = null;
        var idx = 0;

        function show(i) {
            for (var n = 0; n < items.length; n++) {
                items[n].classList.toggle('is-active', n === i);
            }
        }

        function enable() {
            if (timer) return;
            ticker.classList.add('ticker-mobile-fade');
            idx = 0;
            show(idx);
            timer = window.setInterval(function () {
                idx = (idx + 1) % items.length;
                show(idx);
            }, 10000);
        }

        function disable() {
            ticker.classList.remove('ticker-mobile-fade');
            if (timer) { window.clearInterval(timer); timer = null; }
            for (var n = 0; n < items.length; n++) {
                items[n].classList.remove('is-active');
            }
        }

        function sync() {
            if (mql.matches) { enable(); } else { disable(); }
        }

        sync();
        if (mql.addEventListener) { mql.addEventListener('change', sync); }
        else if (mql.addListener) { mql.addListener(sync); }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initManifestoFade);
    } else {
        initManifestoFade();
    }
})();

/* ============================================================
   MOBILE MANIFESTO — static crossfade carousel
   On phones (<=768px) the horizontal ticker reads poorly because
   each phrase is wider than the screen. Here we stop the scroll and
   show ONE full, wrapped phrase at a time, fading to the next every 5s.
   Desktop is untouched (this only runs when the media query matches).
   ============================================================ */
(function () {
    function initManifestoFade() {
        var ticker = document.querySelector('.manifesto-ticker');
        if (!ticker) return;
        var track = ticker.querySelector('.ticker-track');
        if (!track) return;

        // The track holds two identical halves (for the desktop loop) — keep
        // only the first occurrence of each phrase for the fade carousel.
        var seen = {};
        var items = Array.prototype.slice
            .call(track.querySelectorAll('.ticker-item'))
            .filter(function (el) {
                var key = (el.textContent || '').replace(/\s+/g, ' ').trim();
                if (!key || seen[key]) return false;
                seen[key] = true;
                return true;
            });
        if (items.length < 2) return;

        var mql = window.matchMedia('(max-width: 768px)');
        var timer = null;
        var idx = 0;

        function show(i) {
            for (var n = 0; n < items.length; n++) {
                items[n].classList.toggle('is-active', n === i);
            }
        }

        function enable() {
            if (timer) return;
            ticker.classList.add('ticker-mobile-fade');
            idx = 0;
            show(idx);
            timer = window.setInterval(function () {
                idx = (idx + 1) % items.length;
                show(idx);
            }, 10000);
        }

        function disable() {
            ticker.classList.remove('ticker-mobile-fade');
            if (timer) { window.clearInterval(timer); timer = null; }
            for (var n = 0; n < items.length; n++) {
                items[n].classList.remove('is-active');
            }
        }

        function sync() {
            if (mql.matches) { enable(); } else { disable(); }
        }

        sync();
        if (mql.addEventListener) { mql.addEventListener('change', sync); }
        else if (mql.addListener) { mql.addListener(sync); }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initManifestoFade);
    } else {
        initManifestoFade();
    }
})();