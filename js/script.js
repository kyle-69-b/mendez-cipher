class CaesarCipherApp {
    constructor() {
        this.shift = parseInt(document.getElementById('shift').value);
        this.letters = [];
        this.initTheme();
        this.initEventListeners();
        this.initAlphabetTracking();
        this.initCharCounter();
        this.updateShiftIndicator(this.shift);
    }

    initTheme() {
        const themeToggle = document.getElementById('themeToggle');
        const savedTheme = localStorage.getItem('theme');
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

        if (savedTheme) {
            document.documentElement.setAttribute('data-theme', savedTheme);
        } else if (prefersDark) {
            document.documentElement.setAttribute('data-theme', 'dark');
        }

        themeToggle.addEventListener('click', () => {
            const currentTheme = document.documentElement.getAttribute('data-theme');
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
            
            document.documentElement.setAttribute('data-theme', newTheme);
            localStorage.setItem('theme', newTheme);
            
            // Add rotation animation
            themeToggle.style.transform = 'rotate(180deg)';
            setTimeout(() => {
                themeToggle.style.transform = '';
            }, 300);
        });
    }

    initEventListeners() {
        // Shift slider
        const slider = document.getElementById('shiftRange');
        slider.addEventListener('input', (e) => {
            const value = parseInt(e.target.value);
            this.updateShift(value);
        });

        // Shift buttons
        document.querySelectorAll('.shift-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const delta = btn.querySelector('.fa-plus') ? 1 : -1;
                this.adjustShift(delta);
            });
        });

        // Input tracking
        const input = document.getElementById('input_text');
        input.addEventListener('input', () => this.updateCharCounter());

        // Form submission
        document.getElementById('cipherForm').addEventListener('submit', (e) => {
            this.handleSubmit(e);
        });

        // Mode radio buttons
        document.querySelectorAll('input[name="mode"]').forEach(radio => {
            radio.addEventListener('change', () => this.updateModeSlider());
        });

        // Disk hover effect
        const disk = document.getElementById('cipherDisk');
        disk.addEventListener('mouseenter', () => {
            document.querySelectorAll('.alphabet-ring').forEach(ring => {
                ring.style.animationPlayState = 'paused';
            });
        });

        disk.addEventListener('mouseleave', () => {
            document.querySelectorAll('.alphabet-ring').forEach(ring => {
                ring.style.animationPlayState = 'running';
            });
        });
    }

    initAlphabetTracking() {
        this.letters = Array.from(document.querySelectorAll('.letter'));
        this.updateActiveLetters(this.shift);
    }

    initCharCounter() {
        const input = document.getElementById('input_text');
        const counter = document.getElementById('charCount');
        const length = input.value.length;
        counter.textContent = `${length} character${length !== 1 ? 's' : ''}`;
    }

    updateCharCounter() {
        const input = document.getElementById('input_text');
        const counter = document.getElementById('charCount');
        const length = input.value.length;
        counter.textContent = `${length} character${length !== 1 ? 's' : ''}`;
    }

    adjustShift(delta) {
        const newValue = this.shift + delta;
        if (newValue >= 1 && newValue <= 25) {
            this.updateShift(newValue);
            
            // Update slider
            const slider = document.getElementById('shiftRange');
            slider.value = newValue;
            
            // Animate the shift button
            const btn = document.querySelector(`.shift-btn.${delta > 0 ? 'plus' : 'minus'}`);
            btn.style.transform = 'scale(0.9)';
            setTimeout(() => {
                btn.style.transform = '';
            }, 200);
        }
    }

    updateShift(value) {
        this.shift = value;
        
        // Update hidden input
        document.getElementById('shift').value = value;
        
        // Update display
        document.getElementById('shiftValue').textContent = value.toString().padStart(2, '0');
        document.getElementById('shiftBadge').textContent = `+${value}`;
        
        // Update progress bar
        const progress = (value / 25) * 100;
        document.getElementById('shiftProgress').style.width = `${progress}%`;
        
        // Update shift indicator line
        const rotation = (value * 360) / 26;
        document.getElementById('shiftLine').style.transform = `rotate(${rotation}deg)`;
        
        // Update active letters
        this.updateActiveLetters(value);
        
        // Update markers
        this.updateMarkers(value);
    }

    updateActiveLetters(shift) {
        this.letters.forEach((letter, index) => {
            const originalIndex = index % 26;
            const shiftedIndex = (originalIndex + shift) % 26;
            
            if (index < 26) {
                // Uppercase letters
                letter.classList.toggle('active', originalIndex === shiftedIndex);
            } else {
                // Lowercase letters
                letter.classList.toggle('active', (index - 26) === shiftedIndex);
            }
        });
    }

    updateMarkers(shift) {
        document.querySelectorAll('.marker').forEach((marker, index) => {
            marker.classList.toggle('active', index + 1 === shift);
        });
    }

    updateShiftIndicator(shift) {
        const rotation = (shift * 360) / 26;
        document.getElementById('shiftLine').style.transform = `rotate(${rotation}deg)`;
    }

    updateModeSlider() {
        const encryptChecked = document.getElementById('encrypt').checked;
        const slider = document.getElementById('modeSlider');
        
        if (encryptChecked) {
            slider.style.left = '4px';
        } else {
            slider.style.left = 'calc(50% + 2px)';
        }
    }

    async handleSubmit(e) {
        e.preventDefault();
        
        const form = e.target;
        const btn = document.getElementById('processBtn');
        
        // Add loading state
        btn.classList.add('loading');
        btn.disabled = true;
        btn.innerHTML = '<span>Processing</span><i class="fas fa-spinner fa-spin"></i>';
        
        try {
            const formData = new FormData(form);
            const response = await fetch(window.location.href, {
                method: 'POST',
                body: formData
            });
            
            if (response.ok) {
                const html = await response.text();
                const parser = new DOMParser();
                const doc = parser.parseFromString(html, 'text/html');
                const newResult = doc.querySelector('.result-area');
                
                if (newResult) {
                    const oldResult = document.querySelector('.result-area');
                    if (oldResult) {
                        oldResult.remove();
                    }
                    document.querySelector('.controls-section').appendChild(newResult);
                    
                    // Re-attach event listeners for new buttons
                    this.attachResultListeners();
                    
                    // Show success animation
                    this.showNotification('Process completed successfully', 'success');
                }
            }
        } catch (error) {
            this.showNotification('An error occurred', 'error');
        } finally {
            // Reset button
            btn.classList.remove('loading');
            btn.disabled = false;
            btn.innerHTML = '<span>Process</span><i class="fas fa-arrow-right"></i>';
        }
    }

    attachResultListeners() {
        const copyBtn = document.querySelector('.icon-btn[onclick="copyResult()"]');
        if (copyBtn) {
            copyBtn.addEventListener('click', () => this.copyResult());
        }
        
        const downloadBtn = document.querySelector('.icon-btn[onclick="downloadResult()"]');
        if (downloadBtn) {
            downloadBtn.addEventListener('click', () => this.downloadResult());
        }
    }

    async copyResult() {
        const resultText = document.getElementById('resultText')?.innerText;
        
        if (!resultText) return;
        
        try {
            await navigator.clipboard.writeText(resultText);
            
            // Visual feedback
            const btn = document.querySelector('.icon-btn[onclick="copyResult()"]');
            btn.style.background = 'var(--success)';
            btn.style.color = 'white';
            
            setTimeout(() => {
                btn.style.background = '';
                btn.style.color = '';
            }, 500);
            
            this.showNotification('Copied to clipboard!', 'success');
        } catch (err) {
            this.showNotification('Failed to copy', 'error');
        }
    }

    downloadResult() {
        const resultText = document.getElementById('resultText')?.innerText;
        if (!resultText) return;
        
        const blob = new Blob([resultText], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `caesar-cipher-${new Date().toISOString().slice(0,10)}.txt`;
        a.click();
        URL.revokeObjectURL(url);
        
        this.showNotification('File downloaded', 'success');
    }

    showNotification(message, type = 'info') {
        // Remove existing notification
        const existing = document.querySelector('.notification');
        if (existing) existing.remove();

        // Create notification
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        
        const icon = type === 'success' ? 'fa-check-circle' : 
                    type === 'error' ? 'fa-exclamation-circle' : 'fa-info-circle';
        
        notification.innerHTML = `
            <i class="fas ${icon}"></i>
            <span>${message}</span>
        `;
        
        notification.style.cssText = `
            position: fixed;
            bottom: 30px;
            left: 50%;
            transform: translateX(-50%) translateY(100px);
            background: ${type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : '#3b82f6'};
            color: white;
            padding: 12px 24px;
            border-radius: 50px;
            font-size: 14px;
            font-weight: 500;
            box-shadow: 0 4px 15px rgba(0,0,0,0.2);
            z-index: 1000;
            display: flex;
            align-items: center;
            gap: 10px;
            transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
        `;
        
        document.body.appendChild(notification);
        
        // Animate in
        setTimeout(() => {
            notification.style.transform = 'translateX(-50%) translateY(0)';
        }, 10);
        
        // Animate out
        setTimeout(() => {
            notification.style.transform = 'translateX(-50%) translateY(100px)';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }
}

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    window.app = new CaesarCipherApp();
});

// Global functions for button clicks
function adjustShift(delta) {
    window.app?.adjustShift(delta);
}

function copyResult() {
    window.app?.copyResult();
}

function downloadResult() {
    window.app?.downloadResult();
}