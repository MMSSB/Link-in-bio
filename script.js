/* -------------------------------------------
   PROFILE DROPDOWN LOGIC
------------------------------------------- */
const profileBtn = document.getElementById('profile-btn');
const profileDropdown = document.getElementById('profile-dropdown');

profileBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    profileDropdown.classList.toggle('active');
});

document.addEventListener('click', () => {
    if (profileDropdown.classList.contains('active')) {
        profileDropdown.classList.remove('active');
    }
});

profileDropdown.addEventListener('click', (e) => {
    e.stopPropagation();
});


/* -------------------------------------------
   FLOATING THEME SWITCHER LOGIC
------------------------------------------- */
const themeFabContainer = document.getElementById('theme-fab-container');
const themeFabMain = document.getElementById('theme-fab-main');
const themeFabIcon = document.getElementById('theme-fab-icon');
const themeOptions = document.querySelectorAll('.theme-option');
const htmlElement = document.documentElement;

// Icon mapping for the main floating button
const themeIcons = {
    light: 'ph-sun',
    dark: 'ph-moon',
    system: 'ph-desktop'
};

let currentTheme = localStorage.getItem('dashboard-theme') || 'system';

function applyTheme(theme) {
    // Apply actual theme to document
    if (theme === 'system') {
        const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        htmlElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
    } else {
        htmlElement.setAttribute('data-theme', theme);
    }
    
    // Update the main button icon class
    themeFabIcon.className = `ph ${themeIcons[theme]}`;
    
    // Handle the white circle active state in the slide-up menu
    themeOptions.forEach(opt => {
        if (opt.getAttribute('data-theme-val') === theme) {
            opt.classList.add('active');
        } else {
            opt.classList.remove('active');
        }
    });
}

// Initial setup
applyTheme(currentTheme);

// Toggle slide-up menu
themeFabMain.addEventListener('click', (e) => {
    e.stopPropagation();
    themeFabContainer.classList.toggle('active');
});

// Close slide-up menu when clicking outside
document.addEventListener('click', () => {
    themeFabContainer.classList.remove('active');
});

// Prevent menu clicks from propagating to document
document.getElementById('theme-fab-menu').addEventListener('click', (e) => {
    e.stopPropagation();
});

// Handle theme selection
themeOptions.forEach(opt => {
    opt.addEventListener('click', (e) => {
        e.stopPropagation();
        const selectedTheme = opt.getAttribute('data-theme-val');
        
        currentTheme = selectedTheme;
        localStorage.setItem('dashboard-theme', selectedTheme);
        applyTheme(selectedTheme);
        
        // Close menu after selection
        themeFabContainer.classList.remove('active');
    });
});

// Listen for system preference changes
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
    if (currentTheme === 'system') {
        applyTheme('system');
    }
});


/* -------------------------------------------
   BOTTOM SHEET / MODAL LOGIC
------------------------------------------- */
const sheet = document.getElementById('bottom-sheet');
const overlay = document.getElementById('sheet-overlay');
const dragHandle = document.getElementById('drag-handle');

let sheetState = 'hidden'; 
let isDragging = false;
let startY = 0;

const heights = { hidden: 100, half: 50, full: 10 };
const isDesktop = () => window.innerWidth > 860;

function updateSheetTransform(offsetY = 0) {
    if (isDesktop()) return; 
    const basePercentage = heights[sheetState];
    sheet.style.transform = `translateY(calc(${basePercentage}% + ${offsetY}px))`;
}

window.openSheet = (targetState = 'half') => {
    sheetState = targetState;
    overlay.classList.add('active');

    if (isDesktop()) {
        sheet.classList.add('desktop-open');
    } else {
        sheet.style.transform = `translateY(${heights[targetState]}%)`;
    }
};

window.closeSheet = () => {
    sheetState = 'hidden';
    overlay.classList.remove('active');
    
    if (isDesktop()) {
        sheet.classList.remove('desktop-open');
    } else {
        sheet.style.transform = `translateY(100%)`;
    }
};

const onDragStart = (e) => {
    if (isDesktop()) return; 
    isDragging = true;
    sheet.classList.add('dragging'); 
    startY = e.clientY || (e.touches ? e.touches[0].clientY : 0);
};

const onDragMove = (e) => {
    if (!isDragging || isDesktop()) return;
    if (e.cancelable) e.preventDefault(); 
    const clientY = e.clientY || (e.touches ? e.touches[0].clientY : 0);
    const deltaY = clientY - startY;
    if (sheetState === 'full' && deltaY < 0) return;
    updateSheetTransform(deltaY);
};

const onDragEnd = (e) => {
    if (!isDragging || isDesktop()) return;
    isDragging = false;
    sheet.classList.remove('dragging'); 
    const clientY = e.changedTouches ? e.changedTouches[0].clientY : e.clientY;
    const deltaY = clientY - startY;
    const threshold = 60; 
    
    if (sheetState === 'half') {
        if (deltaY > threshold) closeSheet(); 
        else if (deltaY < -threshold) sheetState = 'full'; 
    } else if (sheetState === 'full') {
        if (deltaY > threshold) sheetState = 'half'; 
    }
    
    if(sheetState !== 'hidden') updateSheetTransform(0);
};

if (dragHandle) {
    dragHandle.addEventListener('mousedown', onDragStart);
    dragHandle.addEventListener('touchstart', onDragStart, { passive: false });
}
window.addEventListener('mousemove', onDragMove);
window.addEventListener('touchmove', onDragMove, { passive: false });
window.addEventListener('mouseup', onDragEnd);
window.addEventListener('touchend', onDragEnd);