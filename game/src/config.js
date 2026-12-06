// 灯塔守夜人 · config.js — tuning, items, dialogue script.
// One job: every number, name and line of text the game uses, in one place.
export const GAME_TITLE = '灯塔守夜人';
export const GAME_TITLE_EN = "The Lantern Keeper's Last Night";
export const VIEW_W = 1280;
export const VIEW_H = 800;

// The strip along the bottom: inventory slots live here, dialogue floats above it.
export const INVENTORY_Y = 748;
export const INVENTORY_H = 52;
export const DIALOGUE_Y = 592;
export const DIALOGUE_H = 148;

// Wren walks on this ground line in each scene (y per scene, see SCENES).
export const WALK_SPEED = 260; // px per second

// Items the player can carry. icon is drawn by render.js from this key.
export const ITEMS = {
  rope: { name: '绳索', hint: '一根结实的麻绳，不知道能派上什么用场。' },
  hook: { name: '黄铜鱼钩', hint: 'Maren 丢了的鱼钩，黄铜的，钩尖还闪着光。' },
  key: { name: '工坊钥匙', hint: '黄铜钥匙，上面刻着一座小灯塔。' },
  can: { name: '空油壶', hint: '铁皮油壶，空的，摇一摇只剩回声。' },
  canFull: { name: '满油壶', hint: '装满了鲸油，沉甸甸的，带着海的味道。' },
  cloth: { name: '擦镜布', hint: '柔软的鹿皮布，擦镜头用的。' },
  flint: { name: '打火石', hint: '燧石和铁片，碰一下就能迸出火星。' },
};

// The story, one scene at a time. Each hotspot id maps to the lines it says.
// A line is { who, text } — who is '' for narration.
export const LINES = {
  intro: [
    { who: '', text: '潮汐节之夜，雾港的灯塔熄了。' },
    { who: '', text: '守灯人 Wren 必须在黎明前重新点亮它——否则归航的船队会撞上暗礁。' },
    { who: 'Wren', text: '灯只喝鲸油……先去码头上看看，Maren 阿婆也许知道些什么。' },
  ],
  chartRead: [
    { who: '', text: '潮汐表上潦草地写着一行字：' },
    { who: '', text: '“灯只喝鲸油。油在工坊的桶里，火在抽屉的铁里。”' },
    { who: 'Wren', text: '工坊的门锁着……得找钥匙。' },
  ],
  chartAgain: [{ who: 'Wren', text: '“灯只喝鲸油。油在工坊的桶里，火在抽屉的铁里。”——记住了。' }],
  marenFirst: [
    { who: 'Maren', text: '哎哟，是小 Wren 啊……灯灭了，对吧？全镇子都看见了。' },
    { who: 'Maren', text: '我本想帮你，可我的黄铜鱼钩掉进船舱里了——那是我亡夫留下的。' },
    { who: 'Wren', text: '别急，阿婆。我去船上找找。' },
  ],
  marenWaiting: [{ who: 'Maren', text: '鱼钩……在船舱里，亮闪闪的黄铜钩子。你去找找，我在这儿等你。' }],
  boatDark: [{ who: 'Wren', text: '船舱里黑漆漆的，伸手不见五指。先问问码头上的人吧。' }],
  boatFound: [
    { who: '', text: '木板缝里卡着什么——一枚黄铜鱼钩！' },
    { who: 'Wren', text: '找到了！Maren 阿婆一定很高兴。' },
  ],
  boatEmpty: [{ who: 'Wren', text: '船舱里只剩渔网和咸腥的海风了。' }],
  marenReturn: [
    { who: 'Maren', text: '我的鱼钩！哎哟，孩子，你真是个好心人。' },
    { who: 'Maren', text: '拿着，工坊的钥匙。鲸油在桶里，记住——灯只喝鲸油。' },
    { who: 'Wren', text: '谢谢阿婆！我这就去点灯。' },
  ],
  marenAfter: [{ who: 'Maren', text: '去吧，孩子。潮汐节的灯火，全靠你了。' }],
  doorLocked: [{ who: 'Wren', text: '工坊的门锁着。钥匙……Maren 阿婆也许有。' }],
  doorOpen: [
    { who: '', text: '钥匙转动，门吱呀一声开了。' },
    { who: 'Wren', text: '鲸油的味道……还有铁锈味。' },
  ],
  takeRope: [{ who: '', text: '你拾起了绳索。结实、干燥，不知道能派上什么用场。' }],
  takeCan: [{ who: '', text: '你拿起了空油壶。铁皮的，壶嘴还沾着旧油渍。' }],
  takeCloth: [{ who: '', text: '你拿起了擦镜布。柔软的鹿皮，擦镜头正好。' }],
  drawerLocked: [{ who: 'Wren', text: '抽屉卡住了，锈得推不动。得找个薄而硬的东西撬一撬……' }],
  drawerPry: [
    { who: '', text: '鱼钩卡进缝里，轻轻一别——抽屉弹开了！' },
    { who: '', text: '里面躺着燧石和铁片。' },
  ],
  drawerEmpty: [{ who: 'Wren', text: '抽屉空了，只剩一股铁锈味。' }],
  barrelNoCan: [{ who: 'Wren', text: '鲸油桶，满满的。需要个容器来装油。' }],
  barrelFill: [
    { who: '', text: '鲸油汩汩流进油壶，带着海的味道。' },
    { who: 'Wren', text: '满了！现在只差点火的东西和干净的镜头。' },
  ],
  barrelFull: [{ who: 'Wren', text: '油壶已经满了。' }],
  lensDirty: [{ who: 'Wren', text: '大镜头蒙着一层油灰和盐霜，光根本透不出去。' }],
  lensClean: [
    { who: '', text: '擦镜布划过镜面，灰尘一点点退开。' },
    { who: '', text: '镜头重新变得清澈，像一面小小的月亮。' },
  ],
  lensCleaned: [{ who: 'Wren', text: '镜头擦得锃亮，可以映出整片海。' }],
  lampNoOil: [{ who: 'Wren', text: '大灯的油壶干得冒烟。得先装满鲸油。' }],
  lampPour: [
    { who: '', text: '鲸油注进灯壶，灯芯慢慢浸透。' },
    { who: 'Wren', text: '油满了。现在，点火！' },
  ],
  lampNoFlint: [{ who: 'Wren', text: '油满了，可手边没有火。燧石……工坊的抽屉里也许有。' }],
  lampDirty: [
    { who: '', text: '火星溅上灯芯，火苗窜起来——却被蒙灰的镜头闷住了，光透不出去。' },
    { who: 'Wren', text: '先把镜头擦干净！' },
  ],
  lampLit: [
    { who: '', text: '打火石一碰，火星落在灯芯上——' },
    { who: '', text: '轰！光柱冲破雾海，照亮了整个雾港！' },
  ],
  logbook: [
    { who: '', text: '守灯日志的最后一页写着：' },
    { who: '', text: '“雾再大，灯也不能灭。——老守灯人”' },
  ],
  windowLook: [{ who: 'Wren', text: '窗外雾海翻涌，码头上的灯火一盏盏亮起来，等着大灯的光。' }],
  gull: [{ who: '', text: '一只海鸥落在缆绳上，歪着头看你，仿佛在说：快点啊。' }],
  lanternLook: [{ who: '', text: '码头灯笼的光晕在雾里化开，像一枚暖黄色的月亮。' }],
  ending: [
    { who: '', text: '黎明到了。光束划破雾海，潮汐节的灯火一盏盏亮起来。' },
    { who: '', text: '归航的船队鸣起了汽笛——雾港得救了。' },
    { who: 'Wren', text: '灯亮了。这就是守夜人的全部工作。' },
  ],
};

// Objective line shown in the top bar per scene, so the player never stalls.
export const OBJECTIVES = {
  pier: '潮汐节之夜：灯塔熄了——先在码头上打听消息。',
  workshop: '工坊：装满鲸油，擦净镜头，找到点火的东西。',
  lamp: '灯塔顶层：给大灯加油，点亮它！',
  dawn: '黎明到了——雾港得救了。',
};
