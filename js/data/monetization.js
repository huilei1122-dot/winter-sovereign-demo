export const DEMO_PAYWALL_NOTE = {
  zh: '【演示说明】正式上线版本需实付人民币充值或达成对应累充/星级门槛解锁；当前为内部与面试演示模式，点击任意付费按钮即可免费直接体验完整 CG 与霸主特权。',
  en: 'Demo Note: The live release requires real-money top-ups or VIP/Star milestones. In this showcase build, click any paid tier to unlock it free and preview the full CGs and Sovereign perks.',
};

export const FUNNEL_STAGES = [
  {
    id: 'stage1_icebreak',
    tierNum: 1,
    heroId: 'evelyn',
    priceRmb: 6,
    phaseLabel: { en: 'STAGE 1 · FIRST 15 MIN', zh: '1. 破冰引入期（前 15 分钟）' },
    rhythmLabel: { en: 'Humiliation Opening + Crisis Loyalty', zh: '绝境被辱 + 患难见真情' },
    slgNode: {
      en: 'Camp furnace nearly dies while a rival warlord mocks you publicly—Evelyn steps up alone when others hesitate.',
      zh: '熔炉差点断火、敌对军阀上门当众羞辱；全营地人都在观望，唯独伊芙琳站出来替你撑腰。',
    },
    cgHook: {
      en: '¥6 First Top-Up Pack: Unlocks Tier 1 Coat & Midnight Whisper CG Video + +300 Chips & +200 Coal.',
      zh: '绑定【¥6 首充温情礼】：解锁一阶《深夜披衣与耳畔低语》实拍视频 + 送 300 芯片与 200 煤炭。',
    },
    rewards: { chips: 300, coal: 200, wood: 180 },
    cgData: {
      title: { en: 'Tier 1 · Coat Drape & Whisper Video', zh: '一阶 · 深夜披衣与耳畔低语' },
      badgeText: { en: 'STAGE 1 · FIRST TOP-UP (¥6)', zh: '破冰引入期 · ¥6 首充专属礼' },
      beforeSpeaker: { en: 'OUTER GATE · PUBLIC HUMILIATION', zh: '暴雪大门外 · 当众羞辱' },
      beforeLine: {
        en: '“Your furnace is dying and half your officers already bolted! Hand over the coal on your knees—or freeze solid!”',
        zh: '“炉子都要灭了还硬撑什么老大？识相的赶紧跪下把煤交出来，免得全 7 号营地看着你冻死！”',
      },
      proofStamp: { en: '🔑 FURNACE MASTER KEY · OVERRIDE ACTIVE', zh: '🔑 亮牌翻盘：主控密钥重启 · 首充视频解锁！' },
      afterSpeaker: { en: 'EVELYN · DEVOTED AT YOUR SIDE', zh: '伊芙琳 · 深夜披衣耳语' },
      afterLine: {
        en: '“Pretending to be asleep in front of me calls for a little punishment, Commander…”',
        zh: '“指挥官装睡，可是要受惩罚的哟……”',
      },
    },
  },
  {
    id: 'stage2_power_turn',
    tierNum: 2,
    heroId: 'helena',
    priceRmb: 30,
    phaseLabel: { en: 'STAGE 2 · DAY 1–7 POWER CLIMB', zh: '2. 战力爬坡期（第 1~7 天）' },
    rhythmLabel: { en: 'Hidden Giant Revealed + Early Comeback', zh: '扮猪吃虎 + 亮牌打脸' },
    slgNode: {
      en: 'Push Furnace levels, field three-class troops, and ambush rival convoys—power spikes trigger instant attitude shifts.',
      zh: '猛升大熔炉、三兵种成形、出门反杀劫掠车队；战力飙升直接触发女将私下态度大逆转。',
    },
    cgHook: {
      en: '¥30 Power Surge Pack: Unlocks Tier 2 Private Admiration CG + +400 Steel & Hero Shards.',
      zh: '绑定【¥30 战力跃升礼】：解锁二阶《实力暴涨与深夜崇拜》CG + 送 400 精钢与招募芯片。',
    },
    rewards: { steel: 400, food: 300, chips: 420 },
    cgData: {
      title: { en: 'Tier 2 · Power Surge & Admiration', zh: '二阶 · 实力暴涨与深夜崇拜' },
      badgeText: { en: 'STAGE 2 · POWER REPURCHASE (¥30)', zh: '战力爬坡期 · ¥30 强军礼' },
      beforeSpeaker: { en: 'DAYTIME BRIEFING · HELENA', zh: '白日汇报 · 恪守一米距离' },
      beforeLine: {
        en: '“By the Syndicate’s projections, Camp 07 lacks the steel and troops to survive forty-eight hours, Sir.”',
        zh: '“按议会之前的死板算法，咱们营地精钢和兵力都差一截，怕是扛不过四十八小时，长官。”',
      },
      proofStamp: { en: '⚡ CORE FURNACE TIER UP · SQUAD POWER SURGE', zh: '⚡ 数值显性化：战力碾压前哨 · 亮牌打脸！' },
      afterSpeaker: { en: 'HELENA · UNMASKED ADMIRATION', zh: '海伦娜 · 深夜卸防仰慕' },
      afterLine: {
        en: '“You hid an entire Eisenwolf arsenal beneath the snow… Forget the one-meter rule tonight—I belong right beside your desk.”',
        zh: '“你居然在冰层底下憋出了整条轨道炮军工线……今晚不守什么一米条令了，我只想靠在你身边看着你。”',
      },
    },
  },
  {
    id: 'stage3_alliance_crush',
    tierNum: 3,
    heroId: 'vivian',
    priceRmb: 98,
    phaseLabel: { en: 'STAGE 3 · WEEK 2+ ALLIANCE WAR', zh: '3. 联盟博弈期（第 2 周起）' },
    rhythmLabel: { en: 'Public Crushing + Status Dominance', zh: '当众打脸 + 阶层碾压' },
    slgNode: {
      en: 'Launch Alliance Rallies to flatten the arrogant rival fortress that mocked you—breaking proud enemies into submission.',
      zh: '拉起联盟集结正面平推昔日敌盟要塞，曾趾高气昂的女对手防线瞬间崩塌。',
    },
    cgHook: {
      en: '¥98 Conquest Pack: Unlocks Tier 3 Fortress Fall & Submission CG + SSR Vivian & Victoria.',
      zh: '绑定【¥98 破城征服礼】：解锁三阶《攻破要塞与傲骨臣服》CG + 送 SSR 薇薇安/维多利亚。',
    },
    rewards: { steel: 500, coal: 500, chips: 600, unlockHero: 'vivian' },
    extraUnlockHero: 'victoria',
    cgData: {
      title: { en: 'Tier 3 · Fortress Fall & Submission', zh: '三阶 · 攻破要塞与傲骨臣服' },
      badgeText: { en: 'STAGE 3 · ALLIANCE CONQUEST (¥98)', zh: '联盟博弈期 · ¥98 征服大礼' },
      beforeSpeaker: { en: 'RIVAL PROVOST · VIVIAN', zh: '敌盟挑衅 · 薇薇安冷眼傲慢' },
      beforeLine: {
        en: '“A broken furnace camp challenging Blackfrost’s walls? Stay on your knees in the snow—you aren’t worth drawing my spear.”',
        zh: '“就凭你们那座破熔炉，也敢来撞黑霜要塞的大门？滚回雪堆里待着吧，还不够格让我拔矛。”',
      },
      proofStamp: { en: '⚔️ ALLIANCE RALLY CRUSH · FORTRESS CAPTURED', zh: '⚔️ 联盟大军压境 · 敌方要塞当场攻破！' },
      afterSpeaker: { en: 'VIVIAN · PRIDE BROKEN & LOYAL', zh: '薇薇安 · 防线崩溃彻底认主' },
      afterLine: {
        en: '“You tore through our outer wall in three minutes… Take your boot off my spear—tell this wolf who to bite next, Sovereign.”',
        zh: '“三分钟就撞碎了整座城门……别踩着我的矛了，从今往后这头雪狼彻底服你了，老大。”',
      },
    },
  },
  {
    id: 'stage4_sovereign_vip',
    tierNum: 4,
    heroId: 'victoria',
    priceRmb: 328,
    phaseLabel: { en: 'STAGE 4 · SOVEREIGN RETENTION', zh: '4. 长线霸主期（全服统治）' },
    rhythmLabel: { en: 'Harem Devotion + Server-Wide Parade', zh: '全员归心 + 领主特权排面' },
    slgNode: {
      en: 'Crown yourself Winter Sovereign, control scarce thermal spires, and parade visibly across every alliance’s screen.',
      zh: '登顶全服凛冬霸主，掌控全服热源与分配大权，主城黄金巡游让所有盟友与宿敌亲眼仰望。',
    },
    cgHook: {
      en: '¥328 Sovereign Pack: Unlocks Tier 4 Royal Escort CG + Activates Server-Wide Golden Parade on Camp!',
      zh: '绑定【¥328 霸主加冕礼】：解锁四阶《霸主加冕与全服伴驾》CG + 激活【主城全服可见黄金巡游】！',
    },
    rewards: { wood: 800, coal: 800, steel: 600, chips: 1200, unlockHero: 'carmen' },
    extraUnlockHero: 'mia',
    cgData: {
      title: { en: 'Tier 4 · Sovereign Crown & Royal Escort', zh: '四阶 · 霸主加冕与全服伴驾' },
      badgeText: { en: 'STAGE 4 · SOVEREIGN PRIVILEGE (¥328)', zh: '长线霸主期 · ¥328 至尊特权' },
      beforeSpeaker: { en: 'PROUD DEAN · VICTORIA', zh: '往日矜持 · 院长维多利亚' },
      beforeLine: {
        en: '“Lineage and academy pride aren’t bought with coal piles, Commander. True rule must make the whole wasteland look up.”',
        zh: '“贵族体面和学院威望可不是几堆煤炭买得到的，指挥官——真正的主宰，得让整片雪原仰望。”',
      },
      proofStamp: { en: '👑 WINTER SOVEREIGN CROWNED · WORLD PARADE LIVE', zh: '👑 凛冬霸主加冕 · 主城黄金巡游全服播报开启！' },
      afterSpeaker: { en: 'VICTORIA · SOVEREIGN ESCORT', zh: '维多利亚 · 挽臂相伴全城巡游' },
      afterLine: {
        en: '“Every citadel banner now kneels before your seal. Let the entire server watch me walk beside your throne tonight.”',
        zh: '“所有王庭战旗都已经向您的印玺低头……今晚，就让全服所有人看着我挽着您的手臂巡游主城。”',
      },
    },
  },
];

export const HERO_CG_TIERS = [
  {
    tier: 1,
    priceRmb: 6,
    name: { en: 'Tier 1 · Crisis Care', zh: '一阶 · 危难守护' },
    tag: { en: '¥6 First Top-Up (Demo Free)', zh: '¥6 首充解锁（演示免付）' },
    hookVerb: { en: 'Stands by you when the whole camp doubts', zh: '全营冷眼旁观时唯独替你包扎挡风' },
  },
  {
    tier: 2,
    priceRmb: 30,
    name: { en: 'Tier 2 · Late Admiration', zh: '二阶 · 深夜崇拜' },
    tag: { en: '¥30 Power Climb (Demo Free)', zh: '¥30 强军解锁（演示免付）' },
    hookVerb: { en: 'Respect melts into private devotion', zh: '敬畏化作深夜私室里的仰慕依附' },
  },
  {
    tier: 3,
    priceRmb: 98,
    name: { en: 'Tier 3 · Total Surrender', zh: '三阶 · 破防臣服' },
    tag: { en: '¥98 Conquest (Demo Free)', zh: '¥98 征服解锁（演示免付）' },
    hookVerb: { en: 'Cold pride shatters into fierce loyalty', zh: '高冷傲气彻底瓦解，化作只认你的顺从' },
  },
  {
    tier: 4,
    priceRmb: 328,
    name: { en: 'Tier 4 · Royal Parade', zh: '四阶 · 巡游伴驾' },
    tag: { en: '¥328 Sovereign (Demo Free)', zh: '¥328 霸主解锁（演示免付）' },
    hookVerb: { en: 'Escorts your server-visible Golden Parade', zh: '激活主城黄金巡游 · 全服盟友可见' },
  },
];

export const PARADE_WORLD_CHAT = [
  {
    house: { en: 'WORLD CHAT · SECTOR 12', zh: '世界频道 · 12区' },
    text: { en: 'Whoa! The Sovereign’s Golden Parade just rolled across our radar—this aura buff is insane!', zh: '卧槽！全服霸主的黄金巡游仪仗刚从咱们雷达上划过去，这排面直接拉满了！' },
  },
  {
    house: { en: 'ALLY LEADER · KOVAC', zh: '联盟频道 · 铁狼团长' },
    text: { en: 'What a flex! Sovereign’s royal escort banner gives every ally +25% Rally morale!', zh: '牛啊！老大带着女将出巡全服可见，连带着咱们全盟集结士气直接涨了 25%！' },
  },
  {
    house: { en: 'OLD RIVAL · SECTOR 04', zh: '昔日敌盟 · 4区' },
    text: { en: 'Huge mistake messing with Camp 07 on Day 1… now their Sovereign runs every heat spire on the server.', zh: '肠子都悔青了，开服第一天居然敢去抢 7 号营地的煤……现在全服热源都归人家管了！' },
  },
];

export function getFunnelStage(id) {
  return FUNNEL_STAGES.find((s) => s.id === id);
}
