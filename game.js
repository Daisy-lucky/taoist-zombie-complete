/**
 * 道御僵尸 - 完整设计版
 * 基于 GAME_DESIGN.md 完整实现
 */

const CONFIG = {
    TILE_SIZE: 35, MAP_WIDTH: 70, MAP_HEIGHT: 50, FPS: 60,
    RESOURCE_TICK: 1000, ZOMBIE_START_WAVE: 5,
};

const RESOURCES = {
    xianghuo: { name: '香火', icon: '🙏', baseCap: 2000 },
    lingshi: { name: '灵石', icon: '💎', baseCap: 1000 },
    fuzhi: { name: '符纸', icon: '📜', baseCap: 1000 },
    zhusha: { name: '朱砂', icon: '🔴', baseCap: 1000 },
    wood: { name: '木材', icon: '🪵', baseCap: 2000 },
    stone: { name: '石材', icon: '🪨', baseCap: 1500 },
    daofa: { name: '道法点', icon: '⭐', baseCap: 500 },
};

const BUILDINGS = {
    // 资源建筑
    daoguan: { name: '道观', icon: '🏛️', type: 'resource', cost: { wood: 100, stone: 50 }, production: { xianghuo: 3, daofa: 0.02 }, hp: 800, desc: '道教圣地，产出香火和道法点' },
    minju: { name: '民居', icon: '🏠', type: 'resource', cost: { wood: 50 }, production: { xianghuo: 1 }, hp: 200, desc: '普通民居，产出少量香火' },
    lingshi_kuang: { name: '灵石矿', icon: '💎', type: 'resource', cost: { wood: 150, stone: 100 }, production: { lingshi: 0.25 }, hp: 350, desc: '开采灵石的高级矿场' },
    fuzhi_fang: { name: '符纸坊', icon: '📜', type: 'resource', cost: { wood: 200, xianghuo: 100 }, production: { fuzhi: 2.5 }, hp: 300, desc: '制作符纸的工坊' },
    zhusha_kuang: { name: '朱砂矿', icon: '🔴', type: 'resource', cost: { wood: 150, stone: 100 }, production: { zhusha: 0.4 }, hp: 350, desc: '开采朱砂的矿场' },
    farm: { name: '伐木场', icon: '🪵', type: 'resource', cost: { xianghuo: 50 }, production: { wood: 6 }, hp: 250, desc: '采集木材' },
    quarry: { name: '采石场', icon: '🪨', type: 'resource', cost: { wood: 100, xianghuo: 100 }, production: { stone: 4 }, hp: 300, desc: '开采石材' },
    
    // 防御建筑
    wood_fence: { name: '木栅栏', icon: '🚧', type: 'defense', cost: { wood: 25 }, hp: 80, defense: true, desc: '基础防御，延迟僵尸' },
    stone_wall: { name: '石墙', icon: '🧱', type: 'defense', cost: { stone: 45 }, hp: 280, defense: true, desc: '坚固的石墙' },
    bagua: { name: '八卦阵', icon: '☯️', type: 'defense', cost: { fuzhi: 50, zhusha: 20, lingshi: 10 }, hp: 200, range: 100, damage: 6, desc: '范围减速并伤害僵尸' },
    taowu_tower: { name: '桃木箭塔', icon: '🏹', type: 'defense', cost: { wood: 100, fuzhi: 20 }, hp: 320, range: 160, damage: 18, attackSpeed: 900, desc: '远程攻击，对僵尸特效' },
    leifa_tower: { name: '雷法塔', icon: '⚡', type: 'defense', cost: { stone: 200, lingshi: 50, fuzhi: 100 }, hp: 450, range: 130, damage: 55, attackSpeed: 1800, desc: '强力范围雷电伤害' },
    talisman_trap: { name: '符咒陷阱', icon: '💣', type: 'defense', cost: { fuzhi: 30, zhusha: 10 }, hp: 50, damage: 120, trap: true, desc: '触发式爆炸伤害' },
    zhenzhu: { name: '镇尸柱', icon: '🗿', type: 'defense', cost: { stone: 150, zhusha: 50, lingshi: 30 }, hp: 500, range: 90, effect: 'stun', desc: '定身周围僵尸' },
    
    // 功能建筑
    liandan: { name: '炼丹房', icon: '⚗️', type: 'func', cost: { stone: 200, lingshi: 100 }, hp: 350, desc: '制作丹药，强化道士' },
    cangjing: { name: '藏经阁', icon: '📚', type: 'func', cost: { wood: 300, lingshi: 150 }, production: { daofa: 0.03 }, hp: 400, desc: '研究科技，产出道法点' },
    liangong: { name: '练功房', icon: '🥋', type: 'func', cost: { wood: 150, stone: 100 }, hp: 300, desc: '加速道士训练' },
    yiguan: { name: '医馆', icon: '🏥', type: 'func', cost: { wood: 200, stone: 100 }, hp: 350, healRate: 6, desc: '治疗受伤道士' },
    
    // 军事建筑
    zhaotai: { name: '招贤台', icon: '🚩', type: 'military', cost: { wood: 100, xianghuo: 200 }, hp: 450, desc: '招募道士' },
    yanwu: { name: '演武场', icon: '⚔️', type: 'military', cost: { wood: 200, stone: 150 }, hp: 500, attackBonus: 0.25, desc: '提升道士攻击力' },
    fatan: { name: '法坛', icon: '🔮', type: 'military', cost: { stone: 300, lingshi: 200, fuzhi: 150 }, hp: 550, spellPower: 100, desc: '释放全局法术' },
};

const TAOISTS = {
    fulu: { name: '符箓道士', icon: '🧙', cost: { xianghuo: 100, lingshi: 10, fuzhi: 20 }, hp: 100, attack: 16, range: 130, attackSpeed: 1400, desc: '远程攻击，制作符咒' },
    leifa: { name: '雷法道士', icon: '⚡', cost: { xianghuo: 150, lingshi: 30, fuzhi: 30 }, hp: 120, attack: 35, range: 110, attackSpeed: 1800, areaDamage: true, desc: '高爆发范围伤害' },
    jianxiu: { name: '剑修道士', icon: '🗡️', cost: { xianghuo: 120, lingshi: 20, fuzhi: 10 }, hp: 160, attack: 28, range: 50, attackSpeed: 900, desc: '近战高攻击' },
    danxiu: { name: '丹修道士', icon: '🧪', cost: { xianghuo: 150, lingshi: 40, fuzhi: 20 }, hp: 85, attack: 6, range: 90, attackSpeed: 1800, heal: true, healPower: 12, desc: '辅助治疗' },
    zhenfa: { name: '阵法师', icon: '☯️', cost: { xianghuo: 200, lingshi: 50, fuzhi: 50 }, hp: 95, attack: 22, range: 110, attackSpeed: 1600, buff: 'array', desc: '布置和强化法阵' },
};

const ZOMBIES = {
    normal: { name: '普通僵尸', hp: 100, attack: 10, speed: 0.5, damage: 5, reward: { xianghuo: 5, daofa: 0.5 }, color: '#2d5016' },
    fast: { name: '快速僵尸', hp: 75, attack: 8, speed: 1.3, damage: 4, reward: { xianghuo: 6, daofa: 0.5 }, color: '#3d6026' },
    strong: { name: '强壮僵尸', hp: 220, attack: 15, speed: 0.35, damage: 8, reward: { xianghuo: 10, daofa: 1 }, color: '#1d4006' },
    bomber: { name: '自爆僵尸', hp: 45, attack: 50, speed: 0.85, damage: 50, explode: true, explodeRange: 65, reward: { xianghuo: 8, daofa: 0.5 }, color: '#4a7036' },
    iron: { name: '铁甲尸', hp: 550, attack: 25, speed: 0.28, damage: 15, armor: 0.5, reward: { xianghuo: 30, lingshi: 5, daofa: 3 }, color: '#555555' },
    poison: { name: '毒尸', hp: 320, attack: 15, speed: 0.55, damage: 10, poison: true, reward: { xianghuo: 25, lingshi: 3, daofa: 2 }, color: '#2d7046' },
    flying: { name: '飞尸', hp: 270, attack: 20, speed: 1.1, damage: 12, fly: true, reward: { xianghuo: 25, lingshi: 5, daofa: 2 }, color: '#4d4d7d' },
    blood: { name: '血尸', hp: 420, attack: 30, speed: 0.45, damage: 15, lifesteal: 0.3, reward: { xianghuo: 30, lingshi: 5, daofa: 3 }, color: '#7d2d2d' },
    zombie_king: { name: '千年尸王', hp: 5500, attack: 50, speed: 0.38, damage: 30, boss: true, reward: { xianghuo: 500, lingshi: 100, daofa: 50 }, color: '#ffd700' },
    hanba: { name: '旱魃', hp: 8500, attack: 80, speed: 0.28, damage: 50, boss: true, burn: true, reward: { xianghuo: 800, lingshi: 200, daofa: 80 }, color: '#ff4400' },
    jiangchen: { name: '将臣', hp: 11000, attack: 100, speed: 0.45, damage: 60, boss: true, lifesteal: 0.5, reward: { xianghuo: 1000, lingshi: 300, daofa: 100 }, color: '#8b0000' },
};

const WAVES = {
    1: { count: 0, types: [], prepWave: true },
    2: { count: 0, types: [], prepWave: true },
    3: { count: 0, types: [], prepWave: true },
    4: { count: 0, types: [], prepWave: true },
    5: { count: 12, types: ['normal'], interval: 2200 },
    6: { count: 18, types: ['normal'], interval: 1900 },
    7: { count: 25, types: ['normal', 'fast'], interval: 1700 },
    8: { count: 32, types: ['normal', 'fast'], interval: 1550 },
    9: { count: 40, types: ['normal', 'fast', 'strong'], interval: 1400 },
    10: { count: 50, types: ['normal', 'fast', 'strong'], boss: 'zombie_king', interval: 1300 },
    11: { count: 60, types: ['normal', 'fast', 'strong', 'bomber'], interval: 1200 },
    12: { count: 75, types: ['normal', 'fast', 'strong', 'bomber'], interval: 1100 },
    13: { count: 90, types: ['normal', 'fast', 'strong', 'iron'], interval: 1000 },
    14: { count: 110, types: ['normal', 'strong', 'iron', 'poison'], interval: 950 },
    15: { count: 135, types: ['fast', 'strong', 'iron', 'poison'], interval: 900 },
    16: { count: 160, types: ['normal', 'fast', 'strong', 'iron', 'poison', 'flying'], interval: 850 },
    17: { count: 190, types: ['strong', 'iron', 'poison', 'flying'], interval: 800 },
    18: { count: 220, types: ['iron', 'poison', 'flying', 'blood'], interval: 750 },
    19: { count: 260, types: ['poison', 'flying', 'blood'], interval: 700 },
    20: { count: 320, types: ['iron', 'poison', 'flying', 'blood'], boss: 'hanba', interval: 650 },
    21: { count: 320, types: ['iron', 'poison', 'flying', 'blood'], interval: 620 },
    22: { count: 370, types: ['poison', 'flying', 'blood'], interval: 570 },
    23: { count: 420, types: ['flying', 'blood'], interval: 520 },
    24: { count: 480, types: ['iron', 'blood'], interval: 470 },
    25: { count: 550, types: ['iron', 'poison', 'flying', 'blood'], boss: 'jiangchen', interval: 420 },
    26: { count: 550, types: ['iron', 'poison', 'flying', 'blood'], interval: 460 },
    27: { count: 650, types: ['poison', 'flying', 'blood'], interval: 410 },
    28: { count: 750, types: ['flying', 'blood'], interval: 360 },
    29: { count: 850, types: ['iron', 'blood'], interval: 310 },
    30: { count: 1100, types: ['all'], boss: 'jiangchen', interval: 260 },
    31: { count: 900, types: ['iron', 'poison', 'flying', 'blood'], interval: 310 },
    32: { count: 1000, types: ['poison', 'flying', 'blood'], interval: 285 },
    33: { count: 1150, types: ['flying', 'blood'], interval: 265 },
    34: { count: 1300, types: ['iron', 'blood'], interval: 245 },
    35: { count: 1500, types: ['iron', 'poison', 'flying', 'blood'], interval: 225 },
    36: { count: 1700, types: ['all'], interval: 205 },
    37: { count: 1900, types: ['all'], interval: 185 },
    38: { count: 2200, types: ['all'], interval: 165 },
    39: { count: 2500, types: ['all'], interval: 145 },
    40: { count: 3500, types: ['all'], bosses: ['zombie_king', 'hanba', 'jiangchen'], interval: 100 },
};

const SKILL_TREE = {
    fulu: {
        name: '符箓系', icon: '📜',
        skills: [
            { id: 'fulu_1', name: '基础符咒', icon: '📝', maxLevel: 3, cost: [1, 2, 3], effect: '符咒伤害 +10%' },
            { id: 'fulu_2', name: '驱邪符', icon: '✨', maxLevel: 3, cost: [2, 3, 4], effect: '解锁驱邪符' },
            { id: 'fulu_3', name: '五雷符', icon: '⚡', maxLevel: 3, cost: [3, 4, 5], effect: '解锁五雷符' },
            { id: 'fulu_4', name: '万符归宗', icon: '🌟', maxLevel: 1, cost: [10], effect: '终极符咒' },
        ]
    },
    leifa: {
        name: '雷法系', icon: '⚡',
        skills: [
            { id: 'leifa_1', name: '掌心雷', icon: '👋', maxLevel: 3, cost: [1, 2, 3], effect: '雷电伤害 +15%' },
            { id: 'leifa_2', name: '引雷术', icon: '🌩️', maxLevel: 3, cost: [2, 3, 4], effect: '解锁引雷术' },
            { id: 'leifa_3', name: '五雷轰顶', icon: '⛈️', maxLevel: 3, cost: [3, 4, 5], effect: '解锁五雷轰顶' },
            { id: 'leifa_4', name: '九天神雷', icon: '🌠', maxLevel: 1, cost: [10], effect: '终极雷法' },
        ]
    },
    jianfa: {
        name: '剑法系', icon: '🗡️',
        skills: [
            { id: 'jianfa_1', name: '御剑术', icon: '🗡️', maxLevel: 3, cost: [1, 2, 3], effect: '剑法伤害 +15%' },
            { id: 'jianfa_2', name: '剑罡', icon: '💫', maxLevel: 3, cost: [2, 3, 4], effect: '解锁剑罡' },
            { id: 'jianfa_3', name: '万剑归宗', icon: '⚔️', maxLevel: 3, cost: [3, 4, 5], effect: '解锁万剑归宗' },
            { id: 'jianfa_4', name: '诛仙剑阵', icon: '🌀', maxLevel: 1, cost: [10], effect: '终极剑法' },
        ]
    },
    danfa: {
        name: '丹法系', icon: '🧪',
        skills: [
            { id: 'danfa_1', name: '治疗术', icon: '💚', maxLevel: 3, cost: [1, 2, 3], effect: '治疗效果 +20%' },
            { id: 'danfa_2', name: '清心咒', icon: '🕊️', maxLevel: 3, cost: [2, 3, 4], effect: '解锁清心咒' },
            { id: 'danfa_3', name: '金刚咒', icon: '🛡️', maxLevel: 3, cost: [3, 4, 5], effect: '解锁金刚咒' },
            { id: 'danfa_4', name: '九转还魂', icon: '✨', maxLevel: 1, cost: [10], effect: '复活道士' },
        ]
    },
};

class Game {
    constructor() {
        this.canvas = document.getElementById('game-canvas');
        this.ctx = this.canvas.getContext('2d');
        this.minimap = document.getElementById('minimap');
        this.minimapCtx = this.minimap.getContext('2d');
        this.initCanvas();
        this.resetGame();
        this.setupEventListeners();
        this.renderBuildingsPanel();
        this.lastTime = 0;
        this.running = false;
        this.paused = false;
        this.gameSpeed = 1;
    }

    initCanvas() {
        const container = document.getElementById('canvas-container');
        this.canvas.width = container.clientWidth;
        this.canvas.height = container.clientHeight;
        this.minimap.width = 160;
        this.minimap.height = 160;
        window.addEventListener('resize', () => {
            this.canvas.width = container.clientWidth;
            this.canvas.height = container.clientHeight;
        });
    }

    resetGame() {
        this.wave = 0;
        this.waveInProgress = false;
        this.zombiesSpawned = 0;
        this.zombiesKilled = 0;
        this.resources = { xianghuo: 600, lingshi: 150, fuzhi: 80, zhusha: 80, wood: 400, stone: 150, daofa: 0 };
        this.buildings = [];
        this.taoists = [];
        this.zombies = [];
        this.projectiles = [];
        this.particles = [];
        this.base = { x: CONFIG.MAP_WIDTH * CONFIG.TILE_SIZE / 2, y: CONFIG.MAP_HEIGHT * CONFIG.TILE_SIZE / 2, hp: 1500, maxHp: 1500 };
        this.skills = {};
        Object.values(SKILL_TREE).forEach(tree => {
            tree.skills.forEach(skill => { this.skills[skill.id] = { level: 0, unlocked: false }; });
        });
        this.camera = { x: this.base.x - this.canvas.width / 2, y: this.base.y - this.canvas.height / 2 };
        this.selectedBuilding = null;
        this.placementMode = false;
        this.stats = { totalKills: 0, totalWaves: 0, playTime: 0 };
    }

    setupEventListeners() {
        this.canvas.addEventListener('mousedown', (e) => this.handleMouseDown(e));
        this.canvas.addEventListener('mousemove', (e) => this.handleMouseMove(e));
        this.canvas.addEventListener('mouseup', () => this.handleMouseUp());
        this.canvas.addEventListener('wheel', (e) => { e.preventDefault(); });
        this.canvas.addEventListener('contextmenu', (e) => { e.preventDefault(); this.cancelPlacement(); });
        document.addEventListener('keydown', (e) => this.handleKeyDown(e));
    }

    getMousePos(e) {
        const rect = this.canvas.getBoundingClientRect();
        return {
            x: e.clientX - rect.left + this.camera.x,
            y: e.clientY - rect.top + this.camera.y
        };
    }

    handleMouseDown(e) {
        const pos = this.getMousePos(e);
        if (this.placementMode && this.selectedBuilding) {
            this.placeBuilding(pos.x, pos.y);
        } else {
            this.selectEntity(pos.x, pos.y);
        }
    }

    handleMouseMove(e) {}
    handleMouseUp() {}

    handleKeyDown(e) {
        if (e.key === ' ') { this.togglePause(); }
        else if (e.key === 'Escape') { this.cancelPlacement(); }
        else if (['1','2','3','4'].includes(e.key)) {
            this.gameSpeed = parseInt(e.key);
            document.getElementById('speed-display').textContent = this.gameSpeed + 'x';
            this.showNotification(`游戏速度：${this.gameSpeed}x`);
        }
    }

    selectEntity(x, y) {
        for (let b of this.buildings) {
            const dx = x - b.x, dy = y - b.y;
            if (Math.sqrt(dx*dx + dy*dy) < CONFIG.TILE_SIZE) {
                this.selectedBuilding = b;
                return;
            }
        }
        for (let t of this.taoists) {
            const dx = x - t.x, dy = y - t.y;
            if (Math.sqrt(dx*dx + dy*dy) < 20) {
                this.selectedTaoist = t;
                return;
            }
        }
        this.selectedBuilding = null;
        this.selectedTaoist = null;
    }

    startGame() {
        document.getElementById('game-overlay').classList.add('hidden');
        this.resetGame();
        this.running = true;
        this.paused = false;
        this.lastTime = performance.now();
        this.gameLoop();
        this.resourceTick();
        this.startWave(1);
        this.showNotification('游戏开始！利用前 4 夜准备防御！');
    }

    togglePause() {
        this.paused = !this.paused;
        if (!this.paused) { this.lastTime = performance.now(); this.gameLoop(); }
        this.showNotification(this.paused ? '游戏暂停' : '游戏继续');
    }

    toggleSpeed() {
        this.gameSpeed = this.gameSpeed >= 4 ? 1 : this.gameSpeed + 1;
        document.getElementById('speed-display').textContent = this.gameSpeed + 'x';
        this.showNotification(`游戏速度：${this.gameSpeed}x`);
    }

    startWave(waveNum) {
        this.wave = waveNum;
        const waveConfig = WAVES[waveNum] || WAVES[5];
        document.getElementById('wave-num').textContent = waveNum;
        
        if (waveConfig.prepWave) {
            document.getElementById('night-status').textContent = '🌙 准备阶段';
            document.getElementById('night-status').style.color = '#4caf50';
            this.waveInProgress = false;
            this.showNotification(`第 ${waveNum} 夜 - 抓紧时间建设！`);
            setTimeout(() => { if (this.running && !this.paused) this.startWave(this.wave + 1); }, 35000 / this.gameSpeed);
        } else {
            this.waveInProgress = true;
            this.zombiesSpawned = 0;
            this.currentWaveConfig = waveConfig;
            if (waveNum === CONFIG.ZOMBIE_START_WAVE) {
                document.getElementById('night-warning').classList.add('show');
                setTimeout(() => document.getElementById('night-warning').classList.remove('show'), 3000);
                this.showNotification('⚠️ 第一波僵尸来袭！⚠️');
            }
            document.getElementById('night-status').textContent = '💀 僵尸进攻！';
            document.getElementById('night-status').style.color = '#ff4444';
            this.showNotification(`第 ${waveNum} 夜 - 僵尸来袭！`);
            this.spawnZombieLoop();
        }
    }

    spawnZombieLoop() {
        if (!this.waveInProgress || this.paused) {
            if (this.waveInProgress && this.zombies.length === 0 && this.zombiesSpawned >= this.currentWaveConfig.count) {
                this.completeWave();
            }
            setTimeout(() => this.spawnZombieLoop(), 100);
            return;
        }
        const waveConfig = this.currentWaveConfig;
        if (this.zombiesSpawned < waveConfig.count) {
            this.spawnZombie(waveConfig.types);
            this.zombiesSpawned++;
        }
        setTimeout(() => this.spawnZombieLoop(), waveConfig.interval / this.gameSpeed);
    }

    spawnZombie(types) {
        const type = types[Math.floor(Math.random() * types.length)];
        const config = ZOMBIES[type];
        if (!config) return;
        const side = Math.floor(Math.random() * 4);
        let x, y;
        const mapW = CONFIG.MAP_WIDTH * CONFIG.TILE_SIZE;
        const mapH = CONFIG.MAP_HEIGHT * CONFIG.TILE_SIZE;
        switch(side) {
            case 0: x = Math.random() * mapW; y = -50; break;
            case 1: x = mapW + 50; y = Math.random() * mapH; break;
            case 2: x = Math.random() * mapW; y = mapH + 50; break;
            case 3: x = -50; y = Math.random() * mapH; break;
        }
        this.zombies.push({
            ...config, x, y, maxHp: config.hp, type,
            id: Date.now() + Math.random(), attackCooldown: 0,
        });
    }

    completeWave() {
        this.waveInProgress = false;
        this.stats.totalWaves++;
        this.resources.xianghuo += 100 * this.wave;
        this.resources.lingshi += 25 * this.wave;
        this.resources.daofa += 6 * this.wave;
        this.showNotification(`第 ${this.wave} 夜防守成功！获得奖励！`);
        if (this.wave >= 40) { this.victory(); return; }
        setTimeout(() => this.startWave(this.wave + 1), 18000 / this.gameSpeed);
    }

    victory() {
        this.running = false; this.paused = true;
        document.getElementById('game-overlay').classList.remove('hidden');
        document.querySelector('.overlay-title').textContent = '🎉 胜利！';
        document.querySelector('.overlay-subtitle').textContent = '你成功抵御了 40 夜僵尸进攻！';
        this.showNotification('恭喜通关！');
    }

    gameOver() {
        this.running = false; this.paused = true;
        document.getElementById('game-overlay').classList.remove('hidden');
        document.querySelector('.overlay-title').textContent = '💀 游戏结束';
        document.querySelector('.overlay-subtitle').textContent = `你坚持到了第 ${this.wave} 夜`;
        this.showNotification('道观被摧毁，游戏结束！');
    }

    resourceTick() {
        setInterval(() => {
            if (this.paused || !this.running) return;
            for (let b of this.buildings) {
                const config = BUILDINGS[b.type];
                if (config && config.production) {
                    for (let [res, amount] of Object.entries(config.production)) {
                        this.addResource(res, amount * b.level);
                    }
                }
            }
            this.updateResourceUI();
        }, CONFIG.RESOURCE_TICK / this.gameSpeed);
    }

    addResource(type, amount) {
        const cap = RESOURCES[type]?.baseCap || 1000;
        this.resources[type] = Math.min(this.resources[type] + amount, cap);
    }

    spendResource(cost) {
        for (let [res, amount] of Object.entries(cost)) {
            if (this.resources[res] < amount) return false;
        }
        for (let [res, amount] of Object.entries(cost)) {
            this.resources[res] -= amount;
        }
        this.updateResourceUI();
        return true;
    }

    updateResourceUI() {
        for (let [key, value] of Object.entries(this.resources)) {
            const el = document.getElementById(`res-${key}`);
            if (el) el.textContent = Math.floor(value);
        }
    }

    renderBuildingsPanel() {
        const render = (id, types) => {
            const container = document.getElementById(id);
            if (!container) return;
            container.innerHTML = types.map(type => {
                const b = BUILDINGS[type];
                if (!b) return '';
                const cost = Object.entries(b.cost).map(([k,v]) => `${RESOURCES[k]?.icon||''}${v}`).join(' ');
                return `<div class="building-card" onclick="game.selectBuildingToPlace('${type}')">
                    <div class="building-name">${b.icon} ${b.name}</div>
                    <div class="building-cost">${cost}</div>
                    <div class="building-desc">${b.desc||''}</div>
                </div>`;
            }).join('');
        };
        render('resource-buildings', ['daoguan','minju','lingshi_kuang','fuzhi_fang','zhusha_kuang','farm','quarry']);
        render('defense-buildings', ['wood_fence','stone_wall','bagua','taowu_tower','leifa_tower','talisman_trap','zhenzhu']);
        render('func-buildings', ['liandan','cangjing','liangong','yiguan']);
        render('military-buildings', ['zhaotai','yanwu','fatan']);
        render('taoist-units', ['fulu','leifa','jianxiu','danxiu','zhenfa']);
    }

    selectBuildingToPlace(type) {
        this.selectedBuilding = { type, isPlacement: true };
        this.placementMode = true;
        this.showNotification(`点击地图放置 ${BUILDINGS[type].name}，右键取消`);
    }

    cancelPlacement() {
        this.placementMode = false;
        this.selectedBuilding = null;
        this.showNotification('已取消');
    }

    placeBuilding(x, y) {
        if (!this.selectedBuilding || !this.selectedBuilding.isPlacement) return;
        const config = BUILDINGS[this.selectedBuilding.type];
        if (!config) return;
        if (!this.spendResource(config.cost)) {
            this.showNotification('资源不足！');
            return;
        }
        const gridX = Math.floor(x / CONFIG.TILE_SIZE) * CONFIG.TILE_SIZE + CONFIG.TILE_SIZE / 2;
        const gridY = Math.floor(y / CONFIG.TILE_SIZE) * CONFIG.TILE_SIZE + CONFIG.TILE_SIZE / 2;
        for (let b of this.buildings) {
            const dx = b.x - gridX, dy = b.y - gridY;
            if (Math.sqrt(dx*dx + dy*dy) < CONFIG.TILE_SIZE * 1.5) {
                this.showNotification('无法在此建造！');
                this.refundResource(config.cost);
                return;
            }
        }
        this.buildings.push({
            type: this.selectedBuilding.type, x: gridX, y: gridY,
            level: 1, hp: config.hp, maxHp: config.hp, id: Date.now(),
        });
        this.placementMode = false;
        this.selectedBuilding = null;
        this.showNotification(`${config.name} 建造完成！`);
    }

    refundResource(cost) {
        for (let [res, amount] of Object.entries(cost)) {
            this.resources[res] += amount;
        }
        this.updateResourceUI();
    }

    trainTaoist(type) {
        const config = TAOISTS[type];
        if (!config) return;
        if (!this.spendResource(config.cost)) {
            this.showNotification('资源不足！');
            return;
        }
        const zhaotai = this.buildings.find(b => b.type === 'zhaotai');
        if (!zhaotai) {
            this.showNotification('需要先建造招贤台！');
            this.refundResource(config.cost);
            return;
        }
        this.taoists.push({
            ...config, x: zhaotai.x + (Math.random()-0.5)*100,
            y: zhaotai.y + (Math.random()-0.5)*100,
            maxHp: config.hp, type, id: Date.now(),
            target: null, attackCooldown: 0,
        });
        this.showNotification(`${config.name} 训练完成！`);
    }

    gameLoop(currentTime = performance.now()) {
        if (!this.running || this.paused) return;
        const deltaTime = (currentTime - this.lastTime) * this.gameSpeed;
        this.lastTime = currentTime;
        this.update(deltaTime);
        this.render();
        requestAnimationFrame((t) => this.gameLoop(t));
    }

    update(deltaTime) {
        this.updateZombies(deltaTime);
        this.updateTaoists(deltaTime);
        this.updateBuildings(deltaTime);
        this.updateProjectiles(deltaTime);
        this.updateParticles(deltaTime);
        if (this.base.hp <= 0) this.gameOver();
    }

    updateZombies(deltaTime) {
        for (let i = this.zombies.length - 1; i >= 0; i--) {
            const z = this.zombies[i];
            let target = this.base, minDist = Infinity;
            for (let b of this.buildings) {
                const dx = b.x - z.x, dy = b.y - z.y;
                const dist = Math.sqrt(dx*dx + dy*dy);
                if (dist < minDist) { minDist = dist; target = b; }
            }
            const dx = this.base.x - z.x, dy = this.base.y - z.y;
            const baseDist = Math.sqrt(dx*dx + dy*dy);
            if (baseDist < minDist) target = this.base;
            
            const angle = Math.atan2(target.y - z.y, target.x - z.x);
            z.x += Math.cos(angle) * z.speed * (deltaTime / 16);
            z.y += Math.sin(angle) * z.speed * (deltaTime / 16);
            
            const distToTarget = Math.sqrt((target.x-z.x)**2 + (target.y-z.y)**2);
            if (distToTarget < 30 && (!z.attackCooldown || z.attackCooldown <= 0)) {
                if (target === this.base) target.hp -= z.damage;
                else {
                    target.hp -= z.damage;
                    if (target.hp <= 0) {
                        const idx = this.buildings.indexOf(target);
                        if (idx > -1) this.buildings.splice(idx, 1);
                    }
                }
                z.attackCooldown = 1000;
            }
            if (z.attackCooldown > 0) z.attackCooldown -= deltaTime;
            if (z.hp <= 0) this.killZombie(z, i);
        }
    }

    killZombie(zombie, index) {
        this.zombies.splice(index, 1);
        this.stats.totalKills++;
        if (zombie.reward) {
            for (let [res, amount] of Object.entries(zombie.reward)) {
                this.addResource(res, amount);
            }
        }
        this.createParticles(zombie.x, zombie.y, zombie.color, 10);
        if (zombie.explode) this.explodeZombie(zombie);
    }

    explodeZombie(zombie) {
        const range = zombie.explodeRange || 60;
        for (let t of this.taoists) {
            const dx = t.x - zombie.x, dy = t.y - zombie.y;
            if (Math.sqrt(dx*dx + dy*dy) < range) t.hp -= zombie.attack;
        }
        this.createParticles(zombie.x, zombie.y, '#ff4400', 20);
    }

    updateTaoists(deltaTime) {
        for (let t of this.taoists) {
            if (!t.target || t.target.hp <= 0 || !this.zombies.includes(t.target)) {
                t.target = this.findNearestZombie(t);
            }
            if (t.target) {
                const dx = t.target.x - t.x, dy = t.target.y - t.y;
                const dist = Math.sqrt(dx*dx + dy*dy);
                if (dist <= t.range) {
                    if (t.attackCooldown <= 0) {
                        this.projectiles.push({
                            x: t.x, y: t.y, target: t.target,
                            speed: 5, damage: t.attack,
                            color: t.type === 'leifa' ? '#ffd700' : '#fff',
                        });
                        t.attackCooldown = t.attackSpeed;
                    }
                } else {
                    const angle = Math.atan2(dy, dx);
                    t.x += Math.cos(angle) * 1 * (deltaTime / 16);
                    t.y += Math.sin(angle) * 1 * (deltaTime / 16);
                }
            }
            if (t.attackCooldown > 0) t.attackCooldown -= deltaTime;
            if (t.heal) {
                for (let other of this.taoists) {
                    const dx = other.x - t.x, dy = other.y - t.y;
                    if (Math.sqrt(dx*dx + dy*dy) < 100 && other.hp < other.maxHp) {
                        other.hp = Math.min(other.hp + t.healPower * (deltaTime / 1000), other.maxHp);
                    }
                }
            }
            if (t.hp <= 0) {
                const idx = this.taoists.indexOf(t);
                if (idx > -1) this.taoists.splice(idx, 1);
            }
        }
    }

    findNearestZombie(entity) {
        let nearest = null, minDist = Infinity;
        for (let z of this.zombies) {
            const dx = z.x - entity.x, dy = z.y - entity.y;
            const dist = Math.sqrt(dx*dx + dy*dy);
            if (dist < minDist) { minDist = dist; nearest = z; }
        }
        return nearest;
    }

    updateBuildings(deltaTime) {
        for (let b of this.buildings) {
            const config = BUILDINGS[b.type];
            if (!config || !config.damage) continue;
            const target = this.findNearestZombieInRange(b, config.range);
            if (target && (!b.attackCooldown || b.attackCooldown <= 0)) {
                if (config.areaDamage) {
                    for (let z of this.zombies) {
                        const dx = z.x - target.x, dy = z.y - target.y;
                        if (Math.sqrt(dx*dx + dy*dy) < 80) z.hp -= config.damage;
                    }
                    this.createParticles(target.x, target.y, '#ffd700', 15);
                } else {
                    target.hp -= config.damage;
                    this.projectiles.push({
                        x: b.x, y: b.y, target, speed: 8,
                        damage: config.damage, color: '#8b4513',
                    });
                }
                b.attackCooldown = config.attackSpeed || 1000;
            }
            if (b.attackCooldown > 0) b.attackCooldown -= deltaTime;
        }
    }

    findNearestZombieInRange(entity, range) {
        let nearest = null, minDist = range;
        for (let z of this.zombies) {
            const dx = z.x - entity.x, dy = z.y - entity.y;
            const dist = Math.sqrt(dx*dx + dy*dy);
            if (dist < minDist) { minDist = dist; nearest = z; }
        }
        return nearest;
    }

    updateProjectiles(deltaTime) {
        for (let i = this.projectiles.length - 1; i >= 0; i--) {
            const p = this.projectiles[i];
            if (!p.target || p.target.hp <= 0) {
                this.projectiles.splice(i, 1);
                continue;
            }
            const dx = p.target.x - p.x, dy = p.target.y - p.y;
            const dist = Math.sqrt(dx*dx + dy*dy);
            if (dist < 10) {
                p.target.hp -= p.damage;
                this.createParticles(p.x, p.y, p.color, 5);
                this.projectiles.splice(i, 1);
            } else {
                const angle = Math.atan2(dy, dx);
                p.x += Math.cos(angle) * p.speed * (deltaTime / 16);
                p.y += Math.sin(angle) * p.speed * (deltaTime / 16);
            }
        }
    }

    updateParticles(deltaTime) {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.x += p.vx * (deltaTime / 16);
            p.y += p.vy * (deltaTime / 16);
            p.life -= deltaTime;
            p.vy += 0.1;
            if (p.life <= 0) this.particles.splice(i, 1);
        }
    }

    createParticles(x, y, color, count) {
        for (let i = 0; i < count; i++) {
            this.particles.push({
                x, y,
                vx: (Math.random()-0.5)*5,
                vy: (Math.random()-0.5)*5,
                life: 500 + Math.random()*500,
                color, size: 2 + Math.random()*3,
            });
        }
    }

    render() {
        this.ctx.fillStyle = '#1a1a1a';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        this.ctx.save();
        this.ctx.translate(-this.camera.x, -this.camera.y);
        this.renderGrid();
        this.renderBase();
        this.renderBuildings();
        this.renderTaoists();
        this.renderZombies();
        this.renderProjectiles();
        this.renderParticles();
        this.renderSelection();
        this.ctx.restore();
        this.renderMinimap();
    }

    renderGrid() {
        this.ctx.strokeStyle = '#333';
        this.ctx.lineWidth = 1;
        const startX = Math.floor(this.camera.x / CONFIG.TILE_SIZE) * CONFIG.TILE_SIZE;
        const startY = Math.floor(this.camera.y / CONFIG.TILE_SIZE) * CONFIG.TILE_SIZE;
        for (let x = startX; x < this.camera.x + this.canvas.width; x += CONFIG.TILE_SIZE) {
            this.ctx.beginPath();
            this.ctx.moveTo(x, this.camera.y);
            this.ctx.lineTo(x, this.camera.y + this.canvas.height);
            this.ctx.stroke();
        }
        for (let y = startY; y < this.camera.y + this.canvas.height; y += CONFIG.TILE_SIZE) {
            this.ctx.beginPath();
            this.ctx.moveTo(this.camera.x, y);
            this.ctx.lineTo(this.camera.x + this.canvas.width, y);
            this.ctx.stroke();
        }
    }

    renderBase() {
        const b = this.base;
        this.ctx.fillStyle = '#8b4513';
        this.ctx.beginPath();
        this.ctx.arc(b.x, b.y, 45, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.fillStyle = '#a0522d';
        this.ctx.beginPath();
        this.ctx.moveTo(b.x - 40, b.y - 10);
        this.ctx.lineTo(b.x, b.y - 45);
        this.ctx.lineTo(b.x + 40, b.y - 10);
        this.ctx.fill();
        this.renderHealthBar(b.x, b.y + 60, 90, b.hp, b.maxHp);
    }

    renderBuildings() {
        for (let b of this.buildings) {
            const config = BUILDINGS[b.type];
            if (!config) continue;
            this.ctx.fillStyle = '#4a4a4a';
            this.ctx.fillRect(b.x - 16, b.y - 16, 32, 32);
            this.ctx.font = '20px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.textBaseline = 'middle';
            this.ctx.fillStyle = '#fff';
            this.ctx.fillText(config.icon, b.x, b.y);
            if (b.level > 1) {
                this.ctx.font = '10px Arial';
                this.ctx.fillStyle = '#ffd700';
                this.ctx.fillText(`Lv${b.level}`, b.x, b.y - 22);
            }
            this.renderHealthBar(b.x, b.y + 28, 32, b.hp, b.maxHp);
        }
    }

    renderTaoists() {
        for (let t of this.taoists) {
            this.ctx.fillStyle = '#2d5016';
            this.ctx.beginPath();
            this.ctx.arc(t.x, t.y, 12, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.font = '14px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.textBaseline = 'middle';
            this.ctx.fillStyle = '#fff';
            this.ctx.fillText(t.icon, t.x, t.y);
            this.renderHealthBar(t.x, t.y + 20, 24, t.hp, t.maxHp);
        }
    }

    renderZombies() {
        for (let z of this.zombies) {
            this.ctx.fillStyle = '#2d5016';
            this.ctx.beginPath();
            this.ctx.arc(z.x, z.y, 14, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.font = '16px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.textBaseline = 'middle';
            this.ctx.fillStyle = '#90EE90';
            this.ctx.fillText('🧟', z.x, z.y);
            if (z.boss) {
                this.ctx.strokeStyle = '#ffd700';
                this.ctx.lineWidth = 2;
                this.ctx.beginPath();
                this.ctx.arc(z.x, z.y, 20, 0, Math.PI * 2);
                this.ctx.stroke();
            }
            this.renderHealthBar(z.x, z.y + 24, 28, z.hp, z.maxHp);
        }
    }

    renderProjectiles() {
        for (let p of this.projectiles) {
            this.ctx.fillStyle = p.color;
            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, 5, 0, Math.PI * 2);
            this.ctx.fill();
        }
    }

    renderParticles() {
        for (let p of this.particles) {
            this.ctx.fillStyle = p.color;
            this.ctx.globalAlpha = p.life / 1000;
            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            this.ctx.fill();
        }
        this.ctx.globalAlpha = 1;
    }

    renderHealthBar(x, y, width, hp, maxHp) {
        const ratio = Math.max(0, hp / maxHp);
        this.ctx.fillStyle = '#333';
        this.ctx.fillRect(x - width/2, y, width, 4);
        this.ctx.fillStyle = ratio > 0.5 ? '#4caf50' : ratio > 0.25 ? '#ff9800' : '#f44336';
        this.ctx.fillRect(x - width/2, y, width * ratio, 4);
    }

    renderSelection() {
        if (this.selectedBuilding && !this.selectedBuilding.isPlacement) {
            this.ctx.strokeStyle = '#ffd700';
            this.ctx.lineWidth = 2;
            this.ctx.beginPath();
            this.ctx.arc(this.selectedBuilding.x, this.selectedBuilding.y, 28, 0, Math.PI * 2);
            this.ctx.stroke();
        }
    }

    renderMinimap() {
        const ctx = this.minimapCtx;
        const w = this.minimap.width, h = this.minimap.height;
        ctx.fillStyle = '#0a0a0a';
        ctx.fillRect(0, 0, w, h);
        const mapW = CONFIG.MAP_WIDTH * CONFIG.TILE_SIZE;
        const mapH = CONFIG.MAP_HEIGHT * CONFIG.TILE_SIZE;
        const scaleX = w / mapW, scaleY = h / mapH;
        ctx.fillStyle = '#8b4513';
        ctx.beginPath();
        ctx.arc(this.base.x * scaleX, this.base.y * scaleY, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#666';
        for (let b of this.buildings) {
            ctx.fillRect(b.x * scaleX - 2, b.y * scaleY - 2, 4, 4);
        }
        ctx.fillStyle = '#00ff00';
        for (let t of this.taoists) {
            ctx.fillRect(t.x * scaleX - 1, t.y * scaleY - 1, 2, 2);
        }
        ctx.fillStyle = '#ff0000';
        for (let z of this.zombies) {
            ctx.fillRect(z.x * scaleX - 1, z.y * scaleY - 1, 2, 2);
        }
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 1;
        ctx.strokeRect(
            this.camera.x * scaleX, this.camera.y * scaleY,
            this.canvas.width * scaleX, this.canvas.height * scaleY
        );
    }

    showNotification(message) {
        const el = document.getElementById('notification');
        el.textContent = message;
        el.classList.add('show');
        setTimeout(() => el.classList.remove('show'), 2000);
    }

    showSkillTree() {
        const container = document.getElementById('skill-tree-container');
        container.innerHTML = '';
        for (let [treeKey, tree] of Object.entries(SKILL_TREE)) {
            for (let skill of tree.skills) {
                const state = this.skills[skill.id];
                const el = document.createElement('div');
                el.className = `skill-node ${state.unlocked ? 'unlocked' : ''} ${state.level >= skill.maxLevel ? 'maxed' : ''}`;
                el.innerHTML = `<div class="skill-icon">${skill.icon}</div>
                    <div class="skill-name">${skill.name}</div>
                    <div class="skill-level">Lv ${state.level}/${skill.maxLevel}</div>
                    <div style="font-size:9px;color:#888;">${skill.effect}</div>`;
                el.onclick = () => this.upgradeSkill(skill.id);
                container.appendChild(el);
            }
        }
        document.getElementById('skill-panel').classList.add('show');
    }

    hideSkillTree() {
        document.getElementById('skill-panel').classList.remove('show');
    }

    upgradeSkill(skillId) {
        const skill = Object.values(SKILL_TREE).flatMap(t => t.skills).find(s => s.id === skillId);
        const state = this.skills[skillId];
        if (!skill || state.level >= skill.maxLevel) return;
        const cost = skill.cost[state.level];
        if (this.resources.daofa < cost) {
            this.showNotification('道法点不足！');
            return;
        }
        this.resources.daofa -= cost;
        state.level++;
        state.unlocked = true;
        this.updateResourceUI();
        this.showSkillTree();
        this.showNotification(`${skill.name} 升级！`);
    }

    saveGame() {
        const data = {
            wave: this.wave, resources: this.resources,
            buildings: this.buildings.map(b => ({ type: b.type, x: b.x, y: b.y, level: b.level, hp: b.hp })),
            taoists: this.taoists.map(t => ({ type: t.type, x: t.x, y: t.y, hp: t.hp })),
            skills: this.skills, stats: this.stats, timestamp: Date.now(),
        };
        localStorage.setItem('taoistZombieCompleteSave', JSON.stringify(data));
        this.showNotification('游戏已保存！');
    }

    loadGame() {
        const data = localStorage.getItem('taoistZombieCompleteSave');
        if (!data) { this.showNotification('没有存档！'); return; }
        const save = JSON.parse(data);
        this.wave = save.wave;
        this.resources = save.resources;
        this.buildings = save.buildings;
        this.taoists = save.taoists;
        this.skills = save.skills;
        this.stats = save.stats;
        this.updateResourceUI();
        document.getElementById('wave-num').textContent = this.wave;
        this.showNotification('游戏已加载！');
    }

    showHelp() {
        alert(`道御僵尸 - 完整设计版

🎮 基本操作：
- 点击右侧建筑卡片，再点击地图放置
- 右键取消放置
- 空格键暂停/继续
- 数字键 1-4 调整游戏速度

🌙 准备阶段 (1-4 夜)：
- 无僵尸进攻
- 抓紧时间建设基地
- 第 5 夜开始僵尸来袭

🏛️ 建筑类型：
- 资源建筑：产出各种资源
- 防御建筑：自动攻击僵尸
- 功能建筑：提供特殊能力
- 军事建筑：训练道士

🧙 道士类型：
- 符箓道士：远程攻击
- 雷法道士：范围伤害
- 剑修道士：近战高攻
- 丹修道士：治疗辅助
- 阵法师：布置法阵

⭐ 技能树：
- 使用道法点升级技能
- 4 个技能系别

🎯 目标：抵御 40 夜僵尸进攻！`);
    }
}

const game = new Game();
