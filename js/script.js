class CaesarCipherApp {
    constructor() {
        this.cipher = new CaesarCipher();
        this.shift = 3;
        this.letters = [];
        this.history = [];
        
        this.generateAlphabetRings();
        this.initTheme();
        this.initEventListeners();
        this.initCharCounter();
        this.updateShiftIndicator(this.shift);
        this.initHistory();
        this.initKeyboardShortcuts();
        this.initTouchGestures();
        this.initExportImport();
        this.loadHistory();
        this.generateShiftMarkers();
    }

    generateAlphabetRings() {
        const outerRing = document.getElementById('outerRing');
        const innerRing = document.getElementById('innerRing');
        const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        const lowercase = 'abcdefghijklmnopqrstuvwxyz';
        
        // Clear existing
        outerRing.innerHTML = '';
        innerRing.innerHTML = '';
        
        // Generate uppercase letters
        for (let i = 0; i < 26; i++) {
            const angle = i * (360 / 26);
            const span = document.createElement('span');
            span.className = 'letter';
            span.textContent = uppercase[i];
            span.style.transform = `rotate(${angle}deg) translateY(-180px) rotate(-${angle}deg)`;
            outerRing.appendChild(span);
            this.letters.push(span);
        }
        
        // Generate lowercase letters
        for (let i = 0; i < 26; i++) {
            const angle = i * (360 / 26);
            const span = document.createElement('span');
            span.className = 'letter small';
            span.textContent = lowercase[i];
            span.style.transform = `rotate(${angle}deg) translateY(-130px) rotate(-${angle}deg)`;
            innerRing.appendChild(span);
            this.letters.push(span);
        }
    }

    generateShiftMarkers() {
        const markers = document.getElementById('shiftMarkers');
        markers.innerHTML = '';
        for (let i = 1; i <= 25; i++) {
            const marker = document.createElement('span');
            marker.className = 'marker';
            marker.setAttribute('data-value', i);
            markers.appendChild(marker);
        }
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
            
            themeToggle.style.transform = 'rotate(180deg)';
            setTimeout(() => {
                themeToggle.style.transform = '';
            }, 300);
        });
    }

    initEventListeners() {
        const slider = document.getElementById('shiftRange');
        slider.addEventListener('input', (e) => {
            const value = parseInt(e.target.value);
            this.updateShift(value);
        });

        document.querySelectorAll('.shift-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const delta = btn.querySelector('.fa-plus') ? 1 : -1;
                this.adjustShift(delta);
            });
        });

        const input = document.getElementById('inputText');
        input.addEventListener('input', () => this.updateCharCounter());

        document.getElementById('cipherForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleSubmit();
        });

        document.querySelectorAll('input[name="mode"]').forEach(radio => {
            radio.addEventListener('change', () => this.updateModeSlider());
        });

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

    initCharCounter() {
        const input = document.getElementById('inputText');
        const counter = document.getElementById('charCount');
        const length = input.value.length;
        counter.textContent = `${length} character${length !== 1 ? 's' : ''}`;
    }

    updateCharCounter() {
        const input = document.getElementById('inputText');
        const counter = document.getElementById('charCount');
        const length = input.value.length;
        counter.textContent = `${length} character${length !== 1 ? 's' : ''}`;
    }

    adjustShift(delta) {
        const newValue = this.shift + delta;
        if (newValue >= 1 && newValue <= 25) {
            this.updateShift(newValue);
            document.getElementById('shiftRange').value = newValue;
            
            if (window.navigator.vibrate) {
                window.navigator.vibrate(5);
            }
        }
    }

    updateShift(value) {
        this.shift = value;
        document.getElementById('shiftValue').textContent = value.toString().padStart(2, '0');
        document.getElementById('shiftBadge').textContent = `+${value}`;
        
        const progress = (value / 25) * 100;
        document.getElementById('shiftProgress').style.width = `${progress}%`;
        
        const rotation = (value * 360) / 26;
        document.getElementById('shiftLine').style.transform = `rotate(${rotation}deg)`;
        
        this.updateActiveLetters(value);
        this.updateMarkers(value);
    }

    updateActiveLetters(shift) {
        this.letters.forEach((letter, index) => {
            const originalIndex = index % 26;
            const shiftedIndex = (originalIndex + shift) % 26;
            
            if (index < 26) {
                letter.classList.toggle('active', originalIndex === shiftedIndex);
            } else {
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

    handleSubmit() {
        const input = document.getElementById('inputText').value;
        const mode = document.querySelector('input[name="mode"]:checked').value;
        
        if (!input.trim()) {
            this.showNotification('Please enter text to process', 'warning');
            return;
        }
        
        const btn = document.getElementById('processBtn');
        btn.classList.add('loading');
        btn.disabled = true;
        btn.innerHTML = '<span>Processing</span><i class="fas fa-spinner fa-pulse"></i>';
        
        setTimeout(() => {
            let result;
            if (mode === 'encrypt') {
                result = this.cipher.encrypt(input, this.shift);
            } else {
                result = this.cipher.decrypt(input, this.shift);
            }
            
            this.displayResult(result, input, mode);
            
            btn.classList.remove('loading');
            btn.disabled = false;
            btn.innerHTML = '<span>Process</span><i class="fas fa-arrow-right"></i>';
        }, 300); // Small delay for visual feedback
    }

    displayResult(result, input, mode) {
        const resultArea = document.getElementById('resultArea');
        const resultText = document.getElementById('resultText');
        const resultFooter = document.getElementById('resultFooter');
        
        resultText.textContent = result;
        resultFooter.innerHTML = `
            <span><i class="far fa-file-alt"></i> Length: ${result.length} characters</span>
            <span><i class="fas fa-key"></i> Shift: +${this.shift}</span>
        `;
        
        resultArea.style.display = 'block';
        resultArea.classList.add('animate-slide-up');
        
        this.addToHistory(input, result, this.shift, mode);
    }

    // History Management
    initHistory() {
        const panel = document.createElement('div');
        panel.className = 'history-panel';
        panel.innerHTML = `
            <div class="history-header">
                <div class="history-title">
                    <i class="fas fa-history"></i>
                    <h3>Recent Activity</h3>
                </div>
                <button class="clear-history" onclick="app.clearHistory()" title="Clear history">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
            <div class="history-list" id="historyList"></div>
        `;
        
        const controls = document.querySelector('.controls-section');
        controls.parentNode.insertBefore(panel, controls.nextSibling);
    }

    loadHistory() {
        const saved = localStorage.getItem('cipherHistory');
        if (saved) {
            this.history = JSON.parse(saved);
            this.renderHistory();
        }
    }

    saveHistory() {
        localStorage.setItem('cipherHistory', JSON.stringify(this.history.slice(0, 10)));
        this.renderHistory();
    }

    addToHistory(input, output, shift, mode) {
        this.history.unshift({
            id: Date.now(),
            input: input.substring(0, 40) + (input.length > 40 ? '...' : ''),
            output: output.substring(0, 40) + (output.length > 40 ? '...' : ''),
            shift,
            mode,
            timestamp: new Date().toLocaleTimeString()
        });
        
        if (this.history.length > 10) {
            this.history.pop();
        }
        
        this.saveHistory();
    }

    clearHistory() {
        this.history = [];
        localStorage.removeItem('cipherHistory');
        this.renderHistory();
    }

    renderHistory() {
        const list = document.getElementById('historyList');
        if (!list) return;
        
        if (this.history.length === 0) {
            list.innerHTML = '<div class="history-empty"><i class="fas fa-inbox"></i> No history yet</div>';
            return;
        }
        
        list.innerHTML = this.history.map(item => `
            <div class="history-item" onclick="app.loadHistoryItem(${item.id})">
                <div class="history-icon ${item.mode}">
                    <i class="fas fa-${item.mode === 'encrypt' ? 'lock' : 'lock-open'}"></i>
                </div>
                <div class="history-content">
                    <div class="history-text">${item.input}</div>
                    <div class="history-meta">
                        <span><i class="fas fa-key"></i> +${item.shift}</span>
                        <span><i class="far fa-clock"></i> ${item.timestamp}</span>
                    </div>
                </div>
            </div>
        `).join('');
    }

    loadHistoryItem(id) {
        const item = this.history.find(h => h.id === id);
        if (item) {
            document.getElementById('inputText').value = item.input;
            this.updateShift(item.shift);
            
            if (item.mode === 'encrypt') {
                document.getElementById('encrypt').checked = true;
            } else {
                document.getElementById('decrypt').checked = true;
            }
            this.updateModeSlider();
            
            this.showNotification('Loaded from history', 'success');
        }
    }

    // Keyboard Shortcuts
    initKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            if (e.target.tagName === 'TEXTAREA') {
                return;
            }
            
            switch(e.key) {
                case 'ArrowUp':
                    e.preventDefault();
                    this.adjustShift(1);
                    break;
                case 'ArrowDown':
                    e.preventDefault();
                    this.adjustShift(-1);
                    break;
                case 'Enter':
                    if (e.ctrlKey || e.metaKey) {
                        e.preventDefault();
                        this.handleSubmit();
                    }
                    break;
                case 'Escape':
                    if (e.target.tagName !== 'TEXTAREA') {
                        document.getElementById('inputText').value = '';
                        this.updateCharCounter();
                    }
                    break;
                case 'c':
                    if (e.ctrlKey || e.metaKey) {
                        e.preventDefault();
                        this.copyResult();
                    }
                    break;
                case 's':
                    if (e.ctrlKey || e.metaKey) {
                        e.preventDefault();
                        this.downloadResult();
                    }
                    break;
                case 'Tab':
                    e.preventDefault();
                    const encrypt = document.getElementById('encrypt');
                    if (encrypt.checked) {
                        document.getElementById('decrypt').checked = true;
                    } else {
                        document.getElementById('encrypt').checked = true;
                    }
                    this.updateModeSlider();
                    break;
            }
        });
    }

    // Touch Gestures
    initTouchGestures() {
        const disk = document.getElementById('cipherDisk');
        let startY = 0;
        let lastShift = this.shift;
        
        disk.addEventListener('touchstart', (e) => {
            startY = e.touches[0].clientY;
            lastShift = this.shift;
        });
        
        disk.addEventListener('touchmove', (e) => {
            e.preventDefault();
            const deltaY = e.touches[0].clientY - startY;
            const shiftDelta = Math.round(deltaY / 30);
            const newShift = Math.min(25, Math.max(1, lastShift + shiftDelta));
            
            if (newShift !== this.shift) {
                this.updateShift(newShift);
                document.getElementById('shiftRange').value = newShift;
            }
        });
    }

    // Export/Import
    initExportImport() {
        const panel = document.createElement('div');
        panel.className = 'export-panel';
        panel.innerHTML = `
            <div class="export-header">
                <i class="fas fa-file-export"></i>
                <span>Export/Import</span>
            </div>
            <div class="export-buttons">
                <button onclick="app.exportAsJSON()" title="Export as JSON">
                    <i class="fas fa-file-code"></i>
                </button>
                <button onclick="app.exportAsTXT()" title="Export as TXT">
                    <i class="fas fa-file-alt"></i>
                </button>
                <button onclick="app.importFile()" title="Import file">
                    <i class="fas fa-file-import"></i>
                </button>
                <button onclick="app.printResult()" title="Print">
                    <i class="fas fa-print"></i>
                </button>
            </div>
            <input type="file" id="importFile" accept=".txt,.json" style="display: none;">
        `;
        
        document.querySelector('.footer-right').appendChild(panel);
    }

    exportAsJSON() {
        const result = document.getElementById('resultText')?.innerText;
        if (!result) {
            this.showNotification('No result to export', 'warning');
            return;
        }
        
        const data = {
            text: result,
            shift: this.shift,
            mode: document.querySelector('input[name="mode"]:checked').value,
            timestamp: new Date().toISOString()
        };
        
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        this.downloadBlob(blob, 'caesar-cipher.json');
        this.showNotification('Exported as JSON', 'success');
    }

    exportAsTXT() {
        const result = document.getElementById('resultText')?.innerText;
        if (!result) {
            this.showNotification('No result to export', 'warning');
            return;
        }
        
        const blob = new Blob([result], { type: 'text/plain' });
        this.downloadBlob(blob, `caesar-cipher-${new Date().toISOString().slice(0,10)}.txt`);
        this.showNotification('Exported as TXT', 'success');
    }

    importFile() {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.txt,.json';
        
        input.onchange = (e) => {
            const file = e.target.files[0];
            const reader = new FileReader();
            
            reader.onload = (e) => {
                try {
                    if (file.name.endsWith('.json')) {
                        const data = JSON.parse(e.target.result);
                        document.getElementById('inputText').value = data.text || data;
                    } else {
                        document.getElementById('inputText').value = e.target.result;
                    }
                    this.updateCharCounter();
                    this.showNotification('File imported', 'success');
                } catch (err) {
                    this.showNotification('Invalid file', 'error');
                }
            };
            
            reader.readAsText(file);
        };
        
        input.click();
    }

    downloadBlob(blob, filename) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        URL.revokeObjectURL(url);
    }

    printResult() {
        const result = document.getElementById('resultText')?.innerText;
        if (!result) {
            this.showNotification('No result to print', 'warning');
            return;
        }
        
        const printWindow = window.open('', '_blank');
        printWindow.document.write(`
            <html>
                <head>
                    <title>Caesar Cipher Result</title>
                    <style>
                        body { font-family: 'Inter', monospace; padding: 40px; }
                        pre { white-space: pre-wrap; word-wrap: break-word; }
                    </style>
                </head>
                <body>
                    <pre>${result}</pre>
                </body>
            </html>
        `);
        printWindow.document.close();
        printWindow.print();
    }

    async copyResult() {
        const resultText = document.getElementById('resultText')?.innerText;
        if (!resultText) {
            this.showNotification('No result to copy', 'warning');
            return;
        }
        
        try {
            await navigator.clipboard.writeText(resultText);
            
            const btn = document.querySelector('.icon-btn[onclick="app.copyResult()"]');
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
        if (!resultText) {
            this.showNotification('No result to download', 'warning');
            return;
        }
        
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
        const existing = document.querySelector('.notification');
        if (existing) existing.remove();

        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        
        const icon = type === 'success' ? 'fa-check-circle' : 
                    type === 'error' ? 'fa-exclamation-circle' : 
                    type === 'warning' ? 'fa-exclamation-triangle' : 'fa-info-circle';
        
        notification.innerHTML = `
            <i class="fas ${icon}"></i>
            <span>${message}</span>
        `;
        
        notification.style.cssText = `
            position: fixed;
            bottom: 30px;
            left: 50%;
            transform: translateX(-50%) translateY(100px);
            background: ${type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : type === 'warning' ? '#f59e0b' : '#3b82f6'};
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
        
        setTimeout(() => {
            notification.style.transform = 'translateX(-50%) translateY(0)';
        }, 10);
        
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