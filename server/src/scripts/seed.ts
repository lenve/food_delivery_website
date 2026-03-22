import db from "../db";

interface RestaurantSeed {
  name: string;
  logo_url: string;
  address: string;
  phone: string;
  business_hours: string;
  rating: number;
  delivery_time: number;
  min_order_price: number;
}

interface MenuItemSeed {
  category: string;
  name: string;
  description: string | null;
  price: number;
  image_url: string | null;
}

interface DishSpecSeed {
  spec_name: string;
  option_name: string;
  price_delta: number;
}

interface RestaurantData extends RestaurantSeed {
  items: (MenuItemSeed & { specs?: DishSpecSeed[] })[];
}

const restaurants: RestaurantData[] = [
  {
    name: "冠军汉堡",
    logo_url: "/images/restaurants/restaurant-1-western-burgman.jpg",
    address: "朝阳区建国路88号",
    phone: "010-12345678",
    business_hours: "10:00-22:00",
    rating: 4.8,
    delivery_time: 30,
    min_order_price: 20,
    items: [
      {
        category: "招牌汉堡",
        name: "冠军双层牛肉堡",
        description: "双层纯牛肉饼，搭配生菜、番茄、特制酱料",
        price: 38,
        image_url: "/images/dishes/dish-10-burger-fries.jpg",
        specs: [
          { spec_name: "套餐", option_name: "单点", price_delta: 0 },
          { spec_name: "套餐", option_name: "套餐（含薯条+可乐）", price_delta: 15 },
        ],
      },
      {
        category: "招牌汉堡",
        name: "芝士培根堡",
        description: "厚切培根，双层芝士，外酥里嫩",
        price: 35,
        image_url: "/images/dishes/dish-10-burger-fries.jpg",
      },
      {
        category: "招牌汉堡",
        name: "辣味鸡腿堡",
        description: "酥脆鸡腿肉，秘制辣酱，层次丰富",
        price: 32,
        image_url: "/images/dishes/dish-10-burger-fries.jpg",
        specs: [
          { spec_name: "辣度", option_name: "微辣", price_delta: 0 },
          { spec_name: "辣度", option_name: "中辣", price_delta: 0 },
          { spec_name: "辣度", option_name: "重辣", price_delta: 0 },
        ],
      },
      {
        category: "小食",
        name: "黄金薯条",
        description: "外酥内软，现炸现卖",
        price: 15,
        image_url: "/images/dishes/dish-10-burger-fries.jpg",
        specs: [
          { spec_name: "份量", option_name: "小份", price_delta: -3 },
          { spec_name: "份量", option_name: "中份", price_delta: 0 },
          { spec_name: "份量", option_name: "大份", price_delta: 5 },
        ],
      },
      {
        category: "小食",
        name: "鸡米花",
        description: "嫩滑鸡肉，裹上酥脆面衣",
        price: 18,
        image_url: "/images/dishes/dish-10-burger-fries.jpg",
      },
      {
        category: "小食",
        name: "洋葱圈",
        description: "香甜洋葱，金黄脆皮",
        price: 12,
        image_url: "/images/dishes/dish-10-burger-fries.jpg",
      },
      {
        category: "饮品",
        name: "可口可乐",
        description: "冰镇可乐，清爽解腻",
        price: 8,
        image_url: null,
        specs: [
          { spec_name: "杯型", option_name: "中杯", price_delta: 0 },
          { spec_name: "杯型", option_name: "大杯", price_delta: 3 },
          { spec_name: "杯型", option_name: "超大杯", price_delta: 6 },
        ],
      },
      {
        category: "饮品",
        name: "草莓奶昔",
        description: "新鲜草莓，浓郁奶昔",
        price: 18,
        image_url: null,
      },
      {
        category: "套餐",
        name: "家庭欢乐套餐",
        description: "2个双层牛肉堡 + 2份薯条 + 2杯可乐",
        price: 98,
        image_url: "/images/dishes/dish-10-burger-fries.jpg",
      },
      {
        category: "套餐",
        name: "单人经济套餐",
        description: "1个汉堡 + 1份薯条 + 1杯饮料",
        price: 45,
        image_url: "/images/dishes/dish-10-burger-fries.jpg",
      },
    ],
  },
  {
    name: "意大利披萨屋",
    logo_url: "/images/restaurants/restaurant-2-western-pizza.jpg",
    address: "海淀区中关村大街15号",
    phone: "010-23456789",
    business_hours: "11:00-22:00",
    rating: 4.7,
    delivery_time: 40,
    min_order_price: 30,
    items: [
      {
        category: "经典披萨",
        name: "玛格丽特披萨",
        description: "番茄酱底，新鲜马苏里拉芝士，罗勒叶",
        price: 58,
        image_url: "/images/dishes/dish-4-pizza.jpg",
        specs: [
          { spec_name: "尺寸", option_name: "9寸", price_delta: 0 },
          { spec_name: "尺寸", option_name: "12寸", price_delta: 25 },
        ],
      },
      {
        category: "经典披萨",
        name: "夏威夷披萨",
        description: "火腿、菠萝、芝士，甜咸完美融合",
        price: 62,
        image_url: "/images/dishes/dish-4-pizza.jpg",
        specs: [
          { spec_name: "尺寸", option_name: "9寸", price_delta: 0 },
          { spec_name: "尺寸", option_name: "12寸", price_delta: 25 },
        ],
      },
      {
        category: "经典披萨",
        name: "意式香肠披萨",
        description: "风干肉肠，橄榄，辣椒，香浓可口",
        price: 68,
        image_url: "/images/dishes/dish-4-pizza.jpg",
      },
      {
        category: "意面",
        name: "番茄肉酱意面",
        description: "正宗波隆尼亚肉酱，浓郁番茄风味",
        price: 42,
        image_url: "/images/dishes/dish-2-salad.jpg",
      },
      {
        category: "意面",
        name: "奶油培根意面",
        description: "卡邦尼酱，意式培根，蛋黄增香",
        price: 45,
        image_url: "/images/dishes/dish-2-salad.jpg",
      },
      {
        category: "意面",
        name: "青酱虾仁意面",
        description: "自制罗勒青酱，新鲜虾仁，清新鲜美",
        price: 52,
        image_url: "/images/dishes/dish-2-salad.jpg",
      },
      {
        category: "沙拉",
        name: "凯撒沙拉",
        description: "罗马生菜，培根脆片，帕玛森芝士，凯撒酱",
        price: 35,
        image_url: "/images/dishes/dish-2-salad.jpg",
      },
      {
        category: "饮品",
        name: "意式浓缩咖啡",
        description: "双份Espresso，醇厚苦香",
        price: 22,
        image_url: null,
      },
      {
        category: "甜点",
        name: "提拉米苏",
        description: "经典意式甜点，咖啡浸透手指饼干，马斯卡彭奶油",
        price: 28,
        image_url: "/images/dishes/dish-1-pancakes.jpg",
      },
      {
        category: "甜点",
        name: "芝士蛋糕",
        description: "浓郁芝士，细腻顺滑",
        price: 25,
        image_url: "/images/dishes/dish-1-pancakes.jpg",
      },
    ],
  },
  {
    name: "中华美食楼",
    logo_url: "/images/restaurants/restaurant-3-chinese-chifa.jpg",
    address: "东城区王府井大街66号",
    phone: "010-34567890",
    business_hours: "10:30-21:30",
    rating: 4.6,
    delivery_time: 35,
    min_order_price: 25,
    items: [
      {
        category: "热炒",
        name: "宫保鸡丁",
        description: "鸡丁、花生米、干辣椒，经典川菜",
        price: 38,
        image_url: "/images/dishes/dish-11-kung-pao-chicken.jpg",
        specs: [
          { spec_name: "辣度", option_name: "不辣", price_delta: 0 },
          { spec_name: "辣度", option_name: "微辣", price_delta: 0 },
          { spec_name: "辣度", option_name: "中辣", price_delta: 0 },
          { spec_name: "辣度", option_name: "重辣", price_delta: 0 },
        ],
      },
      {
        category: "热炒",
        name: "鱼香茄子",
        description: "软糯茄子，鱼香酱汁，下饭神菜",
        price: 32,
        image_url: "/images/dishes/dish-38-fish-fragrant-eggplant.jpg",
        specs: [
          { spec_name: "辣度", option_name: "不辣", price_delta: 0 },
          { spec_name: "辣度", option_name: "微辣", price_delta: 0 },
          { spec_name: "辣度", option_name: "中辣", price_delta: 0 },
        ],
      },
      {
        category: "热炒",
        name: "麻婆豆腐",
        description: "嫩滑豆腐，麻辣鲜香，四川名菜",
        price: 28,
        image_url: "/images/dishes/dish-37-mapo-tofu.jpg",
        specs: [
          { spec_name: "辣度", option_name: "微辣", price_delta: 0 },
          { spec_name: "辣度", option_name: "中辣", price_delta: 0 },
          { spec_name: "辣度", option_name: "重辣", price_delta: 0 },
        ],
      },
      {
        category: "热炒",
        name: "蒜蓉炒青菜",
        description: "时令蔬菜，蒜香扑鼻",
        price: 22,
        image_url: "/images/dishes/dish-40-street-cooking.jpg",
      },
      {
        category: "主食",
        name: "扬州炒饭",
        description: "虾仁、火腿、鸡蛋，粒粒分明",
        price: 25,
        image_url: "/images/dishes/dish-24-fried-rice.jpg",
      },
      {
        category: "主食",
        name: "兰州拉面",
        description: "手工拉面，牛肉汤底，清香醇厚",
        price: 28,
        image_url: "/images/dishes/dish-33-lanzhou-noodles.jpg",
      },
      {
        category: "点心",
        name: "小笼包（8个）",
        description: "皮薄汁多，鲜肉馅料",
        price: 28,
        image_url: "/images/dishes/dish-22-soup-dumplings.jpg",
        specs: [
          { spec_name: "份量", option_name: "8个", price_delta: 0 },
          { spec_name: "份量", option_name: "16个", price_delta: 24 },
        ],
      },
      {
        category: "点心",
        name: "煎饺（10个）",
        description: "底部金黄酥脆，内馅鲜美多汁",
        price: 25,
        image_url: "/images/dishes/dish-51-dumplings-close-up.jpg",
      },
      {
        category: "汤品",
        name: "番茄蛋花汤",
        description: "酸甜可口，营养丰富",
        price: 12,
        image_url: null,
      },
      {
        category: "汤品",
        name: "酸辣汤",
        description: "酸辣开胃，暖胃驱寒",
        price: 15,
        image_url: null,
        specs: [
          { spec_name: "辣度", option_name: "微辣", price_delta: 0 },
          { spec_name: "辣度", option_name: "中辣", price_delta: 0 },
        ],
      },
    ],
  },
  {
    name: "老北京外卖",
    logo_url: "/images/restaurants/restaurant-4-chinese-takeaway.jpg",
    address: "西城区前门大街1号",
    phone: "010-45678901",
    business_hours: "09:00-21:00",
    rating: 4.9,
    delivery_time: 25,
    min_order_price: 30,
    items: [
      {
        category: "招牌菜",
        name: "北京烤鸭",
        description: "果木烤制，皮脆肉嫩，配薄饼、葱丝、黄瓜、甜面酱",
        price: 128,
        image_url: "/images/dishes/dish-20-peking-duck.jpg",
        specs: [
          { spec_name: "份量", option_name: "半只", price_delta: 0 },
          { spec_name: "份量", option_name: "整只", price_delta: 100 },
        ],
      },
      {
        category: "招牌菜",
        name: "京酱肉丝",
        description: "猪里脊丝，甜面酱炒制，配豆腐皮",
        price: 42,
        image_url: "/images/dishes/dish-40-street-cooking.jpg",
      },
      {
        category: "热炒",
        name: "炸酱面",
        description: "老北京传统炸酱面，黄豆猪肉炸酱，多种配菜",
        price: 28,
        image_url: "/images/dishes/dish-33-lanzhou-noodles.jpg",
      },
      {
        category: "热炒",
        name: "葱爆羊肉",
        description: "嫩滑羊肉，大葱提香",
        price: 48,
        image_url: "/images/dishes/dish-40-street-cooking.jpg",
        specs: [
          { spec_name: "辣度", option_name: "不辣", price_delta: 0 },
          { spec_name: "辣度", option_name: "微辣", price_delta: 0 },
        ],
      },
      {
        category: "面食点心",
        name: "老北京炸酱饺子（12个）",
        description: "手工饺皮，猪肉白菜馅",
        price: 32,
        image_url: "/images/dishes/dish-55-steamed-dumplings.jpg",
      },
      {
        category: "面食点心",
        name: "糖油饼",
        description: "外酥内软，甜香可口",
        price: 12,
        image_url: "/images/dishes/dish-1-pancakes.jpg",
      },
      {
        category: "面食点心",
        name: "驴打滚",
        description: "豆面裹糯米团，红豆沙馅，传统京味小吃",
        price: 18,
        image_url: "/images/dishes/dish-30-mooncakes.jpg",
      },
      {
        category: "汤品",
        name: "卤煮火烧",
        description: "北京传统小吃，豆腐、火烧、肠、肺，卤汁香浓",
        price: 35,
        image_url: null,
      },
      {
        category: "饮品",
        name: "酸梅汤",
        description: "乌梅、山楂、桂花，消暑解渴",
        price: 12,
        image_url: null,
      },
      {
        category: "套餐",
        name: "北京烤鸭套餐",
        description: "半只烤鸭 + 炸酱面 + 酸梅汤",
        price: 158,
        image_url: "/images/dishes/dish-20-peking-duck.jpg",
      },
    ],
  },
  {
    name: "首尔之夜",
    logo_url: "/images/restaurants/store-1-korean-night.jpg",
    address: "朝阳区望京街8号",
    phone: "010-56789012",
    business_hours: "11:00-23:00",
    rating: 4.5,
    delivery_time: 40,
    min_order_price: 35,
    items: [
      {
        category: "烤肉",
        name: "韩式五花肉",
        description: "厚切五花肉，搭配生菜包裹，蒜蓉、辣酱蘸食",
        price: 68,
        image_url: "/images/dishes/dish-40-street-cooking.jpg",
      },
      {
        category: "烤肉",
        name: "牛肉烤肉拼盘",
        description: "牛肩肉、牛五花，双拼套餐",
        price: 88,
        image_url: "/images/dishes/dish-40-street-cooking.jpg",
        specs: [
          { spec_name: "份量", option_name: "单人份（150g）", price_delta: 0 },
          { spec_name: "份量", option_name: "双人份（300g）", price_delta: 70 },
        ],
      },
      {
        category: "拌饭石锅",
        name: "韩式石锅拌饭",
        description: "牛肉末、时蔬、鸡蛋，石锅现烤，锅巴香脆",
        price: 45,
        image_url: "/images/dishes/dish-24-fried-rice.jpg",
        specs: [
          { spec_name: "辣度", option_name: "不辣", price_delta: 0 },
          { spec_name: "辣度", option_name: "微辣", price_delta: 0 },
          { spec_name: "辣度", option_name: "中辣", price_delta: 0 },
        ],
      },
      {
        category: "拌饭石锅",
        name: "辣牛肉汤饭",
        description: "牛骨汤底，辣牛肉，配米饭",
        price: 48,
        image_url: null,
        specs: [
          { spec_name: "辣度", option_name: "微辣", price_delta: 0 },
          { spec_name: "辣度", option_name: "中辣", price_delta: 0 },
          { spec_name: "辣度", option_name: "重辣", price_delta: 0 },
        ],
      },
      {
        category: "小食",
        name: "韩式炸鸡（8块）",
        description: "酥脆外皮，嫩滑鸡肉，配泡菜",
        price: 52,
        image_url: "/images/dishes/dish-40-street-cooking.jpg",
        specs: [
          { spec_name: "口味", option_name: "原味", price_delta: 0 },
          { spec_name: "口味", option_name: "辣酱口味", price_delta: 0 },
          { spec_name: "口味", option_name: "蜂蜜芥末", price_delta: 2 },
        ],
      },
      {
        category: "小食",
        name: "泡菜煎饼",
        description: "泡菜、葱花面糊，金黄酥脆",
        price: 28,
        image_url: "/images/dishes/dish-1-pancakes.jpg",
      },
      {
        category: "饮品",
        name: "韩国米酒",
        description: "清甜微醺，传统韩式米酒",
        price: 22,
        image_url: null,
      },
      {
        category: "饮品",
        name: "柚子茶",
        description: "清新柚子，蜂蜜调和",
        price: 18,
        image_url: null,
      },
    ],
  },
  {
    name: "西班牙小酒馆",
    logo_url: "/images/restaurants/store-2-hosteria-bar.jpg",
    address: "朝阳区三里屯路19号",
    phone: "010-67890123",
    business_hours: "12:00-23:00",
    rating: 4.4,
    delivery_time: 45,
    min_order_price: 40,
    items: [
      {
        category: "Tapas",
        name: "蒜香虾",
        description: "橄榄油、大蒜、辣椒炒制，西班牙经典前菜",
        price: 45,
        image_url: null,
      },
      {
        category: "Tapas",
        name: "火腿芝士拼盘",
        description: "西班牙风干火腿、曼彻格芝士，佐酸瓜",
        price: 68,
        image_url: null,
      },
      {
        category: "Tapas",
        name: "马铃薯蛋饼",
        description: "土豆、鸡蛋、洋葱，西班牙传统蛋饼",
        price: 38,
        image_url: null,
      },
      {
        category: "主食",
        name: "海鲜烩饭",
        description: "藏红花烩饭，虾、青口贝、鱿鱼，香气扑鼻",
        price: 88,
        image_url: null,
        specs: [
          { spec_name: "份量", option_name: "单人份", price_delta: 0 },
          { spec_name: "份量", option_name: "双人份", price_delta: 70 },
        ],
      },
      {
        category: "主食",
        name: "烤羊腿",
        description: "香草腌制羊腿，烤至外焦里嫩",
        price: 128,
        image_url: null,
      },
      {
        category: "沙拉",
        name: "番茄冷汤",
        description: "西班牙传统冷汤，番茄、黄瓜、辣椒",
        price: 28,
        image_url: "/images/dishes/dish-2-salad.jpg",
      },
      {
        category: "甜点",
        name: "吉拿棒",
        description: "炸面团，撒肉桂糖粉，配巧克力蘸酱",
        price: 22,
        image_url: null,
      },
      {
        category: "饮品",
        name: "桑格利亚",
        description: "红酒水果酒，甜美清爽",
        price: 38,
        image_url: null,
      },
    ],
  },
  {
    name: "法式面包房",
    logo_url: "/images/restaurants/store-3-french-bakery.jpg",
    address: "海淀区颐和园路22号",
    phone: "010-78901234",
    business_hours: "07:00-20:00",
    rating: 4.7,
    delivery_time: 30,
    min_order_price: 15,
    items: [
      {
        category: "面包",
        name: "法棍",
        description: "传统法式长棍面包，外酥内软",
        price: 12,
        image_url: "/images/dishes/dish-3-croissant.jpg",
      },
      {
        category: "面包",
        name: "可颂",
        description: "层层酥皮，黄油香浓，法式经典",
        price: 18,
        image_url: "/images/dishes/dish-3-croissant.jpg",
      },
      {
        category: "面包",
        name: "肉桂卷",
        description: "肉桂糖霜，软糯香甜",
        price: 22,
        image_url: "/images/dishes/dish-3-croissant.jpg",
      },
      {
        category: "甜点",
        name: "马卡龙（6个装）",
        description: "草莓、覆盆子、香草、开心果、柠檬、玫瑰六种口味",
        price: 48,
        image_url: "/images/dishes/dish-6-macarons.jpg",
      },
      {
        category: "甜点",
        name: "草莓挞",
        description: "酥脆挞皮，卡仕达酱，新鲜草莓",
        price: 32,
        image_url: "/images/dishes/dish-5-chocolate-cake.jpg",
      },
      {
        category: "甜点",
        name: "巧克力熔岩蛋糕",
        description: "外层蛋糕，内流巧克力，温热享用",
        price: 35,
        image_url: "/images/dishes/dish-5-chocolate-cake.jpg",
      },
      {
        category: "轻食",
        name: "火腿芝士三明治",
        description: "法棍面包、帕尔马火腿、埃曼塔芝士",
        price: 28,
        image_url: null,
      },
      {
        category: "饮品",
        name: "拿铁咖啡",
        description: "意式浓缩 + 蒸制牛奶",
        price: 28,
        image_url: null,
        specs: [
          { spec_name: "杯型", option_name: "中杯", price_delta: 0 },
          { spec_name: "杯型", option_name: "大杯", price_delta: 5 },
        ],
      },
      {
        category: "饮品",
        name: "热巧克力",
        description: "浓郁可可，细腻顺滑",
        price: 25,
        image_url: null,
      },
      {
        category: "早餐套餐",
        name: "法式早餐套餐",
        description: "可颂 + 拿铁 + 水果杯",
        price: 45,
        image_url: "/images/dishes/dish-3-croissant.jpg",
      },
    ],
  },
  {
    name: "街角咖啡",
    logo_url: "/images/restaurants/store-4-cafe-takeout.jpg",
    address: "朝阳区工体北路4号",
    phone: "010-89012345",
    business_hours: "08:00-21:00",
    rating: 4.6,
    delivery_time: 20,
    min_order_price: 15,
    items: [
      {
        category: "咖啡",
        name: "美式咖啡",
        description: "浓缩咖啡加水，清爽醇厚",
        price: 22,
        image_url: null,
        specs: [
          { spec_name: "杯型", option_name: "中杯（12oz）", price_delta: 0 },
          { spec_name: "杯型", option_name: "大杯（16oz）", price_delta: 5 },
          { spec_name: "温度", option_name: "热", price_delta: 0 },
          { spec_name: "温度", option_name: "冰", price_delta: 0 },
        ],
      },
      {
        category: "咖啡",
        name: "拿铁",
        description: "意式浓缩 + 奶泡，顺滑丝绸感",
        price: 28,
        image_url: null,
        specs: [
          { spec_name: "杯型", option_name: "中杯", price_delta: 0 },
          { spec_name: "杯型", option_name: "大杯", price_delta: 5 },
        ],
      },
      {
        category: "咖啡",
        name: "卡布奇诺",
        description: "浓缩、蒸奶、奶泡三层完美比例",
        price: 28,
        image_url: null,
      },
      {
        category: "咖啡",
        name: "摩卡",
        description: "巧克力糖浆 + 浓缩 + 奶泡",
        price: 32,
        image_url: null,
      },
      {
        category: "非咖啡",
        name: "抹茶拿铁",
        description: "日式抹茶粉，蒸制牛奶，清香不腻",
        price: 30,
        image_url: null,
        specs: [
          { spec_name: "温度", option_name: "热", price_delta: 0 },
          { spec_name: "温度", option_name: "冰", price_delta: 0 },
        ],
      },
      {
        category: "非咖啡",
        name: "焦糖奶茶",
        description: "锡兰红茶，焦糖，珍珠",
        price: 25,
        image_url: null,
        specs: [
          { spec_name: "甜度", option_name: "标准甜", price_delta: 0 },
          { spec_name: "甜度", option_name: "少甜", price_delta: 0 },
          { spec_name: "甜度", option_name: "无糖", price_delta: 0 },
        ],
      },
      {
        category: "小食",
        name: "蓝莓松饼",
        description: "蓬松松饼，新鲜蓝莓，枫糖浆",
        price: 28,
        image_url: "/images/dishes/dish-1-pancakes.jpg",
      },
      {
        category: "小食",
        name: "燕麦饼干",
        description: "低糖燕麦，健康轻食",
        price: 15,
        image_url: null,
      },
    ],
  },
  {
    name: "巴黎咖啡厅",
    logo_url: "/images/restaurants/store-5-paris-cafe.jpg",
    address: "西城区西单北大街105号",
    phone: "010-90123456",
    business_hours: "09:00-22:00",
    rating: 4.5,
    delivery_time: 35,
    min_order_price: 20,
    items: [
      {
        category: "咖啡",
        name: "双份浓缩咖啡",
        description: "精品豆双份Espresso，强烈香气",
        price: 25,
        image_url: null,
      },
      {
        category: "咖啡",
        name: "法压壶咖啡",
        description: "精选单品咖啡豆，法压萃取",
        price: 35,
        image_url: null,
      },
      {
        category: "轻食",
        name: "法式洋葱汤",
        description: "慢炒焦糖洋葱，浓郁牛肉清汤，面包丁芝士",
        price: 38,
        image_url: null,
      },
      {
        category: "轻食",
        name: "尼斯沙拉",
        description: "金枪鱼、鸡蛋、豆角、橄榄，尼斯风味",
        price: 42,
        image_url: "/images/dishes/dish-2-salad.jpg",
      },
      {
        category: "甜点",
        name: "可丽露",
        description: "法国波尔多传统糕点，外脆内软",
        price: 18,
        image_url: null,
      },
      {
        category: "甜点",
        name: "千层酥",
        description: "多层酥皮，奶油馅料，酥脆迷人",
        price: 32,
        image_url: "/images/dishes/dish-5-chocolate-cake.jpg",
      },
      {
        category: "饮品",
        name: "法式热可可",
        description: "精选可可，热全脂牛奶，浓郁细腻",
        price: 28,
        image_url: null,
      },
      {
        category: "饮品",
        name: "薄荷柠檬水",
        description: "现榨柠檬，新鲜薄荷，清爽解暑",
        price: 22,
        image_url: null,
      },
    ],
  },
  {
    name: "Nando's 烤鸡",
    logo_url: "/images/restaurants/store-6-nandos.jpg",
    address: "朝阳区日坛路6号",
    phone: "010-01234567",
    business_hours: "11:00-22:00",
    rating: 4.6,
    delivery_time: 35,
    min_order_price: 40,
    items: [
      {
        category: "烤鸡",
        name: "葡式烤鸡（半只）",
        description: "PERi-PERi辣椒腌制，炭火烤制，外焦里嫩",
        price: 78,
        image_url: "/images/dishes/dish-40-street-cooking.jpg",
        specs: [
          { spec_name: "辣度", option_name: "原味", price_delta: 0 },
          { spec_name: "辣度", option_name: "温和辣", price_delta: 0 },
          { spec_name: "辣度", option_name: "热辣", price_delta: 0 },
          { spec_name: "辣度", option_name: "超辣", price_delta: 0 },
        ],
      },
      {
        category: "烤鸡",
        name: "葡式烤鸡（整只）",
        description: "PERi-PERi辣椒腌制，适合2-3人分享",
        price: 138,
        image_url: "/images/dishes/dish-40-street-cooking.jpg",
        specs: [
          { spec_name: "辣度", option_name: "原味", price_delta: 0 },
          { spec_name: "辣度", option_name: "温和辣", price_delta: 0 },
          { spec_name: "辣度", option_name: "热辣", price_delta: 0 },
        ],
      },
      {
        category: "小食",
        name: "PERi-PERi薯条",
        description: "秘制辣椒盐调味，外脆内软",
        price: 22,
        image_url: null,
      },
      {
        category: "小食",
        name: "玉米棒",
        description: "烤玉米，涂抹特制黄油酱",
        price: 18,
        image_url: null,
      },
      {
        category: "沙拉",
        name: "豆类沙拉",
        description: "鹰嘴豆、菠菜、烤椒，健康营养",
        price: 32,
        image_url: "/images/dishes/dish-2-salad.jpg",
      },
      {
        category: "套餐",
        name: "双人分享套餐",
        description: "整只烤鸡 + 2份配菜 + 2瓶饮料",
        price: 178,
        image_url: "/images/dishes/dish-40-street-cooking.jpg",
      },
      {
        category: "饮品",
        name: "鲜榨柠檬水",
        description: "现榨柠檬，提神解腻",
        price: 15,
        image_url: null,
      },
      {
        category: "饮品",
        name: "芒果冰沙",
        description: "新鲜芒果，冰爽清甜",
        price: 22,
        image_url: null,
      },
    ],
  },
  {
    name: "印度飞饼",
    logo_url: "/images/restaurants/store-7-roti-place.jpg",
    address: "朝阳区亮马桥路40号",
    phone: "010-11223344",
    business_hours: "11:00-21:30",
    rating: 4.3,
    delivery_time: 40,
    min_order_price: 25,
    items: [
      {
        category: "印度飞饼",
        name: "原味印度飞饼",
        description: "现场甩制，层层酥脆，配咖喱蘸酱",
        price: 22,
        image_url: "/images/dishes/dish-1-pancakes.jpg",
      },
      {
        category: "印度飞饼",
        name: "芝士飞饼",
        description: "融化芝士，咸香滋味",
        price: 28,
        image_url: "/images/dishes/dish-1-pancakes.jpg",
      },
      {
        category: "咖喱",
        name: "咖喱鸡",
        description: "印度马萨拉咖喱，鸡块炖至软烂",
        price: 45,
        image_url: "/images/dishes/dish-8-curry-rice.jpg",
        specs: [
          { spec_name: "辣度", option_name: "微辣", price_delta: 0 },
          { spec_name: "辣度", option_name: "中辣", price_delta: 0 },
          { spec_name: "辣度", option_name: "重辣", price_delta: 0 },
        ],
      },
      {
        category: "咖喱",
        name: "黄油鸡咖喱",
        description: "奶油番茄咖喱，鸡胸肉，配米饭",
        price: 48,
        image_url: "/images/dishes/dish-8-curry-rice.jpg",
      },
      {
        category: "咖喱",
        name: "蔬菜咖喱",
        description: "时令蔬菜，椰奶咖喱，素食友好",
        price: 38,
        image_url: "/images/dishes/dish-8-curry-rice.jpg",
        specs: [
          { spec_name: "辣度", option_name: "微辣", price_delta: 0 },
          { spec_name: "辣度", option_name: "中辣", price_delta: 0 },
        ],
      },
      {
        category: "小食",
        name: "萨莫萨炸角",
        description: "酥皮炸饺，土豆豌豆馅，配薄荷酸辣酱",
        price: 18,
        image_url: null,
      },
      {
        category: "饮品",
        name: "芒果拉西",
        description: "印度传统酸奶饮料，芒果味，清凉解辣",
        price: 18,
        image_url: null,
      },
      {
        category: "饮品",
        name: "印度拉茶",
        description: "香料红茶，加热牛奶，甜香暖胃",
        price: 15,
        image_url: null,
      },
    ],
  },
  {
    name: "拉面道场",
    logo_url: "/images/restaurants/store-8-ramen-shop.jpg",
    address: "朝阳区麦子店街41号",
    phone: "010-22334455",
    business_hours: "11:00-22:00",
    rating: 4.8,
    delivery_time: 30,
    min_order_price: 30,
    items: [
      {
        category: "拉面",
        name: "浓厚豚骨拉面",
        description: "12小时熬制猪骨汤，手打面条，叉烧、笋干、海苔",
        price: 52,
        image_url: "/images/dishes/dish-13-ramen-noodles.jpg",
        specs: [
          { spec_name: "汤底浓度", option_name: "标准", price_delta: 0 },
          { spec_name: "汤底浓度", option_name: "浓郁", price_delta: 0 },
          { spec_name: "面条硬度", option_name: "普通", price_delta: 0 },
          { spec_name: "面条硬度", option_name: "偏硬", price_delta: 0 },
        ],
      },
      {
        category: "拉面",
        name: "味噌拉面",
        description: "北海道味噌汤底，玉米、黄油、叉烧",
        price: 48,
        image_url: "/images/dishes/dish-13-ramen-noodles.jpg",
      },
      {
        category: "拉面",
        name: "辣味噌拉面",
        description: "辛辣味噌，软嫩叉烧，半熟溏心蛋",
        price: 52,
        image_url: "/images/dishes/dish-13-ramen-noodles.jpg",
        specs: [
          { spec_name: "辣度", option_name: "微辣", price_delta: 0 },
          { spec_name: "辣度", option_name: "中辣", price_delta: 0 },
          { spec_name: "辣度", option_name: "重辣", price_delta: 0 },
        ],
      },
      {
        category: "拉面",
        name: "酱油清汤拉面",
        description: "鸡骨清汤，酱油调味，爽口不腻",
        price: 45,
        image_url: "/images/dishes/dish-13-ramen-noodles.jpg",
      },
      {
        category: "小食",
        name: "煎饺（6个）",
        description: "手工饺皮，猪肉蔬菜馅，底部煎至金黄",
        price: 22,
        image_url: "/images/dishes/dish-51-dumplings-close-up.jpg",
      },
      {
        category: "小食",
        name: "唐扬鸡块",
        description: "日式炸鸡，外酥内嫩，配柠檬",
        price: 28,
        image_url: null,
      },
      {
        category: "追加配料",
        name: "溏心蛋",
        description: "日式酱油腌制溏心蛋",
        price: 8,
        image_url: null,
      },
      {
        category: "追加配料",
        name: "额外叉烧",
        description: "2片额外叉烧肉",
        price: 15,
        image_url: null,
      },
      {
        category: "饮品",
        name: "日本清酒",
        description: "纯米吟酿，清雅芳香",
        price: 35,
        image_url: null,
      },
    ],
  },
  {
    name: "日式定食",
    logo_url: "/images/restaurants/store-9-japanese-traditional.jpg",
    address: "西城区金融街8号",
    phone: "010-33445566",
    business_hours: "11:00-21:00",
    rating: 4.7,
    delivery_time: 35,
    min_order_price: 40,
    items: [
      {
        category: "定食",
        name: "鲑鱼定食",
        description: "盐烤三文鱼，配白米饭、味噌汤、腌菜",
        price: 68,
        image_url: "/images/dishes/dish-15-sashimi.jpg",
      },
      {
        category: "定食",
        name: "猪排定食",
        description: "酥炸猪排，浓汁炸猪排酱，配米饭、味噌汤",
        price: 62,
        image_url: null,
      },
      {
        category: "定食",
        name: "照烧鸡定食",
        description: "照烧汁鸡腿，甜咸入味，配沙拉、米饭",
        price: 58,
        image_url: null,
      },
      {
        category: "寿司",
        name: "综合寿司（8贯）",
        description: "三文鱼、金枪鱼、虾、玉子等8种握寿司",
        price: 78,
        image_url: "/images/dishes/dish-14-sushi-platter.jpg",
      },
      {
        category: "寿司",
        name: "三文鱼寿司（4贯）",
        description: "新鲜三文鱼，日本料理米",
        price: 42,
        image_url: "/images/dishes/dish-14-sushi-platter.jpg",
      },
      {
        category: "刺身",
        name: "三文鱼刺身",
        description: "新鲜三文鱼片，配山葵、酱油",
        price: 65,
        image_url: "/images/dishes/dish-15-sashimi.jpg",
        specs: [
          { spec_name: "份量", option_name: "6片", price_delta: 0 },
          { spec_name: "份量", option_name: "12片", price_delta: 55 },
        ],
      },
      {
        category: "汤品",
        name: "味噌汤",
        description: "豆腐、海带芽、葱，传统味噌汤",
        price: 12,
        image_url: null,
      },
      {
        category: "甜点",
        name: "抹茶冰淇淋",
        description: "京都抹茶，浓郁清苦",
        price: 18,
        image_url: null,
      },
      {
        category: "饮品",
        name: "绿茶",
        description: "日本煎茶，清新淡雅",
        price: 10,
        image_url: null,
      },
    ],
  },
  {
    name: "韩风烤肉",
    logo_url: "/images/restaurants/store-10-korean-seoul.jpg",
    address: "朝阳区东大桥路9号",
    phone: "010-44556677",
    business_hours: "11:30-22:30",
    rating: 4.4,
    delivery_time: 45,
    min_order_price: 50,
    items: [
      {
        category: "烤肉",
        name: "特级牛肋条",
        description: "雪花牛肋条，肥瘦相间，入口即化",
        price: 88,
        image_url: "/images/dishes/dish-40-street-cooking.jpg",
        specs: [
          { spec_name: "份量", option_name: "150g", price_delta: 0 },
          { spec_name: "份量", option_name: "300g", price_delta: 80 },
        ],
      },
      {
        category: "烤肉",
        name: "五花肉",
        description: "韩式调味五花肉，配生菜、蒜片",
        price: 62,
        image_url: "/images/dishes/dish-40-street-cooking.jpg",
      },
      {
        category: "烤肉",
        name: "辣牛肉",
        description: "韩式辣酱腌制牛肉，鲜辣多汁",
        price: 72,
        image_url: "/images/dishes/dish-40-street-cooking.jpg",
        specs: [
          { spec_name: "辣度", option_name: "微辣", price_delta: 0 },
          { spec_name: "辣度", option_name: "中辣", price_delta: 0 },
          { spec_name: "辣度", option_name: "重辣", price_delta: 0 },
        ],
      },
      {
        category: "汤锅",
        name: "部队锅",
        description: "午餐肉、泡菜、年糕、拉面，韩式融合锅",
        price: 58,
        image_url: null,
        specs: [
          { spec_name: "辣度", option_name: "微辣", price_delta: 0 },
          { spec_name: "辣度", option_name: "中辣", price_delta: 0 },
        ],
      },
      {
        category: "汤锅",
        name: "泡菜豆腐汤",
        description: "发酵泡菜，嫩豆腐，猪肉片",
        price: 42,
        image_url: null,
      },
      {
        category: "小食",
        name: "韩式煎饼",
        description: "海鲜葱花煎饼，外酥里嫩",
        price: 32,
        image_url: "/images/dishes/dish-1-pancakes.jpg",
      },
      {
        category: "主食",
        name: "石锅拌饭",
        description: "各色蔬菜、牛肉末、鸡蛋，石锅现制",
        price: 45,
        image_url: "/images/dishes/dish-24-fried-rice.jpg",
      },
      {
        category: "饮品",
        name: "韩国烧酒",
        description: "真露烧酒，微甜顺滑",
        price: 28,
        image_url: null,
      },
      {
        category: "饮品",
        name: "大麦茶",
        description: "解腻大麦茶，温热或冰镇",
        price: 10,
        image_url: null,
      },
    ],
  },
  {
    name: "成都茶馆",
    logo_url: "/images/restaurants/store-11-tea-house-chengdu.jpg",
    address: "朝阳区安定门外大街33号",
    phone: "010-55667788",
    business_hours: "09:00-21:00",
    rating: 4.5,
    delivery_time: 25,
    min_order_price: 20,
    items: [
      {
        category: "茶饮",
        name: "盖碗茉莉花茶",
        description: "传统盖碗，茉莉清香，成都慢生活",
        price: 18,
        image_url: "/images/dishes/dish-50-mooncakes-tea.jpg",
        specs: [
          { spec_name: "甜度", option_name: "标准", price_delta: 0 },
          { spec_name: "甜度", option_name: "少糖", price_delta: 0 },
          { spec_name: "甜度", option_name: "无糖", price_delta: 0 },
        ],
      },
      {
        category: "茶饮",
        name: "竹叶青绿茶",
        description: "峨眉山竹叶青，清新鲜爽",
        price: 28,
        image_url: "/images/dishes/dish-50-mooncakes-tea.jpg",
      },
      {
        category: "茶饮",
        name: "老鹰茶",
        description: "四川特色木姜子茶，解腻提神",
        price: 15,
        image_url: "/images/dishes/dish-50-mooncakes-tea.jpg",
      },
      {
        category: "小吃",
        name: "麻辣烫",
        description: "时令蔬菜、肉串，麻辣鲜香汤底",
        price: 35,
        image_url: "/images/dishes/dish-9-malatang.jpg",
        specs: [
          { spec_name: "辣度", option_name: "不辣", price_delta: 0 },
          { spec_name: "辣度", option_name: "微辣", price_delta: 0 },
          { spec_name: "辣度", option_name: "中辣", price_delta: 0 },
          { spec_name: "辣度", option_name: "重辣", price_delta: 0 },
        ],
      },
      {
        category: "小吃",
        name: "钟水饺（10个）",
        description: "成都传统红油水饺，皮薄馅多",
        price: 22,
        image_url: "/images/dishes/dish-60-dumplings-white-plate.jpg",
      },
      {
        category: "小吃",
        name: "担担面",
        description: "麻酱芝麻酱，花生碎，细面条",
        price: 18,
        image_url: "/images/dishes/dish-33-lanzhou-noodles.jpg",
        specs: [
          { spec_name: "辣度", option_name: "微辣", price_delta: 0 },
          { spec_name: "辣度", option_name: "中辣", price_delta: 0 },
        ],
      },
      {
        category: "甜点",
        name: "月饼礼盒（4个）",
        description: "传统月饼，豆沙、莲蓉、五仁口味",
        price: 48,
        image_url: "/images/dishes/dish-30-mooncakes.jpg",
      },
      {
        category: "甜点",
        name: "赖汤圆（6个）",
        description: "成都名小吃，黑芝麻、花生馅",
        price: 18,
        image_url: null,
      },
    ],
  },
];

function seed(): void {
  // 清空数据（按外键顺序）
  db.exec(
    `DELETE FROM dish_specs; DELETE FROM menu_items; DELETE FROM restaurants;`
  );

  const insertRestaurant = db.prepare(`
    INSERT INTO restaurants (name, logo_url, address, phone, business_hours, rating, delivery_time, min_order_price)
    VALUES (@name, @logo_url, @address, @phone, @business_hours, @rating, @delivery_time, @min_order_price)
  `);

  const insertMenuItem = db.prepare(`
    INSERT INTO menu_items (restaurant_id, category, name, description, price, image_url)
    VALUES (@restaurant_id, @category, @name, @description, @price, @image_url)
  `);

  const insertSpec = db.prepare(`
    INSERT INTO dish_specs (dish_id, spec_name, option_name, price_delta)
    VALUES (@dish_id, @spec_name, @option_name, @price_delta)
  `);

  const seedAll = db.transaction(() => {
    for (const restaurant of restaurants) {
      const { items, ...restaurantData } = restaurant;
      const result = insertRestaurant.run(restaurantData);
      const restaurantId = result.lastInsertRowid as number;

      for (const item of items) {
        const { specs, ...itemData } = item;
        const itemResult = insertMenuItem.run({
          ...itemData,
          restaurant_id: restaurantId,
        });

        if (specs && specs.length > 0) {
          const dishId = itemResult.lastInsertRowid as number;
          for (const spec of specs) {
            insertSpec.run({ ...spec, dish_id: dishId });
          }
        }
      }
    }
  });

  seedAll();

  const restaurantCount = (
    db.prepare("SELECT COUNT(*) as count FROM restaurants").get() as {
      count: number;
    }
  ).count;
  const itemCount = (
    db.prepare("SELECT COUNT(*) as count FROM menu_items").get() as {
      count: number;
    }
  ).count;
  const specCount = (
    db.prepare("SELECT COUNT(*) as count FROM dish_specs").get() as {
      count: number;
    }
  ).count;

  console.log(`Seed completed:`);
  console.log(`  - ${restaurantCount} restaurants`);
  console.log(`  - ${itemCount} menu items`);
  console.log(`  - ${specCount} dish specs`);
}

seed();
