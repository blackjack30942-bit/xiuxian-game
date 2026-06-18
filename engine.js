const GameEngine = {
    // 初始化 UI 顯示
    init() {
        this.updateUI();
        this.log("提示：每天可點擊上方活動3次，隨後進入戰鬥檢驗。");
    },

    updateUI() {
        document.getElementById('day-title').innerText = `第 ${GameData.currentDay} 天 · ${GameData.actionPoints > 0 ? '修行階段' : '準備對決'}`;
        document.getElementById('ap-display').innerText = GameData.actionPoints;
        document.getElementById('p-hp').innerText = `${GameData.player.hp}/${GameData.player.maxHp}`;
        document.getElementById('p-mp').innerText = `${GameData.player.mp}/${GameData.player.maxMp}`;
        document.getElementById('p-atk').innerText = GameData.player.atk;
        document.getElementById('p-def').innerText = GameData.player.def;
        document.getElementById('p-pill').innerText = GameData.player.inventory.pills;
        document.getElementById('p-herb').innerText = GameData.player.inventory.herbs;
        document.getElementById('b-hp').innerText = `${GameData.boss.hp}/${GameData.boss.maxHp}`;
        
        // 控制按鈕啟閉
        const hasAP = GameData.actionPoints > 0;
        document.querySelectorAll('#action-panel button').forEach(b => b.disabled = !hasAP);
        
        if (!hasAP && document.getElementById('battle-panel').style.display === 'none') {
            this.triggerBattlePhase();
        }
    },

    log(msg) {
        const logBox = document.getElementById('log');
        logBox.innerHTML += `<br>* ${msg}`;
        logBox.scrollTop = logBox.scrollHeight;
    },

    // 執行日常活動
    doActivity(type) {
        if (GameData.actionPoints <= 0) return;
        GameData.actionPoints--;
        
        if (type === 'sword') { GameData.player.atk += 2; this.log("你在後山練劍，感覺劍氣更凌厲了 (攻擊+2)。"); }
        if (type === 'kungfu') { GameData.player.def += 1; this.log("你閉目運轉太淵訣，肉身防禦增強 (防禦+1)。"); }
        if (type === 'alchemy') { GameData.player.inventory.pills++; this.log("你在煉丹房控火，煉製了一枚氣血/靈力丹。"); }
        if (type === 'farm') { GameData.player.inventory.herbs++; this.log("你在靈田澆灌，採摘了一株百年靈草。"); }
        
        this.updateUI();
    },

    // 觸發戰鬥階段（小怪+Boss戰前準備）
    triggerBattlePhase() {
        document.getElementById('battle-panel').style.display = 'block';
        this.log("=== 行動點耗盡，進入每日戰鬥 ===");
        
        // 模擬小怪戰：必定獲勝，隨機掉落
        const drop = Math.random() > 0.5 ? 'pills' : 'herbs';
        GameData.player.inventory[drop]++;
        this.log(`[小怪戰] 輕鬆擊敗了山門攔路妖獸！意外獲得：[${drop === 'pills' ? '丹藥' : '靈草'}] x1。`);
        
        // 重置 Boss 與戰鬥狀態
        GameData.boss.hp = GameData.boss.maxHp;
        GameData.boss.round = 1;
        document.getElementById('pre-battle-use').style.display = 'block';
        document.getElementById('battle-cmds').style.display = 'none';
        document.getElementById('battle-countdown').innerText = "";
        this.updateUI();
    },

    // 戰前吃丹藥 (增幅上限並補滿)
    usePill(type) {
        if (GameData.player.inventory.pills <= 0) { this.log("丹藥不足！"); return; }
        GameData.player.inventory.pills--;
        if (type === 'hp') { GameData.player.maxHp += 20; GameData.player.hp = GameData.player.maxHp; this.log("服下丹藥，氣血上限提升20並補滿！"); }
        if (type === 'mp') { GameData.player.maxMp += 15; GameData.player.mp = GameData.player.maxMp; this.log("服下丹藥，靈力上限提升15並補滿！"); }
        this.updateUI();
    },

    // 正式開始 Boss 戰
    startBossBattle() {
        document.getElementById('pre-battle-use').style.display = 'none';
        document.getElementById('battle-cmds').style.display = 'block';
        this.log(`【決戰開始】面對 ${GameData.boss.name}，誓死一搏！`);
        this.checkBossPhase();
    },

    // 檢查 Boss 階段狀態與狂暴機制
    checkBossPhase() {
        const r = GameData.boss.round;
        document.getElementById('battle-countdown').innerText = `狂暴倒數: ${10 - r} 回合`;
        
        if (r >= 4 && r <= 6) {
            GameData.boss.def = 25;
            document.getElementById('boss-name-display').innerText = "青龍獸 (蓄力防高)";
        } else if (r >= 7 && r <= 9) {
            GameData.boss.def = 0;
            document.getElementById('boss-name-display').innerText = "青龍獸 (虛弱破綻)";
        } else {
            GameData.boss.def = GameData.boss.baseDef;
            document.getElementById('boss-name-display').innerText = "青龍獸";
        }
    },

    // 戰鬥回合處理
    combatTurn(actionType) {
        let pDmg = 0;
        if (actionType === 'normal') {
            pDmg = Math.max(1, GameData.player.atk - GameData.boss.def);
        } else if (actionType === 'skill') {
            if (GameData.player.mp < 20) { this.log("靈力不足，無法施展素心劍！"); return; }
            GameData.player.mp -= 20;
            pDmg = Math.max(1, (GameData.player.atk * 2) - GameData.boss.def);
        }
        
        // 7-9 回合受到傷害 1.5 倍
        if (GameData.boss.round >= 7 && GameData.boss.round <= 9) {
            pDmg = Math.floor(pDmg * 1.5);
        }

        // 玩家攻擊 Boss
        GameData.boss.hp = Math.max(0, GameData.boss.hp - pDmg);
        this.popupDamage(pDmg);
        this.log(`第 ${GameData.boss.round} 回合：你發動攻擊，造成 ${pDmg} 點傷害。`);

        if (GameData.boss.hp <= 0) {
            this.endBattle(true);
            return;
        }

        // Boss 反擊
        let bDmg = Math.max(1, GameData.boss.atk - GameData.player.def);
        if (GameData.boss.round >= 10) {
            bDmg = 9999; // 狂暴秒殺
            this.log("!!!! Boss 天雷狂暴，引導真天雷降臨碼秒殺了你 !!!!");
        }
        
        GameData.player.hp = Math.max(0, GameData.player.hp - bDmg);
        this.log(`Boss 反擊，對你造成 ${bDmg} 點傷害。`);

        if (GameData.player.hp <= 0) {
            this.endBattle(false);
            return;
        }

        GameData.boss.round++;
        this.checkBossPhase();
        this.updateUI();
    },

    // 戰中吃草 (不扣回合，每回合限一次)
    combatUseHerb() {
        if (GameData.player.inventory.herbs <= 0) { this.log("靈草不足！"); return; }
        if (GameData.player.hp >= GameData.player.maxHp) { this.log("氣血已滿，無需使用！"); return; }
        
        GameData.player.inventory.herbs--;
        GameData.player.hp = Math.min(GameData.player.maxHp, GameData.player.hp + 30);
        this.log("你迅速服下一株靈草，回復了 30 點氣血！");
        document.getElementById('btn-use-herb').disabled = true; // 每回合限用一次(下回合恢復)
        
        this.updateUI();
    },

    // 數字跳字與震動特效
    popupDamage(amount) {
        const popup = document.getElementById('damage-text');
        const box = document.getElementById('boss-img-box');
        popup.innerText = `-${amount}`;
        popup.style.display = 'block';
        box.classList.add('shake');
        
        setTimeout(() => { popup.style.display = 'none'; }, 800);
        setTimeout(() => { box.classList.remove('shake'); }, 200);
    },

    // 結算戰鬥
    endBattle(isWin) {
        document.getElementById('battle-cmds').style.display = 'none';
        if (isWin) {
            this.log("🎉【恭喜通仙】你成功在7天內斬殺青龍獸，順利突破境界，晉升築基期！遊戲勝利！");
        } else {
            this.log(`❌【戰敗】你被 Boss 擊倒了。當前 Boss 剩餘血量: ${GameData.boss.hp}`);
            if (GameData.currentDay >= 7) {
                this.log("💀 第 7 天決戰失敗，大限已至，遊戲結束（失敗）。");
            } else {
                document.getElementById('btn-next-day').disabled = false;
                this.log("今日戰敗。請點擊「進入下一天」休養生息，明天變得更強再來抗衡！");
            }
        }
        this.updateUI();
    },

    // 進入下一天，數值回滿
    nextDay() {
        GameData.currentDay++;
        GameData.actionPoints = 3;
        // 戰鬥結束後隔天狀態回滿，上限保留
        GameData.player.hp = GameData.player.maxHp;
        GameData.player.mp = GameData.player.maxMp;
        
        document.getElementById('battle-panel').style.display = 'none';
        document.getElementById('btn-next-day').disabled = true;
        document.getElementById('btn-use-herb').disabled = false;
        
        this.log(`=== 新的一天開始：第 ${GameData.currentDay} 天 ===`);
        this.init();
    }
};

// 網頁加載完自動初始化
window.onload = () => { GameEngine.init(); };