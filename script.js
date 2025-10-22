class VoiceFlowPro {
    constructor() {
        this.synth = window.speechSynthesis;
        this.utterance = null;
        this.isPlaying = false;
        this.isPaused = false;
        this.audioContext = null;
        this.analyser = null;
        this.audioElement = new Audio();
        
        this.initializeElements();
        this.setupEventListeners();
        this.loadVoices();
        this.setupAudioVisualizer();
        
        this.synth.onvoiceschanged = () => {
            this.loadVoices();
        };
    }

    initializeElements() {
        // Input elements
        this.textInput = document.getElementById('text-input');
        this.charCount = document.getElementById('char-count');
        
        // Language selection
        this.sourceLanguage = document.getElementById('source-language');
        // this.targetLanguage = document.getElementById('target-language'); // Commented - Coming Soon Feature
        this.voiceSelect = document.getElementById('voice-select');
        this.accentSelect = document.getElementById('accent-select');
        
        // Audio settings
        this.rate = document.getElementById('rate');
        this.pitch = document.getElementById('pitch');
        this.volume = document.getElementById('volume');
        this.rateValue = document.getElementById('rate-value');
        this.pitchValue = document.getElementById('pitch-value');
        this.volumeValue = document.getElementById('volume-value');
        
        // Action buttons
        this.speakBtn = document.getElementById('speak-btn');
        this.translateBtn = document.getElementById('translate-btn');
        this.pauseBtn = document.getElementById('pause-btn');
        this.resumeBtn = document.getElementById('resume-btn');
        this.stopBtn = document.getElementById('stop-btn');
        
        // Audio player
        this.playAudioBtn = document.getElementById('play-audio');
        this.downloadAudioBtn = document.getElementById('download-audio');
        this.progressFill = document.getElementById('progress-fill');
        this.currentTime = document.getElementById('current-time');
        this.totalTime = document.getElementById('total-time');
        this.progressBar = document.getElementById('progress-bar');
        
        // Status and output
        this.statusIndicator = document.getElementById('status-indicator');
        this.translationPreview = document.getElementById('translation-preview');
        this.waveform = document.getElementById('waveform');
    }

    setupEventListeners() {
        this.textInput.addEventListener('input', () => this.updateCharCount());
        this.rate.addEventListener('input', () => this.updateRateValue());
        this.pitch.addEventListener('input', () => this.updatePitchValue());
        this.volume.addEventListener('input', () => this.updateVolumeValue());
        this.sourceLanguage.addEventListener('change', () => this.filterVoices());
        this.accentSelect.addEventListener('change', () => this.filterVoices());

        this.speakBtn.addEventListener('click', () => this.speakText());
        this.translateBtn.addEventListener('click', (e) => this.showComingSoonMessage(e));
        this.pauseBtn.addEventListener('click', () => this.pauseSpeech());
        this.resumeBtn.addEventListener('click', () => this.resumeSpeech());
        this.stopBtn.addEventListener('click', () => this.stopSpeech());

        this.playAudioBtn.addEventListener('click', () => this.toggleAudioPlayback());
        this.downloadAudioBtn.addEventListener('click', () => this.downloadAudio());
        this.progressBar.addEventListener('click', (e) => this.seekAudio(e));

        this.audioElement.addEventListener('timeupdate', () => this.updateProgress());
        this.audioElement.addEventListener('loadedmetadata', () => this.updateTotalTime());
        this.audioElement.addEventListener('ended', () => this.onAudioEnd());
    }

    setupAudioVisualizer() {
        this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        this.analyser = this.audioContext.createAnalyser();
        this.source = this.audioContext.createMediaElementSource(this.audioElement);
        this.source.connect(this.analyser);
        this.analyser.connect(this.audioContext.destination);

        this.analyser.fftSize = 64;
        this.bufferLength = this.analyser.frequencyBinCount;
        this.dataArray = new Uint8Array(this.bufferLength);

        this.animateWaveform();
    }

    animateWaveform() {
        if (!this.analyser) return;
        requestAnimationFrame(() => this.animateWaveform());
        if (!this.isPlaying && !this.audioElement.duration) return;
        this.analyser.getByteFrequencyData(this.dataArray);

        const waveBars = this.waveform.querySelectorAll('.wave-bar');
        waveBars.forEach((bar, index) => {
            const value = this.dataArray[index] || 0;
            const height = Math.max(10, (value / 255) * 80);
            bar.style.height = `${height}px`;
        });
    }

    loadVoices() {
        const voices = this.synth.getVoices();
        if (voices.length === 0) {
            this.voiceSelect.innerHTML = '<option value="">No voices available</option>';
            return;
        }

        this.voiceSelect.innerHTML = '';
        voices.forEach(voice => {
            const option = document.createElement('option');
            option.value = voice.name;
            option.textContent = `${voice.name} (${voice.lang})`;
            this.voiceSelect.appendChild(option);
        });

        this.filterVoices();
    }

    filterVoices() {
        const selectedLanguage = this.sourceLanguage.value;
        const voices = this.synth.getVoices();
        this.voiceSelect.innerHTML = '';

        const filteredVoices = voices.filter(voice => voice.lang.startsWith(selectedLanguage));
        if (filteredVoices.length === 0) {
            const option = document.createElement('option');
            option.value = '';
            option.textContent = 'No voices available for selected language';
            this.voiceSelect.appendChild(option);
        } else {
            filteredVoices.forEach(voice => {
                const option = document.createElement('option');
                option.value = voice.name;
                option.textContent = `${voice.name} (${voice.lang})`;
                this.voiceSelect.appendChild(option);
            });
        }
    }

    updateCharCount() { this.charCount.textContent = this.textInput.value.length; }
    updateRateValue() { this.rateValue.textContent = `${this.rate.value}x`; }
    updatePitchValue() { this.pitchValue.textContent = this.pitch.value; }
    updateVolumeValue() { this.volumeValue.textContent = `${this.volume.value}%`; }

    async speakText() {
        const text = this.textInput.value.trim();
        if (!text) { this.showStatus('Please enter text', 'error'); return; }
        if (this.isPlaying || this.isPaused) this.stopSpeech();

        this.utterance = new SpeechSynthesisUtterance(text);
        const selectedVoice = this.synth.getVoices().find(v => v.name === this.voiceSelect.value);
        if (selectedVoice) this.utterance.voice = selectedVoice;

        this.utterance.rate = parseFloat(this.rate.value);
        this.utterance.pitch = parseFloat(this.pitch.value);
        this.utterance.volume = parseFloat(this.volume.value) / 100;

        this.utterance.onstart = () => { this.isPlaying = true; this.updateButtonStates(); this.showStatus('Speaking...', 'speaking'); };
        this.utterance.onend = () => { this.isPlaying = false; this.updateButtonStates(); this.showStatus('Speech completed', 'ready'); };
        this.utterance.onerror = (e) => { this.isPlaying = false; this.updateButtonStates(); this.showStatus(`Speech error: ${e.error}`, 'error'); };

        this.synth.speak(this.utterance);
        this.showStatus('Starting speech synthesis...', 'speaking');
    }

    showComingSoonMessage(event) {
        event.preventDefault();
        const tooltip = this.translateBtn.parentElement.querySelector('.coming-soon-tooltip');
        tooltip.classList.add('show');
        
        setTimeout(() => {
            tooltip.classList.remove('show');
        }, 2000);
    }

    // ========== TRANSLATION FEATURE - COMING SOON ==========
    // Uncomment the code below when translation feature is ready
    
    // async translateAndSpeak() {
    //     const text = this.textInput.value.trim();
    //     if (!text) { this.showStatus('Please enter text', 'error'); return; }

    //     try {
    //         this.showStatus('Translating...', 'speaking');
    //         const translatedText = await this.callLibreTranslate(text, this.sourceLanguage.value, this.targetLanguage.value);

    //         this.translationPreview.innerHTML = `
    //             <div class="translation-result">
    //                 <div class="original-text"><strong>Original:</strong> ${text}</div>
    //                 <div class="translated-text"><strong>Translated:</strong> ${translatedText}</div>
    //             </div>
    //         `;

    //         const originalText = this.textInput.value;
    //         this.textInput.value = translatedText;
    //         await this.speakText();
    //         this.textInput.value = originalText;

    //     } catch (error) {
    //         this.showStatus('Translation failed: ' + error.message, 'error');
    //     }
    // }

    // async callLibreTranslate(text, source, target) {
    //     const response = await fetch('https://libretranslate.com/translate', {
    //         method: 'POST',
    //         headers: { 'Content-Type': 'application/json' },
    //         body: JSON.stringify({
    //             q: text,
    //             source: source,
    //             target: target,
    //             format: "text"
    //         })
    //     });
    //     if (!response.ok) throw new Error('Translation API error');
    //     const data = await response.json();
    //     return data.translatedText;
    // }
    
    // ========== END OF TRANSLATION FEATURE ==========

    pauseSpeech() { if (this.isPlaying && !this.isPaused) { this.synth.pause(); this.isPaused = true; this.isPlaying = false; this.updateButtonStates(); this.showStatus('Speech paused', 'paused'); } }
    resumeSpeech() { if (this.isPaused) { this.synth.resume(); this.isPaused = false; this.isPlaying = true; this.updateButtonStates(); this.showStatus('Speech resumed', 'speaking'); } }
    stopSpeech() { this.synth.cancel(); this.isPlaying = false; this.isPaused = false; this.updateButtonStates(); this.showStatus('Speech stopped', 'ready'); }
    updateButtonStates() {
        this.speakBtn.disabled = this.isPlaying || this.isPaused;
        // translateBtn is always disabled (coming soon feature)
        this.pauseBtn.disabled = !this.isPlaying || this.isPaused;
        this.resumeBtn.disabled = !this.isPaused;
        this.stopBtn.disabled = !this.isPlaying && !this.isPaused;
    }

    showStatus(message, type) {
        const statusText = this.statusIndicator.querySelector('span') || document.createElement('span');
        if (!this.statusIndicator.querySelector('span')) {
            const icon = this.statusIndicator.querySelector('i');
            this.statusIndicator.innerHTML = '';
            this.statusIndicator.appendChild(icon);
            this.statusIndicator.appendChild(statusText);
        }
        statusText.textContent = message;
        const icon = this.statusIndicator.querySelector('i');
        icon.className = 'fas fa-circle';
        switch (type) {
            case 'ready': icon.classList.add('status-ready'); break;
            case 'speaking': icon.classList.add('status-speaking'); break;
            case 'paused': icon.classList.add('status-paused'); break;
            case 'error': icon.classList.add('status-error'); break;
        }
    }

    toggleAudioPlayback() { if (this.audioElement.paused) { this.audioElement.play(); this.playAudioBtn.innerHTML = '<i class="fas fa-pause"></i>'; } else { this.audioElement.pause(); this.playAudioBtn.innerHTML = '<i class="fas fa-play"></i>'; } }
    updateProgress() { if (this.audioElement.duration) { const progress = (this.audioElement.currentTime / this.audioElement.duration) * 100; this.progressFill.style.width = `${progress}%`; this.currentTime.textContent = this.formatTime(this.audioElement.currentTime); } }
    updateTotalTime() { if (this.audioElement.duration) this.totalTime.textContent = this.formatTime(this.audioElement.duration); }
    seekAudio(event) { if (!this.audioElement.duration) return; const rect = this.progressBar.getBoundingClientRect(); const percent = (event.clientX - rect.left) / rect.width; this.audioElement.currentTime = percent * this.audioElement.duration; }
    onAudioEnd() { this.playAudioBtn.innerHTML = '<i class="fas fa-play"></i>'; this.progressFill.style.width = '0%'; this.currentTime.textContent = '0:00'; }
    formatTime(seconds) { const mins = Math.floor(seconds / 60); const secs = Math.floor(seconds % 60); return `${mins}:${secs.toString().padStart(2,'0')}`; }
    downloadAudio() { this.showStatus('Audio download feature would be implemented with a TTS API', 'info'); }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    if (!('speechSynthesis' in window)) { alert('Your browser does not support Web Speech API.'); return; }
    new VoiceFlowPro();
});

// Register Service Worker (non-invasive; does not change app logic)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./service-worker.js')
            .catch((err) => console.warn('SW registration failed:', err));
    });
}
