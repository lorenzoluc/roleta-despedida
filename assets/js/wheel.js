/**
 * Wheel.js - Realistic Physics & Audio for Dual Wheels
 * Smooth, human-paced deceleration with equal visual segments.
 */

class PartyWheel {
    constructor(canvasId, options = {}) {
        this.canvas = document.getElementById(canvasId);
        if (!this.canvas) throw new Error(`Canvas #${canvasId} not found.`);
        this.ctx = this.canvas.getContext('2d');

        this.segments = options.segments || [];
        this.rimColor = options.rimColor || '#FFD700';
        this.pointerColor = options.pointerColor || '#EF4444';
        this.onSpinStart = options.onSpinStart || (() => {});
        this.onSpinEnd = options.onSpinEnd || (() => {});
        
        this.currentAngle = 0;
        this.isSpinning = false;
        this.lastTickSegment = -1;
        this.pointerBounce = 0;

        this.audioCtx = options.audioCtx || null;
        this.soundEnabled = true;

        this.computeSegmentAngles();
        this.initCanvas();
        this.draw();

        window.addEventListener('resize', () => {
            this.initCanvas();
            this.draw();
        });
    }

    // 100% equal visual slices
    computeSegmentAngles() {
        const num = this.segments.length;
        const sliceAngle = (Math.PI * 2) / num;
        this.segmentBounds = this.segments.map((s, i) => {
            const startAngle = i * sliceAngle;
            const endAngle = (i + 1) * sliceAngle;
            const centerAngle = (startAngle + endAngle) / 2;
            return { startAngle, endAngle, centerAngle, fraction: 1 / num };
        });
    }

    setAudioContext(ctx) {
        this.audioCtx = ctx;
    }

    playTickSound() {
        if (!this.soundEnabled || !this.audioCtx) return;
        try {
            if (this.audioCtx.state === 'suspended') {
                this.audioCtx.resume();
            }
            const osc = this.audioCtx.createOscillator();
            const gain = this.audioCtx.createGain();
            
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(620 + Math.random() * 150, this.audioCtx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(110, this.audioCtx.currentTime + 0.04);
            
            gain.gain.setValueAtTime(0.28, this.audioCtx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, this.audioCtx.currentTime + 0.04);
            
            osc.connect(gain);
            gain.connect(this.audioCtx.destination);
            
            osc.start();
            osc.stop(this.audioCtx.currentTime + 0.04);
        } catch (e) {}
    }

    initCanvas() {
        const rect = this.canvas.parentElement.getBoundingClientRect();
        const size = Math.min(rect.width, 220); 
        const dpr = window.devicePixelRatio || 1;
        
        this.width = size;
        this.height = size;
        this.canvas.width = size * dpr;
        this.canvas.height = size * dpr;
        this.canvas.style.width = `${size}px`;
        this.canvas.style.height = `${size}px`;
        
        this.ctx.resetTransform?.();
        this.ctx.scale(dpr, dpr);
        this.centerX = size / 2;
        this.centerY = size / 2;
        this.radius = (size / 2) - 14;
    }

    getSegmentAtTop() {
        let relativeAngle = ( (Math.PI * 1.5) - this.currentAngle ) % (Math.PI * 2);
        if (relativeAngle < 0) relativeAngle += Math.PI * 2;

        for (let i = 0; i < this.segmentBounds.length; i++) {
            const b = this.segmentBounds[i];
            if (relativeAngle >= b.startAngle && relativeAngle < b.endAngle) {
                return i;
            }
        }
        return 0;
    }

    /**
     * Smooth, readable spin easing into the target index
     */
    spinTo(targetIndex, durationMs = 4500) {
        if (this.isSpinning) return;
        this.isSpinning = true;
        this.onSpinStart();

        const targetBound = this.segmentBounds[targetIndex] || this.segmentBounds[0];
        
        // Gentle jitter in the middle of slice
        const sliceWidth = targetBound.endAngle - targetBound.startAngle;
        const jitter = (Math.random() - 0.5) * sliceWidth * 0.45;
        const desiredTargetAngle = targetBound.centerAngle + jitter;
        
        // 3 full spins for a smooth, readable speed (not a blur!)
        const fullSpins = 3;
        const totalRotation = (fullSpins * Math.PI * 2) + ((Math.PI * 1.5) - desiredTargetAngle);

        const startAngle = this.currentAngle % (Math.PI * 2);
        const delta = (totalRotation - startAngle) + (Math.PI * 2 * 2);
        const finalAngle = startAngle + delta;

        const startTime = performance.now();

        // Smooth cubic ease-out
        const easeOut = (t) => 1 - Math.pow(1 - t, 3.2);

        const animate = (now) => {
            const elapsed = now - startTime;
            const progress = Math.min(1, elapsed / durationMs);
            const easedProgress = easeOut(progress);

            this.currentAngle = startAngle + delta * easedProgress;

            const currentSeg = this.getSegmentAtTop();
            if (currentSeg !== this.lastTickSegment) {
                this.lastTickSegment = currentSeg;
                this.pointerBounce = 1.0;
                this.playTickSound();
                if ('vibrate' in navigator && progress < 0.8) {
                    navigator.vibrate(10);
                }
            }

            this.pointerBounce *= 0.84;
            this.draw();

            if (progress < 1) {
                requestAnimationFrame(animate);
            } else {
                this.isSpinning = false;
                this.pointerBounce = 0;
                this.draw();
                this.onSpinEnd(this.segments[targetIndex]);
            }
        };

        requestAnimationFrame(animate);
    }

    draw() {
        const { ctx, centerX, centerY, radius, segments, segmentBounds } = this;
        ctx.clearRect(0, 0, this.width, this.height);

        if (!segments || segments.length === 0) return;

        ctx.save();
        ctx.translate(centerX, centerY);

        // 1. Shadow
        ctx.save();
        ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(0, 0, radius + 5, 0, Math.PI * 2);
        ctx.fillStyle = '#0f1123';
        ctx.fill();
        ctx.restore();

        // 2. Outer rim
        ctx.beginPath();
        ctx.arc(0, 0, radius + 5, 0, Math.PI * 2);
        ctx.lineWidth = 5;
        ctx.strokeStyle = this.rimColor;
        ctx.stroke();

        // 3. Wheel Slices
        ctx.save();
        ctx.rotate(this.currentAngle);

        for (let i = 0; i < segments.length; i++) {
            const seg = segments[i];
            const bound = segmentBounds[i];

            // Slice background
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.arc(0, 0, radius, bound.startAngle, bound.endAngle);
            ctx.closePath();
            
            ctx.fillStyle = seg.color;
            ctx.fill();

            // Divider line
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
            ctx.lineWidth = 1.6;
            ctx.stroke();

            // Text
            ctx.save();
            ctx.rotate(bound.centerAngle);
            ctx.textAlign = 'right';
            ctx.textBaseline = 'middle';
            
            ctx.fillStyle = seg.textColor || '#FFFFFF';
            
            // Clean typography, responsive
            const fontSize = Math.max(10, Math.min(13, this.width / 17.5));
            ctx.font = `bold ${fontSize}px 'Outfit', -apple-system, sans-serif`;
            
            ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
            ctx.shadowBlur = 2;
            
            const displayText = seg.shortName || seg.name;
            ctx.fillText(displayText, radius - 12, 0);

            ctx.restore();
        }

        // 4. Outer Pins
        for (let i = 0; i < segmentBounds.length; i++) {
            const angle = segmentBounds[i].startAngle;
            const px = Math.cos(angle) * (radius - 2);
            const py = Math.sin(angle) * (radius - 2);

            ctx.beginPath();
            ctx.arc(px, py, 2.2, 0, Math.PI * 2);
            ctx.fillStyle = '#FFFFFF';
            ctx.fill();
        }

        ctx.restore();

        // 5. Center Hub
        const hubRadius = radius * 0.22;
        ctx.beginPath();
        ctx.arc(0, 0, hubRadius, 0, Math.PI * 2);
        ctx.fillStyle = '#1e1b4b';
        ctx.fill();
        ctx.strokeStyle = this.rimColor;
        ctx.lineWidth = 2.2;
        ctx.stroke();

        // 6. Pointer at top
        ctx.save();
        ctx.translate(0, -radius - 1);
        const bounceOffset = Math.sin(this.pointerBounce * Math.PI) * 6;
        ctx.rotate(bounceOffset * (Math.PI / 180));

        ctx.beginPath();
        ctx.moveTo(0, 14);
        ctx.lineTo(-8, -8);
        ctx.quadraticCurveTo(0, -4, 8, -8);
        ctx.closePath();

        ctx.fillStyle = this.pointerColor;
        ctx.shadowColor = 'rgba(0,0,0,0.4)';
        ctx.shadowBlur = 3;
        ctx.fill();

        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 1.6;
        ctx.stroke();

        ctx.restore();

        ctx.restore();
    }
}
