export const HEROES_DEF = [
  {
    id: 'evelyn',
    rarity: 'SSR',
    unitTag: { en: 'FROST FURNACE ARCHON', zh: '霜炉首席执政官' },
    preferredPortrait: 'evelyn_portrait.jpg',
    fallbackPortrait: './assets/images/evelyn_portrait.jpg',
    preferredCutIn: 'evelyn_portrait.jpg',
    color: '#ef4444',
    name: { en: 'Evelyn', zh: '伊芙琳' },
    archetype: { en: 'Iron-Willed Archon · Frontline Shield', zh: '铁腕女执政官 · 前排护盾' },
    role: 'shield',
    troopSpecialty: 'shield',
    roleLabel: { en: 'Frontline Shield / Rally Lead', zh: '前排抗伤 / 集结主将' },
    lore: {
      en: 'Chief Archon of the Frost Furnace and Chairwoman of the Polar Syndicate. Holds down rival council factions so you can breathe—then sneaks hidden pastries in your lounge fishing for a compliment.',
      zh: '极地联合商会主席兼霜炉首席执政官。议事厅里替你强压所有反对派、卡死煤炭分配权；等散了会关上门，却会偷偷拆开藏起来的糖霜点心，红着脸等你夸她一句干得好。',
    },
    campBonus: { en: 'Camp Shield & Rally Capacity +20%', zh: '防线护盾与联盟集结容量 +20%' },
    baseHp: 1260,
    baseAtk: 118,
    baseDef: 98,
    entryCg: {
      propLabel: { en: 'SYNDICATE DECREE // BRASS POCKET WATCH', zh: '最高议会密令 // 黄铜怀表' },
      accentTag: { en: 'CHIEF ARCHON REPORTING', zh: '首席执政官 · 接管防线' },
      oathLine: {
        en: '“Sign the martial-law decree and step behind me. Camp 07 answers to nobody else from tonight on.”',
        zh: '“把戒严令签了，站在我身后就行——从今晚起，7号营地只认咱们两个人的规矩。”',
      },
    },
    bondCutscene: {
      title: { en: 'Command Desk · Fur Coat & Midnight Whisper', zh: '指挥室深夜 · 披衣与耳畔低语' },
      setting: { en: '01:20 AM · By the Aurora Window', zh: '凌晨 01:20 · 极光窗前指挥桌旁' },
      image: 'evelyn_portrait.jpg',
      shots: [
        {
          speaker: { en: 'EVELYN · COUNCIL ARCHON', zh: '伊芙琳（取下大衣近景）' },
          line: {
            en: '“Everyone else calls it a night, and you pretend to sleep at the command table?”',
            zh: '“外头人都散了，指挥官倒在这儿装睡——当真以为我看不出来吗？”',
          },
          cameraClass: 'shot-zoom-in',
          sfx: 'heartbeat',
        },
        {
          speaker: { en: 'EVELYN · EAR WHISPER', zh: '伊芙琳（俯身耳语特写）' },
          line: {
            en: '“Pretending to be asleep in front of me calls for a little punishment, Commander…”',
            zh: '“指挥官装睡，可是要受惩罚的哟……”',
          },
          cameraClass: 'shot-ecu',
          sfx: 'rain',
        },
      ],
      choicePrompt: { en: 'As her warm fur coat settles over your shoulders:', zh: '暗红毛领大衣带着余温披在你肩上，她伏在你耳畔轻笑：' },
    },
    skill: {
      name: { en: 'FURNACE MARTIAL LAW', zh: '霜炉戒严令' },
      desc: {
        en: 'Snaps her brass pocket watch shut, raising a blazing golden barrier over the whole squad.',
        zh: '“啪”地合上黄铜怀表，在阵前撑起一面赤金热能护盾，保住全队硬抗敌军集火。',
      },
      callout: { en: 'Stand down or freeze!', zh: '统统站稳，谁也别想越线！' },
      preCallout: { en: 'Clock is ticking.', zh: '算账的时候到了。' },
      type: 'team_shield',
      shieldRatio: 0.5,
      dmgMult: 1.4,
      beats: [
        { en: '0.0–0.8s Anticipation: Brass pocket watch snap', zh: '0.0–0.8秒 起手蓄力：黄铜怀表“啪”声合盖' },
        { en: '0.8–1.7s Action: Velvet coat sweep & decree', zh: '0.8–1.7秒 动作爆发：暗红狐裘大衣翻飞下令' },
        { en: '1.7–2.8s Impact: Hit-stop + Golden Furnace Shield', zh: '1.7–2.8秒 顿帧炸裂：赤金霜炉护盾穹顶铺开' },
        { en: '2.8–3.4s Recovery: Confident glance over shoulder', zh: '2.8–3.4秒 帅气收招：傲然回眸切回战局' },
      ],
    },
    bondStages: [
      { en: 'Co-Rulers', zh: '同席共治' },
      { en: 'Confidant', zh: '私下交心' },
      { en: 'Unmasked', zh: '卸甲卸妆' },
      { en: 'Dual Sovereigns', zh: '比肩称王' },
    ],
    flirtScenarios: [
      {
        scene: {
          en: 'Snowlight shimmers through the aurora window. Evelyn slips off her crimson fur coat, drapes it gently over your shoulders as you feign sleep at the tactical table, and leans in to whisper in your ear.',
          zh: '凌晨极光透过玻璃窗洒进指挥室，伊芙琳脱下暗红狐毛大衣轻轻披在你肩上，随即伏在你耳畔低笑：“指挥官装睡，可是要受惩罚的哟。”',
        },
        choices: [
          {
            label: { en: 'Open your eyes and catch her hand: "Caught me—what’s the punishment?"', zh: '睁眼反手扣住她搭在肩上的手腕：“被你看穿了——说说怎么惩罚？”' },
            reply: {
              en: 'Her strict posture melts for a second as a sly grin curves her lips. "Punishment is keeping me company until dawn, Commander."',
              zh: '她唇角一弯，反手任由你扣紧：“惩罚就是——今晚哪儿都不准去，留在这儿陪我到天亮。”',
            },
            gain: 18,
          },
          {
            label: { en: 'Pull her fur coat closer around both of you: "I was waiting for you to knock."', zh: '拉过她的大衣将两人一同裹住：“睡不着，特意等执政官大人过来哄我呢。”' },
            reply: {
              en: 'She lets out a quiet laugh, leaning her cheek near yours. "Finally, someone bold enough to turn the tables on me."',
              zh: '她轻笑出声，顺势微倾俯近：“嘴这么贫……也就只有你敢这么反将我一军了。”',
            },
            gain: 16,
          },
        ],
      },
    ],
  },
  {
    id: 'helena',
    rarity: 'SSR',
    unitTag: { en: 'CHIEF SECRETARY & ORDNANCE', zh: '机要秘书兼军工总设' },
    preferredPortrait: 'helena_portrait.jpg',
    fallbackPortrait: './assets/images/helena_portrait.jpg',
    preferredCutIn: 'helena_portrait.jpg',
    color: '#38bdf8',
    name: { en: 'Helena', zh: '海伦娜' },
    archetype: { en: 'Strict Secretary by Day · Railgun Sniper', zh: '白日禁欲副官 · 轨道炮单点狙杀' },
    role: 'sniper',
    troopSpecialty: 'marksman',
    roleLabel: { en: 'Backline Railgun Burst', zh: '后排主炮爆发' },
    lore: {
      en: 'Your 24/7 confidential secretary and Eisenwolf Railgun architect. Keeps a strict one-meter military distance in front of the troops—then deadbolts the war room door after lights-out with fruit wine.',
      zh: '你的全天候机要秘书，同时也是“艾森沃夫”重型轨道炮的总设计师。白天当着下属永远板着脸跟你隔开一米标准军礼距离；一到深夜熄灯，就会反锁门栓、摘下眼镜凑到你耳边汇报。',
    },
    campBonus: { en: 'Steel Foundry Output +20% & Squad ATK +10%', zh: '炼钢厂产出 +20% · 全军攻击 +10%' },
    baseHp: 880,
    baseAtk: 172,
    baseDef: 58,
    entryCg: {
      propLabel: { en: 'EISENWOLF BLUEPRINT // 12.7CM RAILGUN', zh: '绝密军工图纸 // 12.7 厘米轨道炮' },
      accentTag: { en: 'CHIEF SECRETARY STANDBY', zh: '贴身副官 · 全天候待命' },
      oathLine: {
        en: '“Distance in daylight keeps the officers in line. After midnight, every blueprint on my desk belongs to you.”',
        zh: '“白天保持一米距离是为了立规矩——可一到半夜熄灯，我桌上这份绝密图纸只给你一个人看。”',
      },
    },
    bondCutscene: {
      title: { en: 'After Lights-Out · Locked Office', zh: '熄灯之后 · 反锁的办公室' },
      setting: { en: '02:30 AM · Commander’s Study', zh: '凌晨 02:30 · 反锁的指挥室' },
      image: 'helena_portrait.jpg',
      shots: [
        {
          speaker: { en: 'HELENA · RIMLESS GLASSES', zh: '海伦娜（摘镜俯身近景）' },
          line: {
            en: '“The whole camp’s asleep. Let me set the railgun files aside and give you a closer, off-the-record briefing.”',
            zh: '“外面人都睡熟了。我先把军工文件收起来——凑近点，单独给你汇报点白天不方便说的。”',
          },
          cameraClass: 'shot-zoom-in',
          sfx: 'heartbeat',
        },
        {
          speaker: { en: 'HELENA · OFF DUTY', zh: '海伦娜（微醺贴耳特写）' },
          line: {
            en: '“One sip of spiced wine and I seem to forget all about that one-meter rule, Commander…”',
            zh: '“才喝了一小口果酒……怎么白天背得滚瓜烂熟的一米条令，这会儿全忘了呢，长官？”',
          },
          cameraClass: 'shot-ecu',
          sfx: 'rain',
        },
      ],
      choicePrompt: { en: 'Behind the locked war room door:', zh: '台灯暖黄，桌上摊着图纸和果酒，海伦娜摘下眼镜看着你：' },
    },
    skill: {
      name: { en: 'EISENWOLF RAILGUN', zh: '艾森沃夫轨道炮' },
      desc: {
        en: 'Projects targeting holograms and slams a hyper-velocity rail slug straight through the toughest enemy.',
        zh: '展开全息弹道瞄准，对着对面血最厚的狠角色来一发电磁穿甲主炮，直接打穿护甲。',
      },
      callout: { en: 'Zeroed in—fire!', zh: '坐标锁定——一炮打穿！' },
      preCallout: { en: 'Range calculated.', zh: '弹道算清了。' },
      type: 'single_burst',
      dmgMult: 3.1,
      beats: [
        { en: '0.0–0.8s Anticipation: Glasses glint & holographic lock', zh: '0.0–0.8秒 起手蓄力：无框镜片反光，全息靶心展开' },
        { en: '0.8–1.7s Action: Coat flare + cold firing callout', zh: '0.8–1.7秒 动作爆发：将校大衣扬起下达开火指令' },
        { en: '1.7–2.8s Impact: Hit-stop + Blinding Railgun Beam', zh: '1.7–2.8秒 顿帧炸裂：蓝白电磁主炮贯穿敌阵' },
        { en: '2.8–3.4s Recovery: Folder snap shut & crisp salute', zh: '2.8–3.4秒 帅气收招：合拢文件夹从容敬礼' },
      ],
    },
    bondStages: [
      { en: 'One Meter', zh: '公事公办' },
      { en: 'Overtime', zh: '深夜加班' },
      { en: 'Locked Door', zh: '反锁共谋' },
      { en: 'Yours Alone', zh: '专属秘书' },
    ],
    flirtScenarios: [
      {
        scene: {
          en: 'All officers have gone to bed. Helena turns the deadbolt softly, slides off her rimless glasses, and sets two warm spiked coffees beside the blueprints.',
          zh: '各营军官散会走光后，海伦娜反手落锁，摘下无框眼镜，把两杯温过的加酒咖啡轻轻放在军工图纸边。',
        },
        choices: [
          {
            label: { en: 'Pull her chair close: "Drop the stiff title after midnight, Helena."', zh: '一把拉过她的椅子凑近：“过了半夜别叫我阁下，叫名字就行。”' },
            reply: {
              en: 'Her crisp composure softens into a quiet smile. "Yes… just for you tonight. Leave tomorrow’s reports to me and get some rest."',
              zh: '她眼底那点清冷立刻化开：“遵命……今晚只顺着你的意思。明天的报表我替你赶完，你先歇会儿。”',
            },
            gain: 18,
          },
          {
            label: { en: 'Lean over the holographic blueprint together, fingers brushing hers.', zh: '俯身和她一起看图纸，指背顺势贴上她的手背。' },
            reply: {
              en: 'She doesn’t pull away. "Precision engineering demands steady hands… though you make it very hard to focus."',
              zh: '她非但没躲，反而把指尖留在了你掌心下：“校准轨道炮最讲究手稳……你靠这么近，让我怎么专心？”',
            },
            gain: 16,
          },
        ],
      },
    ],
  },
  {
    id: 'hannah',
    rarity: 'SR',
    unitTag: { en: 'FIELD MEDIC & CHEF', zh: '战地医护兼炊事长' },
    preferredPortrait: 'hannah_portrait.jpg',
    fallbackPortrait: './assets/images/hannah_portrait.jpg',
    preferredCutIn: 'hannah_portrait.jpg',
    color: '#10b981',
    name: { en: 'Hannah', zh: '汉娜' },
    archetype: { en: 'Tough-Love Medic & Stewmaster · Team Heal', zh: '刀子嘴豆腐心 · 全队回血护盾' },
    role: 'shield',
    troopSpecialty: 'shield',
    roleLabel: { en: 'Team Heal & Camp Stew', zh: '战地奶妈 / 伤兵救治' },
    lore: {
      en: 'Chief Field Medic and Camp Stewmaster. Scolds you nonstop for skipping sleep after raids—then pushes you onto the infirmary cot with warm salve and hot meat stew.',
      zh: '营地急救所兼大食堂的当家人。每次你带队打完仗回来，她总是板着脸把你数落一顿，转头又强按着你坐上病床涂冻伤膏、塞过来一大碗滚烫肉汤，让你彻底松一口气。',
    },
    campBonus: { en: 'Kitchen Output +18% & Clinic Heal Cost -30%', zh: '营地食堂产出 +18% · 救治伤兵更省粮' },
    baseHp: 1020,
    baseAtk: 108,
    baseDef: 76,
    entryCg: {
      propLabel: { en: 'FIELD CLINIC // STEAMING MEAT STEW', zh: '暴雪急救所 // 滚烫浓汤陶碗' },
      accentTag: { en: 'MEDIC ON DUTY', zh: '战地医护 · 强行接管' },
      oathLine: {
        en: '“Out there you have to act indestructible. Inside my tent, sit down and let me look after you.”',
        zh: '“外头几百号人指着你拿主意，你只能硬扛；进了我的医务帐篷，给我老实坐下歇着！”',
      },
    },
    bondCutscene: {
      title: { en: 'Clinic Tent · Off the Frontline', zh: '深夜急救所 · 卸下硬撑' },
      setting: { en: '00:15 AM · Warm Stove Corner', zh: '半夜 00:15 · 炉火旁暖床' },
      image: 'hannah_portrait.jpg',
      shots: [
        {
          speaker: { en: 'HANNAH · STERN CARETAKER', zh: '汉娜（捧碗微嗔近景）' },
          line: {
            en: '“Look at your frostbitten knuckles. Finish this hot bowl right now, or I’m locking your winter boots in my cabinet.”',
            zh: '“自己瞧瞧手背冻成什么样了！趁热把这碗肉汤喝完，不然今晚我就把你的军靴藏起来，看你怎么出门！”',
          },
          cameraClass: 'shot-zoom-in',
          sfx: 'rain',
        },
        {
          speaker: { en: 'HANNAH · GENTLE CARE', zh: '汉娜（低头换药特写）' },
          line: {
            en: '“You don’t have to play the iron commander with me. Lean on my shoulder for ten minutes.”',
            zh: '“在我这儿不用装铁打的汉子……靠着我缓十分钟，好不好？”',
          },
          cameraClass: 'shot-ecu',
          sfx: 'heartbeat',
        },
      ],
      choicePrompt: { en: 'Seated beside the crackling clinic stove:', zh: '炉子烧得暖烘烘的，汉娜端着热汤站在床边看着你：' },
    },
    skill: {
      name: { en: 'HEARTHSTONE TRIAGE', zh: '暖炉浓汤急救' },
      desc: {
        en: 'Restores 28% HP and spreads a warm recovery shield across every allied officer.',
        zh: '撒出一阵暖洋洋的医疗热浪，一口气给全队拉回 28% 血量，还顺带套层护盾。',
      },
      callout: { en: 'Hang in there—patched you up!', zh: '都撑住——药箱到了！' },
      preCallout: { en: 'Nobody drops on my watch.', zh: '有我在，一个也倒不了！' },
      type: 'team_heal',
      healRatio: 0.28,
      dmgMult: 0.9,
      beats: [
        { en: '0.0–0.8s Anticipation: Warm steam rising from stew pot', zh: '0.0–0.8秒 起手蓄力：暖炉药香热气翻涌' },
        { en: '0.8–1.7s Action: Rallying medic call across snow', zh: '0.8–1.7秒 动作爆发：温柔声线穿透风雪' },
        { en: '1.7–2.8s Impact: Warm emerald & amber healing wave', zh: '1.7–2.8秒 顿帧炸裂：全队血线瞬间抬满' },
        { en: '2.8–3.4s Recovery: Gentle, reassuring smile', zh: '2.8–3.4秒 帅气收招：放心笑笑退回后排' },
      ],
    },
    bondStages: [
      { en: 'Stubborn Patient', zh: '刺头伤号' },
      { en: 'Stew & Salve', zh: '热汤涂药' },
      { en: 'Safe Harbor', zh: '专属避风' },
      { en: 'Heart & Home', zh: '心头牵挂' },
    ],
    flirtScenarios: [
      {
        scene: {
          en: 'Hannah sits beside you on the clinic cot, her knit cardigan slipping off one shoulder as she wraps warm gauze around your palm.',
          zh: '汉娜坐到病床边帮你裹纱布，粗线毛衣不小心滑下一边肩膀，鼻尖还被外头的寒气吹得红扑扑的。',
        },
        choices: [
          {
            label: { en: 'Pull her cardigan back up over her shoulder: "Take care of yourself too."', zh: '伸手把滑落的毛衣替她拉回肩上：“光顾着管我，当心你自己着凉。”' },
            reply: {
              en: 'She blinks in surprise, then smiles and rests her forehead against your arm. "Then warm me up for a minute while the wind blows over."',
              zh: '她愣了一下，随即眉眼弯起来，顺势把额头轻抵在你胳膊上：“那外头风雪停之前……换指挥官抱我暖一会儿？”',
            },
            gain: 18,
          },
          {
            label: { en: 'Finish the whole bowl in three gulps: "Best stew in the whole wasteland."', zh: '三口两口把热汤喝得见底：“全冰原属你熬的汤最香，喝完浑身都是劲！”' },
            reply: {
              en: '"Sweet talker! Come back alive tomorrow and I’ll keep the biggest pot simmering for you."',
              zh: '“就你嘴甜！明天平平安安回来，锅里给你留最厚实的大块肉。”',
            },
            gain: 15,
          },
        ],
      },
    ],
  },
  {
    id: 'vivian',
    rarity: 'SSR',
    unitTag: { en: 'BLACKFROST PROVOST', zh: '黑霜特别宪兵队长' },
    preferredPortrait: 'vivian_portrait.jpg',
    fallbackPortrait: './assets/images/vivian_portrait.jpg',
    preferredCutIn: 'vivian_portrait.jpg',
    color: '#60a5fa',
    name: { en: 'Vivian', zh: '薇薇安' },
    archetype: { en: 'Fierce Enforcer · Lancer Execute', zh: '桀骜冷面宪兵 · 破阵单挑王' },
    role: 'assassin',
    troopSpecialty: 'lancer',
    roleLabel: { en: 'Lancer Spear Execute', zh: '长矛突刺 / 清理叛徒' },
    lore: {
      en: 'Feared Provost Captain and wasteland bounty hunter. Ruthless toward traitors—until a midnight sparring match proves you’re the only commander tough enough to hold the wolf’s leash.',
      zh: '黑霜宪兵队最让人闻风丧胆的队长。抓叛徒、审内鬼向来心狠手辣；谁的面子都不给，偏偏吃软不吃硬，只在格斗场上亲手把她按服的强者面前，才肯收起爪牙乖乖听调遣。',
    },
    campBonus: { en: 'Squad Combat Power +15% & Lancer ATK +18%', zh: '全军战力 +15% · 破冰矛兵攻击 +18%' },
    baseHp: 960,
    baseAtk: 176,
    baseDef: 64,
    entryCg: {
      propLabel: { en: 'PROVOST WARRANT // CRYO LANCE', zh: '宪兵清剿令 // 冰狼长矛' },
      accentTag: { en: 'BLACKFROST ENFORCER DEPLOYED', zh: '黑霜宪兵 · 清理门户' },
      oathLine: {
        en: '“Anybody rats out Camp 07, I pin them under the snow myself. You just point at who drops.”',
        zh: '“谁敢吃里扒外背叛 7 号营地，不用脏你的手，我一矛把他钉进冰窟窿——你只需要指个名字。”',
      },
    },
    bondCutscene: {
      title: { en: 'Armory Ring · Taming the Wolf', zh: '深夜铁笼 · 硬碰硬交锋' },
      setting: { en: '01:05 AM · Empty Armory Cage', zh: '凌晨 01:05 · 军械库格斗场' },
      image: 'vivian_portrait.jpg',
      shots: [
        {
          speaker: { en: 'VIVIAN · CRYO LANCE', zh: '薇薇安（挑眉冷笑近景）' },
          line: {
            en: '“Lose the rank badge and the bodyguards. Pin my spear to the mat if you want the Provosts taking orders from you.”',
            zh: '“把军衔牌摘了，警卫全赶出去。想让我带着宪兵队认你当老大——先有本事把我的矛压在地上再说。”',
          },
          cameraClass: 'shot-zoom-in',
          sfx: 'alarm',
        },
        {
          speaker: { en: 'VIVIAN · PINNED & LOYAL', zh: '薇薇安（喘息对视特写）' },
          line: {
            en: '“Heh… not bad at all. Keep gripping my wrist like that, Boss—this wolf answers to you now.”',
            zh: '“行啊……手上力气真够狠的。就这么扣紧我手腕别撒手——从今晚起，这头雪狼归你拴着了。”',
          },
          cameraClass: 'shot-ecu',
          sfx: 'heartbeat',
        },
      ],
      choicePrompt: { en: 'Face to face inside the quiet sparring ring:', zh: '切磋分出胜负，薇薇安靠在铁栏边喘着气看你：' },
    },
    skill: {
      name: { en: 'WOLFCREST IMPALE', zh: '雪狼寒矛突刺' },
      desc: {
        en: 'Charges lightning-infused frost into her spear to impale and finish the highest-threat enemy.',
        zh: '把电光冰霜全聚到矛尖上，贴地突进直接捅穿对面威胁最大的敌方主将。',
      },
      callout: { en: 'End of the line!', zh: '躲得掉吗——给老娘倒下！' },
      preCallout: { en: 'Found my prey.', zh: '盯上你了。' },
      type: 'single_burst',
      dmgMult: 3.15,
      beats: [
        { en: '0.0–0.8s Anticipation: Smirk & cryo spear charge', zh: '0.0–0.8秒 起手蓄力：冷笑舔唇，寒矛电弧噼啪作响' },
        { en: '0.8–1.7s Action: Explosive leap across the snowfield', zh: '0.8–1.7秒 动作爆发：踩雪疾冲腾空锁死目标' },
        { en: '1.7–2.8s Impact: Hit-stop + Piercing Cryo Blast', zh: '1.7–2.8秒 顿帧炸裂：冰蓝长矛贯体炸出碎冰' },
        { en: '2.8–3.4s Recovery: Resting spear on shoulder', zh: '2.8–3.4秒 帅气收招：扛矛撇嘴轻笑转身' },
      ],
    },
    bondStages: [
      { en: 'Wild Wolf', zh: '桀骜对峙' },
      { en: 'Tamed Edge', zh: '交手服气' },
      { en: 'Fierce Shield', zh: '护短恶犬' },
      { en: 'Sworn Blade', zh: '唯命是从' },
    ],
    flirtScenarios: [
      {
        scene: {
          en: 'After sparring by the armory gate, Vivian leans against the iron rail in her leather jacket, wiping melting snow off her cheek.',
          zh: '打完一场后，薇薇安敞着机车皮衣靠在铁栏杆边，随手抹掉脸上的雪水，银灰短发凌乱却勾人得很。',
        },
        choices: [
          {
            label: { en: 'Hold her wrist firmly: "Put the spear down and let me wrap your knuckles."', zh: '一把抓住她的手腕：“少耍帅，手背破了皮，老实跟我去包扎。”' },
            reply: {
              en: 'She flashes a wicked grin around her silver lip ring. "Bossy—I dig that. Try keeping that grip tomorrow too."',
              zh: '她咬着银唇环低笑一声：“挺霸道嘛，我吃这一套。明天也别松手，长官。”',
            },
            gain: 18,
          },
          {
            label: { en: 'Toss her a dry towel: "Who was leaking coal routes last week?"', zh: '甩过去一条干毛巾：“上礼拜往外漏风声的内鬼摸清了没？”' },
            reply: {
              en: '"Sorted before you even asked," she winks. "Give me one name and I’ll drop his collar on your desk before sunrise."',
              zh: '“早给你盯死了，”她冲你眨眨眼，“报个名字，明早天亮前我把他的牌子拍你桌上。”',
            },
            gain: 15,
          },
        ],
      },
    ],
  },
  {
    id: 'victoria',
    rarity: 'SSR',
    unitTag: { en: 'FROST ACADEMY DEAN', zh: '冰霜学院首席院长' },
    preferredPortrait: 'victoria_portrait.jpg',
    fallbackPortrait: './assets/images/victoria_portrait.jpg',
    preferredCutIn: 'victoria_portrait.jpg',
    color: '#93c5fd',
    name: { en: 'Victoria', zh: '维多利亚' },
    archetype: { en: 'Aristocratic Dean · Wide Cryo AOE', zh: '高冷贵族院长 · 冰霜全屏洗地' },
    role: 'control',
    troopSpecialty: 'marksman',
    roleLabel: { en: 'Tactical AOE & Tech Yield', zh: '全屏群攻 / 学院科研加成' },
    lore: {
      en: 'Noble-born Dean of the Frost Academy who decodes old-world thermal patents. Terrifies lazy cadets in lecture halls—yet allows only you inside her fur coat’s warmth during late-night cipher sessions.',
      zh: '旧世贵族出身的冰霜学院院长，手握最顶尖的蒸汽与热能专利文献。白天讲堂上冷得让学员大气不敢喘；深夜书房单独给你开小灶讲密文时，却总忍不住破例纵容你靠近。',
    },
    campBonus: { en: 'All Outpost Resource Yields +16%', zh: '全城所有资源产量 +16%' },
    baseHp: 890,
    baseAtk: 152,
    baseDef: 62,
    entryCg: {
      propLabel: { en: 'CLOCKTOWER SEAL // BRASS CODEX', zh: '钟楼封印 // 黄铜机密手稿' },
      accentTag: { en: 'ACADEMY DEAN ARRIVING', zh: '首席院长 · 亲临督战' },
      oathLine: {
        en: '“Panic freezes a camp faster than snow. Trust my numbers, and Camp 07 will outlive this winter.”',
        zh: '“乱了阵脚比暴雪冻死人还快。信我的算术与图纸，7号营地绝不会倒在这个冬天。”',
      },
    },
    bondCutscene: {
      title: { en: 'Clocktower Study · After Hours', zh: '钟楼书房 · 深夜小灶' },
      setting: { en: '01:55 AM · Candlelit Library Desk', zh: '凌晨 01:55 · 学院顶层书房' },
      image: 'victoria_portrait.jpg',
      shots: [
        {
          speaker: { en: 'VICTORIA · ACADEMY DEAN', zh: '维多利亚（严厉抬眸近景）' },
          line: {
            en: '“You misread two cipher digits already. Hold the pen steady—I dislike repeating myself.”',
            zh: '“密码末尾两位又看串行了吧？握稳钢笔——我最讨厌同一道题讲第二遍。”',
          },
          cameraClass: 'shot-zoom-in',
          sfx: 'rain',
        },
        {
          speaker: { en: 'VICTORIA · WHITE FUR DRAPE', zh: '维多利亚（白裘滑肩特写）' },
          line: {
            en: '“Wait… tracing my fingers isn’t part of the lesson… Still, I suppose I can bend the rules for the Commander.”',
            zh: '“等一下……谁教你在课上顺着指节摸上来的……算了，看在是指挥官的份上，下不为例。”',
          },
          cameraClass: 'shot-ecu',
          sfx: 'heartbeat',
        },
      ],
      choicePrompt: { en: 'Inside the quiet candlelit clocktower study:', zh: '钟楼书房只亮着一盏台灯，维多利亚扶了扶金丝眼镜：' },
    },
    skill: {
      name: { en: 'ABSOLUTE CALCULATION', zh: '绝对零度炮击' },
      desc: {
        en: 'Unseals her brass codex to call down precision cryogenic artillery across every hostile unit.',
        zh: '当场启封钟楼黄铜密卷，按算好的坐标呼唤极寒重炮覆盖全场，把对面炸得抬不起头。',
      },
      callout: { en: 'Lesson over!', zh: '算无遗策——统统清场。' },
      preCallout: { en: 'Check the coordinates.', zh: '先看清你的死角。' },
      type: 'aoe_strike',
      dmgMult: 2.2,
      beats: [
        { en: '0.0–0.8s Anticipation: Gold frames glint & seal break', zh: '0.0–0.8秒 起手蓄力：金丝眼镜反光，撕开火漆密卷' },
        { en: '0.8–1.7s Action: Poised aristocratic wave', zh: '0.8–1.7秒 动作爆发：冷艳抬手划定全场炮击区' },
        { en: '1.7–2.8s Impact: Hit-stop + Full-Field Cryo Barrage', zh: '1.7–2.8秒 顿帧炸裂：漫天冰霜炮火砸穿敌阵' },
        { en: '2.8–3.4s Recovery: Fur cloak settle & composed gaze', zh: '2.8–3.4秒 帅气收招：轻拢白狐裘优雅退场' },
      ],
    },
    bondStages: [
      { en: 'Strict Dean', zh: '严师立威' },
      { en: 'Night Study', zh: '深夜单训' },
      { en: 'Rules Bent', zh: '破例偏爱' },
      { en: 'Equal Partner', zh: '知音伴侣' },
    ],
    flirtScenarios: [
      {
        scene: {
          en: 'Victoria checks old thermal blueprints beside the frost-rimmed window, her white fox-fur coat draped loosely over black velvet.',
          zh: '维多利亚站在结了冰花的窗前核对旧世文献，雪白狐裘大衣半搭在黑丝绒短裙外，整个人冷艳得像幅油画。',
        },
        choices: [
          {
            label: { en: 'Step behind her desk and cover her hand on the map: "Let me work this one out."', zh: '绕到桌后覆住她握笔的手：“这道难算的，我手把手跟你一起解。”' },
            reply: {
              en: 'She glances up over her gold-rimmed glasses, voice dropping softly. "Audacious pupil… Keep holding my hand if you dare."',
              zh: '她从金丝半框眼镜上沿抬眼看你，声线轻了下来：“学生胆子可真不小……既然敢抓上来，就别急着松。”',
            },
            gain: 18,
          },
          {
            label: { en: 'Pull the slipping white fur coat snug on her shoulders: "Drafty up here."', zh: '伸手帮她把滑下肩头的白狐裘拢严实：“钟楼上夜风凉。”' },
            reply: {
              en: '"I never let anyone step inside arm’s reach," she murmurs. "Consider yourself the lone exception."',
              zh: '“平时我最讨厌外人靠这么近，”她唇角轻轻一弯，“算你是个例外。”',
            },
            gain: 15,
          },
        ],
      },
    ],
  },
  {
    id: 'carmen',
    rarity: 'SSR',
    unitTag: { en: 'PYRO MECHANIC & BARKEEP', zh: '烈焰炮手兼酒馆老板娘' },
    preferredPortrait: 'carmen_portrait.jpg',
    fallbackPortrait: './assets/images/carmen_portrait.jpg',
    preferredCutIn: 'carmen_portrait.jpg',
    color: '#fb923c',
    name: { en: 'Carmen', zh: '卡门' },
    archetype: { en: 'Wild Gunner & Night Barkeep · Heavy AOE', zh: '火辣重炮手 × 深夜酒馆 · 烈焰轰炸' },
    role: 'control',
    troopSpecialty: 'lancer',
    roleLabel: { en: 'Thermal Cannon AOE', zh: '热熔重炮群伤' },
    lore: {
      en: 'Chief steam mechanic wrenching boiler valves with a thermal cannon by day; underground tavern owner by night, pouring spiced bourbon and listening without a single lecture.',
      zh: '白天拎着重型热熔炮抢修蒸汽管线的辣妹技师；一到夜晚就摇身变成地下酒馆老板娘，给你擦好杯子倒上威士忌，只管陪你喝酒聊天，半句说教都不会有。',
    },
    campBonus: { en: 'Coal Mine Output +20% & Overdrive Efficiency +15%', zh: '煤矿厂产出 +20% · 熔炉超频效率更高' },
    baseHp: 940,
    baseAtk: 158,
    baseDef: 62,
    entryCg: {
      propLabel: { en: 'FOUNDRY BAY 09 // HEAVY THERMAL CANNON', zh: '九号蒸汽机修厂 // 重型热熔炮' },
      accentTag: { en: 'WILDFIRE CANNONEER READY', zh: '烈焰重炮 · 随时点爆' },
      oathLine: {
        en: '“Leaky pipes or Raiders knocking on your door—hand both to me. Tonight the first bourbon’s on the house.”',
        zh: '“不管管道漏气还是匪帮上门找茬，全包在我身上！等收了工来我吧台，头一杯烈酒姐请客。”',
      },
    },
    bondCutscene: {
      title: { en: 'Foundry Bar · Last Pour', zh: '地下酒馆 · 深夜独酌' },
      setting: { en: '03:10 AM · Warm Boiler Lounge', zh: '凌晨 03:10 · 管道旁私人吧台' },
      image: 'carmen_portrait.jpg',
      shots: [
        {
          speaker: { en: 'CARMEN · FOUNDRY BARKEEP', zh: '卡门（擦杯调笑近景）' },
          line: {
            en: '“Leave the stone-faced general act outside. At my bar, you’re just a tired guy who needs a stiff drink.”',
            zh: '“把外面那套威风凛凛的架子卸门外吧。坐上我的高脚凳，你就是个累坏了、想喝两口烈酒的普通男人。”',
          },
          cameraClass: 'shot-zoom-in',
          sfx: 'rain',
        },
        {
          speaker: { en: 'CARMEN · UNFILTERED WARMTH', zh: '卡门（俯身撑吧台特写）' },
          line: {
            en: '“Vent all night or sit here in silence—my neon sign stays lit till morning for you, handsome.”',
            zh: '“想吐槽还是发呆都随你……天亮前这盏吧台灯，只给你一个人留着。”',
          },
          cameraClass: 'shot-ecu',
          sfx: 'heartbeat',
        },
      ],
      choicePrompt: { en: 'Across the warm brass bar counter:', zh: '酒香混着机油味扑鼻而来，卡门推过来一杯威士忌：' },
    },
    skill: {
      name: { en: 'MELTDOWN VOLLEY', zh: '热熔爆裂轰炸' },
      desc: {
        en: 'Unleashes superheated shells from her thermal cannon, torching every enemy squad on the field.',
        zh: '单手扛起滚烫的热熔重炮轰出一片火海，把对面所有人炸得人仰马翻。',
      },
      callout: { en: 'Light ’em up!', zh: '给老娘点着——烧个精光！' },
      preCallout: { en: 'Boiler’s running hot!', zh: '炉压要炸啦！' },
      type: 'aoe_strike',
      dmgMult: 2.25,
      beats: [
        { en: '0.0–0.8s Anticipation: Red-hot barrel glow & wink', zh: '0.0–0.8秒 起手蓄力：热熔炮管烧红，挑眉一笑' },
        { en: '0.8–1.7s Action: Hip-fire heavy recoil blast', zh: '0.8–1.7秒 动作爆发：单手稳压后坐力轰出火炮' },
        { en: '1.7–2.8s Impact: Hit-stop + Blazing Fireball Sweep', zh: '1.7–2.8秒 顿帧炸裂：烈焰火球吞没整片敌阵' },
        { en: '2.8–3.4s Recovery: Blowing smoke off the muzzle', zh: '2.8–3.4秒 帅气收招：吹散炮口青烟抛来媚眼' },
      ],
    },
    bondStages: [
      { en: 'Pit Crew', zh: '机修搭档' },
      { en: 'Bar Regular', zh: '吧台常客' },
      { en: 'Late-Night Drink', zh: '微醺交心' },
      { en: 'Wild Flame', zh: '热辣归宿' },
    ],
    flirtScenarios: [
      {
        scene: {
          en: 'Carmen wipes grease from her collarbone in the boiler room’s orange glow, flashing a bright grin inside her shearling flight jacket.',
          zh: '锅炉房橘红火光映在卡门健康的小麦色皮肤上，她随手擦去锁骨边的一点油渍，笑得热辣又野性。',
        },
        choices: [
          {
            label: { en: 'Clink glasses across the workbench: "No camp business tonight—just a drink with you."', zh: '拿酒杯跟她轻轻一碰：“今晚不聊防线也不看报表，专程陪你喝酒。”' },
            reply: {
              en: 'She laughs warmly and steps right up beside you. "Now you’re talking, handsome. Bottoms up!"',
              zh: '她爽朗一笑，干脆贴近半步揽住酒杯：“这就对了嘛帅哥——来，干了这杯！”',
            },
            gain: 18,
          },
          {
            label: { en: 'Help buckle the heavy harness strap on her thermal cannon.', zh: '伸手帮她把热熔炮沉甸甸的皮带扣好。' },
            reply: {
              en: '"Steady hands," she murmurs, pulse quickening. "Come by the bar later—I saved the good bottle for you."',
              zh: '她呼吸微微一滞：“手挺稳嘛……等会儿去吧台，姐还藏了瓶好酒专门留着给你呢。”',
            },
            gain: 15,
          },
        ],
      },
    ],
  },
  {
    id: 'mia',
    rarity: 'SR',
    unitTag: { en: 'HYDRAULIC BREACHER', zh: '雪原重锤先锋' },
    preferredPortrait: 'mia_portrait.jpg',
    fallbackPortrait: './assets/images/mia_portrait.jpg',
    preferredCutIn: 'mia_portrait.jpg',
    color: '#fbbf24',
    name: { en: 'Mia', zh: '米娅' },
    archetype: { en: 'Eager Vanguard · Heavy Hammer Smash', zh: '热血先锋少女 · 破冰重锤' },
    role: 'shield',
    troopSpecialty: 'shield',
    roleLabel: { en: 'Frontline Armor Smash', zh: '前锋重锤破甲' },
    lore: {
      en: 'Fearless vanguard wielding a hydraulic hammer taller than she is. Always charges first just to make you proud—then blushes crimson whenever you pat her head or praise her.',
      zh: '拎着比人还高的液压大铁锤冲在最前线的先锋妹子。每次打仗都拼命抢第一，就图你多看她两眼；可一下火线被你摸摸头夸两句，立马红着脸结巴起来。',
    },
    campBonus: { en: 'Timber Mill Output +18% & Shield HP +12%', zh: '伐木场产出 +18% · 重盾卫士生命 +12%' },
    baseHp: 1120,
    baseAtk: 136,
    baseDef: 82,
    entryCg: {
      propLabel: { en: 'CAMP GATE // HYDRAULIC ICEBREAKER', zh: '营地大门 // 液压破冰重锤' },
      accentTag: { en: 'VANGUARD BREACHER CHARGING', zh: '先锋突击 · 破雪开路' },
      oathLine: {
        en: '“Watch me smash right through their barricade in one swing! Don’t take your eyes off me, Boss!”',
        zh: '“老大看好啦！前面那堵破铁墙我一锤就能砸塌——你可不准眨眼哦！”',
      },
    },
    bondCutscene: {
      title: { en: 'Barracks Gate · After the Fight', zh: '营门走廊 · 战后讨夸' },
      setting: { en: '22:15 PM · Snow-Dusted Rampart', zh: '晚上 22:15 · 风雪城墙边' },
      image: 'mia_portrait.jpg',
      shots: [
        {
          speaker: { en: 'MIA · ADMIRING APPRENTICE', zh: '米娅（亮晶晶仰望近景）' },
          line: {
            en: '“Did you see how fast that Raider shield buckled?! Tell me straight—was I way cooler than last time?”',
            zh: '“刚才那下重锤是不是超带劲？！快老实夸夸我——我是不是比上回出征猛多了？”',
          },
          cameraClass: 'shot-zoom-in',
          sfx: 'heartbeat',
        },
        {
          speaker: { en: 'MIA · HIDDEN SHYNESS', zh: '米娅（红着脸小声特写）' },
          line: {
            en: '“Hey… if I hold the front wall all week, can I stay by your campfire a bit longer tonight?”',
            zh: '“那个……如果这礼拜前哨都归我替你顶着，今晚能让我多在你的火堆旁边赖一会儿吗？”',
          },
          cameraClass: 'shot-ecu',
          sfx: 'rain',
        },
      ],
      choicePrompt: { en: 'Leaning on her giant hydraulic hammer:', zh: '米娅把大锤往雪地上一杵，睁大眼睛巴巴望着你：' },
    },
    skill: {
      name: { en: 'HYDRAULIC SHATTER', zh: '液压重锤粉碎' },
      desc: {
        en: 'Fires twin steam pistons into her giant hammer to crush the toughest enemy frontliner.',
        zh: '拧开重锤上的双缸蒸汽活塞，跳起来照着对面最硬的前排狠狠砸下一记重锤。',
      },
      callout: { en: 'Out of my way!', zh: '统统给我砸扁！' },
      preCallout: { en: 'Pistons locked!', zh: '气压拉满啦！' },
      type: 'single_burst',
      dmgMult: 2.65,
      beats: [
        { en: '0.0–0.8s Anticipation: Steam pistons hissing hot', zh: '0.0–0.8秒 起手蓄力：蒸汽活塞嘶嘶喷出白气' },
        { en: '0.8–1.7s Action: High-arc hammer leap', zh: '0.8–1.7秒 动作爆发：单手抡锤高高跃起下劈' },
        { en: '1.7–2.8s Impact: Hit-stop + Ground-Shattering Shockwave', zh: '1.7–2.8秒 顿帧炸裂：冻土被硬生生砸出冲击波' },
        { en: '2.8–3.4s Recovery: Hammer shoulder rest & bright grin', zh: '2.8–3.4秒 帅气收招：扛起大锤回头冲你傻笑' },
      ],
    },
    bondStages: [
      { en: 'Eager Rookie', zh: '热血新兵' },
      { en: 'Star Pupil', zh: '头号徒弟' },
      { en: 'Fireside Chat', zh: '火堆夜聊' },
      { en: 'Always First', zh: '贴身保镖' },
    ],
    flirtScenarios: [
      {
        scene: {
          en: 'Mia sits beside the furnace polishing the steel head of her giant hammer, sneaking hopeful glances your way every few seconds.',
          zh: '米娅坐在炉火边擦她的液压大锤，双马尾一甩一甩的，隔几秒就偷偷瞄你一眼，生怕没被注意到。',
        },
        choices: [
          {
            label: { en: 'Ruffle her hair gently: "MVP on the wall today, Mia."', zh: '走过去轻揉一把她的脑袋：“今天雪墙那仗，数你最顶！”' },
            reply: {
              en: 'Her amber eyes light up and her cheeks turn scarlet. "R-Really?! Leave your hand there for two more seconds, Boss…"',
              zh: '她琥珀色的眼睛一下子亮起来，脸瞬间红透：“真、真的嘛？！那……手再多摸两秒行不行，老大。”',
            },
            gain: 18,
          },
          {
            label: { en: 'Hand her a pair of heated tactical gloves: "Keep those fingers warm."', zh: '递给她一副在炉边烤暖的战术手套：“大冷天的别把手指头冻僵了。”' },
            reply: {
              en: '"Yes, Commander! With these on I can smash twice as many Raiders for you tomorrow!"',
              zh: '“明白老大！戴上这个，明天我能替你多砸趴下一倍的匪帮！”',
            },
            gain: 15,
          },
        ],
      },
    ],
  },
  {
    id: 'chloe',
    rarity: 'SR',
    unitTag: { en: 'AURORA GREENHOUSE', zh: '极光温室管家' },
    preferredPortrait: 'chloe_portrait.jpg',
    fallbackPortrait: './assets/images/chloe_portrait.jpg',
    preferredCutIn: 'chloe_portrait.jpg',
    color: '#34d399',
    name: { en: 'Chloe', zh: '克洛伊' },
    archetype: { en: 'Warm Homekeeper · Bio-Dome Heal', zh: '居家暖心陪伴 · 温室群疗续航' },
    role: 'shield',
    troopSpecialty: 'shield',
    roleLabel: { en: 'Greenhouse Heal & Support', zh: '全队回血 / 后勤管家' },
    lore: {
      en: 'Tends the glowing Aurora Greenhouse, raising the only fresh greenery in -50°C winter. Around her there are no rigid ranks—she straightens your coat, nags you softly to sleep early, and keeps warm tea waiting.',
      zh: '打理着零下五十度冰雪里唯一一座绿意盎然的极光温室。在她身边没有冷冰冰的军衔称呼，她会替你拍掉大衣上的雪、轻声催你早点睡、永远在灯下给你温着一杯热茶。',
    },
    campBonus: { en: 'Kitchen Output +15% & Camp Morale Boost', zh: '营地食堂产出 +15% · 全营士气稳步提升' },
    baseHp: 990,
    baseAtk: 105,
    baseDef: 72,
    entryCg: {
      propLabel: { en: 'AURORA GREENHOUSE // GLOWING TERRARIUM', zh: '极光玻璃温室 // 微光绿植瓶' },
      accentTag: { en: 'GREENHOUSE KEEPER JOINED', zh: '温室管家 · 守住生机' },
      oathLine: {
        en: '“As long as this little green sprout keeps glowing, our home will never turn to frost.”',
        zh: '“只要玻璃瓶里的嫩芽还发着光，咱们的家就永远不会变得冷冰冰。”',
      },
    },
    bondCutscene: {
      title: { en: 'Aurora Glasshouse · Late Night', zh: '极光花房 · 等你回家' },
      setting: { en: '23:10 PM · Heated Glass Dome', zh: '晚上 23:10 · 极光玻璃花房' },
      image: 'chloe_portrait.jpg',
      shots: [
        {
          speaker: { en: 'CHLOE · TERRARIUM GLOW', zh: '克洛伊（捧瓶微笑近景）' },
          line: {
            en: '“Look up—the aurora’s shining right through the frosted glass! I saved the warmest mint tea for you.”',
            zh: '“快抬头看，极光穿过冰窗照进花房啦！我还专门给你留了热腾腾的薄荷茶呢。”',
          },
          cameraClass: 'shot-zoom-in',
          sfx: 'rain',
        },
        {
          speaker: { en: 'CHLOE · TENDER WHISPER', zh: '克洛伊（暖光柔和特写）' },
          line: {
            en: '“Everyone leans on you like you’re made of iron… To me, you’re just the person I wait up for every night.”',
            zh: '“外面所有人都指着你撑起半边天……可对我来说，你只是那个我每天夜里亮着灯等回家的人。”',
          },
          cameraClass: 'shot-ecu',
          sfx: 'heartbeat',
        },
      ],
      choicePrompt: { en: 'Inside the quiet aurora-lit glasshouse:', zh: '极光落在玻璃穹顶上，克洛伊捧着微光玻璃瓶走到你面前：' },
    },
    skill: {
      name: { en: 'AURORA BLOOM', zh: '极光生机复苏' },
      desc: {
        en: 'Releases warm aurora mist from her terrarium, healing all allies for 26% HP.',
        zh: '打开手里的发光生态瓶，散出柔和的极光暖雾，给全队回复 26% 血量并振奋士气。',
      },
      callout: { en: 'Spring is still with us!', zh: '别怕冷——春天还在这儿呢！' },
      preCallout: { en: 'Catch your breath…', zh: '深呼吸，我陪着你呢。' },
      type: 'team_heal',
      healRatio: 0.26,
      dmgMult: 0.85,
      beats: [
        { en: '0.0–0.8s Anticipation: Uncorking the glowing sprout jar', zh: '0.0–0.8秒 起手蓄力：拔开瓶塞，极光绿意升起' },
        { en: '0.8–1.7s Action: Gentle sweep of aurora mist', zh: '0.8–1.7秒 动作爆发：青色暖雾随衣袖散向全队' },
        { en: '1.7–2.8s Impact: Refreshing heal pulse across squad', zh: '1.7–2.8秒 顿帧炸裂：大家身上的冻伤迅速愈合' },
        { en: '2.8–3.4s Recovery: Warm, reassuring smile', zh: '2.8–3.4秒 帅气收招：抱回玻璃瓶温柔一笑' },
      ],
    },
    bondStages: [
      { en: 'Greenhouse', zh: '花房初遇' },
      { en: 'Warm Tea', zh: '夜茶相伴' },
      { en: 'Spare Key', zh: '私室留灯' },
      { en: 'Always Home', zh: '末日归宿' },
    ],
    flirtScenarios: [
      {
        scene: {
          en: 'Snow drifts gently past the greenhouse roof as Chloe hands you a warm blanket and brushes frost from your collar.',
          zh: '花房玻璃顶外落着细雪，克洛伊垫起脚替你拂掉领口沾上的雪粒，身上带着好闻的青草香。',
        },
        choices: [
          {
            label: { en: 'Hold her cool fingertips gently: "Thank you for making this place feel like home."', zh: '轻握住她微凉的手指：“多亏有你把这儿打理得这么像家。”' },
            reply: {
              en: 'Her freckled cheeks turn rosy in the lantern light. "Come back earlier tomorrow night, okay? I’ll keep the door unlocked."',
              zh: '暖黄灯光映红了她脸颊上的小雀斑：“那明天忙完了早点回来好不好？门一直给你留着。”',
            },
            gain: 18,
          },
          {
            label: { en: 'Look at the glowing green sprout: "Still blooming strong in -50°C."', zh: '低头看了看她手心发亮的嫩芽：“真厉害，零下五十度都能养得这么水灵。”' },
            reply: {
              en: '"Only because you keep the Core Furnace burning steady for all of us," she whispers happily.',
              zh: '“那还不是因为你把大熔炉守得这么稳嘛。”她开心地弯起眉眼。',
            },
            gain: 15,
          },
        ],
      },
    ],
  },
  {
    id: 'luna',
    rarity: 'SR',
    unitTag: { en: 'SIGNAL TOWER HACKER', zh: '信号塔电波骇客' },
    preferredPortrait: 'luna_portrait.jpg',
    fallbackPortrait: './assets/images/luna_portrait.jpg',
    preferredCutIn: 'luna_portrait.jpg',
    color: '#c084fc',
    name: { en: 'Luna', zh: '露娜' },
    archetype: { en: 'Snarky Tech Genius · AOE & Energy Boost', zh: '毒舌宅女骇客 · 群控提速' },
    role: 'control',
    troopSpecialty: 'marksman',
    roleLabel: { en: 'EMP Blast & Squad Energy', zh: '电波群伤 / 全队加快回怒' },
    lore: {
      en: 'Signal Tower whiz who treats drone sweeps like late-night co-op games. Talks trash to every stiff officer on comms—yet keeps an encrypted private channel open just for duo runs with you.',
      zh: '整天窝在信号塔机房里的天才美少女，把外勤侦察当成“熬夜双排打本”。公屏里怼起其他军官嘴巴毒得很，唯独把加密私密频道向你一个人敞开，天天喊你一起开黑清图。',
    },
    campBonus: { en: 'Squad Energy Gain +15%', zh: '全军战斗回怒速度 +15%' },
    baseHp: 840,
    baseAtk: 138,
    baseDef: 52,
    entryCg: {
      propLabel: { en: 'SIGNAL TOWER 04 // HOLO RADAR', zh: '4 号信号塔 // 全息声呐台' },
      accentTag: { en: 'PLAYER TWO CONNECTED', zh: '专属频道 · 连麦上线' },
      oathLine: {
        en: '“Everybody else gets static and dead air. Private Channel 07 is reserved for my duo partner only.”',
        zh: '“别人切进公频全是沙沙雪花声——只有 07 号私密麦，永远只给你一个人留位子！”',
      },
    },
    bondCutscene: {
      title: { en: 'Server Room · Private Co-Op Channel', zh: '深夜机房 · 偷偷连麦双排' },
      setting: { en: '02:50 AM · Neon Radar Desk', zh: '凌晨 02:50 · 霓虹信号机房' },
      image: 'luna_portrait.jpg',
      shots: [
        {
          speaker: { en: 'LUNA · CAT-EAR HEADSET', zh: '露娜（回眸戴耳机近景）' },
          line: {
            en: '“Shh, I muted the officer channels. Put on the spare headset—let’s sweep this storm zone just the two of us.”',
            zh: '“嘘，我把上面那帮老古董的频道全屏蔽了！快戴上另一副耳机——今晚这片暴雪图，咱俩双排刷过去。”',
          },
          cameraClass: 'shot-zoom-in',
          sfx: 'rain',
        },
        {
          speaker: { en: 'LUNA · DUO ONLY', zh: '露娜（耳尖泛红特写）' },
          line: {
            en: '“H-Hey, quit leaning so close over my chair—my mic’s gonna pick up my heartbeat, dummy…”',
            zh: '“喂……你别贴我椅背这么近啦！麦收音太灵敏了，心跳声都要被听见了，笨蛋……”',
          },
          cameraClass: 'shot-ecu',
          sfx: 'heartbeat',
        },
      ],
      choicePrompt: { en: 'Beside the glowing neon radar screens:', zh: '全息屏幕的蓝光映在露娜脸上，她把一只猫耳耳机递了过来：' },
    },
    skill: {
      name: { en: 'HOLO-OVERLOAD', zh: '全息电波轰炸' },
      desc: {
        en: 'Jams enemy radios with a holographic EMP shockwave, blasting every foe on screen.',
        zh: '顺着敌方通讯频道甩过去一波全息电磁炸弹，震碎全屏敌人同时给队友加速回怒。',
      },
      callout: { en: 'Signal hijacked—GG!', zh: '频道黑掉啦——统统清屏！' },
      preCallout: { en: 'Ping locked.', zh: '抓到你们频率了。' },
      type: 'aoe_strike',
      dmgMult: 2.05,
      beats: [
        { en: '0.0–0.8s Anticipation: Holo-matrix tap & sly wink', zh: '0.0–0.8秒 起手蓄力：指尖轻划全息键盘，狡黠眨眼' },
        { en: '0.8–1.7s Action: Hair flip & signal upload', zh: '0.8–1.7秒 动作爆发：双马尾甩起，上传满载电磁流' },
        { en: '1.7–2.8s Impact: Hit-stop + Neon EMP Shockwave', zh: '1.7–2.8秒 顿帧炸裂：蓝紫赛博脉冲震碎整片敌阵' },
        { en: '2.8–3.4s Recovery: Adjusting cat-ear headset', zh: '2.8–3.4秒 帅气收招：扶正猫耳耳机酷飒比耶' },
      ],
    },
    bondStages: [
      { en: 'Co-Op Invite', zh: '双排邀约' },
      { en: 'Late Raid', zh: '熬夜开黑' },
      { en: 'Same Headset', zh: '共戴耳机' },
      { en: 'Duo Only', zh: '唯一搭档' },
    ],
    flirtScenarios: [
      {
        scene: {
          en: 'Luna slips one side of her cat-ear headset off, tossing a sly glance over her shoulder as radar pings glow across the dark room.',
          zh: '露娜拽下一边滑落的短外套露着香肩，拨了拨猫耳耳机回头看你，指尖全息屏正闪着幽蓝光。',
        },
        choices: [
          {
            label: { en: 'Put on the spare earpiece: "Call the targets, Hacker—I’ve got your back."', zh: '凑过去戴上另一半耳机：“报点吧小骇客，今晚这波我罩你。”' },
            reply: {
              en: 'She hides a grin behind her glove. "Hmph, finally a Commander who keeps up. Don’t log off on me."',
              zh: '她拿指手套挡住翘起来的嘴角：“哼，总算遇到个能跟上我手速的指挥官了——不准提前退队哦！”',
            },
            gain: 18,
          },
          {
            label: { en: 'Drop a warm energy drink by her keyboard: "Quit pulling solo all-nighters."', zh: '往她键盘边放了罐烤热的提神饮料：“以后守塔少一个人硬熬夜。”' },
            reply: {
              en: '"Deal—long as you drop by every night to keep me company on radar!"',
              zh: '“一言为定——只要你每天半夜肯过来陪我蹲机房就行！”',
            },
            gain: 15,
          },
        ],
      },
    ],
  },
];

export function getHeroDef(id) {
  return HEROES_DEF.find((h) => h.id === id);
}
