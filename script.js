document.addEventListener('DOMContentLoaded', () => {
    // --- DOM Elements ---
    const fileInput = document.getElementById('file-input');
    const fileNameDisplay = document.getElementById('file-name');
    const uploadStep = document.getElementById('upload-step');
    const confirmStep = document.getElementById('confirm-step');
    const startControls = document.getElementById('start-controls');
    const totalCountDisplay = document.getElementById('total-count');
    const startRaceBtn = document.getElementById('start-race-btn');
    const resetBtn = document.getElementById('reset-btn');
    const nextBtn = document.getElementById('next-btn');
    const setupSection = document.getElementById('setup-section');
    const raceSection = document.getElementById('race-section');
    const resultSection = document.getElementById('result-section');
    const winnerNameDisplay = document.getElementById('winner-name');
    const winnerIconContainer = document.getElementById('winner-icon');
    const playAgainBtn = document.getElementById('play-again-btn');
    const backToSetupBtn = document.getElementById('back-to-setup-btn');
    const removeWinnerBtn = document.getElementById('remove-winner-btn');
    const errorMessage = document.getElementById('error-message');
    const canvas = document.getElementById('race-canvas');
    const ctx = canvas.getContext('2d');
    const confettiCanvas = document.getElementById('confetti-canvas');
    const confettiCtx = confettiCanvas.getContext('2d');
    const introVideo = document.getElementById('intro-video');

    // --- State ---
    let allNames = [];
    let raceEntities = [];
    let animationId = null;
    let isRacing = false;
    const FINISH_LINE_X_PERCENT = 0.92; 

    // Confetti State
    let particles = [];

    // --- Configuration ---
    const MAX_RACE_ENTITIES = 200;
    const INTRO_VIDEO_SRC = '0_Cat_Christmas_720x720.mp4';

    // --- Helper Functions ---
    const showError = (msg) => {
        errorMessage.textContent = msg;
        errorMessage.classList.remove('hidden');
        setTimeout(() => errorMessage.classList.add('hidden'), 5000);
    };

    const hideError = () => errorMessage.classList.add('hidden');

    const showSection = (section) => {
        [setupSection, raceSection, resultSection].forEach(s => s.classList.add('hidden'));
        section.classList.remove('hidden');
    };

    const hideAllSections = () => {
        [setupSection, raceSection, resultSection].forEach(s => s.classList.add('hidden'));
    };

    // --- Confetti Engine ---
    const createConfetti = () => {
        const colors = ['#ff4757', '#ffa502', '#2ed573', '#1e90ff', '#ffffff', '#ff6b81', '#70a1ff'];
        particles = [];
        for (let i = 0; i < 150; i++) {
            particles.push({
                x: Math.random() * confettiCanvas.width,
                y: Math.random() * confettiCanvas.height - confettiCanvas.height,
                size: Math.random() * 8 + 4,
                color: colors[Math.floor(Math.random() * colors.length)],
                speed: Math.random() * 3 + 2,
                angle: Math.random() * Math.PI * 2,
                rotation: Math.random() * 0.2 - 0.1
            });
        }
    };

    const updateConfetti = () => {
        confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
        particles.forEach((p, i) => {
            p.y += p.speed;
            p.x += Math.sin(p.angle) * 1;
            p.angle += p.rotation;

            confettiCtx.fillStyle = p.color;
            confettiCtx.save();
            confettiCtx.translate(p.x, p.y);
            confettiCtx.rotate(p.angle);
            confettiCtx.fillRect(-p.size/2, -p.size/2, p.size, p.size);
            confettiCtx.restore();

            if (p.y > confettiCanvas.height) particles.splice(i, 1);
        });
        if (particles.length > 0) {
            requestAnimationFrame(updateConfetti);
        }
    };

    const celebrate = () => {
        confettiCanvas.width = window.innerWidth;
        confettiCanvas.height = window.innerHeight;
        createConfetti();
        updateConfetti();
    };

    // --- Teddy Bear Drawing ---
    const drawTeddyBear = (container) => {
        container.innerHTML = '';
        const canvas = document.createElement('canvas');
        canvas.width = 150;
        canvas.height = 150;
        container.appendChild(canvas);
        const ctx = canvas.getContext('2d');

        ctx.save();
        ctx.translate(75, 75);

        // Ears
        ctx.fillStyle = '#8B4513'; 
        ctx.beginPath();
        ctx.arc(-30, -30, 20, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(30, -30, 20, 0, Math.PI * 2);
        ctx.fill();

        // Inner Ears
        ctx.fillStyle = '#D2B48C'; 
        ctx.beginPath();
        ctx.arc(-30, -30, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(30, -30, 12, 0, Math.PI * 2);
        ctx.fill();

        // Head/Face
        ctx.fillStyle = '#A52A2A';
        ctx.beginPath();
        ctx.arc(0, -10, 35, 0, Math.PI * 2);
        ctx.fill();

        // Muzzle
        ctx.fillStyle = '#D2B48C';
        ctx.beginPath();
        ctx.ellipse(0, 5, 18, 14, 0, 0, Math.PI * 2);
        ctx.fill();

        // Eyes
        ctx.fillStyle = '#000';
        ctx.beginPath();
        ctx.arc(-15, -15, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(15, -15, 3, 0, Math.PI * 2);
        ctx.fill();

        // Nose
        ctx.fillStyle = '#3d2b1f';
        ctx.beginPath();
        ctx.arc(0, 0, 5, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    };

    // --- File Parsing ---
    fileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;

        fileNameDisplay.textContent = file.name;
        const extension = file.name.split('.').pop().toLowerCase();

        if (extension === 'csv') {
            parseCSV(file);
        } else if (extension === 'xlsx') {
            parseXLSX(file);
        } else {
            showError('Unsupported file format. Please upload .csv or .xlsx');
        }
    });

    function parseCSV(file) {
        Papa.parse(file, {
            complete: (results) => {
                processParsedData(results.data);
            },
            error: (err) => showError('Error parsing CSV: ' + err.message)
        });
    }

    function parseXLSX(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = new Uint8Array(e.target.result);
                const workbook = XLSX.read(data, { type: 'array' });
                const firstSheetName = workbook.SheetNames[0];
                const worksheet = workbook.Sheets[firstSheetName];
                const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
                processParsedData(jsonData);
            } catch (err) {
                showError('Error parsing XLSX: ' + err.message);
            }
        };
        reader.onerror = () => showError('Error reading XLSX file');
        reader.readAsArrayBuffer(file);
    }

    function processParsedData(data) {
        allNames = data.flat()
            .map(val => val?.toString().trim())
            .filter(val => val && val.length > 0);

        if (allNames.length === 0) {
            showError('No names found in the file.');
            return;
        }

        totalCountDisplay.textContent = allNames.length;
        hideError();
        
        // Transition to Confirm Step
        uploadStep.classList.add('hidden');
        confirmStep.classList.remove('hidden');
    }

    // --- Race Logic ---
    class Entity {
        constructor(name, y, color) {
            this.name = name;
            this.x = 30; 
            this.y = y;
            this.velocity = Math.random() * 2 + 1;
            this.acceleration = 0;
            this.finished = false;
            this.color = color;
            this.size = 30;
        }

        update(finishLineX) {
            if (this.finished) return;
            this.acceleration = (Math.random() - 0.48) * 0.2; 
            this.velocity += this.acceleration;
            if (this.velocity < 1) this.velocity = 1;
            if (this.velocity > 12) this.velocity = 12;
            this.x += this.velocity;

            if (this.x >= finishLineX) {
                this.x = finishLineX;
                this.finished = true;
                return true;
            }
            return false;
        }

        draw(ctx) {
            ctx.font = 'bold 16px sans-serif';
            ctx.fillStyle = '#2f3542';
            ctx.textAlign = 'left';
            ctx.fillText(this.name, this.x + 25, this.y);

            ctx.save();
            ctx.translate(this.x, this.y);
            ctx.fillStyle = '#FFD700';
            ctx.beginPath();
            ctx.ellipse(0, 0, 18, 14, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(12, -10, 10, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#000';
            ctx.beginPath();
            ctx.arc(15, -12, 2, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#FF8C00';
            ctx.beginPath();
            ctx.moveTo(20, -10);
            ctx.lineTo(28, -8);
            ctx.lineTo(20, -6);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
        }
    }

    const startRace = () => {
        // Use all names in pool, capped at MAX_RACE_ENTITIES
        let countToRace = allNames.length;
        
        if (countToRace < 2) {
            showError('Not enough names in the pool to race!');
            return;
        }

        if (countToRace > MAX_RACE_ENTITIES) {
            countToRace = MAX_RACE_ENTITIES;
        }

        const actualCount = countToRace;
        const shuffled = [...allNames].sort(() => 0.5 - Math.random());
        const selectedNames = shuffled.slice(0, actualCount);

        raceEntities = [];
        canvas.width = canvas.offsetWidth;
        canvas.height = canvas.offsetHeight;

        const padding = 40;
        const availableHeight = canvas.height - (padding * 2);
        const laneHeight = availableHeight / actualCount;

        for (let i = 0; i < actualCount; i++) {
            const y = padding + (i * laneHeight) + (laneHeight / 2);
            const color = `hsl(${Math.random() * 360}, 70%, 40%)`;
            raceEntities.push(new Entity(selectedNames[i], y, color));
        }

        isRacing = true;
        showSection(raceSection);
        requestAnimationFrame(gameLoop);
    };

    const gameLoop = () => {
        if (!isRacing) return;

        ctx.fillStyle = '#dfe4ea';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.strokeStyle = 'rgba(206, 212, 220, 0.5)';
        ctx.lineWidth = 1;
        const padding = 40;
        const availableHeight = canvas.height - (padding * 2);
        const laneHeight = availableHeight / raceEntities.length;
        
        for(let i = 0; i <= raceEntities.length; i++) {
            const y = padding + (i * laneHeight);
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(canvas.width, y);
            ctx.stroke();
        }

        const finishLineX = canvas.width * FINISH_LINE_X_PERCENT;
        ctx.strokeStyle = '#ff4757';
        ctx.setLineDash([8, 8]);
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(finishLineX, 0);
        ctx.lineTo(finishLineX, canvas.height);
        ctx.stroke();
        ctx.setLineDash([]);

        let winner = null;
        for (const entity of raceEntities) {
            if (entity.update(finishLineX) && !winner) {
                winner = entity;
            }
            entity.draw(ctx);
        }

        if (winner) {
            isRacing = false;
            cancelAnimationFrame(animationId);
            setTimeout(() => announceWinner(winner.name), 600);
        } else {
            animationId = requestAnimationFrame(gameLoop);
        }
    };

    const announceWinner = (name) => {
        winnerNameDisplay.textContent = name;
        showSection(resultSection);
        drawTeddyBear(winnerIconContainer);
        celebrate();
    };

    // --- Event Listeners ---
    startRaceBtn.addEventListener('click', () => {
        hideAllSections();
        introVideo.src = INTRO_VIDEO_SRC;
        introVideo.style.display = 'block';
        introVideo.play();
        
        introVideo.onended = () => {
            introVideo.style.display = 'none';
            startRace();
        };
    });

    resetBtn.addEventListener('click', () => {
        allNames = [];
        fileInput.value = '';
        fileNameDisplay.textContent = 'No file selected';
        uploadStep.classList.remove('hidden');
        confirmStep.classList.add('hidden');
        startControls.classList.add('hidden');
    });

    playAgainBtn.addEventListener('click', () => {
        hideAllSections();
        introVideo.src = INTRO_VIDEO_SRC;
        introVideo.style.display = 'block';
        introVideo.play();
        
        introVideo.onended = () => {
            introVideo.style.display = 'none';
            startRace();
        };
    });

    backToSetupBtn.addEventListener('click', () => {
        uploadStep.classList.remove('hidden');
        confirmStep.classList.add('hidden');
        startControls.classList.add('hidden');
        showSection(setupSection);
    });

    nextBtn.addEventListener('click', () => {
        confirmStep.classList.add('hidden');
        startControls.classList.remove('hidden');
    });

    removeWinnerBtn.addEventListener('click', () => {
        const winnerName = winnerNameDisplay.textContent;
        const index = allNames.indexOf(winnerName);
        
        if (index !== -1) {
            allNames.splice(index, 1);
            totalCountDisplay.textContent = allNames.length;
            
            if (allNames.length < 2) {
                showError('Not enough names left!');
                showSection(setupSection);
                uploadStep.classList.remove('hidden');
                confirmStep.classList.add('hidden');
                startControls.classList.add('hidden');
            } else {
                hideAllSections();
                introVideo.src = INTRO_VIDEO_SRC;
                introVideo.style.display = 'block';
                introVideo.play();
                
                introVideo.onended = () => {
                    introVideo.style.display = 'none';
                    startRace();
                };
            }
        } else {
            showError('Winner not found!');
        }
    });

    window.addEventListener('resize', () => {
        confettiCanvas.width = window.innerWidth;
        confettiCanvas.height = window.innerHeight;
    });
});
