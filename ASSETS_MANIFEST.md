# 《霜线：零度时刻（FROSTLINE: ZERO HOUR）》美术贴图与 AI 生图素材清单

> **怎么替换进去？**  
> 生成图片后，按下面 **目标路径** 命名放进项目目录，同时在 `assets/assets.json` 里加上文件名即可；或者直接打开游戏右上角 **`🎬 导演验收台`** 点 `上传` 热替换。

---

## 一、大场景背景贴图（16:9 横屏，建议 `1920×1080`）

| 模块 | 目标路径 | 当前状态 | 推荐 AI 生图提示词（可直接复制到即梦 / Midjourney） |
| :--- | :--- | :--- | :--- |
| **极寒世界大地图底图** | `assets/images/frost_world_4x_map.jpg` | 当前使用代码绘制极地地形（有冰川河与雪山，可升级为真贴图） | **EN:** Top-down 3/4 strategic polar survival world map illustration (Whiteout Survival tundra map style). Vast frozen snowfield wasteland with glacial mountain ridges, a winding frozen blue river, dark pine forest patches, buried industrial bunker ruins, and an imposing fortified citadel in the south-east. Dramatic twilight arctic lighting, clean open terrain spaces for map pins and march routes, ZERO text, ZERO UI icons.<br>**中文：** 俯视 3/4 极寒末日战略大地图插画（无尽冬日风格）：广袤的雪原荒漠、冰川山脊、蜿蜒冰河、雪松林、废弃雷达地堡残骸，东南角有一座重装甲极地王城要塞。黄昏极地光影，画面干净预留据点与行军线位置，无任何文字与 UI 图标。 |
| **策略出征雪地战场背景** | `assets/images/battle_snowfield_bg.jpg` | 当前使用代码绘制雪地掩体战场（建议补真贴图） | **EN:** Side-view widescreen 16:9 frozen post-apocalyptic battlefield at arctic dusk (Whiteout Survival combat stage). Snow-covered concrete Jersey barriers, sandbag trenches, burning oil drums casting warm amber light on trampled snow, distant jagged ice peaks and blizzard wind. Clean centered combat floor for left/right squad cards, ZERO characters, ZERO text.<br>**中文：** 16:9 横版雪地前哨战场景原画：黄昏暴风雪下的废土战壕、积雪水泥防爆路障、燃烧汽油桶散发的橙红火光、远景冰山与风雪粒子。画面中间留出干净的雪地作战地面，画面内不要出现人物和文字。 |
| **主城熔炉全景图** | `assets/images/camp_furnace_bg.jpg` | **✅ 已生成并实装** | 如需重画可覆盖此文件名 |

---

## 二、极寒世界 6 大据点缩略贴图（1:1 方形或 4:3，建议 `512×512`）

*(注：主营地 `Sector 07` 已自动截取 `camp_furnace_bg.jpg`，其余 5 个据点当前用定制 SVG 建筑图标，你生成后放进去会自动变成高清缩略图！)*

| 据点 | 目标路径 | AI 生图提示词 |
| :--- | :--- | :--- |
| **冰封旧雷达地堡** | `assets/images/node_bunker.jpg` | Snow-buried concrete military radar bunker in blizzard, rusted satellite dish, faint amber door lamp, photorealistic SLG map tile icon, dark edges, zero text. |
| **冰川富煤钢矿脉** | `assets/images/node_mine.jpg` | Polar cliffside coal and steel mine shaft entrance in snow, wooden minecart rails, warm hanging lantern, photorealistic SLG map tile, zero text. |
| **北境热能中继站** | `assets/images/node_relay.jpg` | Heavy industrial polar thermal relay antenna tower glowing with amber energy coils in snowstorm, photorealistic SLG map tile, zero text. |
| **暴雪掠夺者堡垒** | `assets/images/node_depot.jpg` | Hostile spiked iron and concrete Frostbite Raider fortress in snow with red floodlights and guard towers, menacing dark aesthetic, SLG map tile, zero text. |
| **太阳城极地王庭** | `assets/images/node_citadel.jpg` | Monumental fortified polar capital citadel with giant golden-lit central furnace dome and ringed steel walls in blizzard, epic SLG map tile, zero text. |

---

## 三、敌军【白霜掠夺军】与缺少的女角贴图（3:4 竖版，建议 `900×1200`）

| 角色 / 敌军 | 目标路径 | 当前状态 | AI 生图提示词 |
| :--- | :--- | :--- | :--- |
| **克莱尔 · 默瑟（SR 战地狙击）** | `assets/images/claire_portrait.jpg` | 暂复用维多利亚立绘 | Photorealistic 35mm cinema still 3:4 portrait of Claire Mercer, mid-20s Western sharpshooter woman, auburn ponytail, steel-blue eyes, shearling flight jacket and heavy wool scarf, snow-dusted sniper rifle over shoulder, warm furnace firelight vs arctic twilight, zero text. |
| **暴雪军阀·克里格（敌军 Boss）** | `assets/images/enemy_boss_krieg.jpg` | 战场上暂用战术头盔轮廓卡 | Photorealistic 35mm cinema 3:4 portrait of Warlord Krieg, ruthless scarred leader of Frostbite Raiders, heavy fur-lined rusted steel armored winter trench coat, glowing crimson tactical goggles/visor, blizzard mist, menacing dark atmosphere, zero text. |
| **艾琳娜 Ep.1 安全屋剧照** | `assets/images/elena_drama_safehouse.jpg` | 暂复用 `elena_portrait.jpg` | **16:9 (`1920×1080`)**: Cinematic 35mm film still inside dark frozen reinforced concrete bunker, blizzard frost on cracked window on right. Elena Vance in upper-middle Y 18%–65% holding worn metallic dog tag between gloved fingers, bottom 25% dark shadow for subtitles, zero text. |
| **艾琳娜终结技横图** | `assets/images/elena_skill_cg.jpg` | 暂复用 `elena_portrait.jpg` | **16:9 (`1920×1080`)**: Low-angle AAA action keyframe of Elena Vance planting kinetic shield pylon in snow at night, erupting luminous amber-gold hexagonal honeycomb dome deflecting crimson enemy fire tracers, flying snow, zero text. |
