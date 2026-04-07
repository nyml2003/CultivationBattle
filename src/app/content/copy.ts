export const zhCN = {
  home: {
    eyebrow: "Cultivation Auto-Battler",
    title: "修仙功法对战",
    subtitle:
      "围观六路 AI 在斗法台互殴。赢家夺功法、升境界、养出更狠的藏书阁。",
    stageLengthLabel: "阶段场次",
    stageLengthHint: "每轮观战会连续结算指定场数，场次越多，滚雪球越明显。",
    stageLengthOptions: {
      10: "10 场",
      20: "20 场",
      50: "50 场",
    },
    bullets: [
      "跑条行动制，无固定先手，速度决定出手频率。",
      "战胜后自动夺取 3 本功法，再按 AI 策略替换和分配经验。",
      "藏书阁持续积累高品级功法，后面的敌人会越来越难缠。",
    ],
    primary: "开始观战",
    secondary: "玩法说明",
    player: "玩家模式",
    playerHint: "首版保留入口，后续开放手动分配与替换。",
  },
  help: {
    eyebrow: "规则速览",
    title: "先看懂这个修仙循环",
    subtitle:
      "这一版聚焦 AI 观战闭环：对战、夺功法、升级、丢入藏书阁、复活再战。",
    previous: "上一页",
    next: "下一页",
    start: "直接观战",
    home: "返回首页",
    sections: [
      {
        title: "核心循环",
        body:
          "每场胜利都会拆成角色经验和功法经验。角色升级提高固定属性，功法升级随机强化词条。",
      },
      {
        title: "跑条机制",
        body:
          "行动条固定 10000，最终速度越高，跑条越快，出手就越频繁。",
      },
      {
        title: "功法品级",
        body:
          "黄到宇共 8 档。品级越高，词条越多、等级上限越高、后期成长越凶。",
      },
      {
        title: "境界级别",
        body:
          "功法会在入门、小成、大成、圆满之间突破，对全部词条再追加总加成。",
      },
      {
        title: "藏书阁",
        body:
          "被丢弃或未收下的功法会重置成 1 级，进入藏书阁，成为后续复活者的底子。",
      },
      {
        title: "6 类 AI",
        body:
          "莽夫、乌龟、赌狗、均衡、品级党、苟道流都只做两件事：替换功法与分配经验。",
      },
      {
        title: "首版范围",
        body:
          "当前先做完整观战 MVP。玩家模式只保留入口，方便后续把手动决策接进来。",
      },
    ],
  },
  spectate: {
    eyebrow: "斗法台",
    title: "当前对战",
    subtitle: "胜者会立刻吃下经验与战利品，下一场继续滚雪球。",
    paused: "已暂停",
    running: "对战中",
    stage: "阶段进度",
    stageHint: "每完成一场战斗都会更新连胜与藏书阁。",
    pause: "暂停",
    resume: "继续",
    backHome: "返回首页",
    speed: "观战速度",
    stageLength: "阶段场次",
    speedOptions: {
      1: "1x",
      2: "2x",
      4: "4x",
    },
    pagesLabel: "观战分区",
    pages: {
      arena: "斗法台",
      report: "战报",
      library: "藏书阁",
    },
    latestEvent: "最新事件",
    roster: "本轮阵容",
    currentBattle: "本场日志",
    recentResults: "最近战果",
    library: "藏书阁",
  },
  summary: {
    eyebrow: "阶段总结",
    title: "这一轮观战结束了",
    subtitle: "看看谁滚起了连胜雪球，谁又把藏书阁喂成了怪物。",
    restart: "再开一轮",
    home: "返回首页",
    leaderboard: "战绩榜",
    recentResults: "最近 6 场",
    library: "藏书阁分布",
  },
  stats: {
    hp: "生命",
    attack: "攻击",
    defense: "防御",
    speed: "速度",
    crit: "暴击",
    dodge: "闪避",
    hit: "命中",
    reflect: "反伤",
    lifesteal: "吸血",
    armorBreak: "破防",
    level: "等级",
    realm: "境界",
    strategy: "流派",
  },
} as const;

export const HELP_SECTIONS_PER_PAGE = 3;
