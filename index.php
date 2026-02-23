<?php
require_once 'includes/Cipher.php';

$result = '';
$input_text = '';
$shift = 3;
$mode = 'encrypt';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input_text = $_POST['input_text'] ?? '';
    $shift = (int)($_POST['shift'] ?? 3);
    $mode = $_POST['mode'] ?? 'encrypt';
    
    $cipher = new CaesarCipher();
    
    if (!empty($input_text)) {
        if ($mode === 'encrypt') {
            $result = $cipher->encrypt($input_text, $shift);
        } else {
            $result = $cipher->decrypt($input_text, $shift);
        }
    }
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Caesar Cipher · IAS 01</title>
    <link rel="stylesheet" href="css/style.css">
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css">
</head>
<body>
    <!-- Subtle Gradient Background -->
    <div class="gradient-bg">
        <div class="gradient-sphere"></div>
        <div class="gradient-sphere"></div>
        <div class="gradient-sphere"></div>
    </div>

    <!-- Main Container -->
    <div class="container">
        <!-- Theme Toggle -->
        <button class="theme-toggle" id="themeToggle" aria-label="Toggle theme">
            <i class="fas fa-sun"></i>
            <i class="fas fa-moon"></i>
        </button>

        <!-- Header -->
        <header class="header">
            <div class="header-left">
                <h1 class="title">CAESAR CIPHER</h1>
                <div class="title-underline"></div>
                <div class="motto">
                    <i class="fas fa-shield-alt"></i>
                    <span>Classical Cryptography · Modern Interface</span>
                    <i class="fas fa-code"></i>
                </div>
            </div>
            
            <div class="header-right">
                <div class="info-grid">
                    <div class="info-item">
                        <i class="fas fa-book-open"></i>
                        <div class="info-content">
                            <span class="info-label">Course</span>
                            <span class="info-value">IAS 01</span>
                        </div>
                    </div>
                    <div class="info-item">
                        <i class="fas fa-user-graduate"></i>
                        <div class="info-content">
                            <span class="info-label">Student</span>
                            <span class="info-value">Kyle Mendez</span>
                        </div>
                    </div>
                    <div class="info-item">
                        <i class="fas fa-chalkboard-teacher"></i>
                        <div class="info-content">
                            <span class="info-label">Instructor</span>
                            <span class="info-value">Engr. Ricardo Rosco</span>
                        </div>
                    </div>
                </div>
            </div>
        </header>

        <!-- Main Content -->
        <main class="main">
            <!-- Left Column - Cipher Disk -->
            <div class="disk-section">
                <div class="disk-container" id="cipherDisk">
                    <!-- Static Rings -->
                    <div class="disk-ring ring-outer"></div>
                    <div class="disk-ring ring-middle"></div>
                    <div class="disk-ring ring-inner"></div>
                    
                    <!-- Rotating Alphabet Rings -->
                    <div class="alphabet-ring outer-ring" id="outerRing">
                        <?php
                        $letters = range('A', 'Z');
                        foreach ($letters as $index => $letter):
                            $angle = $index * (360 / 26);
                        ?>
                        <span class="letter" style="transform: rotate(<?php echo $angle; ?>deg) translateY(-180px) rotate(-<?php echo $angle; ?>deg);"><?php echo $letter; ?></span>
                        <?php endforeach; ?>
                    </div>
                    
                    <div class="alphabet-ring inner-ring" id="innerRing">
                        <?php
                        foreach ($letters as $index => $letter):
                            $angle = $index * (360 / 26);
                        ?>
                        <span class="letter small" style="transform: rotate(<?php echo $angle; ?>deg) translateY(-130px) rotate(-<?php echo $angle; ?>deg);"><?php echo strtolower($letter); ?></span>
                        <?php endforeach; ?>
                    </div>
                    
                    <!-- Center -->
                    <div class="disk-center">
                        <div class="center-content">
                            <span class="shift-badge" id="shiftBadge">+<?php echo $shift; ?></span>
                        </div>
                    </div>
                    
                    <!-- Shift Indicator Line -->
                    <div class="shift-line" id="shiftLine" style="transform: rotate(<?php echo ($shift * 360/26); ?>deg);"></div>
                </div>
            </div>

            <!-- Right Column - Controls -->
            <div class="controls-section">
                <form method="POST" id="cipherForm" class="cipher-form">
                    <!-- Input Area -->
                    <div class="input-group">
                        <label class="input-label">
                            <i class="fas fa-terminal"></i>
                            <span>Input Stream</span>
                            <span class="input-badge" id="charCount">0 characters</span>
                        </label>
                        <div class="input-wrapper">
                            <textarea 
                                id="input_text" 
                                name="input_text" 
                                class="input-field"
                                placeholder="Enter text to encrypt or decrypt..."
                                required><?php echo htmlspecialchars($input_text); ?></textarea>
                        </div>
                    </div>

                    <!-- Shift Control -->
                    <div class="control-group">
                        <div class="control-header">
                            <div class="control-title">
                                <i class="fas fa-sliders-h"></i>
                                <span>Shift Key</span>
                            </div>
                            <span class="control-value" id="shiftValue"><?php echo str_pad($shift, 2, '0', STR_PAD_LEFT); ?></span>
                        </div>
                        <div class="shift-control">
                            <button type="button" class="shift-btn" onclick="adjustShift(-1)">
                                <i class="fas fa-minus"></i>
                            </button>
                            <div class="shift-track">
                                <input type="range" id="shiftRange" min="1" max="25" value="<?php echo $shift; ?>" class="shift-slider">
                                <div class="shift-progress" id="shiftProgress" style="width: <?php echo ($shift/25)*100; ?>%;"></div>
                                <div class="shift-markers">
                                    <?php for($i = 1; $i <= 25; $i++): ?>
                                    <span class="marker" data-value="<?php echo $i; ?>"></span>
                                    <?php endfor; ?>
                                </div>
                            </div>
                            <button type="button" class="shift-btn" onclick="adjustShift(1)">
                                <i class="fas fa-plus"></i>
                            </button>
                        </div>
                        <input type="hidden" id="shift" name="shift" value="<?php echo $shift; ?>">
                    </div>

                    <!-- Mode Toggle -->
                    <div class="control-group">
                        <div class="control-header">
                            <div class="control-title">
                                <i class="fas fa-random"></i>
                                <span>Operation</span>
                            </div>
                        </div>
                        <div class="mode-toggle">
                            <input type="radio" name="mode" id="encrypt" value="encrypt" <?php echo $mode === 'encrypt' ? 'checked' : ''; ?>>
                            <label for="encrypt" class="mode-option">
                                <i class="fas fa-lock"></i>
                                <span>Encrypt</span>
                            </label>
                            
                            <input type="radio" name="mode" id="decrypt" value="decrypt" <?php echo $mode === 'decrypt' ? 'checked' : ''; ?>>
                            <label for="decrypt" class="mode-option">
                                <i class="fas fa-lock-open"></i>
                                <span>Decrypt</span>
                            </label>
                            
                            <div class="mode-slider" id="modeSlider" style="left: <?php echo $mode === 'encrypt' ? '4px' : 'calc(50% + 2px)'; ?>;"></div>
                        </div>
                    </div>

                    <!-- Process Button -->
                    <button type="submit" class="process-btn" id="processBtn">
                        <span>Process</span>
                        <i class="fas fa-arrow-right"></i>
                    </button>
                </form>

                <!-- Result Area -->
                <?php if ($result !== ''): ?>
                <div class="result-area" id="resultArea">
                    <div class="result-header">
                        <div class="result-title">
                            <i class="fas fa-chevron-circle-right"></i>
                            <span>Output Stream</span>
                        </div>
                        <div class="result-actions">
                            <button class="icon-btn" onclick="copyResult()" title="Copy to clipboard">
                                <i class="far fa-copy"></i>
                            </button>
                            <button class="icon-btn" onclick="downloadResult()" title="Download as text file">
                                <i class="fas fa-download"></i>
                            </button>
                        </div>
                    </div>
                    <div class="result-content">
                        <pre class="result-text" id="resultText"><?php echo htmlspecialchars($result); ?></pre>
                    </div>
                    <div class="result-footer">
                        <span><i class="far fa-file-alt"></i> Length: <?php echo strlen($result); ?> characters</span>
                        <span><i class="fas fa-key"></i> Shift: +<?php echo $shift; ?></span>
                    </div>
                </div>
                <?php endif; ?>
            </div>
        </main>

        <!-- Footer -->
        <footer class="footer">
            <div class="footer-left">
                <i class="fas fa-shield-alt"></i>
                <span>Information Assurance and Security · Project 01</span>
            </div>
            <div class="footer-right">
                <span>Preserves case & special characters</span>
                <span class="dot">•</span>
                <span>Shift range 1-25</span>
                <span class="dot">•</span>
                <span>Classical cipher</span>
            </div>
        </footer>
    </div>

    <script src="js/script.js"></script>
</body>
</html>