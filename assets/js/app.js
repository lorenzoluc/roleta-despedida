/**
 * App.js - Main Controller (English)
 * 
 * - Equal visual slices
 * - Calibrated probabilities: Lucas 30%, Joao 30%, Max 20%, Jefferson 20%
 * - Lucas Kiss boosted to 50%
 * - "No Filter Question" dropped to 5%-8% (rare)
 * - First-time welcome explanation modal
 */

document.addEventListener('DOMContentLoaded', () => {
    // 1. Shared Audio Context
    let sharedAudioCtx = null;
    function getAudioContext() {
        if (!sharedAudioCtx) {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            if (AudioContext) sharedAudioCtx = new AudioContext();
        }
        if (sharedAudioCtx && sharedAudioCtx.state === 'suspended') {
            sharedAudioCtx.resume();
        }
        return sharedAudioCtx;
    }

    // 2. Elements
    const btnSpin = document.getElementById('btnSpin');
    const partPersonEl = document.getElementById('partPerson');
    const partActionEl = document.getElementById('partAction');
    const winnerModal = document.getElementById('winnerModal');
    const qrModal = document.getElementById('qrModal');
    const introModal = document.getElementById('introModal');
    const btnOpenHelp = document.getElementById('btnOpenHelp');
    const btnCloseIntro = document.getElementById('btnCloseIntro');

    // 3. First-time Visitor Check (Auto-open How It Works)
    const hasSeenIntro = localStorage.getItem('bachelor_intro_seen_v1');
    if (!hasSeenIntro && introModal) {
        setTimeout(() => {
            introModal.classList.add('active');
        }, 350);
    }

    if (btnCloseIntro) {
        btnCloseIntro.addEventListener('click', () => {
            localStorage.setItem('bachelor_intro_seen_v1', 'true');
            introModal.classList.remove('active');
        });
    }

    if (btnOpenHelp) {
        btnOpenHelp.addEventListener('click', () => {
            introModal.classList.add('active');
        });
    }

    // 4. Initialize Wheels
    const wheelPerson = new PartyWheel('wheelCanvasPerson', {
        segments: SQUAD_PARTICIPANTS,
        rimColor: '#FFD700',
        pointerColor: '#FFD700'
    });

    const wheelAction = new PartyWheel('wheelCanvasAction', {
        segments: ALL_ACTIONS,
        rimColor: '#FF1493',
        pointerColor: '#FF1493'
    });

    // Celebration Sound
    function playCelebrationSound() {
        const ctx = getAudioContext();
        if (!ctx || !wheelPerson.soundEnabled) return;
        const notes = [523.25, 659.25, 783.99, 1046.50];
        notes.forEach((freq, idx) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            const start = ctx.currentTime + idx * 0.08;
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, start);
            gain.gain.setValueAtTime(0.25, start);
            gain.gain.exponentialRampToValueAtTime(0.001, start + 0.35);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(start);
            osc.stop(start + 0.35);
        });
    }

    // Confetti
    function launchConfetti() {
        if (typeof confetti === 'function') {
            confetti({
                particleCount: 80,
                spread: 70,
                origin: { y: 0.6 },
                colors: ['#FFD700', '#FF1493', '#00D2D3', '#FF4757', '#FFFFFF']
            });
            setTimeout(() => {
                confetti({
                    particleCount: 40,
                    angle: 60,
                    spread: 55,
                    origin: { x: 0 }
                });
                confetti({
                    particleCount: 40,
                    angle: 120,
                    spread: 55,
                    origin: { x: 1 }
                });
            }, 250);
        }
    }

    // 5. Show Clean Challenge Card
    function showFinalResult(result) {
        const { participant, action, displayText } = result;

        const winnerPersonTag = document.getElementById('winnerPersonTag');
        const winnerActionTag = document.getElementById('winnerActionTag');
        const winnerChallengeText = document.getElementById('winnerChallengeText');

        winnerPersonTag.textContent = `${participant.name}`;
        winnerPersonTag.style.background = participant.color;
        winnerPersonTag.style.color = participant.textColor;

        winnerActionTag.textContent = `${action.name}`;
        winnerActionTag.style.background = action.color;
        winnerActionTag.style.color = action.textColor;

        // Clean, direct challenge text
        winnerChallengeText.textContent = displayText;

        btnSpin.disabled = false;
        btnSpin.innerHTML = '<span>SPIN THE WHEELS</span>';

        playCelebrationSound();
        launchConfetti();
        winnerModal.classList.add('active');
    }

    // 6. Spin Handler (Smooth & Suspenseful)
    btnSpin.addEventListener('click', () => {
        const audioCtx = getAudioContext();
        wheelPerson.setAudioContext(audioCtx);
        wheelAction.setAudioContext(audioCtx);

        // Weighted draw
        const result = sortearDestino();
        const { participant, action } = result;

        const personIdx = SQUAD_PARTICIPANTS.findIndex(p => p.id === participant.id);
        const actionIdx = ALL_ACTIONS.findIndex(a => a.id === action.id);

        btnSpin.disabled = true;
        btnSpin.innerHTML = '<span>SPINNING...</span>';

        partPersonEl.textContent = 'Spinning...';
        partActionEl.textContent = 'Spinning...';

        // Person wheel lands at 4.2 seconds
        wheelPerson.onSpinEnd = (p) => {
            partPersonEl.textContent = p.name;
            if ('vibrate' in navigator) navigator.vibrate(40);
        };

        // Action wheel lands at 5.6 seconds (1.4s suspense gap)
        wheelAction.onSpinEnd = (a) => {
            partActionEl.textContent = a.shortName;
            setTimeout(() => {
                showFinalResult(result);
            }, 300);
        };

        wheelPerson.spinTo(personIdx, 4200);
        wheelAction.spinTo(actionIdx, 5600);
    });

    // Spin Again from Card
    const btnSpinAgain = document.getElementById('btnSpinAgain');
    btnSpinAgain.addEventListener('click', () => {
        winnerModal.classList.remove('active');
        setTimeout(() => btnSpin.click(), 200);
    });

    // Close Modals
    document.querySelectorAll('.modal-close-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.modal-overlay').forEach(m => m.classList.remove('active'));
            localStorage.setItem('bachelor_intro_seen_v1', 'true');
        });
    });

    // 7. QR Code
    const btnOpenQr = document.getElementById('btnOpenQr');
    const qrContainer = document.getElementById('qrCodeContainer');
    const qrUrlInput = document.getElementById('qrUrlInput');
    let qrInstance = null;

    function renderQRCode(url) {
        qrContainer.innerHTML = '';
        qrInstance = new QRCode(qrContainer, {
            text: url,
            width: 170,
            height: 170,
            colorDark: "#0B0E1B",
            colorLight: "#FFFFFF",
            correctLevel: QRCode.CorrectLevel.H
        });
    }

    btnOpenQr.addEventListener('click', () => {
        const currentUrl = window.location.href;
        qrUrlInput.value = currentUrl;
        renderQRCode(currentUrl);
        qrModal.classList.add('active');
    });

    qrUrlInput.addEventListener('input', (e) => {
        const val = e.target.value.trim() || window.location.href;
        renderQRCode(val);
    });

    const btnCopyLink = document.getElementById('btnCopyLink');
    btnCopyLink.addEventListener('click', () => {
        navigator.clipboard.writeText(qrUrlInput.value).then(() => {
            const original = btnCopyLink.innerHTML;
            btnCopyLink.innerHTML = 'Link Copied!';
            setTimeout(() => btnCopyLink.innerHTML = original, 2000);
        });
    });

    // Download PNG
    const btnDownloadCracha = document.getElementById('btnDownloadCracha');
    btnDownloadCracha.addEventListener('click', () => {
        const qrCanvas = qrContainer.querySelector('canvas');
        if (!qrCanvas) return;

        const c = document.createElement('canvas');
        c.width = 600;
        c.height = 800;
        const ctx = c.getContext('2d');

        const bg = ctx.createLinearGradient(0, 0, 600, 800);
        bg.addColorStop(0, '#0F172A');
        bg.addColorStop(1, '#1E1B4B');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, 600, 800);

        ctx.lineWidth = 10;
        ctx.strokeStyle = '#FFD700';
        ctx.strokeRect(15, 15, 570, 770);

        ctx.fillStyle = '#FFD700';
        ctx.font = 'bold 36px Outfit, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText("JOAO'S BACHELOR PARTY", 300, 75);

        ctx.fillStyle = '#F8FAFC';
        ctx.font = 'bold 20px Outfit, sans-serif';
        ctx.fillText('Joao • Lucas • Max • Jefferson', 300, 115);

        ctx.fillStyle = '#FF1493';
        ctx.font = '900 24px Outfit, sans-serif';
        ctx.fillText('SCAN & SPIN THE ROULETTE', 300, 168);

        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.roundRect(135, 210, 330, 330, [20]);
        ctx.fill();

        ctx.drawImage(qrCanvas, 160, 235, 280, 280);

        ctx.fillStyle = '#FEF08A';
        ctx.font = 'bold 20px Outfit, sans-serif';
        ctx.fillText('Point your phone camera here!', 300, 600);

        ctx.fillStyle = '#CBD5E1';
        ctx.font = '16px Outfit, sans-serif';
        ctx.fillText('Spin the wheels and challenge the crew!', 300, 640);

        const a = document.createElement('a');
        a.download = 'Bachelor_Roulette_QR.png';
        a.href = c.toDataURL('image/png');
        a.click();
    });

    // Mute
    const btnMute = document.getElementById('btnMute');
    btnMute.addEventListener('click', () => {
        wheelPerson.soundEnabled = !wheelPerson.soundEnabled;
        wheelAction.soundEnabled = !wheelAction.soundEnabled;
        btnMute.textContent = wheelPerson.soundEnabled ? '🔊' : '🔇';
    });
});
