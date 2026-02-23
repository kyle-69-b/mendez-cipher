<?php
/**
 * Caesar Cipher Implementation
 * Course: IAS 01 - Information Assurance and Security
 */

class CaesarCipher {
    private $uppercase;
    private $lowercase;
    
    public function __construct() {
        $this->uppercase = range('A', 'Z');
        $this->lowercase = range('a', 'z');
    }
    
    /**
     * Encrypt text using Caesar cipher
     * @param string $text The text to encrypt
     * @param int $shift The shift value (1-25)
     * @return string Encrypted text
     */
    public function encrypt($text, $shift) {
        return $this->process($text, $shift);
    }
    
    /**
     * Decrypt text using Caesar cipher
     * @param string $text The text to decrypt
     * @param int $shift The shift value (1-25)
     * @return string Decrypted text
     */
    public function decrypt($text, $shift) {
        return $this->process($text, 26 - $shift);
    }
    
    /**
     * Process text with given shift
     * @param string $text The text to process
     * @param int $shift The shift value
     * @return string Processed text
     */
    private function process($text, $shift) {
        $result = '';
        $shift = $shift % 26; // Ensure shift is within alphabet range
        
        for ($i = 0; $i < strlen($text); $i++) {
            $char = $text[$i];
            
            if (ctype_upper($char)) {
                $result .= $this->shiftChar($char, $shift, $this->uppercase);
            } elseif (ctype_lower($char)) {
                $result .= $this->shiftChar($char, $shift, $this->lowercase);
            } else {
                $result .= $char; // Keep non-alphabetic characters
            }
        }
        
        return $result;
    }
    
    /**
     * Shift a single character
     * @param string $char The character to shift
     * @param int $shift The shift value
     * @param array $alphabet The alphabet array (uppercase or lowercase)
     * @return string Shifted character
     */
    private function shiftChar($char, $shift, $alphabet) {
        $index = array_search($char, $alphabet);
        if ($index !== false) {
            $newIndex = ($index + $shift) % 26;
            return $alphabet[$newIndex];
        }
        return $char;
    }
    
    /**
     * Get all possible shifts for brute force (educational purposes)
     * @param string $text The encrypted text
     * @return array All possible decryptions
     */
    public function bruteForce($text) {
        $results = [];
        for ($shift = 1; $shift <= 25; $shift++) {
            $results[$shift] = $this->decrypt($text, $shift);
        }
        return $results;
    }
}
?>