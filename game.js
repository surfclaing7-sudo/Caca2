class FNAF {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.night = 1;
        this.time = 0;
        this.power = 100;
        this.maxPower = 100;
        this.gameOver = false;
        this.won = false;
        
        this.animatronics = [
            { name: 'Freddy', x: 0, y: 0, location: 'Stage', active: false, aggression: 1 },
            { name: 'Bonnie', x: 100, y: 100, location: 'Left Hall', active: false, aggression: 1 },
            { name: 'Chica', x: 900, y: 100, location: 'Right Hall', active: false, aggression: 1 },
            { name: 'Foxy', x: 50, y: 500, location: 'Pirate Cove', active: false, aggression: 1 }
        ];
        
        this.leftDoorClosed = false;
        this.rightDoorClosed = false;
        this.cameraActive = false;
        
        this.setupEventListeners();
        this.gameLoop();
    }
    
    setupEventListeners() {
        document.getElementById('cameraBtn').addEventListener('click', () => this.toggleCamera());
        document.getElementById('leftDoorBtn').addEventListener('click', () => this.toggleLeftDoor());
        document.getElementById('rightDoorBtn').addEventListener('click', () => this.toggleRightDoor());
        document.addEventListener('keydown', (e) => this.handleKeyPress(e));
    }
    
    handleKeyPress(e) {
        if (e.key === 'c' || e.key === 'C') this.toggleCamera();
        if (e.key === 'q' || e.key === 'Q') this.toggleLeftDoor();
        if (e.key === 'e' || e.key === 'E') this.toggleRightDoor();
    }
    
    toggleCamera() {
        if (!this.gameOver && !this.won) {
            this.cameraActive = !this.cameraActive;
            if (this.cameraActive) this.power -= 5;
        }
    }
    
    toggleLeftDoor() {
        if (!this.gameOver && !this.won && this.power > 0) {
            this.leftDoorClosed = !this.leftDoorClosed;
            if (this.leftDoorClosed) this.power -= 2;
        }
    }
    
    toggleRightDoor() {
        if (!this.gameOver && !this.won && this.power > 0) {
            this.rightDoorClosed = !this.rightDoorClosed;
            if (this.rightDoorClosed) this.power -= 2;
        }
    }
    
    updateGame() {
        if (this.gameOver || this.won) return;
        
        this.time += 0.0167;
        this.power -= 0.1;
        
        if (this.power < 0) {
            this.power = 0;
            this.gameOver = true;
            alert('POWER OUTAGE! The animatronics got you!');
            return;
        }
        
        this.animatronics.forEach(anim => {
            anim.aggression = this.night * 0.5;
            if (Math.random() < anim.aggression * 0.01) {
                anim.active = true;
            }
        });
        
        if (this.time > 360) {
            this.won = true;
            alert('Night ' + this.night + ' Survived! Moving to Night ' + (this.night + 1));
            this.nextNight();
        }
        
        this.updateHUD();
    }
    
    updateHUD() {
        document.getElementById('nightNumber').textContent = this.night;
        document.getElementById('powerPercent').textContent = Math.floor(this.power);
        
        const hours = 12 + Math.floor(this.time / 60);
        const minutes = Math.floor(this.time % 60);
        document.getElementById('timeDisplay').textContent = 
            (hours > 12 ? hours - 12 : hours) + ':' + minutes.toString().padStart(2, '0') + ' ' + (hours >= 12 ? 'AM' : 'PM');
    }
    
    nextNight() {
        this.night++;
        this.time = 0;
        this.power = 100;
        this.gameOver = false;
        this.won = false;
        this.leftDoorClosed = false;
        this.rightDoorClosed = false;
        this.animatronics.forEach(anim => anim.active = false);
    }
    
    draw() {
        this.ctx.fillStyle = '#1a1a1a';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        if (this.cameraActive) {
            this.drawCameraView();
        } else {
            this.drawOfficeView();
        }
        
        if (this.gameOver) {
            this.drawGameOver();
        } else if (this.won) {
            this.drawWinScreen();
        }
    }
    
    drawOfficeView() {
        this.ctx.fillStyle = '#333';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        this.ctx.fillStyle = '#fff';
        this.ctx.font = '20px Arial';
        this.ctx.fillText('Office View', 50, 50);
        
        this.ctx.fillStyle = this.leftDoorClosed ? '#ff0000' : '#00ff00';
        this.ctx.fillRect(50, 200, 100, 200);
        this.ctx.fillStyle = '#fff';
        this.ctx.fillText('Left Door', 55, 315);
        
        this.ctx.fillStyle = this.rightDoorClosed ? '#ff0000' : '#00ff00';
        this.ctx.fillRect(this.canvas.width - 150, 200, 100, 200);
        this.ctx.fillStyle = '#fff';
        this.ctx.fillText('Right Door', this.canvas.width - 145, 315);
    }
    
    drawCameraView() {
        this.ctx.fillStyle = '#000';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        this.ctx.strokeStyle = '#00ff00';
        this.ctx.lineWidth = 3;
        this.ctx.strokeRect(50, 50, this.canvas.width - 100, this.canvas.height - 100);
        
        this.ctx.fillStyle = '#00ff00';
        this.ctx.font = '20px Arial';
        this.ctx.fillText('Security Camera Feed', 100, 100);
        
        this.animatronics.forEach((anim, idx) => {
            if (anim.active) {
                this.ctx.fillStyle = '#ff0000';
                this.ctx.fillRect(100 + idx * 150, 200, 40, 40);
                this.ctx.fillText(anim.name, 100 + idx * 150, 260);
            }
        });
    }
    
    drawGameOver() {
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        this.ctx.fillStyle = '#ff0000';
        this.ctx.font = 'bold 60px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('GAME OVER', this.canvas.width / 2, this.canvas.height / 2);
    }
    
    drawWinScreen() {
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        this.ctx.fillStyle = '#00ff00';
        this.ctx.font = 'bold 60px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('YOU SURVIVED!', this.canvas.width / 2, this.canvas.height / 2);
    }
    
    gameLoop() {
        this.updateGame();
        this.draw();
        requestAnimationFrame(() => this.gameLoop());
    }
}

window.addEventListener('load', () => {
    new FNAF();
};