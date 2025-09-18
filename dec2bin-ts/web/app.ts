/**
 * Web UI for Dec2Bin converter
 * Uses the compiled library from ../dist/index.js
 */

import { convert, analyzeDecimal } from '../dist/index.js';

interface ConversionOptions {
    precision?: number;
    rounding?: 'truncate' | 'half-up' | 'half-even';
    pad?: number;
    group?: number;
    prefix?: boolean;
    mode?: 'auto' | 'integer' | 'fraction';
    twosComplement?: boolean;
    width?: number;
}

class Dec2BinApp {
    private debounceTimer: number | null = null;
    private elements: {
        decimalInput: HTMLInputElement;
        precisionInput: HTMLInputElement;
        roundingSelect: HTMLSelectElement;
        padInput: HTMLInputElement;
        groupInput: HTMLInputElement;
        modeSelect: HTMLSelectElement;
        prefixCheckbox: HTMLInputElement;
        twosComplementCheckbox: HTMLInputElement;
        widthSelect: HTMLSelectElement;
        widthControl: HTMLElement;
        convertBtn: HTMLButtonElement;
        errorSection: HTMLElement;
        errorMessage: HTMLElement;
        resultSection: HTMLElement;
        resultOutput: HTMLElement;
        bitCount: HTMLElement;
        copyBtn: HTMLButtonElement;
        copyFeedback: HTMLElement;
    };

    constructor() {
        this.elements = this.getElements();
        this.setupEventListeners();
        this.updateTwosComplementVisibility();
    }

    private getElements() {
        const getElementById = (id: string) => {
            const element = document.getElementById(id);
            if (!element) {
                throw new Error(`Element with id '${id}' not found`);
            }
            return element;
        };

        return {
            decimalInput: getElementById('decimal-input') as HTMLInputElement,
            precisionInput: getElementById('precision') as HTMLInputElement,
            roundingSelect: getElementById('rounding') as HTMLSelectElement,
            padInput: getElementById('pad') as HTMLInputElement,
            groupInput: getElementById('group') as HTMLInputElement,
            modeSelect: getElementById('mode') as HTMLSelectElement,
            prefixCheckbox: getElementById('prefix') as HTMLInputElement,
            twosComplementCheckbox: getElementById('twos-complement') as HTMLInputElement,
            widthSelect: getElementById('width') as HTMLSelectElement,
            widthControl: getElementById('width-control') as HTMLElement,
            convertBtn: getElementById('convert-btn') as HTMLButtonElement,
            errorSection: getElementById('error-section') as HTMLElement,
            errorMessage: getElementById('error-message') as HTMLElement,
            resultSection: getElementById('result-section') as HTMLElement,
            resultOutput: getElementById('result-output') as HTMLElement,
            bitCount: getElementById('bit-count') as HTMLElement,
            copyBtn: getElementById('copy-btn') as HTMLButtonElement,
            copyFeedback: getElementById('copy-feedback') as HTMLElement,
        };
    }

    private setupEventListeners() {
        // Input change listeners with debouncing
        this.elements.decimalInput.addEventListener('input', () => this.debouncedConvert());
        this.elements.precisionInput.addEventListener('input', () => this.debouncedConvert());
        this.elements.roundingSelect.addEventListener('change', () => this.debouncedConvert());
        this.elements.padInput.addEventListener('input', () => this.debouncedConvert());
        this.elements.groupInput.addEventListener('input', () => this.debouncedConvert());
        this.elements.modeSelect.addEventListener('change', () => this.debouncedConvert());
        this.elements.prefixCheckbox.addEventListener('change', () => this.debouncedConvert());
        this.elements.twosComplementCheckbox.addEventListener('change', () => {
            this.updateTwosComplementVisibility();
            this.debouncedConvert();
        });
        this.elements.widthSelect.addEventListener('change', () => this.debouncedConvert());

        // Convert button
        this.elements.convertBtn.addEventListener('click', () => this.performConversion());

        // Copy button
        this.elements.copyBtn.addEventListener('click', () => this.copyResult());

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                e.preventDefault();
                this.performConversion();
            }
        });

        // Focus decimal input on load
        this.elements.decimalInput.focus();
    }

    private debouncedConvert() {
        if (this.debounceTimer) {
            clearTimeout(this.debounceTimer);
        }
        
        this.debounceTimer = window.setTimeout(() => {
            this.performConversion();
        }, 200);
    }

    private updateTwosComplementVisibility() {
        const isChecked = this.elements.twosComplementCheckbox.checked;
        this.elements.widthControl.style.display = isChecked ? 'block' : 'none';
    }

    private getConversionOptions(): ConversionOptions {
        const options: ConversionOptions = {};

        // Precision
        const precision = parseInt(this.elements.precisionInput.value);
        if (!isNaN(precision) && precision >= 0) {
            options.precision = precision;
        }

        // Rounding
        options.rounding = this.elements.roundingSelect.value as 'truncate' | 'half-up' | 'half-even';

        // Pad
        const pad = parseInt(this.elements.padInput.value);
        if (!isNaN(pad) && pad > 0) {
            options.pad = pad;
        }

        // Group
        const group = parseInt(this.elements.groupInput.value);
        if (!isNaN(group) && group > 0) {
            options.group = group;
        }

        // Mode
        options.mode = this.elements.modeSelect.value as 'auto' | 'integer' | 'fraction';

        // Prefix
        options.prefix = this.elements.prefixCheckbox.checked;

        // Two's complement
        if (this.elements.twosComplementCheckbox.checked) {
            options.twosComplement = true;
            const width = parseInt(this.elements.widthSelect.value);
            if (!isNaN(width)) {
                options.width = width;
            }
        }

        return options;
    }

    private performConversion() {
        const input = this.elements.decimalInput.value.trim();
        
        // Clear previous results
        this.hideError();
        this.hideResult();

        // Empty input
        if (!input) {
            return;
        }

        try {
            // Validate input first
            const analysis = analyzeDecimal(input);
            if (!analysis.isValid) {
                this.showError(analysis.error || 'Invalid input');
                return;
            }

            // Check two's complement constraints
            if (this.elements.twosComplementCheckbox.checked && !analysis.isInteger) {
                this.showError('Two\'s complement requires an integer input (no fractional part)');
                return;
            }

            // Get conversion options
            const options = this.getConversionOptions();

            // Perform conversion
            const result = convert(input, options);
            
            // Show result
            this.showResult(result);

        } catch (error) {
            const message = error instanceof Error ? error.message : 'Conversion failed';
            this.showError(message);
        }
    }

    private showError(message: string) {
        this.elements.errorMessage.textContent = message;
        this.elements.errorSection.style.display = 'block';
        this.elements.resultSection.style.display = 'none';
    }

    private hideError() {
        this.elements.errorSection.style.display = 'none';
    }

    private showResult(result: string) {
        this.elements.resultOutput.textContent = result;
        
        // Calculate bit count (excluding prefixes, dots, underscores, and signs)
        const cleanResult = result.replace(/^-?0b/, '').replace(/[._]/g, '');
        const bitCount = cleanResult.length;
        this.elements.bitCount.textContent = `${bitCount} bits`;
        
        this.elements.resultSection.style.display = 'block';
        this.elements.errorSection.style.display = 'none';
    }

    private hideResult() {
        this.elements.resultSection.style.display = 'none';
    }

    private async copyResult() {
        const result = this.elements.resultOutput.textContent;
        if (!result) return;

        try {
            await navigator.clipboard.writeText(result);
            this.showCopyFeedback();
        } catch (error) {
            // Fallback for older browsers
            this.fallbackCopyToClipboard(result);
        }
    }

    private fallbackCopyToClipboard(text: string) {
        const textArea = document.createElement('textarea');
        textArea.value = text;
        textArea.style.position = 'fixed';
        textArea.style.left = '-999999px';
        textArea.style.top = '-999999px';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        
        try {
            document.execCommand('copy');
            this.showCopyFeedback();
        } catch (error) {
            console.error('Failed to copy text: ', error);
        }
        
        document.body.removeChild(textArea);
    }

    private showCopyFeedback() {
        this.elements.copyFeedback.classList.add('show');
        setTimeout(() => {
            this.elements.copyFeedback.classList.remove('show');
        }, 2000);
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new Dec2BinApp();
});

// Add some example values for quick testing
document.addEventListener('DOMContentLoaded', () => {
    const examples = [
        { value: '173', description: 'Basic integer' },
        { value: '0.625', description: 'Simple fraction' },
        { value: '0.1', description: 'Repeating fraction' },
        { value: '-37', description: 'Negative integer' },
        { value: '12345678901234567890', description: 'Large integer' }
    ];

    // Add keyboard shortcuts info
    console.log('Dec2Bin Web UI loaded!');
    console.log('Keyboard shortcuts:');
    console.log('  Ctrl/Cmd + Enter: Convert');
    console.log('');
    console.log('Example values to try:');
    examples.forEach(example => {
        console.log(`  ${example.value} - ${example.description}`);
    });
});
