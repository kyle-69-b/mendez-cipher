// Caesar Cipher Logic - Pure JavaScript
class CaesarCipher {
    constructor() {
        this.uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        this.lowercase = 'abcdefghijklmnopqrstuvwxyz';
    }

    encrypt(text, shift) {
        return this.process(text, shift);
    }

    decrypt(text, shift) {
        return this.process(text, 26 - shift);
    }

    process(text, shift) {
        let result = '';
        shift = shift % 26;

        for (let i = 0; i < text.length; i++) {
            const char = text[i];
            
            if (char >= 'A' && char <= 'Z') {
                const index = this.uppercase.indexOf(char);
                const newIndex = (index + shift) % 26;
                result += this.uppercase[newIndex];
            } else if (char >= 'a' && char <= 'z') {
                const index = this.lowercase.indexOf(char);
                const newIndex = (index + shift) % 26;
                result += this.lowercase[newIndex];
            } else {
                result += char;
            }
        }
        
        return result;
    }
}

// Make it available globally
window.CaesarCipher = CaesarCipher;