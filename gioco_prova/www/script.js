const GRID_SIZE = 8;
const gridElement = document.getElementById('grid');
const scoreElement = document.getElementById('score');
const fireStreakContainer = document.getElementById('fire-streak-container');
const streakValueElement = document.getElementById('streak-val');
const ohNoPopup = document.getElementById('oh-no-popup');

// Elementi dei Menu e Schermate
const menuScreen = document.getElementById('menu-screen');
const registerScreen = document.getElementById('register-screen');
const verifyScreen = document.getElementById('verify-screen');
const profileScreen = document.getElementById('profile-screen');
const gameContainer = document.getElementById('game-container');
const gameOverScreen = document.getElementById('game-over-screen');

// Pulsanti e Schermata Finale
const btnContinue = document.getElementById('btn-continue');
const btnNewGame = document.getElementById('btn-new-game');
const btnRestart = document.getElementById('btn-restart');
const btnPlayAgain = document.getElementById('btn-play-again');
const btnProfileToggle = document.getElementById('btn-profile-toggle');
const btnProfileClose = document.getElementById('btn-profile-close');
const btnRegisterBack = document.getElementById('btn-register-back');
const btnVerifyBack = document.getElementById('btn-verify-back');
const registerForm = document.getElementById('register-form');
const btnConfirmCode = document.getElementById('btn-confirm-code');
const verificationCodeInput = document.getElementById('verification-code-input');
const emailToast = document.getElementById('email-toast');
const simulatedCodeSpan = document.getElementById('simulated-code');
const finalScoreVal = document.getElementById('final-score-val');
const gameOverBestScore = document.getElementById('game-over-best-score');

// Elementi Personalizzazione
const displayUsername = document.getElementById('display-username');
const displayBio = document.getElementById('display-bio');
const displayUserTag = document.getElementById('display-user-tag');
const displayHighScore = document.getElementById('display-high-score');
const editUsernameInput = document.getElementById('edit-username-input');
const editBioInput = document.getElementById('edit-bio-input');
const usernameViewBlock = document.getElementById('username-view-block');
const usernameEditBlock = document.getElementById('username-edit-block');
const bioViewBlock = document.getElementById('bio-view-block');
const bioEditBlock = document.getElementById('bio-edit-block');
const btnEditUsername = document.getElementById('btn-edit-username');
const btnSaveUsername = document.getElementById('btn-save-username');
const btnEditBio = document.getElementById('btn-edit-bio');
const btnSaveBio = document.getElementById('btn-save-bio');
const headerBestScoreEl = document.getElementById('header-best-score');
const profileAvatarImg = document.getElementById('profile-avatar-img');
const profileAvatarPlaceholder = document.getElementById('profile-avatar-placeholder');
const avatarInput = document.getElementById('avatar-input');
const btnChangeAvatar = document.getElementById('btn-change-avatar');
const btnPause = document.getElementById('btn-pause');
const pauseOverlay = document.getElementById('pause-overlay');
const btnPauseContinue = document.getElementById('btn-pause-continue');
const btnPauseOptions = document.getElementById('btn-pause-options');
const btnPauseHome = document.getElementById('btn-pause-home');

// Variabili di Gioco
let score = 0;
let isPaused = false;
let gridArray = Array(GRID_SIZE).fill(null).map(() => Array(GRID_SIZE).fill(0));
let comboStreak = 0;
let movesSinceLastClear = 0;
let currentPiecesData = [];
let pieceUidCounter = 0; 
let isBlockIdRegistered = localStorage.getItem('block_id_registered') === 'true';
let currentGeneratedCode = "";

// Cache DOM celle griglia per evitare querySelector ripetuti
const cellCache = Array(GRID_SIZE).fill(null).map(() => Array(GRID_SIZE).fill(null));
// Celle con preview attiva (per clear veloce)
const activePreviewCells = new Set();
// Cache isMobile per evitare accessi DOM ripetuti
let _isMobileCached = false;
let _isMobileDirty = true;

const FADE_MS = 420;
let isTransitioning = false;
let isGameOver = false;
let gameOverPending = false;
let gameOverTimer = null;

function isMobileUI() {
    if (_isMobileDirty) {
        _isMobileCached = document.documentElement.classList.contains('is-mobile');
        _isMobileDirty = false;
    }
    return _isMobileCached;
}

function getClearAnimMs() {
    return isMobileUI() ? 150 : 400;
}

function getPlaceAnimMs() {
    return isMobileUI() ? 100 : 280;
}

function getMobileDragLift() {
    return isMobileUI() ? 72 : 0;
}

let headerContainer = null;

const BLOCK_COLOR_CLASSES = [
    'block-orange', 'block-purple', 'block-blue',
    'block-green', 'block-yellow', 'block-red'
];

/** Punti per ogni cella piazzata, in base al colore/tipo */
const BLOCK_POINTS = {
    'block-orange': 10,
    'block-blue': 12,
    'block-green': 11,
    'block-yellow': 14,
    'block-red': 16,
    'block-purple': 15
};

const SHAPES = [
    { matrix: [[1]], class: 'block-orange' }, 
    { matrix: [[1, 1], [1, 1]], class: 'block-orange' }, 
    { matrix: [[1, 1, 1], [1, 1, 1], [1, 1, 1]], class: 'block-purple' }, 
    { matrix: [[1, 1]], class: 'block-blue' }, 
    { matrix: [[1], [1]], class: 'block-blue' }, 
    { matrix: [[1, 1, 1]], class: 'block-green' }, 
    { matrix: [[1], [1], [1]], class: 'block-green' }, 
    { matrix: [[1, 1, 1, 1]], class: 'block-yellow' }, 
    { matrix: [[1], [1], [1], [1]], class: 'block-yellow' }, 
    { matrix: [[1, 1, 1, 1, 1]], class: 'block-red' }, 
    { matrix: [[1], [1], [1], [1], [1]], class: 'block-red' }, 
    { matrix: [[1, 1], [1, 0]], class: 'block-green' },
    { matrix: [[1, 1], [0, 1]], class: 'block-green' },
    { matrix: [[1, 0], [1, 1]], class: 'block-green' },
    { matrix: [[0, 1], [1, 1]], class: 'block-green' },
    { matrix: [[1, 0], [1, 0], [1, 1]], class: 'block-blue' },
    { matrix: [[0, 1], [0, 1], [1, 1]], class: 'block-blue' },
    { matrix: [[1, 1, 1], [1, 0, 0]], class: 'block-blue' },
    { matrix: [[1, 1, 1], [0, 0, 1]], class: 'block-blue' },
    { matrix: [[1, 0, 0], [1, 0, 0], [1, 1, 1]], class: 'block-purple' },
    { matrix: [[0, 0, 1], [0, 0, 1], [1, 1, 1]], class: 'block-purple' },
    { matrix: [[1, 1, 1], [1, 0, 0], [1, 0, 0]], class: 'block-purple' },
    { matrix: [[1, 1, 1], [0, 0, 1], [0, 0, 1]], class: 'block-purple' },
    { matrix: [[1, 1, 0], [0, 1, 1]], class: 'block-yellow' },
    { matrix: [[0, 1, 1], [1, 1, 0]], class: 'block-yellow' },
    { matrix: [[1, 0], [1, 1], [0, 1]], class: 'block-yellow' },
    { matrix: [[0, 1], [1, 1], [1, 0]], class: 'block-yellow' },
    { matrix: [[1, 1, 1], [0, 1, 0]], class: 'block-red' },
    { matrix: [[0, 1, 0], [1, 1, 1]], class: 'block-red' },
    { matrix: [[1, 0], [1, 1], [1, 0]], class: 'block-red' },
    { matrix: [[0, 1], [1, 1], [0, 1]], class: 'block-red' }
];

// --- UI: transizioni e home ---
const MENU_PANELS = [menuScreen, profileScreen, registerScreen, verifyScreen, gameOverScreen];

function delay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

function isPanelVisible(el) {
    return el && getComputedStyle(el).display !== 'none';
}

function hidePanelInstant(el) {
    if (!el) return;
    el.style.display = 'none';
    el.classList.remove('screen-visible', 'view-visible', 'is-fading-in', 'is-fading-out');
    el.classList.add('screen-hidden', 'view-hidden');
}

function hideAllPanelsExcept(keepEl) {
    [...MENU_PANELS, gameContainer].forEach((panel) => {
        if (panel && panel !== keepEl) hidePanelInstant(panel);
    });
}

async function fadeOut(el) {
    if (!el || !isPanelVisible(el)) return;
    el.classList.remove('screen-visible', 'view-visible');
    el.classList.add('is-fading-out');
    await delay(FADE_MS);
    hidePanelInstant(el);
}

async function fadeIn(el, display = 'flex') {
    if (!el) return;
    el.style.display = display;
    el.classList.remove('screen-hidden', 'view-hidden', 'is-fading-out', 'screen-visible', 'view-visible');
    el.classList.add('is-fading-in');
    el.offsetHeight;
    el.classList.remove('is-fading-in');
    el.classList.add('screen-visible', 'view-visible');
    await delay(FADE_MS);
}

async function crossFade(hideEl, showEl, showDisplay = 'flex', force = false) {
    if (!showEl) {
        if (hideEl) await fadeOut(hideEl);
        return true;
    }
    if (!force && isTransitioning) return false;
    isTransitioning = true;
    try {
        if (hideEl && hideEl !== showEl) await fadeOut(hideEl);
        hideAllPanelsExcept(showEl);
        await fadeIn(showEl, showDisplay);
        return true;
    } finally {
        isTransitioning = false;
    }
}

function hasValidSavedGame() {
    try {
        const raw = localStorage.getItem('block_blast_save');
        if (!raw) return false;
        const saved = JSON.parse(raw);
        return Boolean(
            saved &&
            Array.isArray(saved.gridArray) &&
            saved.gridArray.length === GRID_SIZE &&
            Array.isArray(saved.gridArray[0])
        );
    } catch {
        return false;
    }
}

async function openGameView(fromPanel) {
    if (fromPanel && isPanelVisible(fromPanel)) {
        await crossFade(fromPanel, gameContainer, 'flex');
    } else {
        hideAllPanelsExcept(gameContainer);
        await fadeIn(gameContainer, 'flex');
    }
}

function applyDeviceClasses() {
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    const narrow = window.innerWidth <= 520;
    const mobile = coarse || narrow;
    document.documentElement.classList.toggle('is-mobile', mobile);
    document.documentElement.classList.toggle('reduce-effects', mobile || window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    _isMobileDirty = true;
}

function initFloatingBlocks() {
    const container = document.getElementById('menu-float-blocks');
    if (!container) return;

    const colors = ['block-orange', 'block-blue', 'block-green', 'block-yellow', 'block-red', 'block-purple'];
    const sizes = [12, 16, 20, 24, 28, 34];
    const count = isMobileUI() ? 4 : 20;

    const frag = document.createDocumentFragment();
    for (let i = 0; i < count; i++) {
        const block = document.createElement('div');
        const size = sizes[Math.floor(Math.random() * sizes.length)];
        const duration = 14 + Math.random() * 16;
        const dly = -Math.random() * duration;

        block.className = `float-block ${colors[i % colors.length]}`;
        block.style.cssText = `width:${size}px;height:${size}px;left:${Math.random() * 100}%;animation-duration:${duration}s;animation-delay:${dly}s`;
        frag.appendChild(block);
    }
    container.appendChild(frag);
}

function showFireStreak(value, bump = false) {
    if (!fireStreakContainer) return;
    if (!headerContainer) headerContainer = document.querySelector('.header-container');
    streakValueElement.textContent = value;
    fireStreakContainer.style.display = 'flex';
    fireStreakContainer.classList.remove('extinguish');
    fireStreakContainer.classList.add('is-visible');
    if (headerContainer) headerContainer.classList.add('streak-active');

    if (bump && !isMobileUI()) {
        fireStreakContainer.classList.remove('streak-pop');
        if (streakValueElement.parentElement) {
            streakValueElement.parentElement.classList.remove('streak-num-bump');
        }
        if (headerContainer) {
            headerContainer.classList.remove('header-streak-bump');
            void headerContainer.offsetWidth;
            headerContainer.classList.add('header-streak-bump');
        }
        void fireStreakContainer.offsetWidth;
        fireStreakContainer.classList.add('streak-pop');
        if (streakValueElement.parentElement) {
            streakValueElement.parentElement.classList.add('streak-num-bump');
        }
    }
}

function hideFireStreak() {
    if (!fireStreakContainer) return;
    fireStreakContainer.classList.remove('is-visible', 'streak-pop', 'extinguish');
    if (headerContainer) {
        headerContainer.classList.remove('streak-active', 'header-streak-bump');
    }
    setTimeout(() => {
        if (!fireStreakContainer.classList.contains('is-visible')) {
            fireStreakContainer.style.display = 'none';
        }
    }, 420);
}

function openPauseMenu() {
    if (!isPanelVisible(gameContainer) || isPaused) return;
    isPaused = true;
    saveGameState();
    if (pauseOverlay) {
        pauseOverlay.style.display = 'flex';
        pauseOverlay.classList.add('is-open');
        pauseOverlay.setAttribute('aria-hidden', 'false');
    }
}

function closePauseMenu() {
    isPaused = false;
    if (pauseOverlay) {
        pauseOverlay.style.display = 'none';
        pauseOverlay.classList.remove('is-open');
        pauseOverlay.setAttribute('aria-hidden', 'true');
    }
}

function initMobileSupport() {
    applyDeviceClasses();

    document.addEventListener('contextmenu', (e) => {
        if (e.target.closest('#game-container, #pieces-container, #grid')) e.preventDefault();
    }, { passive: false });

    let resizeTimer = null;
    window.addEventListener('resize', () => {
        applyDeviceClasses();
        _cellSizeDirty = true;
        _gridRectDirty = true;
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
            if (isPanelVisible(gameContainer)) syncTrayBlockSizes();
        }, 200);
    }, { passive: true });

    window.addEventListener('orientationchange', () => {
        applyDeviceClasses();
        _cellSizeDirty = true;
        _gridRectDirty = true;
        setTimeout(syncTrayBlockSizes, 300);
    }, { passive: true });
}

function syncTrayBlockSizes() {
    const slot = document.querySelector('.piece-slot');
    if (!slot) return;
    const rect = slot.getBoundingClientRect();
    const maxDim = 5;
    const gap = 2;
    const sizeW = Math.floor((rect.width - gap * (maxDim - 1)) / maxDim);
    const sizeH = Math.floor((rect.height - gap * (maxDim - 1)) / maxDim);
    const mobile = isMobileUI();
    const maxCap = mobile ? 26 : 20;
    const minSize = mobile ? 15 : 12;
    const size = Math.max(minSize, Math.min(sizeW, sizeH, maxCap));
    document.documentElement.style.setProperty('--tray-block-size', `${size}px`);
}

let _cachedCellSize = 0;
let _cellSizeDirty = true;

function getGridCellSize() {
    if (!_cellSizeDirty && _cachedCellSize > 0) return _cachedCellSize;
    const cell = cellCache[0][0] || document.querySelector('#grid .cell');
    if (!cell) return 36;
    _cachedCellSize = Math.round(cell.getBoundingClientRect().width) || 36;
    _cellSizeDirty = false;
    return _cachedCellSize;
}

function applyPieceGridSize(piece, shape) {
    const cellPx = getGridCellSize();
    const maxCols = Math.max(...shape.matrix.map((r) => r.length));
    piece.style.gridTemplateColumns = `repeat(${maxCols}, ${cellPx}px)`;
    piece.style.gridTemplateRows = `repeat(${shape.matrix.length}, ${cellPx}px)`;
    piece.style.gap = '0';
    piece.classList.add('piece-drag-grid-size');
}

function restorePieceTraySize(piece, shape) {
    const blockSize = getComputedStyle(document.documentElement).getPropertyValue('--tray-block-size').trim() || '18px';
    const maxCols = Math.max(...shape.matrix.map((r) => r.length));
    piece.style.gridTemplateColumns = `repeat(${maxCols}, ${blockSize})`;
    piece.style.gridTemplateRows = `repeat(${shape.matrix.length}, ${blockSize})`;
    piece.style.gap = '2px';
    piece.classList.remove('piece-drag-grid-size');
}

function mountDragPiece(piece) {
    piece._dragParent = piece.parentNode;
    piece._dragNextSibling = piece.nextSibling;
    document.body.appendChild(piece);
}

function unmountDragPiece(piece) {
    const parent = piece._dragParent;
    if (!parent) return;
    if (piece._dragNextSibling && piece._dragNextSibling.parentNode === parent) {
        parent.insertBefore(piece, piece._dragNextSibling);
    } else {
        parent.appendChild(piece);
    }
    piece._dragParent = null;
    piece._dragNextSibling = null;
}

function hapticTap() {
    if (navigator.vibrate) navigator.vibrate(8);
}

function hapticClear() {
    if (navigator.vibrate) navigator.vibrate([12, 40, 18]);
}

function buildPieceElement(shape) {
    const piece = document.createElement('div');
    piece.classList.add('draggable-piece');
    piece.style.display = 'grid';
    piece.style.touchAction = 'none';

    const blockSize = getComputedStyle(document.documentElement).getPropertyValue('--tray-block-size').trim() || '18px';
    const maxCols = Math.max(...shape.matrix.map((r) => r.length));
    piece.style.gridTemplateColumns = `repeat(${maxCols}, ${blockSize})`;
    piece.style.gridTemplateRows = `repeat(${shape.matrix.length}, ${blockSize})`;
    piece.style.gap = '2px';

    shape.matrix.forEach((row) => {
        row.forEach((val) => {
            const b = document.createElement('div');
            b.className = val === 1 ? `mini-block ${shape.class}` : 'mini-block-empty';
            piece.appendChild(b);
        });
    });

    setupDragAndDrop(piece, shape);
    return piece;
}

let _gridRect = null;
let _gridRectDirty = true;

function updateGridRect() {
    if (_gridRectDirty && gridElement) {
        _gridRect = gridElement.getBoundingClientRect();
        _gridRectDirty = false;
    }
}

function getPlacementAnchorFast(clientX, clientY, offsetX, offsetY) {
    updateGridRect();
    if (!_gridRect) return null;
    const anchorX = clientX - offsetX;
    const anchorY = clientY - offsetY;
    const cellSize = getGridCellSize();
    const gap = isMobileUI() ? 4 : 5;
    const padding = isMobileUI() ? 8 : 10;
    const localX = anchorX - _gridRect.left - padding;
    const localY = anchorY - _gridRect.top - padding;
    const step = cellSize + gap;
    const col = Math.round(localX / step);
    const row = Math.round(localY / step);
    if (row >= 0 && row < GRID_SIZE && col >= 0 && col < GRID_SIZE) {
        return { row, col };
    }
    return null;
}

function getPlacementAnchor(clientX, clientY, offsetX, offsetY) {
    const fast = getPlacementAnchorFast(clientX, clientY, offsetX, offsetY);
    if (fast) return fast;
    const anchorX = clientX - offsetX;
    const anchorY = clientY - offsetY;
    const elements = document.elementsFromPoint(anchorX, anchorY);
    for (const el of elements) {
        if (el.classList && el.classList.contains('cell')) {
            return {
                row: parseInt(el.dataset.row, 10),
                col: parseInt(el.dataset.col, 10)
            };
        }
    }
    return null;
}

// --- INIZIALIZZAZIONE ---
window.addEventListener('DOMContentLoaded', () => {
    headerContainer = document.querySelector('.header-container');
    applyDeviceClasses();
    initGlobalProfileDatabase();
    checkSavedGamePresence();
    loadProfileData();
    initFloatingBlocks();
    initMobileSupport();

    if (btnNewGame) btnNewGame.addEventListener('click', () => { startNewGame(); });
    if (btnContinue) btnContinue.addEventListener('click', () => { continueSavedGame(); });
    if (btnRestart) btnRestart.addEventListener('click', () => showMainMenu());
    if (btnPlayAgain) btnPlayAgain.addEventListener('click', () => startNewGame());

    btnProfileToggle.addEventListener('click', () => {
        crossFade(menuScreen, profileScreen);
    });

    btnProfileClose.addEventListener('click', () => {
        closeAllFieldEdits();
        crossFade(profileScreen, menuScreen);
    });

    btnRegisterBack.addEventListener('click', () => {
        crossFade(registerScreen, menuScreen);
    });

    btnVerifyBack.addEventListener('click', () => {
        crossFade(verifyScreen, registerScreen);
    });

    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        currentGeneratedCode = Math.floor(1000 + Math.random() * 9000).toString();
        simulatedCodeSpan.innerText = currentGeneratedCode;
        emailToast.style.display = 'block';
        await crossFade(registerScreen, verifyScreen);
    });

    btnConfirmCode.addEventListener('click', async () => {
        const inputVal = verificationCodeInput.value.trim();
        if (inputVal === currentGeneratedCode) {
            isBlockIdRegistered = true;
            localStorage.setItem('block_id_registered', 'true');
            emailToast.style.display = 'none';
            verificationCodeInput.value = '';
            loadProfileData();
            await crossFade(verifyScreen, profileScreen);
        } else {
            alert("Codice Block ID errato!");
        }
    });

    btnEditUsername.addEventListener('click', () => {
        editUsernameInput.value = displayUsername.innerText;
        usernameViewBlock.style.display = 'none';
        usernameEditBlock.style.display = 'flex';
    });

    btnSaveUsername.addEventListener('click', () => {
        const newName = editUsernameInput.value.trim();
        let currentProfile = JSON.parse(localStorage.getItem('block_blast_main_profile') || '{}');
        currentProfile.username = newName;
        localStorage.setItem('block_blast_main_profile', JSON.stringify(currentProfile));
        displayUsername.innerText = newName || 'Giocatore';
        applyAvatarToUI(currentProfile.avatarData);
        usernameEditBlock.style.display = 'none';
        usernameViewBlock.style.display = 'flex';
    });

    if (btnChangeAvatar && avatarInput) {
        btnChangeAvatar.addEventListener('click', () => avatarInput.click());
        avatarInput.addEventListener('change', () => {
            const file = avatarInput.files && avatarInput.files[0];
            if (file) handleAvatarFile(file);
            avatarInput.value = '';
        });
    }

    if (btnPause) btnPause.addEventListener('click', () => openPauseMenu());
    if (btnPauseContinue) btnPauseContinue.addEventListener('click', () => closePauseMenu());
    if (btnPauseOptions) {
        btnPauseOptions.addEventListener('click', () => {
            /* Opzioni: da implementare */
        });
    }
    if (btnPauseHome) {
        btnPauseHome.addEventListener('click', async () => {
            closePauseMenu();
            saveGameState();
            await showMainMenu();
        });
    }

    btnEditBio.addEventListener('click', () => {
        editBioInput.value = displayBio.innerText;
        bioViewBlock.style.display = 'none';
        bioEditBlock.style.display = 'flex';
    });

    btnSaveBio.addEventListener('click', () => {
        const newBio = editBioInput.value.trim();
        let currentProfile = JSON.parse(localStorage.getItem('block_blast_main_profile') || '{}');
        currentProfile.bio = newBio;
        localStorage.setItem('block_blast_main_profile', JSON.stringify(currentProfile));
        displayBio.innerText = newBio;
        bioEditBlock.style.display = 'none';
        bioViewBlock.style.display = 'block';
    });

    const btnCopyTag = document.getElementById('btn-copy-tag');
    if (btnCopyTag) {
        btnCopyTag.addEventListener('click', () => {
            const tagText = displayUserTag.innerText;
            if (!tagText) return;
            const done = () => {
                const originalText = btnCopyTag.innerText;
                btnCopyTag.innerText = 'Copiato!';
                setTimeout(() => { btnCopyTag.innerText = originalText; }, 1500);
            };
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(tagText).then(done).catch(() => {});
            }
        });
    }
});

// --- FUNZIONI DI GIOCO ---

async function startNewGame() {
    closePauseMenu();
    isGameOver = false;
    gameOverPending = false;
    if (gameOverTimer) {
        clearTimeout(gameOverTimer);
        gameOverTimer = null;
    }
    gameOverScreen.classList.remove('game-over-active');
    localStorage.removeItem('block_blast_save');
    checkSavedGamePresence();

    score = 0;
    comboStreak = 0;
    movesSinceLastClear = 0;
    pieceUidCounter = 0;
    gridArray = Array(GRID_SIZE).fill(null).map(() => Array(GRID_SIZE).fill(0));

    scoreElement.textContent = score;
    updateHeaderBestScore();
    hideFireStreak();
    _gridWrapperEl = null;

    const fromPanel = [gameOverScreen, menuScreen, profileScreen, gameContainer].find(isPanelVisible) || menuScreen;
    await openGameView(fromPanel);

    createGrid();
    syncTrayBlockSizes();
    generateNewPieces();
    saveGameState();
}

function cancelGameOverPending() {
    gameOverPending = false;
    if (gameOverTimer) {
        clearTimeout(gameOverTimer);
        gameOverTimer = null;
    }
}

function checkGameOver() {
    if (isGameOver || isTransitioning) return;
    if (!currentPiecesData || currentPiecesData.length === 0) return;

    let anyPieceFits = false;
    for (let pData of currentPiecesData) {
        const matrix = pData.shape.matrix;
        for (let r = 0; r < GRID_SIZE; r++) {
            for (let c = 0; c < GRID_SIZE; c++) {
                if (canPlace(matrix, r, c)) {
                    anyPieceFits = true;
                    break;
                }
            }
            if (anyPieceFits) break;
        }
        if (anyPieceFits) break;
    }

    if (anyPieceFits) {
        cancelGameOverPending();
        return;
    }

    gameOverPending = true;
    if (gameOverTimer) clearTimeout(gameOverTimer);
    gameOverTimer = setTimeout(() => {
        gameOverTimer = null;
        triggerGameOver();
    }, 800);
}

function canPlace(matrix, row, col) {
    for (let r = 0; r < matrix.length; r++) {
        for (let c = 0; c < matrix[r].length; c++) {
            if (matrix[r][c]) {
                const tr = row + r, tc = col + c;
                if (tr < 0 || tc < 0 || tr >= GRID_SIZE || tc >= GRID_SIZE || gridArray[tr][tc]) return false;
            }
        }
    }
    return true;
}

function getGridCellFromPoint(clientX, clientY) {
    updateGridRect();
    if (!_gridRect) return null;
    const cellSize = getGridCellSize();
    const gap = isMobileUI() ? 4 : 5;
    const padding = isMobileUI() ? 8 : 10;
    const localX = clientX - _gridRect.left - padding;
    const localY = clientY - _gridRect.top - padding;
    const step = cellSize + gap;
    const col = Math.round(localX / step);
    const row = Math.round(localY / step);
    if (row >= 0 && row < GRID_SIZE && col >= 0 && col < GRID_SIZE) {
        return getCachedCell(row, col);
    }
    return null;
}

function calcPlacementScore(shape) {
    let total = 0;
    const pts = BLOCK_POINTS[shape.class] || 10;
    const matrix = shape.matrix;
    for (let r = 0; r < matrix.length; r++) {
        for (let c = 0; c < matrix[r].length; c++) {
            if (matrix[r][c]) total += pts;
        }
    }
    return total;
}

function calcLineClearScore(lineCount, streak) {
    if (lineCount <= 0) return 0;
    const basePerLine = 70;
    let mult = 1 + (streak - 1) * 0.4;
    if (streak >= 4) mult += (streak - 3) * 0.2;
    mult = Math.min(mult, 5);
    const multiLineBonus = lineCount >= 2
        ? Math.round((lineCount - 1) * 45 * Math.sqrt(streak))
        : 0;
    return Math.round(lineCount * basePerLine * mult) + multiLineBonus;
}

function addScore(points) {
    if (points <= 0) return;
    score += points;
    scoreElement.textContent = score;
    if (!isMobileUI()) {
        scoreElement.classList.remove('score-bump');
        void scoreElement.offsetWidth;
        scoreElement.classList.add('score-bump');
    }
    checkHighScoreRealtime();
}

function getPlacementCenterScreen(row, col, matrix) {
    let minR = row, maxR = row, minC = col, maxC = col;
    for (let r = 0; r < matrix.length; r++) {
        for (let c = 0; c < matrix[r].length; c++) {
            if (!matrix[r][c]) continue;
            const tr = row + r, tc = col + c;
            if (tr < minR) minR = tr;
            if (tr > maxR) maxR = tr;
            if (tc < minC) minC = tc;
            if (tc > maxC) maxC = tc;
        }
    }
    const cR = Math.floor((minR + maxR) / 2);
    const cC = Math.floor((minC + maxC) / 2);
    const cell = getCachedCell(cR, cC);
    if (!cell) return null;
    const rect = cell.getBoundingClientRect();
    return {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2
    };
}

let _gridWrapperEl = null;
function getGridWrapper() {
    if (!_gridWrapperEl) _gridWrapperEl = document.querySelector('.grid-wrapper');
    return _gridWrapperEl;
}

function showScorePopup(clientX, clientY, points, variant = 'place') {
    if (isMobileUI()) return;
    const wrap = getGridWrapper();
    if (!wrap || points <= 0) return;
    const wrapRect = wrap.getBoundingClientRect();
    const el = document.createElement('div');
    el.className = `score-popup score-popup--${variant}`;
    el.textContent = `+${points}`;
    el.style.left = `${clientX - wrapRect.left}px`;
    el.style.top = `${clientY - wrapRect.top}px`;
    wrap.appendChild(el);
    requestAnimationFrame(() => el.classList.add('score-popup--visible'));
    setTimeout(() => {
        el.classList.add('score-popup--out');
        setTimeout(() => el.remove(), 450);
    }, 1300);
}

function showLineClearPopup(points, streak, lineCount) {
    if (isMobileUI()) return;
    const wrap = getGridWrapper();
    if (!gridElement || !wrap) return;
    const gridRect = gridElement.getBoundingClientRect();
    const x = gridRect.left + gridRect.width / 2;
    const y = gridRect.top + gridRect.height / 2 - 10;
    const el = document.createElement('div');
    el.className = `score-popup score-popup--line${lineCount > 1 ? ' score-popup--combo' : ''}`;
    el.innerHTML = lineCount > 1 && streak > 1
        ? `+${points}<span class="score-popup-sub">×${streak} streak</span>`
        : `+${points}`;
    const wrapRect = wrap.getBoundingClientRect();
    el.style.left = `${x - wrapRect.left}px`;
    el.style.top = `${y - wrapRect.top}px`;
    wrap.appendChild(el);
    requestAnimationFrame(() => el.classList.add('score-popup--visible'));
    setTimeout(() => {
        el.classList.add('score-popup--out');
        setTimeout(() => el.remove(), 450);
    }, 1200);
}

function triggerStreakShake() {
    if (!gameContainer || isMobileUI()) return;
    gameContainer.classList.remove('streak-shake-screen');
    void gameContainer.offsetWidth;
    gameContainer.classList.add('streak-shake-screen');
    setTimeout(() => gameContainer.classList.remove('streak-shake-screen'), 600);
}

function getCachedCell(r, c) {
    return cellCache[r][c];
}

function placePiece(shape, row, col) {
    const placeMs = getPlaceAnimMs();
    for (let r = 0; r < shape.matrix.length; r++) {
        for (let c = 0; c < shape.matrix[r].length; c++) {
            if (shape.matrix[r][c]) {
                const tr = row + r;
                const tc = col + c;
                gridArray[tr][tc] = shape.class;
                const cell = getCachedCell(tr, tc);
                if (!cell) continue;
                cell.className = `cell ${shape.class} placed just-placed`;
                setTimeout(() => cell.classList.remove('just-placed'), placeMs);
            }
        }
    }
}

function updateGridPreview(matrix, row, col, valid, blockClass) {
    for (let r = 0; r < matrix.length; r++) {
        for (let c = 0; c < matrix[r].length; c++) {
            if (!matrix[r][c]) continue;
            const tr = row + r;
            const tc = col + c;
            if (tr < 0 || tr >= GRID_SIZE || tc < 0 || tc >= GRID_SIZE) continue;
            const cell = getCachedCell(tr, tc);
            if (!cell || cell.classList.contains('placed')) continue;

            const ok = valid && !gridArray[tr][tc];
            cell.classList.add('preview-hint');
            if (ok) {
                cell.classList.add('preview-fill', blockClass);
            } else {
                cell.classList.add('preview-bad');
            }
            activePreviewCells.add(cell);
        }
    }
}

function clearGridPreview() {
    activePreviewCells.forEach((cell) => {
        cell.classList.remove('preview-hint', 'preview-bad', 'preview-fill');
        for (let i = 0; i < BLOCK_COLOR_CLASSES.length; i++) {
            cell.classList.remove(BLOCK_COLOR_CLASSES[i]);
        }
    });
    activePreviewCells.clear();
}

function refreshGridPreview(clientX, clientY, offsetX, offsetY, shape) {
    clearGridPreview();
    const anchor = getPlacementAnchor(clientX, clientY, offsetX, offsetY);
    if (!anchor) return;
    const valid = canPlace(shape.matrix, anchor.row, anchor.col);
    updateGridPreview(shape.matrix, anchor.row, anchor.col, valid, shape.class);
}

function movePieceWithPointer(piece, clientX, clientY, grabRatioX, grabRatioY) {
    const rect = piece.getBoundingClientRect();
    const offsetX = grabRatioX * rect.width;
    const offsetY = grabRatioY * rect.height;
    const lift = getMobileDragLift();
    const x = clientX - offsetX;
    const y = clientY - offsetY - lift;
    piece.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    piece.style.left = '0';
    piece.style.top = '0';
    return { offsetX, offsetY };
}

function setupDragAndDrop(piece, shape) {
    let grabRatioX = 0.5;
    let grabRatioY = 0.5;
    let dragOffsetX = 0;
    let dragOffsetY = 0;
    let activePointerId = null;
    let previewFrame = null;

    function schedulePreview(clientX, clientY, offsetX, offsetY) {
        if (previewFrame !== null) return;
        previewFrame = requestAnimationFrame(() => {
            previewFrame = null;
            const lift = getMobileDragLift();
            refreshGridPreview(clientX, clientY - lift, offsetX, offsetY, shape);
        });
    }

    piece.addEventListener('pointerdown', (e) => {
        if (activePointerId !== null || isPaused || isGameOver) return;
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        e.preventDefault();
        activePointerId = e.pointerId;
        piece.setPointerCapture(e.pointerId);

        _gridRectDirty = true;

        const startRect = piece.getBoundingClientRect();
        grabRatioX = (e.clientX - startRect.left) / startRect.width;
        grabRatioY = (e.clientY - startRect.top) / startRect.height;

        if (e.pointerType === 'touch') {
            grabRatioY = Math.max(0.65, Math.min(0.92, grabRatioY + 0.2));
            piece.classList.add('touch-drag');
        }

        mountDragPiece(piece);
        applyPieceGridSize(piece, shape);

        piece.classList.add('dragging', 'piece-on-cursor');
        piece.style.cssText = 'position:fixed;margin:0;max-width:none;max-height:none;z-index:10000;pointer-events:none;will-change:transform;';

        const pos = movePieceWithPointer(piece, e.clientX, e.clientY, grabRatioX, grabRatioY);
        dragOffsetX = pos.offsetX;
        dragOffsetY = pos.offsetY;

        document.body.classList.add('is-dragging-piece');
        schedulePreview(e.clientX, e.clientY, dragOffsetX, dragOffsetY);
        hapticTap();

        document.addEventListener('pointermove', onPointerMove);
        document.addEventListener('pointerup', onPointerUp);
        document.addEventListener('pointercancel', onPointerUp);
    });

    function onPointerMove(e) {
        if (e.pointerId !== activePointerId) return;
        e.preventDefault();
        const pos = movePieceWithPointer(piece, e.clientX, e.clientY, grabRatioX, grabRatioY);
        dragOffsetX = pos.offsetX;
        dragOffsetY = pos.offsetY;
        schedulePreview(e.clientX, e.clientY, dragOffsetX, dragOffsetY);
    }

    async function onPointerUp(e) {
        if (e.pointerId !== activePointerId) return;

        document.removeEventListener('pointermove', onPointerMove);
        document.removeEventListener('pointerup', onPointerUp);
        document.removeEventListener('pointercancel', onPointerUp);
        document.body.classList.remove('is-dragging-piece');
        if (previewFrame !== null) {
            cancelAnimationFrame(previewFrame);
            previewFrame = null;
        }
        clearGridPreview();

        const lift = getMobileDragLift();
        const anchor = getPlacementAnchor(e.clientX, e.clientY - lift, dragOffsetX, dragOffsetY);
        let placed = false;

        if (anchor && canPlace(shape.matrix, anchor.row, anchor.col)) {
            cancelGameOverPending();
            const { row, col } = anchor;
            hapticTap();
            placePiece(shape, row, col);

            const placeScore = calcPlacementScore(shape);
            const center = getPlacementCenterScreen(row, col, shape.matrix);
            if (center) showScorePopup(center.x, center.y, placeScore, 'place');
            addScore(placeScore);

            const pUid = String(piece.dataset.pieceUid).trim();

            currentPiecesData = currentPiecesData.filter((p) => String(p.uid).trim() !== pUid);
            piece.classList.remove('dragging', 'piece-on-cursor');
            piece.remove();

            await checkLines();

            if (currentPiecesData.length === 0) {
                generateNewPieces();
            } else {
                recreateSavedPieces();
                checkGameOver();
            }
            saveGameState();
            placed = true;
            try { piece.releasePointerCapture(e.pointerId); } catch (_) {}
        }

        activePointerId = null;

        if (!placed) {
            piece.classList.remove('dragging', 'piece-on-cursor', 'touch-drag');
            piece.style.willChange = '';
            restorePieceTraySize(piece, shape);
            unmountDragPiece(piece);
            try { piece.releasePointerCapture(e.pointerId); } catch (_) {}
            piece.style.position = 'absolute';
            piece.style.left = 'auto';
            piece.style.top = 'auto';
            piece.style.zIndex = '10';
            piece.style.pointerEvents = 'auto';
            piece.style.transform = '';
        }
    }
}

function getLineCells(index, type) {
    const cells = [];
    for (let i = 0; i < GRID_SIZE; i++) {
        const r = type === 'row' ? index : i;
        const c = type === 'row' ? i : index;
        cells.push({ r, c });
    }
    return cells;
}

async function animateAndClearLines(rows, cols) {
    const cellsToClear = [];
    const seen = new Set();
    for (let i = 0; i < rows.length; i++) {
        for (let c = 0; c < GRID_SIZE; c++) {
            const key = rows[i] * GRID_SIZE + c;
            if (!seen.has(key)) { seen.add(key); cellsToClear.push({ r: rows[i], c }); }
        }
    }
    for (let i = 0; i < cols.length; i++) {
        for (let r = 0; r < GRID_SIZE; r++) {
            const key = r * GRID_SIZE + cols[i];
            if (!seen.has(key)) { seen.add(key); cellsToClear.push({ r, c: cols[i] }); }
        }
    }

    const gridWrap = getGridWrapper();
    if (gridWrap && !isMobileUI()) gridWrap.classList.add('grid-burst');

    for (let i = 0; i < cellsToClear.length; i++) {
        const cell = getCachedCell(cellsToClear[i].r, cellsToClear[i].c);
        if (!cell) continue;
        cell.classList.remove('placed');
        cell.classList.add('clearing');
    }

    hapticClear();
    await delay(getClearAnimMs());

    for (let i = 0; i < cellsToClear.length; i++) {
        const { r, c } = cellsToClear[i];
        gridArray[r][c] = 0;
        const cell = getCachedCell(r, c);
        if (cell) cell.className = 'cell';
    }

    if (gridWrap && !isMobileUI()) gridWrap.classList.remove('grid-burst');
}

// Funzioni di Supporto (Linee, Salvataggio, UI)
async function checkLines() {
    const rows = [];
    const cols = [];
    for (let i = 0; i < GRID_SIZE; i++) {
        if (gridArray[i].every((v) => v)) rows.push(i);
        if (gridArray.map((r) => r[i]).every((v) => v)) cols.push(i);
    }
    const lineCount = rows.length + cols.length;
    if (lineCount > 0) {
        comboStreak++;
        movesSinceLastClear = 0;
        showFireStreak(comboStreak, true);
        triggerStreakShake();

        const clearScore = calcLineClearScore(lineCount, comboStreak);
        addScore(clearScore);
        showLineClearPopup(clearScore, comboStreak, lineCount);

        await animateAndClearLines(rows, cols);
    } else if (comboStreak > 0) {
        movesSinceLastClear++;
        if (movesSinceLastClear >= 4) triggerStreakLoss();
    }
}

function triggerStreakLoss() {
    comboStreak = 0;
    fireStreakContainer.classList.add('extinguish');
    ohNoPopup.style.display = 'block';
    ohNoPopup.classList.remove('oh-no-pop');
    void ohNoPopup.offsetWidth;
    ohNoPopup.classList.add('oh-no-pop');

    setTimeout(() => {
        hideFireStreak();
        ohNoPopup.style.display = 'none';
        ohNoPopup.classList.remove('oh-no-pop');
    }, 2000);
}

function generateNewPieces() {
    currentPiecesData = [];
    for (let i = 0; i < 3; i++) {
        const shape = SHAPES[Math.floor(Math.random() * SHAPES.length)];
        pieceUidCounter++;
        currentPiecesData.push({ shape, id: i, uid: pieceUidCounter });
    }
    recreateSavedPieces();
    checkGameOver();
}

function recreateSavedPieces() {
    for (let i = 0; i < 3; i++) {
        const slot = document.getElementById(`slot-${i}`);
        if(slot) slot.innerHTML = '';
    }

    currentPiecesData.forEach((pData, slotIndex) => {
        pData.id = slotIndex;
        const slot = document.getElementById(`slot-${slotIndex}`);
        if (!slot) return;

        const shape = pData.shape;
        if (!shape || !shape.matrix) return;

        const piece = buildPieceElement(shape);
        piece.dataset.pieceUid = String(pData.uid);
        piece.classList.add('piece-spawn');
        piece.style.animationDelay = `${slotIndex * 0.07}s`;
        slot.appendChild(piece);
    });
    requestAnimationFrame(syncTrayBlockSizes);
}

function initGlobalProfileDatabase() {
    if (!localStorage.getItem('block_blast_main_profile')) {
        localStorage.setItem('block_blast_main_profile', JSON.stringify({
            username: "", bio: "", tag: generateRandomTag(), highScore: 0, avatarData: ""
        }));
    }
}

let _lastSavedHighScore = 0;
function updateHeaderBestScore() {
    const p = JSON.parse(localStorage.getItem('block_blast_main_profile') || '{}');
    const best = p.highScore || 0;
    _lastSavedHighScore = best;
    if (headerBestScoreEl) headerBestScoreEl.textContent = best;
    if (displayHighScore) displayHighScore.textContent = best;
}

function applyAvatarToUI(avatarData) {
    if (!profileAvatarImg || !profileAvatarPlaceholder) return;
    if (avatarData) {
        profileAvatarImg.src = avatarData;
        profileAvatarImg.style.display = 'block';
        profileAvatarPlaceholder.style.display = 'none';
    } else {
        profileAvatarImg.style.display = 'none';
        profileAvatarImg.removeAttribute('src');
        profileAvatarPlaceholder.style.display = 'flex';
        const name = (displayUsername && displayUsername.innerText) || '?';
        profileAvatarPlaceholder.innerText = name.charAt(0).toUpperCase() || '?';
    }
}

function handleAvatarFile(file) {
    if (!file.type.startsWith('image/')) {
        alert('Seleziona un file immagine (JPG, PNG...).');
        return;
    }
    if (file.size > 4 * 1024 * 1024) {
        alert('Immagine troppo grande. Usa un file sotto i 4 MB.');
        return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
            const canvas = document.createElement('canvas');
            const max = 128;
            let w = img.width;
            let h = img.height;
            if (w > h) {
                h = Math.round((h / w) * max);
                w = max;
            } else {
                w = Math.round((w / h) * max);
                h = max;
            }
            canvas.width = w;
            canvas.height = h;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, w, h);
            const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
            const currentProfile = JSON.parse(localStorage.getItem('block_blast_main_profile') || '{}');
            currentProfile.avatarData = dataUrl;
            localStorage.setItem('block_blast_main_profile', JSON.stringify(currentProfile));
            applyAvatarToUI(dataUrl);
        };
        img.src = e.target.result;
    };
    reader.readAsDataURL(file);
}

function generateRandomTag() {
    return '#' + Math.random().toString(36).slice(2, 9).toUpperCase();
}

function loadProfileData() {
    const p = JSON.parse(localStorage.getItem('block_blast_main_profile') || '{}');
    displayUsername.innerText = p.username || 'Giocatore';
    displayBio.innerText = p.bio || '';
    displayUserTag.innerText = p.tag || '';
    updateHeaderBestScore();
    applyAvatarToUI(p.avatarData || '');
}

function checkHighScoreRealtime() {
    if (score <= _lastSavedHighScore) return;
    const p = JSON.parse(localStorage.getItem('block_blast_main_profile') || '{}');
    if (score > (p.highScore || 0)) {
        p.highScore = score;
        _lastSavedHighScore = score;
        localStorage.setItem('block_blast_main_profile', JSON.stringify(p));
        updateHeaderBestScore();
        if (headerBestScoreEl && !isMobileUI()) {
            headerBestScoreEl.classList.remove('best-bump');
            void headerBestScoreEl.offsetWidth;
            headerBestScoreEl.classList.add('best-bump');
        }
    }
}

function checkSavedGamePresence() {
    const hasSave = hasValidSavedGame();
    btnContinue.disabled = !hasSave;
    btnContinue.classList.toggle('disabled', !hasSave);
    if (!hasSave && localStorage.getItem('block_blast_save')) {
        localStorage.removeItem('block_blast_save');
    }
}

async function continueSavedGame() {
    isGameOver = false;
    gameOverPending = false;
    if (gameOverTimer) {
        clearTimeout(gameOverTimer);
        gameOverTimer = null;
    }
    gameOverScreen.classList.remove('game-over-active');

    if (btnContinue.disabled || !hasValidSavedGame()) {
        checkSavedGamePresence();
        return;
    }

    const saved = JSON.parse(localStorage.getItem('block_blast_save'));
    if (!saved) {
        checkSavedGamePresence();
        return;
    }
    score = saved.score ?? 0;
    comboStreak = saved.comboStreak ?? 0;
    movesSinceLastClear = saved.movesSinceLastClear ?? 0;
    gridArray = saved.gridArray;
    currentPiecesData = (saved.currentPieces || []).filter(
        (p) => p && p.shape && Array.isArray(p.shape.matrix)
    );
    pieceUidCounter = saved.pieceUidCounter ?? 0;

    if (comboStreak > 0) {
        showFireStreak(comboStreak, false);
    } else {
        hideFireStreak();
    }

    scoreElement.textContent = score;
    updateHeaderBestScore();
    _gridWrapperEl = null;
    await openGameView(menuScreen);
    recreateSavedGrid();
    syncTrayBlockSizes();

    if (currentPiecesData.length === 0) {
        generateNewPieces();
    } else {
        recreateSavedPieces();
        checkGameOver();
    }
}

function saveGameState() {
    localStorage.setItem('block_blast_save', JSON.stringify({ score, comboStreak, movesSinceLastClear, gridArray, currentPieces: currentPiecesData, pieceUidCounter }));
}

async function showMainMenu() {
    closePauseMenu();
    isGameOver = false;
    gameOverPending = false;
    if (gameOverTimer) {
        clearTimeout(gameOverTimer);
        gameOverTimer = null;
    }
    hideFireStreak();
    gameOverScreen.classList.remove('game-over-active');
    const fromPanel = [gameContainer, gameOverScreen, profileScreen].find(isPanelVisible);
    if (fromPanel) {
        await crossFade(fromPanel, menuScreen);
    } else {
        hideAllPanelsExcept(menuScreen);
        await fadeIn(menuScreen);
    }
    checkSavedGamePresence();
}

function createGrid() {
    gridElement.innerHTML = '';
    const frag = document.createDocumentFragment();
    for (let r = 0; r < GRID_SIZE; r++) {
        for (let c = 0; c < GRID_SIZE; c++) {
            const cell = document.createElement('div');
            cell.className = 'cell';
            cell.dataset.row = r;
            cell.dataset.col = c;
            cellCache[r][c] = cell;
            frag.appendChild(cell);
        }
    }
    gridElement.appendChild(frag);
    _gridRectDirty = true;
    _cellSizeDirty = true;
    requestAnimationFrame(syncTrayBlockSizes);
}

function recreateSavedGrid() {
    createGrid();
    for (let r = 0; r < GRID_SIZE; r++) {
        for (let c = 0; c < GRID_SIZE; c++) {
            if (gridArray[r][c]) {
                const cell = getCachedCell(r, c);
                if (cell) cell.className = `cell ${gridArray[r][c]} placed`;
            }
        }
    }
}

function cleanupLoseAnimation() {
    document.querySelectorAll('#grid .cell').forEach((cell) => {
        cell.classList.remove('cell-lose-pop');
        cell.style.animationDelay = '';
    });
    const gridWrap = document.querySelector('.grid-wrapper');
    const piecesTray = document.getElementById('pieces-container');
    gameContainer.classList.remove('is-losing');
    if (gridWrap) gridWrap.classList.remove('lose-shake');
    if (gridElement) gridElement.classList.remove('grid-losing');
    if (piecesTray) piecesTray.classList.remove('tray-fade-out');
}

async function playLoseAnimation() {
    const gridWrap = document.querySelector('.grid-wrapper');
    const piecesTray = document.getElementById('pieces-container');
    gameContainer.classList.add('is-losing');
    if (gridWrap) gridWrap.classList.add('lose-shake');
    if (gridElement) gridElement.classList.add('grid-losing');
    if (piecesTray) piecesTray.classList.add('tray-fade-out');

    document.querySelectorAll('#grid .cell.placed').forEach((cell, i) => {
        cell.style.animationDelay = `${(i % 8) * 0.03}s`;
        cell.classList.add('cell-lose-pop');
    });

    if (navigator.vibrate) navigator.vibrate([30, 60, 40, 60, 80]);
    await delay(850);
    cleanupLoseAnimation();
}

async function triggerGameOver() {
    if (isGameOver) return;
    isGameOver = true;
    gameOverPending = false;
    if (gameOverTimer) {
        clearTimeout(gameOverTimer);
        gameOverTimer = null;
    }

    closePauseMenu();
    localStorage.removeItem('block_blast_save');
    hideFireStreak();
    updateHeaderBestScore();
    const p = JSON.parse(localStorage.getItem('block_blast_main_profile') || '{}');
    gameOverBestScore.innerText = p.highScore || 0;
    finalScoreVal.innerText = '0';

    await playLoseAnimation();

    gameOverScreen.classList.remove('game-over-active');
    isTransitioning = false;
    let faded = await crossFade(gameContainer, gameOverScreen, 'flex', true);
    if (!faded) {
        hideAllPanelsExcept(gameOverScreen);
        await fadeIn(gameOverScreen);
    }
    await delay(60);
    void gameOverScreen.offsetWidth;
    gameOverScreen.classList.add('game-over-active');
    animateFinalScore(0, score);
}

function animateFinalScore(curr, target) {
    finalScoreVal.innerText = curr;
    if (curr < target) setTimeout(() => animateFinalScore(curr + Math.ceil((target - curr) / 10), target), 40);
    else finalScoreVal.innerText = target;
}

function closeAllFieldEdits() {
    usernameEditBlock.style.display = 'none';
    usernameViewBlock.style.display = 'flex';
    bioEditBlock.style.display = 'none';
    bioViewBlock.style.display = 'block';
}