class Bullet {
    constructor(x, y, speedy, color = '#fff', type = 'normal') {
        this.x = x;
        this.y = y;
        this.width = 4;
        this.height = 10;
        this.speedy = speedy;
        this.color = color;
        this.markedForDeletion = false;
        this.type = type;

        if (this.type === 'big') {
            this.width = 12;
            this.height = 30;
        }
    }

    update() {
        this.y += this.speedy;
        if (this.y < 0 || this.y > 800) this.markedForDeletion = true;
    }

    draw(ctx) {
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x, this.y, this.width, this.height);
    }
}

class Item {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.width = 20;
        this.height = 20;
        this.speedY = 2;
        this.markedForDeletion = false;

        const types = ['speed_up', 'move_fast', 'big_shot', 'double_shot', 'shield'];
        this.type = types[Math.floor(Math.random() * types.length)];
    }

    update() {
        this.y += this.speedY;
        if (this.y > 800) this.markedForDeletion = true;
    }

    draw(ctx) {
        ctx.fillStyle = '#FFD700';
        ctx.beginPath();
        ctx.arc(this.x + 10, this.y + 10, 10, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#000';
        ctx.font = '10px Arial';
        ctx.fillText('?', this.x + 8, this.y + 14);
    }
}

class Bunker {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.width = 60;
        this.height = 40;
        this.hp = 5;
        this.markedForDeletion = false;
    }

    draw(ctx) {
        const opacity = this.hp / 5;
        ctx.fillStyle = `rgba(0, 255, 255, ${opacity})`;
        ctx.fillRect(this.x, this.y, this.width, this.height);

        if (this.hp < 5) {
            ctx.strokeStyle = '#000';
            ctx.beginPath();
            ctx.moveTo(this.x, this.y);
            ctx.lineTo(this.x + 20, this.y + 20);
            ctx.stroke();
        }
    }

    hit() {
        this.hp--;
        if (this.hp <= 0) this.markedForDeletion = true;
    }
}

class Player {
    constructor(game) {
        this.game = game;
        this.width = 50;
        this.height = 30;
        this.x = this.game.width / 2 - this.width / 2;
        this.y = this.game.height - this.height - 20;
        this.speed = 5;
        this.bullets = [];
        this.shootTimer = 0;
        this.shootInterval = 50; // Slower shooting

        this.isPoweredUp = false;
        this.powerUpType = 'none';
        this.powerUpTimer = 0;
    }

    update() {
        if (this.game.keys.ArrowLeft) this.x -= this.speed;
        if (this.game.keys.ArrowRight) this.x += this.speed;

        if (this.x < 0) this.x = 0;
        if (this.x + this.width > this.game.width) this.x = this.game.width - this.width;

        if (this.powerUpTimer > 0) {
            this.powerUpTimer--;
            if (this.powerUpTimer <= 0) {
                this.deactivatePowerUp();
            }
        }

        if (this.shootTimer > 0) this.shootTimer--;
        if (this.game.keys.Space && this.shootTimer <= 0) {
            this.shoot();
        }

        this.bullets.forEach(bullet => bullet.update());
        this.bullets = this.bullets.filter(bullet => !bullet.markedForDeletion);
    }

    draw(ctx) {
        ctx.fillStyle = '#0f0';
        ctx.beginPath();
        ctx.moveTo(this.x + this.width / 2, this.y);
        ctx.lineTo(this.x + this.width, this.y + this.height);
        ctx.lineTo(this.x, this.y + this.height);
        ctx.fill();

        if (this.powerUpType === 'shield') {
            ctx.strokeStyle = '#00ffff';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(this.x + this.width / 2, this.y + this.height / 2, 40, 0, Math.PI * 2);
            ctx.stroke();
        }

        this.bullets.forEach(bullet => bullet.draw(ctx));
    }

    shoot() {
        const bulletSpeed = -7;
        let type = 'normal';
        let color = '#ff0';

        if (this.powerUpType === 'big_shot') type = 'big';

        if (this.powerUpType === 'double_shot') {
            this.bullets.push(new Bullet(this.x, this.y, bulletSpeed, color, type));
            this.bullets.push(new Bullet(this.x + this.width - 4, this.y, bulletSpeed, color, type));
        } else {
            this.bullets.push(new Bullet(this.x + this.width / 2 - 2, this.y, bulletSpeed, color, type));
        }

        this.shootInterval = (this.powerUpType === 'speed_up') ? 10 : 50; // Reset to 50
        this.shootTimer = this.shootInterval;
    }

    activatePowerUp(type) {
        this.isPoweredUp = true;
        this.powerUpType = type;
        this.powerUpTimer = 600;
        this.game.showItemName(type);

        if (type === 'move_fast') this.speed = 10;
        else this.speed = 5;
    }

    deactivatePowerUp() {
        this.isPoweredUp = false;
        this.powerUpType = 'none';
        this.speed = 5;
        this.game.clearItemName();
    }
}

class Enemy {
    constructor(game, x, y, type = 'normal') {
        this.game = game;
        this.x = x;
        this.y = y;
        this.type = type;
        this.width = 40;
        this.height = 30;
        this.markedForDeletion = false;
        this.bullets = [];
        this.hp = 1;

        if (this.type === 'boss') {
            this.width = 200;
            this.height = 100;
            this.hp = 10;
        }
    }

    update(navX, navY) {
        if (this.type === 'boss') {
            this.x += navX * 1.5;
        } else {
            this.x += navX;
            this.y += navY;
        }
    }

    draw(ctx) {
        if (this.type === 'boss') {
            ctx.fillStyle = '#f0f';
            ctx.fillRect(this.x, this.y, this.width, this.height);
            ctx.fillStyle = '#000';
            ctx.fillRect(this.x + 40, this.y + 30, 30, 30);
            ctx.fillRect(this.x + 130, this.y + 30, 30, 30);

            ctx.fillStyle = 'red';
            ctx.fillRect(this.x, this.y - 10, this.width, 5);
            ctx.fillStyle = 'green';
            ctx.fillRect(this.x, this.y - 10, this.width * (this.hp / 10), 5);
        } else {
            ctx.fillStyle = '#f00';
            ctx.fillRect(this.x, this.y, this.width, this.height);
            ctx.fillStyle = '#000';
            ctx.fillRect(this.x + 10, this.y + 10, 5, 5);
            ctx.fillRect(this.x + 25, this.y + 10, 5, 5);
        }
    }

    shoot() {
        const bulletSpeed = 5;
        this.bullets.push(new Bullet(this.x + this.width / 2, this.y + this.height, bulletSpeed, '#ff0000'));
    }

    hit(damage) {
        this.hp -= damage;
        if (this.hp <= 0) {
            this.markedForDeletion = true;
        }
    }
}

class Game {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.width = this.canvas.width;
        this.height = this.canvas.height;

        this.state = 'start';
        this.level = 1;
        this.score = 0;
        this.lives = 3;

        this.keys = {
            ArrowLeft: false,
            ArrowRight: false,
            Space: false
        };

        this.player = new Player(this);
        this.enemies = [];
        this.items = [];
        this.bunkers = [];
        this.enemyDirection = 1;
        this.enemyMoveSpeed = 1;
        this.enemyStepDown = 0;

        this.initInput();
        this.loop = this.loop.bind(this);
        requestAnimationFrame(this.loop);
    }

    initInput() {
        window.addEventListener('keydown', e => {
            if (e.code === 'ArrowLeft') this.keys.ArrowLeft = true;
            if (e.code === 'ArrowRight') this.keys.ArrowRight = true;
            if (e.code === 'Space') {
                this.keys.Space = true;
                if (this.state === 'start' || this.state === 'gameover' || this.state === 'win') {
                    this.startGame();
                }
            }
        });

        window.addEventListener('keyup', e => {
            if (e.code === 'ArrowLeft') this.keys.ArrowLeft = false;
            if (e.code === 'ArrowRight') this.keys.ArrowRight = false;
            if (e.code === 'Space') this.keys.Space = false;
        });

        const btnLeft = document.getElementById('btn-left');
        const btnRight = document.getElementById('btn-right');
        const btnFire = document.getElementById('btn-fire');

        const addTouchBox = (elem, key) => {
            elem.addEventListener('touchstart', (e) => { e.preventDefault(); this.keys[key] = true; });
            elem.addEventListener('touchend', (e) => { e.preventDefault(); this.keys[key] = false; });
            elem.addEventListener('mousedown', (e) => { this.keys[key] = true; });
            elem.addEventListener('mouseup', (e) => { this.keys[key] = false; });
        };

        if (btnLeft && btnRight && btnFire) {
            addTouchBox(btnLeft, 'ArrowLeft');
            addTouchBox(btnRight, 'ArrowRight');

            btnFire.addEventListener('touchstart', (e) => {
                e.preventDefault();
                this.keys.Space = true;
                if (this.state !== 'playing') this.startGame();
            });
            btnFire.addEventListener('touchend', (e) => { e.preventDefault(); this.keys.Space = false; });
            btnFire.addEventListener('mousedown', (e) => {
                this.keys.Space = true;
                if (this.state !== 'playing') this.startGame();
            });
            btnFire.addEventListener('mouseup', (e) => { this.keys.Space = false; });
        }

        document.querySelectorAll('.overlay').forEach(el => {
            el.addEventListener('touchstart', () => {
                if (this.state !== 'playing') this.startGame();
            });
            el.addEventListener('click', () => {
                if (this.state !== 'playing') this.startGame();
            });
        });
    }

    startGame() {
        this.level = 1;
        this.score = 0;
        this.lives = 3;
        this.state = 'playing';
        this.player = new Player(this);
        this.createLevel(this.level);
        this.updateUI();

        document.getElementById('start-screen').classList.add('hidden');
        document.getElementById('game-over-screen').classList.add('hidden');
        document.getElementById('win-screen').classList.add('hidden');
    }

    createLevel(level) {
        this.enemies = [];
        this.items = [];
        this.bunkers = [];
        this.enemyDirection = 1;
        this.enemyStepDown = 0;

        if (level !== 5 && level !== 10) {
            for (let i = 0; i < 4; i++) {
                this.bunkers.push(new Bunker(100 + i * 180, 500));
            }
        }

        if (level === 5 || level === 10) {
            this.enemies.push(new Enemy(this, this.width / 2 - 100, 50, 'boss'));
        } else {
            const totalEnemies = 5 + (level - 1) * 3;
            const maxCols = 8;

            for (let i = 0; i < totalEnemies; i++) {
                const row = Math.floor(i / maxCols);
                const col = i % maxCols;
                const isLastRow = row === Math.floor((totalEnemies - 1) / maxCols);
                const itemsInThisRow = isLastRow ? (totalEnemies % maxCols) || maxCols : maxCols;
                const rowWidth = itemsInThisRow * 60;
                const startX = (this.width - rowWidth) / 2 + 10;

                this.enemies.push(new Enemy(this, startX + col * 60, 50 + row * 50, 'normal'));
            }
        }
    }

    loop() {
        this.update();
        this.draw();
        requestAnimationFrame(this.loop);
    }

    update() {
        if (this.state !== 'playing') return;

        this.player.update();
        this.items.forEach(item => item.update());
        this.items = this.items.filter(item => !item.markedForDeletion);
        this.bunkers = this.bunkers.filter(b => !b.markedForDeletion);

        // Enemy Logic
        let hitEdge = false;
        let reachBottom = false;

        // Dynamic Speed
        const totalEnemiesStart = 5 + (this.level - 1) * 3;
        const currentCount = this.enemies.filter(e => e.type !== 'boss').length;
        const speedMultiplier = 1 + (totalEnemiesStart - currentCount) * 0.15;

        let currentMoveSpeed = (this.enemyMoveSpeed * speedMultiplier);
        if (currentMoveSpeed > 6) currentMoveSpeed = 6;

        this.enemies.forEach(enemy => {
            if (enemy.type !== 'boss' && (enemy.x + enemy.width > this.width || enemy.x < 0)) {
                hitEdge = true;
            }
            if (enemy.y + enemy.height > this.player.y) {
                reachBottom = true;
            }
        });

        if (reachBottom) {
            this.lives = 0;
            this.gameOver();
            return;
        }

        if (hitEdge) {
            this.enemyDirection *= -1;
            this.enemyStepDown = 20;
        } else {
            this.enemyStepDown = 0;
        }

        const time = Date.now() / 500;

        this.enemies.forEach(enemy => {
            let moveX = currentMoveSpeed * this.enemyDirection;
            let moveY = this.enemyStepDown;

            if (enemy.type !== 'boss') {
                moveY += Math.sin(time + enemy.x * 0.05) * 1.5;
            }
            enemy.update(moveX, moveY);
        });

        if (this.enemies.length === 1 && this.enemies[0].type === 'boss') {
            const boss = this.enemies[0];
            if (boss.x <= 0 || boss.x + boss.width >= this.width) {
                this.enemyDirection *= -1;
            }
        }

        const baseRate = 0.005;
        if (this.enemies.length > 0 && Math.random() < baseRate + (0.01 / (this.enemies.length + 1))) {
            const shooter = this.enemies[Math.floor(Math.random() * this.enemies.length)];
            if (shooter.type === 'boss' && Math.random() < 0.3) shooter.shoot();
            else if (shooter.type !== 'boss') shooter.shoot();
        }

        // Interactions
        this.enemies.forEach(enemy => {
            enemy.bullets.forEach(bullet => {
                bullet.update();
                // Hit Player
                if (this.checkCollision(bullet, this.player)) {
                    bullet.markedForDeletion = true;
                    if (this.player.powerUpType === 'shield') {

                    } else {
                        this.playerHit();
                    }
                }
                // Hit Bunker
                this.bunkers.forEach(bunker => {
                    if (this.checkCollision(bullet, bunker)) {
                        bullet.markedForDeletion = true;
                        bunker.hit();
                    }
                });
            });
            enemy.bullets = enemy.bullets.filter(b => !b.markedForDeletion);
        });

        this.player.bullets.forEach(bullet => {
            // Hit Enemy
            this.enemies.forEach(enemy => {
                if (!bullet.markedForDeletion && !enemy.markedForDeletion) {
                    if (this.checkCollision(bullet, enemy)) {
                        bullet.markedForDeletion = true;
                        enemy.hit(1);
                        if (enemy.markedForDeletion) {
                            this.score += (enemy.type === 'boss' ? 1000 : 10);
                            this.updateUI();
                            // Drop Item (10% chance)
                            if (Math.random() < 0.1) {
                                this.items.push(new Item(enemy.x, enemy.y));
                            }
                        }
                    }
                }
            });
            // Hit Bunker
            this.bunkers.forEach(bunker => {
                if (!bullet.markedForDeletion && this.checkCollision(bullet, bunker)) {
                    bullet.markedForDeletion = true;
                    bunker.hit();
                }
            });
        });

        this.items.forEach(item => {
            if (this.checkCollision(item, this.player)) {
                item.markedForDeletion = true;
                this.player.activatePowerUp(item.type);
            }
        });

        this.enemies = this.enemies.filter(e => !e.markedForDeletion);

        if (this.enemies.length === 0) {
            this.level++;
            if (this.level > 10) {
                this.state = 'win';
                document.getElementById('win-screen').classList.remove('hidden');
                document.getElementById('win-score').innerText = this.score;
            } else {
                this.createLevel(this.level);
                this.updateUI();
            }
        }
    }

    playerHit() {
        this.lives--;
        this.player.deactivatePowerUp();
        this.updateUI();
        if (this.lives <= 0) {
            this.gameOver();
        }
    }

    gameOver() {
        this.state = 'gameover';
        document.getElementById('game-over-screen').classList.remove('hidden');
        document.getElementById('final-score').innerText = this.score;
    }

    draw() {
        this.ctx.fillStyle = '#0d0d15';
        this.ctx.fillRect(0, 0, this.width, this.height);

        if (this.state === 'playing') {
            this.bunkers.forEach(b => b.draw(this.ctx));
            this.items.forEach(i => i.draw(this.ctx));
            this.player.draw(this.ctx);
            this.enemies.forEach(enemy => {
                enemy.draw(this.ctx);
                enemy.bullets.forEach(b => b.draw(this.ctx));
            });
        }
    }

    checkCollision(rect1, rect2) {
        return (
            rect1.x < rect2.x + rect2.width &&
            rect1.x + rect1.width > rect2.x &&
            rect1.y < rect2.y + rect2.height &&
            rect1.y + rect1.height > rect2.y
        );
    }

    updateUI() {
        document.getElementById('score').innerText = this.score;
        document.getElementById('level').innerText = this.level;
        document.getElementById('lives').innerText = this.lives;
    }

    showItemName(type) {
        const itemDisplay = document.getElementById('item-display');
        const itemName = document.getElementById('item-name');

        itemDisplay.classList.remove('hidden');

        const names = {
            'speed_up': '공격 속도 증가!',
            'move_fast': '이동 속도 증가!',
            'big_shot': '거대 총알!',
            'double_shot': '더블 샷!',
            'shield': '보호막 생성!'
        };
        itemName.innerText = names[type] || type;
    }

    clearItemName() {
        document.getElementById('item-display').classList.add('hidden');
    }
}

window.onload = () => {
    const game = new Game('gameCanvas');
};
