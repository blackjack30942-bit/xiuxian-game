// 遊戲初始數據與動態狀態
const GameData = {
    // 系統狀態
    currentDay: 1,      // 當前天數 (1-7)
    actionPoints: 3,    // 每天行動點 (固定3)
    
    // 主角數值 (煉氣期3級)
    player: {
        maxHp: 100, hp: 100,
        maxMp: 50,  mp: 50,
        atk: 10,    def: 5,
        inventory: { pills: 0, herbs: 0 } // 丹藥(戰前), 靈草(戰中)
    },
    
    // Boss 數值
    boss: {
        name: "青龍獸",
        maxHp: 400, hp: 400,
        atk: 25,    def: 15,
        baseDef: 15, // 備份初始防禦
        round: 1    // 戰鬥當前回合
    },

    // 宗門活動配置
    activities: {
        sword: { name: "練習素心劍", desc: "攻擊力 +2" },
        kungfu: { name: "練習太淵訣", desc: "防禦力 +1" },
        alchemy: { name: "幫忙煉丹", desc: "獲得丹藥 +1 (戰前增上限)" },
        farm: { name: "幫忙種靈草", desc: "獲得靈草 +1 (戰中補血)" }
    }
};