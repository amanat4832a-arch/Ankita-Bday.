// --- Page Navigation Logic ---
function nextPage(currentId, nextId) {
    document.getElementById(currentId).classList.remove('active');
    document.getElementById(nextId).classList.add('active');
}

// --- Realistic Petal Animation ---
const canvas = document.getElementById('bgCanvas');
const ctx = canvas.getContext('2d');
let width, height;
let petals = [];
let targetPetalCount = 45; // Normal amount of flowers

function resizeCanvas() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

class Petal {
    constructor() {
        this.x = Math.random() * width;
        this.y = Math.random() * height - height;
        this.size = Math.random() * 4 + 3; // Petal size
        this.speedY = Math.random() * 1 + 0.8; // Falling speed
        this.speedX = Math.random() * 0.5 - 0.25; // Swaying speed
        this.angle = Math.random() * 360;
        this.spin = Math.random() * 0.04 - 0.02; // Spin rate
        this.sway = Math.random() * 0.02;
        this.swayOffset = Math.random() * Math.PI * 2;
    }
    update() {
        this.y += this.speedY;
        // natural swaying motion
        this.x += this.speedX + Math.sin(this.swayOffset) * 0.8;
        this.swayOffset += this.sway;
        this.angle += this.spin;

        if (this.y > height) {
            this.y = -20;
            this.x = Math.random() * width;
        }
    }
    draw() {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.angle);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.beginPath();
        
        // Realistic curved petal shape instead of circle
        ctx.moveTo(0, -this.size);
        ctx.bezierCurveTo(this.size * 1.5, -this.size, this.size * 1.5, this.size * 2, 0, this.size * 2);
        ctx.bezierCurveTo(-this.size * 1.5, this.size * 2, -this.size * 1.5, -this.size, 0, -this.size);
        
        ctx.fill();
        ctx.restore();
    }
}

// Initial petals
for (let i = 0; i < targetPetalCount; i++) {
    petals.push(new Petal());
}

function animateCanvas() {
    ctx.clearRect(0, 0, width, height);
    
    // Gradually reduce petals if target is changed (for butterfly screen)
    if (petals.length > targetPetalCount) {
        petals.pop(); // Removes one petal per frame smoothly
    }

    petals.forEach(petal => {
        petal.update();
        petal.draw();
    });
    requestAnimationFrame(animateCanvas);
}
animateCanvas();

// --- Butterfly Mini-Game Logic ---
let butterflies = [];
let butterfliesLeft = 5;
let gameActive = false;

// Slightly tweaked SVG for better look
const butterflySVG = `
    <svg viewBox="0 0 100 100" width="100%" height="100%">
        <g class="wing wing-left">
            <path d="M50 50 C 5 15, -5 65, 45 85 Z" fill="#ffffff" stroke="#a1c4fd" stroke-width="2" />
        </g>
        <g class="wing wing-right">
            <path d="M50 50 C 95 15, 105 65, 55 85 Z" fill="#ffffff" stroke="#a1c4fd" stroke-width="2" />
        </g>
        <rect x="48" y="42" width="4" height="28" fill="#e0e0e0" rx="2"/>
    </svg>
`;

function startButterflyGame() {
    // Transition to game page
    nextPage('page3', 'page4');
    
    // REDUCE PETALS here so butterflies are easier to see
    targetPetalCount = 10; 

    const gameArea = document.getElementById('gameArea');
    gameArea.innerHTML = '';
    butterflies = [];
    butterfliesLeft = 5;
    document.getElementById('butterflyCount').innerText = `Butterflies left: ${butterfliesLeft}`;
    gameActive = true;

    for (let i = 0; i < 5; i++) {
        let b = document.createElement('div');
        b.className = 'butterfly';
        b.innerHTML = butterflySVG;
        
        // Slower velocities for realistic flying
        let bObj = {
            element: b,
            x: Math.random() * (window.innerWidth - 100),
            y: Math.random() * (window.innerHeight - 100),
            vx: (Math.random() - 0.5) * 4, 
            vy: (Math.random() - 0.5) * 4, 
            active: true
        };

        b.onclick = () => catchButterfly(bObj);
        gameArea.appendChild(b);
        butterflies.push(bObj);
    }
    animateButterflies();
}

function catchButterfly(bObj) {
    if (!bObj.active) return;
    bObj.active = false;
    bObj.element.style.transform += ' scale(0)';
    bObj.element.style.opacity = '0';
    
    setTimeout(() => bObj.element.remove(), 300);
    
    butterfliesLeft--;
    document.getElementById('butterflyCount').innerText = `Butterflies left: ${butterfliesLeft}`;
    
    if (butterfliesLeft === 0) {
        gameActive = false;
        // Bring petals back for end screen!
        targetPetalCount = 45; 
        for (let i = petals.length; i < targetPetalCount; i++) {
            petals.push(new Petal());
        }
        setTimeout(() => nextPage('page4', 'page5'), 800);
    }
}

function animateButterflies() {
    if (!gameActive) return;

    butterflies.forEach(b => {
        if (b.active) {
            b.x += b.vx;
            b.y += b.vy;

            // Smoother flutter
            b.vx += (Math.random() - 0.5) * 0.8;
            b.vy += (Math.random() - 0.5) * 0.8;

            // Slower Max Speed
            const maxSpeed = 2.5;
            if (b.vx > maxSpeed) b.vx = maxSpeed;
            if (b.vx < -maxSpeed) b.vx = -maxSpeed;
            if (b.vy > maxSpeed) b.vy = maxSpeed;
            if (b.vy < -maxSpeed) b.vy = -maxSpeed;

            // Bounce off walls smoothly
            if (b.x < 0 || b.x > window.innerWidth - 70) b.vx *= -1;
            if (b.y < 0 || b.y > window.innerHeight - 70) b.vy *= -1;

            b.x = Math.max(0, Math.min(b.x, window.innerWidth - 70));
            b.y = Math.max(0, Math.min(b.y, window.innerHeight - 70));

            // Rotate butterfly towards flying direction
            const angle = Math.atan2(b.vy, b.vx) * (180 / Math.PI) + 90;
            b.element.style.transform = `translate(${b.x}px, ${b.y}px) rotate(${angle}deg)`;
        }
    });

    requestAnimationFrame(animateButterflies);
}