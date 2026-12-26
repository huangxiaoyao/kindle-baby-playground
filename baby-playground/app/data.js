/* 宝宝墨纸乐园 - 18个月宝宝专属内容数据（纯 ES5，67种认知大图 + 32张亲子发音/动作卡） */
(function (w) {
  w.BABY_DATA = {
    ANIMALS: [
      { id: 'dog', name: '小狗', en: 'Dog', clue: '汪汪汪！是谁呀？', cry: '汪汪汪！小狗摇尾巴！', tip: '和宝宝一起学小狗“汪汪”叫' },
      { id: 'cat', name: '小猫', en: 'Cat', clue: '喵喵喵！是谁呀？', cry: '喵喵喵！小猫伸懒腰！', tip: '轻轻学小猫“喵——”叫' },
      { id: 'duck', name: '小鸭', en: 'Duck', clue: '嘎嘎嘎！是谁呀？', cry: '嘎嘎嘎！小鸭摆屁股！', tip: '拍拍手臂学小鸭“嘎嘎”叫' },
      { id: 'cow', name: '小牛', en: 'Cow', clue: '哞——！是谁呀？', cry: '哞——！小牛吃青草！', tip: '拉长声音学小牛“哞——”' },
      { id: 'sheep', name: '小羊', en: 'Sheep', clue: '咩咩咩！是谁呀？', cry: '咩咩咩！软软的小羊！', tip: '学小羊“咩咩”叫两声' },
      { id: 'pig', name: '小猪', en: 'Pig', clue: '呼噜噜！是谁呀？', cry: '哼哼哼！小猪拱鼻子！', tip: '捏捏小鼻子学小猪哼哼叫' },
      { id: 'frog', name: '小青蛙', en: 'Frog', clue: '呱呱呱！是谁呀？', cry: '呱呱呱！青蛙跳一跳！', tip: '蹲下来学小青蛙蹦一下' },
      { id: 'chick', name: '小鸡', en: 'Chick', clue: '叽叽叽！是谁呀？', cry: '叽叽叽！小鸡啄米吃！', tip: '用手指点一点学小鸡啄米' },
      { id: 'elephant', name: '大象', en: 'Elephant', clue: '呜——！长鼻子是谁？', cry: '呜——！大象甩长鼻子！', tip: '甩一甩手臂学大象长鼻子' },
      { id: 'bear', name: '小熊', en: 'Bear', clue: '呼呼呼！胖胖的是谁？', cry: '小熊抱抱！好温暖呀！', tip: '像小熊一样给大人一个抱抱' },
      { id: 'panda', name: '熊猫', en: 'Panda', clue: '黑眼圈！抱着竹子是谁呀？', cry: '熊猫抱抱！爱吃嫩竹子！', tip: '学熊猫抱着竹子，慢慢地嚼一嚼' },
      { id: 'bunny', name: '小兔子', en: 'Bunny', clue: '蹦蹦跳！长耳朵是谁？', cry: '蹦蹦蹦！小兔竖耳朵！', tip: '两手放头顶当兔耳朵' },
      { id: 'lion', name: '小狮子', en: 'Lion', clue: '嗷呜！大嗓门是谁？', cry: '嗷呜——！小狮子张大嘴！', tip: '张大嘴巴学狮子“嗷呜”叫' }
    ],

    /* 亲子任务卡：kind = 'speech'（18个月发音叠词） / 'action'（动作模仿） */
    TASKS: [
      /* --- 18个月发音专项卡 (16张) --- */
      { kind: 'speech', img: 'duck', word: '嘎 嘎！', en: 'Quack, quack!', zh: '学小鸭子发“嘎嘎”声', tip: '张开小嘴巴清晰示范“嘎—嘎—”，引导宝宝跟读' },
      { kind: 'speech', img: 'lid', word: '盖 盖！', en: 'Put on the lid!', zh: '指着锅盖说“盖盖”', tip: '做盖上/打开盖子的动作，一起念“盖—盖—”' },
      { kind: 'speech', img: 'meat', word: '肉 肉！', en: 'Yummy meat!', zh: '馋嘴说“肉肉”', tip: '假装夹一口吃，开心念“香香的肉—肉—”' },
      { kind: 'speech', img: 'noodles', word: '面 面！', en: 'Eat noodles!', zh: '哧溜吃“面面”', tip: '假装吸溜面条，引导宝宝念“面—面—”' },
      { kind: 'speech', img: 'heart', word: '抱 抱！', en: 'Give a hug!', zh: '张开双臂说“抱抱”', tip: '伸出双手迎向宝宝，宝宝说出“抱抱”就立刻大拥抱' },
      { kind: 'speech', img: 'mantou', word: '馍 馍！', en: 'Steamed bun!', zh: '白白胖胖的大“馍馍”', tip: '假装掰一小块喂宝宝，慢速示范双唇音“馍—馍—”' },
      { kind: 'speech', img: 'hand_take', word: '拿 拿！', en: 'Take it!', zh: '伸出小手说“拿拿”', tip: '递一个小玩具给宝宝，鼓励他伸手说“拿—拿—”' },
      { kind: 'speech', img: 'hand_no', word: '不要不要！', en: 'No, no!', zh: '摆摆小手说“不要不要”', tip: '一边笑眯眯摇摇头、摆摆手，一边带宝宝练“不要不要”' },
      { kind: 'speech', img: 'boiled_egg', word: '蛋 蛋！', en: 'Round egg!', zh: '敲敲剥开小“蛋蛋”', tip: '假装敲鸡蛋壳，清晰引导发舌尖音“蛋—蛋—”' },
      { kind: 'speech', img: 'dog', word: '汪 汪！', en: 'Woof, woof!', zh: '学小狗说“汪汪”', tip: '指着小狗嘴巴，一起“汪—汪—”叫两声' },
      { kind: 'speech', img: 'cat', word: '喵 喵！', en: 'Meow, meow!', zh: '学小猫说“喵喵”', tip: '轻轻柔柔拖长音：“喵——喵——”' },
      { kind: 'speech', img: 'car', word: '嘀 嘀！', en: 'Beep, beep!', zh: '按按喇叭说“嘀嘀”', tip: '假装握方向盘按喇叭：“嘀—嘀—”' },
      { kind: 'speech', img: 'cup', word: '水 水！', en: 'Drink water!', zh: '端起杯子说“水水”', tip: '做喝水咕噜噜动作，一起说“喝水—水—”' },
      { kind: 'speech', img: 'milk', word: '奶 奶！', en: 'Drink milk!', zh: '捧着奶瓶说“奶奶”', tip: '双手捧奶瓶动作，开心念“喝奶—奶—”' },
      { kind: 'speech', img: 'monkey', word: '拜 拜！', en: 'Bye-bye!', zh: '挥挥小手说“拜拜”', tip: '对着小猴子挥挥手，大声说“拜—拜—”' },
      { kind: 'speech', img: 'ball', word: '球 球！', en: 'Play ball!', zh: '拍拍圆圆的“球球”', tip: '做拍球或滚球动作，引导宝宝说“球—球—”' },

      /* --- 亲子互动动作卡 (16张) --- */
      { kind: 'action', img: 'monkey', en: 'Clap three times!', zh: '和我一起拍三下手', tip: '大人边数“一、二、三”边和宝宝拍手' },
      { kind: 'action', img: 'bear', en: 'Touch your nose!', zh: '摸一摸自己的小鼻子', tip: '先指自己的鼻子，再请宝宝指他的小鼻子' },
      { kind: 'action', img: 'heart', en: 'Give a big hug!', zh: '给爸爸妈妈一个大拥抱', tip: '张开双臂，给宝宝一个暖暖的大抱抱' },
      { kind: 'action', img: 'bunny', en: 'Jump like a bunny!', zh: '像小兔子一样跳一跳', tip: '可以扶着宝宝的小手，一起蹦一蹦' },
      { kind: 'action', img: 'cat', en: 'Peek-a-boo!', zh: '捂住眼睛玩藏猫猫', tip: '双手遮住脸再突然打开：喵——看见你啦！' },
      { kind: 'action', img: 'elephant', en: 'Stomp your feet!', zh: '用力跺跺两只小脚', tip: '像大象走路一样，“咚！咚！咚！”' },
      { kind: 'action', img: 'sun', en: 'Reach up high!', zh: '举起双手够高高', tip: '把两只小手举过头顶，假装去摸太阳' },
      { kind: 'action', img: 'pig', en: 'Pat your tummy!', zh: '拍拍圆圆的小肚子', tip: '轻轻拍拍小肚皮，像小鼓一样咚咚响' },
      { kind: 'action', img: 'dog', en: 'Nod your head!', zh: '点点小脑袋说“好呀”', tip: '一边点头一边笑眯眯地说“好呀”' },
      { kind: 'action', img: 'lion', en: 'Open wide: Ahh!', zh: '张大嘴巴“啊——”', tip: '像小狮子打哈欠一样张大嘴巴' },
      { kind: 'action', img: 'bunny', en: 'Touch your ears!', zh: '摸摸两只小耳朵', tip: '左耳朵摸一摸，右耳朵摸一摸' },
      { kind: 'action', img: 'heart', en: 'Blow a kiss!', zh: '送给大人一个飞吻', tip: '小手贴嘴唇，发出“啵”的声音' },
      { kind: 'action', img: 'frog', en: 'Turn around!', zh: '原地转一个小圈圈', tip: '牵着宝宝的手慢慢转一圈，注意安全' },
      { kind: 'action', img: 'airplane', en: 'Point to the sky!', zh: '指一指高高的天空', tip: '伸出小食指，往天花板或天空指一指' },
      { kind: 'action', img: 'cow', en: 'Moo like a cow!', zh: '学大奶牛“哞——”叫', tip: '一起拉长声音学小牛叫' },
      { kind: 'action', img: 'chick', en: 'High five! Yay!', zh: '和大人击个掌“耶！”', tip: '伸出手掌，让宝宝用力拍一下' }
    ],

    /* 认一认 6大分类定义 */
    CARD_CATS: [
      { id: 'animal', label: '动物' },
      { id: 'fruit', label: '水果' },
      { id: 'veggie', label: '蔬菜' },
      { id: 'food', label: '肉与主食' },
      { id: 'vehicle', label: '交通' },
      { id: 'daily', label: '厨房日常' }
    ],

    /* 认一认 67张启蒙大图卡（全部也会同步进入“找谁呀”） */
    FLASHCARDS: {
      animal: [
        { id: 'dog', name: '小狗', en: 'Dog', sound: '汪汪汪！', tip: '小狗摇着尾巴跑过来啦' },
        { id: 'cat', name: '小猫', en: 'Cat', sound: '喵喵喵！', tip: '小猫长着尖耳朵和胡须' },
        { id: 'duck', name: '小鸭', en: 'Duck', sound: '嘎嘎嘎！', tip: '小鸭子在水里游呀游' },
        { id: 'cow', name: '小牛', en: 'Cow', sound: '哞——！', tip: '大奶牛爱吃青青的草' },
        { id: 'sheep', name: '小羊', en: 'Sheep', sound: '咩咩咩！', tip: '小羊身上的毛软绵绵' },
        { id: 'pig', name: '小猪', en: 'Pig', sound: '呼噜噜！', tip: '小猪有圆圆的大鼻子' },
        { id: 'frog', name: '小青蛙', en: 'Frog', sound: '呱呱呱！', tip: '小青蛙爱在荷叶上跳' },
        { id: 'chick', name: '小鸡', en: 'Chick', sound: '叽叽叽！', tip: '毛茸茸的小鸡爱啄米' },
        { id: 'elephant', name: '大象', en: 'Elephant', sound: '呜——！', tip: '大象有长长的鼻子和大耳朵' },
        { id: 'bear', name: '小熊', en: 'Bear', sound: '小熊抱抱！', tip: '胖乎乎的小熊爱吃蜂蜜' },
        { id: 'panda', name: '熊猫', en: 'Panda', sound: '抱着竹子！', tip: '大熊猫有黑黑的眼圈和耳朵，最爱吃竹子' },
        { id: 'bunny', name: '小兔子', en: 'Bunny', sound: '蹦蹦跳！', tip: '小兔子有两只长耳朵和两颗大门牙' },
        { id: 'monkey', name: '小猴子', en: 'Monkey', sound: '吱吱吱！', tip: '小猴子有一条卷卷的长尾巴' },
        { id: 'lion', name: '小狮子', en: 'Lion', sound: '嗷呜——！', tip: '大狮子有一圈蓬松的鬃毛' }
      ],
      fruit: [
        { id: 'apple', name: '苹果', en: 'Apple', sound: '咔嚓咔嚓！真脆！', tip: '假装拿起来咬一大口：咔嚓！' },
        { id: 'banana', name: '香蕉', en: 'Banana', sound: '剥开吃，软软甜！', tip: '假装剥香蕉皮：一瓣、两瓣、三瓣' },
        { id: 'grape', name: '葡萄', en: 'Grape', sound: '圆圆一串串！', tip: '用小手指点一点圆圆的葡萄粒' },
        { id: 'watermelon', name: '西瓜', en: 'Watermelon', sound: '啊呜一大口！', tip: '大西瓜水多多，假装啃一啃' },
        { id: 'strawberry', name: '草莓', en: 'Strawberry', sound: '酸酸甜甜真好吃！', tip: '上面有一颗颗小小的籽' },
        { id: 'orange', name: '橘子', en: 'Orange', sound: '圆圆香香的！', tip: '闻一闻橘子，好香呀' },
        { id: 'pear', name: '梨', en: 'Pear', sound: '水汪汪，真解渴！', tip: '上小下大像个小葫芦，脆脆的' },
        { id: 'peach', name: '桃子', en: 'Peach', sound: '毛茸茸，香甜甜！', tip: '尖尖的小桃子，摸起来毛茸茸' },
        { id: 'cherry', name: '樱桃', en: 'Cherry', sound: '两颗圆圆手拉手！', tip: '像一对小红耳环挂在一起' },
        { id: 'pineapple', name: '菠萝', en: 'Pineapple', sound: '头顶戴着小皇冠！', tip: '外皮扎扎的，里面酸酸甜甜' },
        { id: 'blueberry', name: '蓝莓', en: 'Blueberry', sound: '小小一颗放嘴里！', tip: '捏起一颗小蓝莓喂进嘴巴' },
        { id: 'mango', name: '芒果', en: 'Mango', sound: '软软滑滑真香呀！', tip: '拿小勺子挖一口香香的芒果' }
      ],
      veggie: [
        { id: 'carrot', name: '胡萝卜', en: 'Carrot', sound: '咔嚓！小兔最爱吃！', tip: '长长的胡萝卜，小兔子最喜欢啃' },
        { id: 'tomato', name: '西红柿', en: 'Tomato', sound: '圆溜溜，酸甜甜！', tip: '可以炒鸡蛋，也可以煮汤喝' },
        { id: 'broccoli', name: '西兰花', en: 'Broccoli', sound: '像一棵小小的大树！', tip: '圆滚滚的树冠，宝宝抓着吃' },
        { id: 'cabbage', name: '白菜', en: 'Cabbage', sound: '一层一层抱紧紧！', tip: '大白菜叶子嫩嫩的，营养好' },
        { id: 'cucumber', name: '黄瓜', en: 'Cucumber', sound: '咔嚓咔嚓真清脆！', tip: '长长的黄瓜上有小刺刺' },
        { id: 'potato', name: '土豆', en: 'Potato', sound: '圆滚滚，软绵绵！', tip: '土豆泥香香软软的真好吃' },
        { id: 'corn', name: '玉米', en: 'Corn', sound: '一颗一颗排整齐！', tip: '剥开绿衣服，露出甜玉米粒' },
        { id: 'eggplant', name: '茄子', en: 'Eggplant', sound: '长长胖胖笑眯眯！', tip: '拍照的时候大人常说“茄子——”' }
      ],
      food: [
        { id: 'meat', name: '肉肉', en: 'Meat', sound: '香喷喷！吃肉肉长高高！', tip: '带宝宝说“肉—肉—”，张大嘴吃一口' },
        { id: 'drumstick', name: '鸡腿', en: 'Drumstick', sound: '抓着骨头啃一口！', tip: '小手抓着大鸡腿，啊呜咬一口' },
        { id: 'fish', name: '小鱼', en: 'Fish', sound: '鲜嫩嫩，吃鱼变聪明！', tip: '小鱼在水里游，做成鱼肉泥真鲜' },
        { id: 'shrimp', name: '大虾', en: 'Shrimp', sound: '弯弯的像小月亮！', tip: '剥掉虾壳吃QQ弹弹的虾肉' },
        { id: 'boiled_egg', name: '蛋蛋', en: 'Egg', sound: '圆圆蛋蛋，营养满满！', tip: '带宝宝说“蛋—蛋—”，假装敲壳剥蛋' },
        { id: 'noodles', name: '面面', en: 'Noodles', sound: '哧溜哧溜吃面面！', tip: '带宝宝说“面—面—”，假装吸溜面条' },
        { id: 'mantou', name: '馍馍', en: 'Steamed Bun', sound: '热腾腾，软乎乎！', tip: '带宝宝说“馍—馍—”，掰一小块慢慢嚼' },
        { id: 'rice', name: '米饭', en: 'Rice', sound: '白花花，香喷喷！', tip: '端起小碗用勺子舀一勺白米饭' }
      ],
      vehicle: [
        { id: 'car', name: '小汽车', en: 'Car', sound: '嘀嘀嘀！出发啦！', tip: '假装握方向盘：左转弯、右转弯' },
        { id: 'train', name: '火车', en: 'Train', sound: '呜——哐当哐当！', tip: '两手放身侧画圈圈开长火车' },
        { id: 'firetruck', name: '消防车', en: 'Fire Truck', sound: '呜哇呜哇！救火啦！', tip: '车顶有高高的梯子和警灯' },
        { id: 'excavator', name: '挖土机', en: 'Excavator', sound: '轰隆隆！挖一勺土！', tip: '用手臂假装挖土机的大铲子' },
        { id: 'crane', name: '吊车', en: 'Crane', sound: '嘎吱嘎吱！吊起来啦！', tip: '长长的吊臂挂着钩子，能吊起大重物' },
        { id: 'loader', name: '铲车', en: 'Loader', sound: '轰隆隆！大铲子推推推！', tip: '前面有个大铲斗，把沙子铲进车里' },
        { id: 'roller', name: '压路机', en: 'Road Roller', sound: '咕噜咕噜！把路压平平！', tip: '前面有个超级大的圆滚筒，滚呀滚' },
        { id: 'dumptruck', name: '翻斗车', en: 'Dump Truck', sound: '哗啦啦！倒出小石头！', tip: '后面的车斗一翘起来，沙土就滑下去啦' },
        { id: 'garbagetruck', name: '垃圾车', en: 'Garbage Truck', sound: '嘀嘀——！收垃圾啦！', tip: '帮大家把垃圾运走，街道变得干干净净' },
        { id: 'bus', name: '公交车', en: 'Bus', sound: '叮咚！下一站到啦！', tip: '大公交车有好多窗户，坐好多人' },
        { id: 'airplane', name: '小飞机', en: 'Airplane', sound: '咻——飞上天啦！', tip: '张开双臂学小飞机飞一圈' },
        { id: 'boat', name: '小轮船', en: 'Boat', sound: '呜——划呀划！', tip: '小轮船在波浪里摇呀摇' }
      ],
      daily: [
        { id: 'pressure_cooker', name: '高压锅', en: 'Pressure Cooker', sound: '滋滋滋！噗噗噗！', tip: '厨房里炖肉肉的高压锅，冒热气不能碰哦' },
        { id: 'wok', name: '炒锅', en: 'Wok', sound: '滋啦滋啦！炒菜香！', tip: '爸爸妈妈用大炒锅炒出香喷喷的菜' },
        { id: 'chopsticks', name: '筷子', en: 'Chopsticks', sound: '咔嗒咔嗒夹菜菜！', tip: '两根细细长长的筷子是好朋友' },
        { id: 'spoon', name: '勺子', en: 'Spoon', sound: '舀一勺，张大嘴啊呜！', tip: '宝宝拿小勺子自己舀米饭和汤喝' },
        { id: 'bowl', name: '碗', en: 'Bowl', sound: '端好小碗吃饭饭！', tip: '圆圆的小碗用来装面面和米饭' },
        { id: 'lid', name: '锅盖', en: 'Pot Lid', sound: '盖盖！盖紧啦！', tip: '带宝宝说“盖—盖—”，把锅盖轻轻盖上' },
        { id: 'milk', name: '奶瓶', en: 'Milk Bottle', sound: '咕嘟咕嘟喝奶奶！', tip: '宝宝每天都要喝香香的奶' },
        { id: 'cup', name: '水杯', en: 'Sippy Cup', sound: '咕噜咕噜喝水水！', tip: '两只小手抓着把手自己喝水' },
        { id: 'shoe', name: '小鞋子', en: 'Shoes', sound: '穿上鞋，出门玩！', tip: '指一指宝宝脚上的小鞋子' },
        { id: 'ball', name: '皮球', en: 'Ball', sound: '咚咚咚！滚过去啦！', tip: '皮球圆圆的，可以拍也可以踢' },
        { id: 'toothbrush', name: '牙刷', en: 'Toothbrush', sound: '刷刷刷！牙齿白白！', tip: '早晚刷刷小牙齿，保护白白牙' },
        { id: 'towel', name: '毛巾', en: 'Towel', sound: '擦擦小脸和小手！', tip: '软软的小毛巾，洗完脸擦一擦' },
        { id: 'sun', name: '太阳', en: 'Sun', sound: '暖暖的，早安！', tip: '白天太阳公公笑眯眯' },
        { id: 'moon', name: '月亮', en: 'Moon', sound: '嘘——晚安睡觉觉！', tip: '晚上月亮弯弯的，宝宝要睡觉啦' }
      ]
    },

    /* 嘀嘀出发：12种交通工具全部支持互动开动 */
    VEHICLES: [
      { id: 'car', name: '小汽车', track: 'road', horn: '嘀嘀嘀！请让一让！', move: '小汽车往前开咯！', win: '嘀嘀！小汽车开到家啦！' },
      { id: 'train', name: '火车', track: 'road', horn: '呜——！准备发车！', move: '哐当哐当，过山洞啦！', win: '呜——！长火车到站啦！' },
      { id: 'firetruck', name: '消防车', track: 'road', horn: '呜哇——呜哇——！', move: '消防车呼啸前进！', win: '太棒了！消防车到达现场！' },
      { id: 'excavator', name: '挖土机', track: 'road', horn: '轰隆隆！挖一大勺土！', move: '挖土机慢慢往前爬！', win: '干得好！挖土机完工啦！' },
      { id: 'crane', name: '吊车', track: 'road', horn: '嘎吱嘎吱！钩子吊起来！', move: '大吊车稳稳往前开！', win: '哇！大吊车到达工地啦！' },
      { id: 'loader', name: '铲车', track: 'road', horn: '轰隆隆！铲起一大堆沙！', move: '大铲车推着沙子前进！', win: '太厉害啦！铲车运到终点！' },
      { id: 'roller', name: '压路机', track: 'road', horn: '咕噜咕噜！压平大马路！', move: '大滚筒慢慢往前滚！', win: '哇！马路被压得平平的啦！' },
      { id: 'dumptruck', name: '翻斗车', track: 'road', horn: '哗啦啦！倒出一车石头！', move: '翻斗车装满土往前开！', win: '到站啦！翻斗车卸货完成！' },
      { id: 'garbagetruck', name: '垃圾车', track: 'road', horn: '嘀嘀——！来收垃圾啦！', move: '垃圾车一路打扫前进！', win: '真干净！垃圾车完成任务！' },
      { id: 'bus', name: '公交车', track: 'road', horn: '叮咚！乘客请上车！', move: '大公交车开向下一站！', win: '叮咚！公交车到终点站啦！' },
      { id: 'airplane', name: '小飞机', track: 'sky', horn: '咻——！冲上云霄！', move: '小飞机飞过一朵白云！', win: '降落成功！小飞机真稳！' },
      { id: 'boat', name: '小轮船', track: 'sky', horn: '呜——！大海出发！', move: '小轮船乘风破浪！', win: '靠岸啦！小轮船到港口咯！' }
    ],

    /* 新增：小熊跳跳（点一下会跳的小动物，全 14 种动物都能跳） */
    JUMPERS: [
      { id: 'bear', name: '小熊', word: '咚咚！', tip: '学小熊跺跺脚，重重地跳一下' },
      { id: 'panda', name: '熊猫', word: '抱抱！', tip: '学熊猫抱着竹子，慢悠悠地跳一跳' },
      { id: 'bunny', name: '小兔子', word: '蹦蹦！', tip: '两只手放头顶当兔耳朵，一起蹦一蹦' },
      { id: 'monkey', name: '小猴子', word: '吱吱！', tip: '小猴子最爱蹦蹦跳跳，我们也来跳一跳' },
      { id: 'frog', name: '小青蛙', word: '呱呱！', tip: '蹲下来，像小青蛙一样往上跳' },
      { id: 'dog', name: '小狗', word: '汪汪！', tip: '学小狗摇摇尾巴，轻轻跳一下' },
      { id: 'cat', name: '小猫', word: '喵喵！', tip: '学小猫踮着脚尖，轻轻跳一跳' },
      { id: 'duck', name: '小鸭', word: '嘎嘎！', tip: '学小鸭摇摇摆摆，蹦一蹦' },
      { id: 'chick', name: '小鸡', word: '叽叽！', tip: '学小鸡扑扑翅膀，往上蹦一蹦' },
      { id: 'pig', name: '小猪', word: '哼哼！', tip: '学小猪拍拍肚子，开心跳一跳' },
      { id: 'sheep', name: '小羊', word: '咩咩！', tip: '学小羊轻轻跳，像踩在云朵上' },
      { id: 'cow', name: '小牛', word: '哞哞！', tip: '学小牛跺跺脚，稳稳地跳一下' },
      { id: 'elephant', name: '大象', word: '咚——！', tip: '学大象重重地跳，咚的一声' },
      { id: 'lion', name: '小狮子', word: '嗷呜！', tip: '学小狮子张大嘴，吼一声跳一下' }
    ],

    /* 新增：数一数（点一个数一个，1~5） */
    COUNT_ITEMS: [
      { id: 'apple', name: '苹果' },
      { id: 'strawberry', name: '草莓' },
      { id: 'banana', name: '香蕉' },
      { id: 'orange', name: '橘子' },
      { id: 'pear', name: '梨' },
      { id: 'grape', name: '葡萄' },
      { id: 'cherry', name: '樱桃' },
      { id: 'carrot', name: '胡萝卜' },
      { id: 'tomato', name: '西红柿' },
      { id: 'corn', name: '玉米' },
      { id: 'ball', name: '皮球' },
      { id: 'cup', name: '水杯' },
      { id: 'fish', name: '小鱼' }
    ],

    /* 新增：找影子（使用 img/shadow_<id>.png 剪影图） */
    SHADOWS: [
      { id: 'cat', name: '小猫' },
      { id: 'duck', name: '小鸭' },
      { id: 'cow', name: '小牛' },
      { id: 'pig', name: '小猪' },
      { id: 'frog', name: '小青蛙' },
      { id: 'chick', name: '小鸡' },
      { id: 'elephant', name: '大象' },
      { id: 'bear', name: '小熊' },
      { id: 'bunny', name: '小兔子' },
      { id: 'monkey', name: '小猴子' },
      { id: 'dog', name: '小狗' },
      { id: 'train', name: '火车' },
      { id: 'firetruck', name: '消防车' },
      { id: 'excavator', name: '挖土机' },
      { id: 'crane', name: '吊车' },
      { id: 'loader', name: '铲车' },
      { id: 'dumptruck', name: '翻斗车' },
      { id: 'garbagetruck', name: '垃圾车' },
      { id: 'roller', name: '压路机' },
      { id: 'bus', name: '公交车' },
      { id: 'airplane', name: '小飞机' },
      { id: 'boat', name: '小轮船' },
      { id: 'apple', name: '苹果' },
      { id: 'banana', name: '香蕉' },
      { id: 'grape', name: '葡萄' },
      { id: 'strawberry', name: '草莓' },
      { id: 'pear', name: '梨' },
      { id: 'carrot', name: '胡萝卜' },
      { id: 'tomato', name: '西红柿' },
      { id: 'corn', name: '玉米' },
      { id: 'cup', name: '水杯' },
      { id: 'panda', name: '熊猫' }
    ],

    /* ===================== V1.2 多角度启蒙 ===================== */

    /* 动物住哪里：四个家 + 动物归属 */
    HABITATS: [
      { id: 'farm', name: '农场', img: 'scene_farm', tip: '农场里有小鸡、小鸭、奶牛和小猪' },
      { id: 'forest', name: '森林', img: 'scene_forest', tip: '森林里住着小熊、小兔、熊猫和小猴' },
      { id: 'ocean', name: '大海', img: 'scene_ocean', tip: '大海里游着小鱼和大虾' },
      { id: 'sky', name: '天空', img: 'scene_sky', tip: '天空中飞着小鸟、蝴蝶和飞机' }
    ],
    HABITAT_ANIMALS: [
      { id: 'chick', name: '小鸡', home: 'farm' },
      { id: 'duck', name: '小鸭', home: 'farm' },
      { id: 'cow', name: '小牛', home: 'farm' },
      { id: 'sheep', name: '小羊', home: 'farm' },
      { id: 'pig', name: '小猪', home: 'farm' },
      { id: 'dog', name: '小狗', home: 'farm' },
      { id: 'cat', name: '小猫', home: 'farm' },
      { id: 'bear', name: '小熊', home: 'forest' },
      { id: 'panda', name: '熊猫', home: 'forest' },
      { id: 'bunny', name: '小兔', home: 'forest' },
      { id: 'monkey', name: '小猴', home: 'forest' },
      { id: 'lion', name: '小狮', home: 'forest' },
      { id: 'frog', name: '小青蛙', home: 'forest' },
      { id: 'elephant', name: '大象', home: 'forest' },
      { id: 'fish', name: '小鱼', home: 'ocean' },
      { id: 'shrimp', name: '大虾', home: 'ocean' },
      { id: 'airplane', name: '小飞机', home: 'sky' },
      { id: 'butterfly', name: '蝴蝶', home: 'sky' }
    ],

    /* 单屏卡册：每个主题一屏只看一张大图，上一张/下一张或左右滑动 */
    DECKS: [
      {
        id: 'emotion', name: '情绪脸谱', sub: '看表情，说心情',
        items: [
          { img: 'face_happy', name: '开心', sub: '笑眯眯，笑哈哈', tip: '和宝宝一起笑一笑：开心的时候，嘴巴往上翘' },
          { img: 'face_sad', name: '难过', sub: '流眼泪，呜呜呜', tip: '抱一抱宝宝：难过的时候可以哭，妈妈抱抱你' },
          { img: 'face_angry', name: '生气', sub: '眉毛竖，哼！', tip: '一起学一学：生气的时候，眉毛会皱起来' },
          { img: 'face_scared', name: '害怕', sub: '瞪大眼，抖抖抖', tip: '轻声说：不怕不怕，大人在身边' },
          { img: 'face_sleepy', name: '困了', sub: '打哈欠，呼呼睡', tip: '打个大哈欠，假装盖被子睡觉觉' },
          { img: 'face_surprised', name: '惊讶', sub: '张大嘴，哇！', tip: '看到新鲜事，一起说“哇——！”' },
          { img: 'face_shy', name: '害羞', sub: '红着脸，低着头', tip: '夸夸宝宝的时候，宝宝会害羞地笑一笑' },
          { img: 'face_nervous', name: '紧张', sub: '心怦怦，有点怕', tip: '轻轻抱一抱：紧张的时候深呼吸，妈妈在呢' },
          { img: 'face_excited', name: '兴奋', sub: '眼睛亮，笑嘻嘻', tip: '要出去玩啦！和宝宝一起高兴地拍拍手' },
          { img: 'face_proud', name: '得意', sub: '抬起头，我真棒', tip: '宝宝自己做到啦，得意地笑一个：我真棒！' }
        ]
      },
      {
        id: 'habits', name: '好习惯', sub: '自己的事情自己做',
        items: [
          { img: 'habit_wash', name: '洗洗手', sub: '搓搓手心，冲干净', tip: '饭前便后要洗手，跟着念“哗啦啦，洗小手”' },
          { img: 'habit_brush', name: '刷刷牙', sub: '上刷刷，下刷刷', tip: '早晚刷刷牙，牙齿白又亮' },
          { img: 'habit_eat', name: '自己吃饭', sub: '一口饭，一口菜', tip: '小勺子拿稳，啊呜一口，自己吃真棒' },
          { img: 'habit_tidy', name: '收玩具', sub: '玩完送回家', tip: '玩具玩好了，送回小箱子里，明天再玩' },
          { img: 'habit_sleep', name: '早早睡', sub: '月亮出来啦', tip: '天黑了，洗香香，盖被子睡觉觉' }
        ]
      },
      {
        id: 'safety', name: '安全小卫士', sub: '记住：这些不能碰',
        items: [
          { img: 'safe_light', name: '红灯停', sub: '绿灯行，牵好手', tip: '红灯停一停，绿灯亮了大手牵小手一起走' },
          { img: 'safe_socket', name: '插座不碰', sub: '小洞洞，不通电', tip: '插座的小孔不能抠，小手不伸进去' },
          { img: 'safe_hot', name: '小心烫', sub: '冒热气，烫烫烫', tip: '饭菜汤水冒热气，等一等，不伸手' },
          { img: 'safe_hold', name: '牵手走', sub: '出门大手牵小手', tip: '过马路、去商场，小手拉着大人的手' },
          { img: 'safe_climb', name: '不爬高', sub: '梯子高高，不能爬', tip: '梯子、桌角、窗台不能往上爬，摔下来会很疼' },
          { img: 'safe_medicine', name: '药不能吃', sub: '药片不是糖', tip: '药片糖果分不清，药只能大人给，不能自己拿' },
          { img: 'safe_knife', name: '不玩刀剪', sub: '刀刀剪剪会割手', tip: '剪刀、小刀是大人用的，宝宝不能拿在手里玩' },
          { img: 'safe_window', name: '不爬窗台', sub: '窗户高高，危险', tip: '窗台和阳台不能爬，掉下去会受伤，要拉好大人的手' },
          { img: 'safe_water', name: '不玩水', sub: '水边滑滑，要有大人陪', tip: '河边、水池边不能自己去，玩水要大人陪着' },
          { img: 'safe_lost', name: '走丢找警察', sub: '原地等，找警察叔叔', tip: '找不到大人时，站在原地不乱跑，找警察叔叔或店员帮忙' }
        ]
      },
      {
        id: 'polite', name: '礼貌用语', sub: '有礼貌的小宝宝',
        items: [
          { img: 'hand_wave', name: '你好', sub: '挥挥手，你好呀', tip: '见面挥挥手，说一声“你好”' },
          { img: 'heart', name: '谢谢', sub: '谢谢你，真好', tip: '别人帮忙时，双手合十说“谢谢”' },
          { img: 'face_sad', name: '对不起', sub: '不小心，对不起', tip: '碰到别人了，轻轻说“对不起”' },
          { img: 'hand_take', name: '再见', sub: '摆摆手，再见', tip: '要回家啦，摆摆小手说“再见”' }
        ]
      },
      {
        id: 'shapes', name: '认识形状', sub: '圆圆的、方方的',
        items: [
          { img: 'shape_circle', name: '圆形', sub: '圆滚滚，像太阳', tip: '摸一摸：圆圆的没有角，像皮球、像太阳' },
          { img: 'shape_square', name: '正方形', sub: '四个角，四边一样', tip: '找一找：小方巾、小窗户都是方的' },
          { img: 'shape_triangle', name: '三角形', sub: '三个角，像屋顶', tip: '指一指：小屋顶、小旗子都是三角形' },
          { img: 'shape_star', name: '五角星', sub: '五个角，亮晶晶', tip: '一起数一数：1、2、3、4、5 五个角' },
          { img: 'shape_heart', name: '爱心', sub: '爱你哟', tip: '比一个爱心，送给宝宝：爱心是甜甜的' }
        ]
      },
      {
        id: 'opposite', name: '反义词', sub: '比一比，反过来',
        items: [
          { left: { img: 'elephant', label: '大' }, right: { img: 'chick', label: '小' }, name: '大 · 小', tip: '大象大，小鸡小；宝宝大，娃娃小' },
          { left: { img: 'grape', label: '多' }, right: { img: 'apple', label: '少' }, name: '多 · 少', tip: '一串葡萄多，一个苹果少' },
          { left: { img: 'train', label: '长' }, right: { img: 'car', label: '短' }, name: '长 · 短', tip: '小火车长，小汽车短' },
          { left: { img: 'crane', label: '高' }, right: { img: 'pig', label: '矮' }, name: '高 · 矮', tip: '吊车高高的，小猪矮矮的' },
          { left: { img: 'airplane', label: '上' }, right: { img: 'fish', label: '下' }, name: '上 · 下', tip: '小飞机在天上，小鱼在水下' }
        ]
      },
      {
        id: 'growth', name: '成长顺序', sub: '谁长大了呀',
        items: [
          { name: '小鸡出壳', steps: ['egg_whole', 'egg_crack', 'chick'], labels: ['蛋', '裂开', '小鸡'], tip: '蛋蛋裂开，蹦出一只毛茸茸的小小鸡' },
          { name: '种子长大', steps: ['seed', 'sprout', 'flower'], labels: ['种子', '发芽', '开花'], tip: '种子睡在土里，发芽、长叶，开出一朵花' },
          { name: '蝌蚪变青蛙', steps: ['tadpole', 'frog'], labels: ['小蝌蚪', '小青蛙'], tip: '小蝌蚪长着长尾巴，长大变成小青蛙' },
          { name: '毛毛虫变蝴蝶', steps: ['caterpillar', 'butterfly'], labels: ['毛毛虫', '蝴蝶'], tip: '毛毛虫吃饱了睡一觉，变成漂亮的蝴蝶' }
        ]
      },
      {
        id: 'life', name: '生活小本领', sub: '自己的事情自己做',
        items: [
          { img: 'habit_shoes', name: '穿鞋子', sub: '小脚丫，钻进鞋', tip: '小脚丫伸进去，粘好魔术贴，跺跺脚真棒' },
          { img: 'habit_dress', name: '穿衣服', sub: '头钻大洞洞', tip: '头钻进大洞洞，小手伸出小洞洞，往下拉一拉' },
          { img: 'habit_water', name: '多喝水', sub: '咕咚咕咚喝水水', tip: '端起小水杯，喝一口水，咕咚咕咚真舒服' }
        ]
      },
      {
        id: 'weather', name: '天气变变变', sub: '今天什么天呀',
        items: [
          { img: 'weather_sunny', name: '大晴天', sub: '太阳公公笑哈哈', tip: '太阳公公出来了，暖洋洋，出去玩吧' },
          { img: 'weather_rain', name: '下雨啦', sub: '滴答滴答，带雨伞', tip: '下雨啦！滴答滴答，出门要撑小雨伞' },
          { img: 'weather_snow', name: '下雪啦', sub: '雪花飘飘白茫茫', tip: '下雪啦！雪花轻轻飘，小手戴着棉手套' }
        ]
      },
      {
        id: 'body', name: '我的身体', sub: '指一指，说一说',
        items: [
          { img: 'body_face', name: '小脸', sub: '圆圆的脸蛋，笑一笑', tip: '摸摸宝宝的小脸：圆圆的脸蛋，真可爱' },
          { img: 'body_eyes', name: '眼睛', sub: '亮亮的眼睛，看东西', tip: '指一指眼睛：小眼睛，亮晶晶，看看在哪里' },
          { img: 'body_nose', name: '鼻子', sub: '小小的鼻子，闻一闻', tip: '点一点小鼻子：闻一闻，香喷喷的饭菜真香' },
          { img: 'body_mouth', name: '嘴巴', sub: '大大的嘴巴，啊呜吃', tip: '摸摸小嘴巴：张大嘴，啊呜啊呜吃饭饭' },
          { img: 'body_ear', name: '耳朵', sub: '耳朵竖起来，听一听', tip: '捏捏小耳朵：小鸟叫，汪汪汪，听到了吗' },
          { img: 'body_hand', name: '小手', sub: '拍拍手，挥挥手', tip: '伸出小手：拍拍手、挥挥手、握握手' },
          { img: 'body_foot', name: '小脚', sub: '小脚丫，走一走', tip: '动动小脚丫：跺跺脚、踢踢腿，小脚真有力' },
          { img: 'body_teeth', name: '牙齿', sub: '白白的牙齿，刷一刷', tip: '咧开嘴露出小牙齿：白白的，刷一刷更漂亮' }
        ]
      }
    ],

    /* 喂一喂：谁饿了，喂它吃什么（从 3 个食物里选对的） */
    FEED: [
      { id: 'bear', name: '小熊', ask: '小熊饿了，喂它吃什么呀？', food: 'honey', foodName: '蜂蜜', wrong: ['carrot', 'fish'], tip: '小熊最爱吃甜甜的蜂蜜啦' },
      { id: 'bunny', name: '小兔', ask: '小兔饿了，喂它吃什么呀？', food: 'carrot', foodName: '胡萝卜', wrong: ['bone', 'fish'], tip: '小兔最爱吃脆脆的胡萝卜' },
      { id: 'monkey', name: '小猴', ask: '小猴饿了，喂它吃什么呀？', food: 'banana', foodName: '香蕉', wrong: ['grass', 'bone'], tip: '小猴剥开香蕉皮，啊呜吃香蕉' },
      { id: 'cat', name: '小猫', ask: '小猫饿了，喂它吃什么呀？', food: 'fish', foodName: '小鱼', wrong: ['carrot', 'banana'], tip: '小猫最爱吃香香的小鱼' },
      { id: 'dog', name: '小狗', ask: '小狗饿了，喂它吃什么呀？', food: 'bone', foodName: '骨头', wrong: ['grass', 'banana'], tip: '小狗啃骨头，啃得真开心' },
      { id: 'panda', name: '熊猫', ask: '熊猫饿了，喂它吃什么呀？', food: 'bamboo', foodName: '竹子', wrong: ['fish', 'bone'], tip: '大熊猫抱着一根嫩竹子，慢慢嚼' },
      { id: 'cow', name: '小牛', ask: '小牛饿了，喂它吃什么呀？', food: 'grass', foodName: '青草', tip: '小牛低头吃青青的草', wrong: ['bone', 'fish'] },
      { id: 'chick', name: '小鸡', ask: '小鸡饿了，喂它吃什么呀？', food: 'rice', foodName: '米粒', wrong: ['bone', 'grass'], tip: '小鸡啄米粒，一粒一粒啄' },
      { id: 'duck', name: '小鸭', ask: '小鸭饿了，喂它吃什么呀？', food: 'fish', foodName: '小鱼', wrong: ['grass', 'rice'], tip: '小鸭扁扁嘴，最爱吃小鱼小虾' }
    ],
    FEED_NAMES: { honey: '蜂蜜', carrot: '胡萝卜', fish: '小鱼', bone: '骨头', banana: '香蕉', grass: '青草', bamboo: '竹子', rice: '米饭' },

    /* 点点看：点一点换一个画面（Kindle 上清屏两帧，复用跳跳的思路） */
    CAUSE: [
      {
        id: 'garden', name: '小花园', kind: 'garden',
        stages: [
          { img: 'seed', word: '小种子 睡在土里', tip: '点点小水壶，给它浇浇水吧' },
          { img: 'sprout', word: '喝饱水 发芽啦！', tip: '再点大太阳，晒一晒' },
          { img: 'flower', word: '太阳晒 开花啦！', tip: '花儿开啦！点点别的小场景试试' }
        ],
        sunEarly: '小种子要先喝水哟，点点小水壶！',
        waterLate: '已经喝饱水啦，点点大太阳晒一晒！'
      },
      {
        id: 'chick', name: '小鸡出壳',
        stages: [
          { img: 'egg_whole', word: '蛋宝宝 圆滚滚', tip: '点点大蛋蛋，看会发生什么？' },
          { img: 'egg_crack', word: '咔嚓 裂开啦！', tip: '再点一下，小鸡要出来啦' },
          { img: 'chick', word: '毛茸茸 小鸡出来啦！', tip: '小鸡叽叽叽，出来找妈妈啦' }
        ]
      },
      {
        id: 'frog', name: '小蝌蚪',
        stages: [
          { img: 'tadpole', word: '小蝌蚪 长尾巴', tip: '点点它，看它长大变成谁？' },
          { img: 'frog', word: '变成小青蛙！', tip: '小蝌蚪长出四条腿，变成蹦蹦跳的小青蛙' }
        ]
      },
      {
        id: 'butterfly', name: '毛毛虫',
        stages: [
          { img: 'caterpillar', word: '毛毛虫 慢吞吞', tip: '点点它，猜猜它会变成什么？' },
          { img: 'butterfly', word: '变成花蝴蝶！', tip: '毛毛虫睡一觉，长出翅膀变成花蝴蝶' }
        ]
      }
    ],

    /* 它在哪里：方位概念（上面 / 下面 / 里面 / 外面） */
    WHERE_POS: [
      { id: 'on', name: '上面' },
      { id: 'under', name: '下面' },
      { id: 'in', name: '里面' },
      { id: 'out', name: '外面' }
    ],
    WHERE: [
      { id: 'bear_on', img: 'where_bear_on', who: '小熊', pos: 'on', ask: '小熊在哪里呀？', tip: '小熊在桌子上面，站得高高的' },
      { id: 'bear_under', img: 'where_bear_under', who: '小熊', pos: 'under', ask: '小熊在哪里呀？', tip: '小熊在桌子下面，躲在桌子底下' },
      { id: 'bear_in', img: 'where_bear_in', who: '小熊', pos: 'in', ask: '小熊在哪里呀？', tip: '小熊在盒子里面，藏在盒子里' },
      { id: 'bear_out', img: 'where_bear_out', who: '小熊', pos: 'out', ask: '小熊在哪里呀？', tip: '小熊在盒子外面，站在盒子旁边' },
      { id: 'ball_on', img: 'where_ball_on', who: '皮球', pos: 'on', ask: '皮球在哪里呀？', tip: '皮球在桌子上面，圆滚滚地站着' },
      { id: 'ball_under', img: 'where_ball_under', who: '皮球', pos: 'under', ask: '皮球在哪里呀？', tip: '皮球滚到桌子下面啦' },
      { id: 'ball_in', img: 'where_ball_in', who: '皮球', pos: 'in', ask: '皮球在哪里呀？', tip: '皮球在盒子里面，装进盒子里了' },
      { id: 'ball_out', img: 'where_ball_out', who: '皮球', pos: 'out', ask: '皮球在哪里呀？', tip: '皮球在盒子外面，滚到旁边去了' }
    ],

    /* 先做什么：生活步骤排序（洗手 4 步 / 刷牙 3 步） */
    STEPS: [
      {
        id: 'wash', name: '洗洗手', finish: '小手洗得干干净净啦！★ 闻一闻，香喷喷',
        items: [
          { img: 'steps_wash_1', label: '打开水龙头', tip: '先拧开水龙头，哗啦啦，水出来啦' },
          { img: 'steps_wash_2', label: '抹肥皂搓搓', tip: '抹上肥皂，搓搓手心、搓搓手背，搓出好多泡泡' },
          { img: 'steps_wash_3', label: '冲干净', tip: '用清水把泡泡冲干净' },
          { img: 'steps_wash_4', label: '毛巾擦干', tip: '拿毛巾把小手擦干，小手真干净！' }
        ]
      },
      {
        id: 'brush', name: '刷刷牙', finish: '牙齿刷得白又亮！★ 笑一个给妈妈看',
        items: [
          { img: 'steps_brush_1', label: '挤牙膏', tip: '牙刷上挤一点点牙膏' },
          { img: 'steps_brush_2', label: '刷刷牙齿', tip: '上刷刷，下刷刷，里里外外都刷刷' },
          { img: 'steps_brush_3', label: '漱漱口', tip: '端起小杯子，咕噜咕噜漱漱口' }
        ]
      }
    ],

    /* 跟着做：大动作模仿（亲子一起做动作） */
    MOVES: [
      { img: 'move_clap', name: '拍拍手', sub: '啪啪啪，拍拍小手', tip: '和宝宝面对面：拍拍小手，拍拍小手，越拍越响' },
      { img: 'move_stomp', name: '跺跺脚', sub: '咚咚咚，跺跺小脚', tip: '站起来，小脚用力跺一跺：咚、咚、咚！' },
      { img: 'move_spin', name: '转圈圈', sub: '转呀转，像小风车', tip: '牵好宝宝的手，慢慢转一圈，小心别摔倒' },
      { img: 'move_hug', name: '抱一抱', sub: '抱抱妈妈，抱抱爸爸', tip: '张开小手，给爸爸妈妈一个大大的抱抱' },
      { img: 'move_jump', name: '跳一跳', sub: '弯弯膝盖，往上跳', tip: '“蹲下——跳！”像小兔子一样往上蹦一跳' },
      { img: 'move_stretch', name: '伸懒腰', sub: '小手举高高，伸一伸', tip: '小手举过头顶，伸一个大大的懒腰：哈——' }
    ],

    /* 情绪小帮手：6 个共情情景（复用情绪脸谱与现有动作图） */
    FEEL: [
      { face: 'face_sad', scene: '玩具坏了', mood: '好难过',
        ask: '看，小熊玩具坏了，它好难过呀，我们怎么帮帮它？',
        opts: [{ label: '抱抱它', img: 'move_hug' }, { label: '走开不理', img: 'hand_no' }], answer: 0,
        praise: '抱抱真暖！轻轻拍三下背，告诉小熊「我陪你」～', do: '抱抱自己，轻轻拍三下' },
      { face: 'face_angry', scene: '积木倒了', mood: '气鼓鼓',
        ask: '看，小熊积木倒了，它气鼓鼓的，怎么帮帮它呀？',
        opts: [{ label: '跺脚大哭', img: 'move_stomp' }, { label: '慢慢深呼吸', img: 'move_stretch' }], answer: 1,
        praise: '慢慢吸气、慢慢呼气，气就小一点啦～', do: '和宝宝一起慢慢深呼吸两次' },
      { face: 'face_scared', scene: '听到打雷', mood: '有点怕',
        ask: '看，小熊听到打雷，它有点怕，怎么帮帮它呀？',
        opts: [{ label: '牵手说不怕', img: 'move_hug' }, { label: '自己躲起来', img: 'hand_no' }], answer: 0,
        praise: '大手牵小手，不怕不怕，大人一直在身边～', do: '握握宝宝的小手，说「不怕，妈妈在」' },
      { face: 'face_sleepy', scene: '走了好久', mood: '好累呀',
        ask: '看，小熊走了好久，它好累呀，怎么帮帮它呀？',
        opts: [{ label: '继续跑跳', img: 'move_jump' }, { label: '歇一歇抱抱', img: 'move_hug' }], answer: 1,
        praise: '歇一歇、喝口水，小熊又有力气啦～', do: '和宝宝一起伸个大懒腰，打个哈欠' },
      { face: 'face_sad', scene: '跑着摔了一跤', mood: '有点疼',
        ask: '看，小熊跑着摔了一跤，它有点疼，怎么帮帮它呀？',
        opts: [{ label: '扶起来吹吹', img: 'body_hand' }, { label: '拍手笑它', img: 'move_clap' }], answer: 0,
        praise: '扶起来轻轻吹吹、揉一揉，就不那么疼啦～', do: '假装轻轻吹一吹自己的小手' },
      { face: 'face_angry', scene: '玩具被拿走', mood: '不开心',
        ask: '看，小熊的玩具被拿走，它不开心，怎么帮帮它呀？',
        opts: [{ label: '抢回来', img: 'hand_take' }, { label: '说一起玩好吗', img: 'hand_wave' }], answer: 1,
        praise: '好好说「一起玩，好吗」，朋友更愿意分享哦～', do: '和宝宝练一句「一起玩，好吗？」' }
    ],

    /* 故事演一演：每本绘本的联系生活引导 */
    LIFE_ASK: {
      bear_day: '宝宝早上也自己穿衣服、刷刷牙吗？和妈妈说说',
      cat_day: '宝宝在家也会自己吃饭、收玩具吗？和妈妈说说',
      cat_shop: '宝宝去超市也帮妈妈挑水果吗？和妈妈说说',
      cat_rain: '下雨天宝宝在家爱玩什么呀？和妈妈说说'
    },

    /* 绘本小故事：一页一张连续画面，家长读短句 */
    STORIES: [
      {
        id: 'bear_day', name: '小熊的一天',
        items: [
          { img: 'pb_bear_wake', name: '早上好', sub: '太阳晒到窗户啦，小熊起床了', tip: '小熊揉揉眼睛：早上好！' , ask: '太阳出来了，小熊在做什么呀？', opts: [{ label: '揉眼睛起床', img: 'move_stretch' }, { label: '盖被睡觉', img: 'face_sleepy' }], answer: 0, praise: '对啦！太阳晒窗户，小熊揉揉眼睛起床啦～', peer: '问：「太阳出来了，小熊在做什么呀？」→ 等 3 秒 → 「对啦，小熊揉揉眼睛起床啦！宝宝也说一遍：起床啦～」', act: '揉揉眼' },
          { img: 'pb_bear_brush', name: '刷刷牙', sub: '上刷刷，下刷刷，牙齿白白亮', tip: '伸出小手指，跟小熊一起刷刷刷' , ask: '小熊拿着小牙刷在刷什么呀？', opts: [{ label: '洗洗脸蛋', img: 'towel' }, { label: '刷白牙齿', img: 'toothbrush' }], answer: 1, praise: '对啦！上刷刷下刷刷，小熊牙齿白白亮～', peer: '问：「小熊拿着小牙刷在刷什么呀？」→ 等 3 秒 → 「对啦，上刷刷下刷刷，牙齿白白亮！宝宝也刷一刷～」', act: '刷刷刷' },
          { img: 'pb_bear_dress', name: '穿衣服', sub: '先伸袖子，再拉拉好，真精神', tip: '一边穿一边说：先左手，再右手' , ask: '小熊起床后在穿什么衣服呀？', opts: [{ label: '小鞋子', img: 'shoe' }, { label: '小衣服', img: 'habit_dress' }], answer: 1, praise: '对啦！先伸袖子再拉好，穿好真精神～', peer: '问：「小熊起床后在穿什么衣服呀？」→ 等 3 秒 → 「对啦，穿小衣服！先伸袖子再拉好，宝宝也伸伸小胳膊～」', act: '伸袖子' },
          { img: 'pb_bear_eat', name: '吃早饭', sub: '热乎乎的早饭，啊呜啊呜吃光光', tip: '呼呼吹一吹，别烫着小嘴巴' , ask: '小熊啊呜啊呜在吃什么早饭呀？', opts: [{ label: '热乎乎早饭', img: 'bowl' }, { label: '圆圆皮球', img: 'ball' }], answer: 0, praise: '对啦！呼呼吹一吹，啊呜啊呜吃光光～', peer: '问：「小熊啊呜啊呜在吃什么早饭呀？」→ 等 3 秒 → 「对啦，吃热乎乎的早饭！呼呼吹一吹，宝宝也说一遍：啊呜～」', act: '啊呜啊呜' },
          { img: 'pb_bear_play', name: '出去玩', sub: '太阳暖暖的，小熊抱着皮球去草地', tip: '拍拍小手，和小熊一起滚皮球' , ask: '小熊抱着什么去草地上玩呀？', opts: [{ label: '小水杯', img: 'cup' }, { label: '大皮球', img: 'ball' }], answer: 1, praise: '对啦！抱皮球去草地，拍一拍滚一滚～', peer: '问：「小熊抱着什么去草地上玩呀？」→ 等 3 秒 → 「对啦，大皮球！拍拍球、滚滚球，宝宝也来拍三下～」', act: '拍皮球' },
          { img: 'pb_bear_friends', name: '找朋友', sub: '小兔、小鸭都来啦，一起玩真开心', tip: '挥挥小手，跟小兔小鸭说“你好”' , ask: '见到小兔小鸭，小熊挥手说什么呀？', opts: [{ label: '你好呀', img: 'hand_wave' }, { label: '不要', img: 'hand_no' }], answer: 0, praise: '对啦！挥挥小手说「你好」，一起玩真开心～', peer: '问：「见到小兔小鸭，小熊挥手说什么呀？」→ 等 3 秒 → 「对啦，说你好！宝宝也挥挥手，跟小兔小鸭打招呼～」', act: '挥挥手' },
          { img: 'pb_bear_lunch', name: '吃午饭', sub: '香喷喷的米饭和青菜，一口一口吃干净', tip: '学小熊样：一口饭，一口菜' , ask: '小熊午饭吃米饭和什么菜呀？', opts: [{ label: '红苹果', img: 'apple' }, { label: '绿青菜', img: 'broccoli' }], answer: 1, praise: '对啦！一口饭一口青菜，吃得好香呀～', peer: '问：「小熊午饭吃米饭和什么菜呀？」→ 等 3 秒 → 「对啦，青菜！一口饭一口菜，宝宝也学小熊吃一口～」', act: '一口一口' },
          { img: 'pb_bear_nap', name: '睡午觉', sub: '吃饱了，抱抱小玩偶，睡个香香的午觉', tip: '拉上窗帘，轻轻说一声“午安”' , ask: '小熊抱着小玩偶要做什么呀？', opts: [{ label: '睡午觉', img: 'face_sleepy' }, { label: '拍皮球', img: 'ball' }], answer: 0, praise: '对啦！抱抱小玩偶，轻轻闭上眼，午安～', peer: '问：「小熊抱着小玩偶要做什么呀？」→ 等 3 秒 → 「对啦，睡午觉！轻轻说午安，宝宝也假装闭上眼～」', act: '轻轻嘘' },
          { img: 'pb_bear_bath', name: '洗香香', sub: '好多泡泡呀，搓搓小手搓搓脸', tip: '哗啦啦，泡泡飞，洗得香香的' , ask: '泡泡好多呀，小熊在洗什么呀？', opts: [{ label: '搓搓小手', img: 'body_hand' }, { label: '刷刷牙齿', img: 'toothbrush' }], answer: 0, praise: '对啦！搓搓小手搓搓脸，洗得香香的～', peer: '问：「泡泡好多呀，小熊在洗什么呀？」→ 等 3 秒 → 「对啦，搓搓小手和脸蛋！哗啦啦冲干净，宝宝也搓一搓～」', act: '搓泡泡' },
          { img: 'pb_bear_story', name: '听故事', sub: '大熊捧起图画书，讲一个好听的故事', tip: '读完问宝宝：小熊今天都做了什么呀？' , ask: '大熊捧着图画书在做什么呀？', opts: [{ label: '踢皮球', img: 'ball' }, { label: '讲图画书', img: 'pb_bear_story' }], answer: 1, praise: '对啦！大熊讲好听的故事，坐好安静听～', peer: '问：「大熊捧着图画书在做什么呀？」→ 等 3 秒 → 「对啦，讲故事！宝宝也坐好，讲完说说小熊做了什么～」', act: '安静听' },
          { img: 'pb_bear_sleep', name: '睡觉觉', sub: '月亮出来了，小熊盖好被子，呼呼睡', tip: '轻轻“嘘——”，宝宝也打个哈欠吧', ask: '月亮出来啦，小熊盖被子干嘛呀？', opts: [{ label: '呼呼睡觉', img: 'moon' }, { label: '吃大苹果', img: 'apple' }], answer: 0, praise: '对啦！盖好被子，轻轻「嘘——」，睡香香～', peer: '问：「月亮出来啦，小熊盖被子干嘛呀？」→ 等 3 秒 → 「对啦，睡觉觉！轻轻嘘一声，宝宝也打个哈欠～」', act: '呼呼睡' },
        ]
      }
      ,{
        id: 'cat_day', name: '小猫的一天',
        items: [
          { img: 'pb_cat_01', name: '穿衣服', sub: '起床啦，穿好小衣服', tip: '指一指小猫的衣服：宝宝的衣服在哪呀？' , ask: '小猫起床后在穿什么衣服呀？', opts: [{ label: '小鞋子', img: 'shoe' }, { label: '小衣服', img: 'habit_dress' }], answer: 1, praise: '对啦！穿好小衣服，整整齐齐真可爱～', peer: '问：「小猫起床后在穿什么衣服呀？」→ 等 3 秒 → 「对啦，穿小衣服！宝宝早上也自己伸袖子，对不对～」', act: '穿衣服' },
          { img: 'pb_cat_02', name: '吃面面', sub: '呼噜呼噜，吃碗热面面', tip: '学小猫吸面条：“呼噜噜——”' , ask: '小猫呼噜呼噜在吃什么面呀？', opts: [{ label: '热面面', img: 'noodles' }, { label: '大苹果', img: 'apple' }], answer: 0, praise: '对啦！呼噜噜吸面条，小猫吃得香香的～', peer: '问：「小猫呼噜呼噜在吃什么面呀？」→ 等 3 秒 → 「对啦，热面面！一起学一声呼噜噜，宝宝也来说～」', act: '呼噜噜' },
          { img: 'pb_cat_03', name: '坐小车', sub: '嘀嘀嘀，坐上小黄车', tip: '按按虚拟方向盘：嘀嘀！我们要出发啦' , ask: '小黄车按喇叭是什么声音呀？', opts: [{ label: '喵喵喵', img: 'cat' }, { label: '嘀嘀嘀', img: 'car' }], answer: 1, praise: '对啦！嘀嘀嘀，小猫坐小车出发喽～', peer: '问：「小黄车按喇叭是什么声音呀？」→ 等 3 秒 → 「对啦，嘀嘀！小猫坐小车，宝宝也按按喇叭～」', act: '嘀嘀嘀' },
          { img: 'pb_cat_04', name: '坐飞机', sub: '飞呀飞，坐上大飞机', tip: '张开手臂当小飞机，飞一圈' , ask: '小猫张开手臂，谁在天上飞呀？', opts: [{ label: '小猫飞', img: 'airplane' }, { label: '苹果飞', img: 'apple' }], answer: 0, praise: '对啦！小猫飞呀飞，飞到高高的云朵上～', peer: '问：「小猫张开手臂，谁在天上飞呀？」→ 等 3 秒 → 「对啦，小猫飞！张开小手说整句：小猫飞呀飞～」', act: '飞呀飞' },
          { img: 'pb_cat_05', name: '打花伞', sub: '下雨啦，小花伞撑起来', tip: '学雨声“哗啦啦”，跺跺小脚踩水坑' , ask: '滴答下雨啦，小猫撑起什么呀？', opts: [{ label: '大皮球', img: 'ball' }, { label: '小花伞', img: 'weather_rain' }], answer: 1, praise: '对啦！撑起小花伞，滴答滴答不怕淋～', peer: '问：「滴答下雨啦，小猫撑起什么呀？」→ 等 3 秒 → 「对啦，小花伞！宝宝也撑过伞吧，说说看～」', act: '撑花伞' },
          { img: 'pb_cat_06', name: '搭积木', sub: '下雨天，在家搭积木', tip: '数一数小猫面前有几块积木呀？' , ask: '下雨天小猫在地板上搭什么呀？', opts: [{ label: '搭积木', img: 'shape_square' }, { label: '煮面条', img: 'noodles' }], answer: 0, praise: '对啦！一块两块搭高高，积木真好玩～', peer: '问：「下雨天小猫在地板上搭什么呀？」→ 等 3 秒 → 「对啦，积木！搭高高，一块、两块，宝宝也搭一搭～」', act: '搭高高' },
          { img: 'pb_cat_07', name: '收礼物', sub: '叮咚！收到一份小礼物', tip: '拍拍手：谢谢！收礼物真开心' , ask: '叮咚收到小礼物，要说什么呀？', opts: [{ label: '说不要', img: 'hand_no' }, { label: '说谢谢', img: 'heart' }], answer: 1, praise: '对啦！双手接过说「谢谢」，真开心～', peer: '问：「叮咚收到小礼物，要说什么呀？」→ 等 3 秒 → 「对啦，谢谢！收礼物真开心，拍拍手～」', act: '拍拍手' },
          { img: 'pb_cat_08', name: '抱一抱', sub: '抱一抱，全家笑眯眯', tip: '给宝宝一个大大的抱抱', ask: '全家笑眯眯，小猫在做什么呀？', opts: [{ label: '抱一抱', img: 'move_hug' }, { label: '开小汽车', img: 'car' }], answer: 0, praise: '对啦！抱一抱，暖暖的真幸福～', peer: '问：「全家笑眯眯，小猫在做什么呀？」→ 等 3 秒 → 「对啦，抱一抱！暖暖的，来，妈妈也抱抱宝宝～」', act: '抱一抱' },
        ]
      },{
        id: 'cat_shop', name: '小猫逛超市',
        items: [
          { img: 'pb_cat2_01', name: '出门啦', sub: '挥挥小手，小猫高高兴兴出门啦', tip: '和宝宝一起挥挥手：“你好呀，小猫要去哪儿？”' , ask: '小猫挥挥小手要高高兴兴去哪里呀？', opts: [{ label: '蒙头睡觉', img: 'face_sleepy' }, { label: '挥手出门', img: 'hand_wave' }], answer: 1, praise: '对啦！挥挥小手说「出门喽」，高高兴兴出发～', peer: '问：「小猫挥挥小手要高高兴兴去哪里呀？」→ 等 3 秒 → 「对啦，出门啦！宝宝也挥挥手，跟小猫说再见～」', act: '挥手出门' },
          { img: 'pb_cat2_02', name: '逛超市', sub: '推着小车，到超市挑红红的果果', tip: '指一指货架上的红果果，让宝宝数一数' , ask: '小猫推着小车挑什么果果呀？', opts: [{ label: '红红苹果', img: 'apple' }, { label: '黄黄香蕉', img: 'banana' }], answer: 0, praise: '对啦！红红的苹果放进小车，真新鲜～', peer: '问：「小猫推着小车挑什么果果呀？」→ 等 3 秒 → 「对啦，苹果！红红的圆圆的，宝宝也指一指～」', act: '推小车' },
          { img: 'pb_cat2_03', name: '提袋回家', sub: '拎着满满两袋，慢慢走回家喽', tip: '学小猫一步一步慢慢走：“一二一，回家喽”' , ask: '小猫拎着满满两袋要去哪呀？', opts: [{ label: '坐上大飞机', img: 'airplane' }, { label: '慢慢走回家', img: 'body_foot' }], answer: 1, praise: '对啦！一二一，慢慢走回家，真能干～', peer: '问：「小猫拎着满满两袋要去哪呀？」→ 等 3 秒 → 「对啦，回家喽！一二一，宝宝也迈开小脚走一走～」', act: '一二一' },
          { img: 'pb_cat2_04', name: '遇朋友', sub: '在咖啡店门口，遇见好朋友啦', tip: '找一找图里有几只小猫？和旁边的好朋友招招手' , ask: '在咖啡店门口，小猫遇见谁呀？', opts: [{ label: '好朋友小猫', img: 'cat' }, { label: '大吊车', img: 'crane' }], answer: 0, praise: '对啦！遇见好朋友，招招手真开心～', peer: '问：「在咖啡店门口，小猫遇见谁呀？」→ 等 3 秒 → 「对啦，好朋友！招招手说你好，宝宝也招招手～」', act: '招招手' },
          { img: 'pb_cat2_05', name: '拆礼物', sub: '打开小盒子，哇是一份礼物呀', tip: '做“打开盒子”的手势，一起惊喜地说“哇！”' , ask: '打开小盒子，哇里面是什么呀？', opts: [{ label: '一辆小汽车', img: 'car' }, { label: '一份小礼物', img: 'pb_cat2_05' }], answer: 1, praise: '对啦！哇——打开盒子是小礼物，真惊喜～', peer: '问：「打开小盒子，哇里面是什么呀？」→ 等 3 秒 → 「对啦，小礼物！一起惊喜地说「哇——」，宝宝也试试～」', act: '哇——' },
          { img: 'pb_cat2_06', name: '坐肩头', sub: '坐上爸爸的肩膀，看得高高的呀', tip: '让宝宝骑在爸爸肩头，体验“看得高高”' , ask: '小猫坐在爸爸哪里看得高呀？', opts: [{ label: '爸爸肩头', img: 'pb_cat2_06' }, { label: '桌子底下', img: 'where_ball_under' }], answer: 0, praise: '对啦！坐上爸爸肩头，高高的看得远～', peer: '问：「小猫坐在爸爸哪里看得高呀？」→ 等 3 秒 → 「对啦，爸爸肩头！高高的真好玩，宝宝也想坐坐吗～」', act: '高高看' },
          { img: 'pb_cat2_07', name: '妈妈抱', sub: '妈妈轻轻抱抱，小猫眯眼笑啦', tip: '抱抱宝宝，轻轻拍背，说说抱抱暖暖的感觉' , ask: '妈妈轻轻抱抱，小猫变成什么表情呀？', opts: [{ label: '皱眉哭了', img: 'face_sad' }, { label: '眯眼笑了', img: 'face_happy' }], answer: 1, praise: '对啦！妈妈抱抱暖暖的，小猫眯眼笑啦～', peer: '问：「妈妈轻轻抱抱，小猫变成什么表情呀？」→ 等 3 秒 → 「对啦，笑眯眯！抱抱真暖，妈妈也抱抱宝宝～」', act: '眯眼笑' },
          { img: 'pb_cat2_08', name: '全家欢呼', sub: '爸爸妈妈和小猫，一起欢呼吧', tip: '全家举起小手一起“耶——”，开心收尾', ask: '全家举起小手一起喊什么呀？', opts: [{ label: '喊一声耶', img: 'move_clap' }, { label: '轻轻嘘', img: 'face_sleepy' }], answer: 0, praise: '对啦！耶——全家真开心，拍拍手欢呼～', peer: '问：「全家举起小手一起喊什么呀？」→ 等 3 秒 → 「对啦，耶——！举起小手，宝宝也欢呼一下～」', act: '喊声耶' },
        ]
      },{
        id: 'cat_rain', name: '雨天在家玩',
        items: [
          { img: 'pb_cat3_01', name: '下雨啦', sub: '滴答滴答下雨啦，衣服晾屋里', tip: '学雨声“滴答滴答”，指指晾着的衣服' , ask: '滴答下雨啦，衣服晾在哪儿呀？', opts: [{ label: '晾在屋里', img: 'pb_cat3_01' }, { label: '外面淋雨', img: 'weather_rain' }], answer: 0, praise: '对啦！下雨把衣服晾屋里，干干的不淋湿～', peer: '问：「滴答下雨啦，衣服晾在哪儿呀？」→ 等 3 秒 → 「对啦，晾在屋里！学一声滴答滴答，宝宝也说一遍～」', act: '滴答滴答' },
          { img: 'pb_cat3_02', name: '想一想', sub: '摸摸小下巴，今天玩什么好呢', tip: '学小猫摸摸下巴，问宝宝“我们玩什么呀？”' , ask: '小猫摸摸小下巴在想什么呀？', opts: [{ label: '怎么睡觉', img: 'face_sleepy' }, { label: '今天玩什么', img: 'face_surprised' }], answer: 1, praise: '对啦！摸摸小下巴想一想，雨天玩什么好呢～', peer: '问：「小猫摸摸小下巴在想什么呀？」→ 等 3 秒 → 「对啦，想今天玩什么！宝宝也摸摸下巴想一想～」', act: '摸下巴' },
          { img: 'pb_cat3_03', name: '开电视', sub: '拿起遥控器，把电视打开来喽', tip: '假装按遥控器“滴！”，一起说“开啦”' , ask: '小猫拿起遥控器按一下，什么开啦？', opts: [{ label: '电视机', img: 'pb_cat3_03' }, { label: '小水壶', img: 'watering_can' }], answer: 0, praise: '对啦！按一下「滴」，电视开喽～', peer: '问：「小猫拿起遥控器按一下，什么开啦？」→ 等 3 秒 → 「对啦，电视开啦！假装按一下「滴」，宝宝也来～」', act: '按一下' },
          { img: 'pb_cat3_04', name: '扭一扭', sub: '电视里放起音乐，小猫一起扭', tip: '数一数有几只小猫在跳舞，抱着宝宝扭一扭' , ask: '音乐响起来，小猫跟着做什么呀？', opts: [{ label: '呼呼睡觉', img: 'face_sleepy' }, { label: '跟着扭一扭', img: 'move_spin' }], answer: 1, praise: '对啦！扭扭腰转个圈，跟着音乐跳舞真开心～', peer: '问：「音乐响起来，小猫跟着做什么呀？」→ 等 3 秒 → 「对啦，扭一扭！抱着宝宝一起扭一扭～」', act: '扭一扭' },
          { img: 'pb_cat3_05', name: '吃便当', sub: '打开小便当，啊呜啊呜吃得香', tip: '假装掀开便当盒，模仿“啊呜”吃一口' , ask: '打开小便当，小猫啊呜吃什么呀？', opts: [{ label: '香香便当', img: 'bowl' }, { label: '圆圆皮球', img: 'ball' }], answer: 0, praise: '对啦！啊呜啊呜，便当吃得香喷喷～', peer: '问：「打开小便当，小猫啊呜吃什么呀？」→ 等 3 秒 → 「对啦，吃便当！啊呜一口，宝宝也假装吃一口～」', act: '啊呜一口' },
          { img: 'pb_cat3_06', name: '卷面条', sub: '卷起长面条，一口一口真好吃', tip: '用手指卷卷“面条”，吸溜一声真香' , ask: '小猫用叉子卷起什么长长呀？', opts: [{ label: '小汽车', img: 'car' }, { label: '长面条', img: 'noodles' }], answer: 1, praise: '对啦！卷起长面条，吸溜一口真好吃～', peer: '问：「小猫用叉子卷起什么长长呀？」→ 等 3 秒 → 「对啦，长面条！用手指卷一卷，吸溜一声～」', act: '吸溜吸溜' },
          { img: 'pb_cat3_07', name: '坐沙发', sub: '坐上软沙发，安安静静看一会', tip: '搂着宝宝靠一靠，安静看画面里的小电视' , ask: '小猫坐上软沙发在做什么呀？', opts: [{ label: '安静看电视', img: 'pb_cat3_07' }, { label: '用力跺脚', img: 'move_stomp' }], answer: 0, praise: '对啦！安安静静靠一靠，看一会儿电视～', peer: '问：「小猫坐上软沙发在做什么呀？」→ 等 3 秒 → 「对啦，安静看一会！搂着宝宝靠一靠，轻轻休息～」', act: '安静坐' },
          { img: 'pb_cat3_08', name: '蹦一蹦', sub: '蹦一蹦跳一跳，雨天也好开心', tip: '牵着宝宝的小手蹦两下，快乐结束', ask: '雨天也好开心，小猫怎么跳呀？', opts: [{ label: '慢慢爬', img: 'caterpillar' }, { label: '蹦一蹦', img: 'move_jump' }], answer: 1, praise: '对啦！蹦一蹦跳一跳，雨天也好玩～', peer: '问：「雨天也好开心，小猫怎么跳呀？」→ 等 3 秒 → 「对啦，蹦一蹦！牵着宝宝的小手蹦两下～」', act: '蹦一蹦' },
        ]
      }
    ]
  };
})(window);
