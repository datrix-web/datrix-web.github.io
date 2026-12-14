/* خيط — the rail */
(function () {
  "use strict";

  var WA = "201000000000"; /* shop WhatsApp number */

  var SECTIONS = [
    { id: "tees",   title: "تيشيرتات وبولوهات", note: "قطن مصري · قصّات مريحة" },
    { id: "shirts", title: "قمصان",             note: "كتان وأوكسفورد" },
    { id: "pants",  title: "بناطيل",            note: "كارغو وشينو ودنيم" },
    { id: "shoes",  title: "أحذية",             note: "جلد طبيعي وقماش" },
    { id: "outer",  title: "جواكت وكارديجان",   note: "طبقات فوقانية" }
  ];

  var PRODUCTS = [
    {
      id: "tee", slug: "tee", sec: "tees",
      name: "تيشيرت أوفرسايز",
      kind: "قطن مصري 240 جرام · قصة أوفرسايز",
      price: 450, old: 550,
      desc: "تيشيرت قطن تقيل بحس ناعم، كتف مسدول وقصة واسعة مريحة. مغسول قبل الشحن، فمش بيقصر بعد الغسيل.",
      sizes: ["S", "M", "L", "XL", "XXL"],
      colors: [
        { n: "أوف وايت", h: "#efe9dc", k: "cream" },
        { n: "أسود", h: "#1b1a18", k: "black" }
      ]
    },
    {
      id: "teebasic", slug: "teebasic", sec: "tees",
      name: "تيشيرت قطن كلاسيك",
      kind: "قطن مصري 180 جرام · قصة عادية",
      price: 320, old: 390,
      desc: "تيشيرت قطن ناعم بقصة عادية، مش واسع ولا ضيق. بيتغسل ويتلبس كل أسبوع ولسه محافظ على شكله.",
      sizes: ["S", "M", "L", "XL", "XXL"],
      colors: [
        { n: "كحلي", h: "#2b3550", k: "navy" },
        { n: "رمادي", h: "#9d9d99", k: "grey" }
      ]
    },
    {
      id: "polo", slug: "polo", sec: "tees",
      name: "بولو بيكيه",
      kind: "بيكيه قطن · قصة كلاسيك",
      price: 520, old: null,
      desc: "بولو بيكيه ناعم بيتهندم لوحده من غير كوي زيادة، يصلح للشغل والخروج.",
      sizes: ["S", "M", "L", "XL", "XXL"],
      colors: [
        { n: "أسود", h: "#1b1b1b", k: "black" },
        { n: "أوف وايت", h: "#f2efe6", k: "cream" },
        { n: "كحلي", h: "#2c3a55", k: "navy" }
      ]
    },
    {
      id: "shirt", slug: "shirt", sec: "shirts",
      name: "قميص كتان",
      kind: "كتان مغسول 100% · قصة مريحة",
      price: 780, old: null,
      desc: "قميص كتان خفيف للصيف والشغل. الكتان بيتكرمش شوية وده طبيعي فيه، وبيبقى أنعم بعد كل غسلة.",
      sizes: ["S", "M", "L", "XL"],
      colors: [
        { n: "أزرق", h: "#9dbcd6", k: "blue" },
        { n: "أوف وايت", h: "#efeade", k: "cream" }
      ]
    },
    {
      id: "oxford", slug: "oxford", sec: "shirts",
      name: "قميص أوكسفورد",
      kind: "قطن أوكسفورد · قصة مريحة",
      price: 850, old: 990,
      desc: "قميص أوكسفورد بقماش سميك شوية وياقة بأزرار. ينفع للشغل وللخروج، وبيبقى أنعم بعد كل غسلة.",
      sizes: ["S", "M", "L", "XL", "XXL"],
      colors: [
        { n: "أبيض", h: "#f4f2ec", k: "white" },
        { n: "أزرق فاتح", h: "#b8cfe0", k: "lightblue" }
      ]
    },
    {
      id: "shirtss", slug: "shirtss", sec: "shirts",
      name: "قميص نص كم",
      kind: "قطن مغسول · قصة بوكسي",
      price: 640, old: null,
      desc: "قميص نص كم بياقة مفتوحة وقصة واسعة شوية. خفيف على الجسم، ومناسب للصيف وللسفر.",
      sizes: ["S", "M", "L", "XL"],
      colors: [
        { n: "بيج", h: "#cdbb9b", k: "beige" },
        { n: "كحلي", h: "#2b3550", k: "navy" }
      ]
    },
    {
      id: "cargo", slug: "cargo", sec: "pants",
      name: "بنطلون كارغو",
      kind: "قطن متين · قصة مستقيمة",
      price: 690, old: 820,
      desc: "بنطلون كارغو بجيوب جانبية كبيرة وحزام بيتظبط من جوه. طويل شوية وبيتقصر بسهولة عند أي ترزي.",
      sizes: ["30", "32", "34", "36", "38"],
      colors: [
        { n: "زيتي", h: "#5b5f42", k: "olive" },
        { n: "بيج", h: "#c2b393", k: "beige" }
      ]
    },
    {
      id: "chino", slug: "chino", sec: "pants",
      name: "بنطلون شينو",
      kind: "قطن متين · قصة مستقيمة",
      price: 780, old: 890,
      desc: "بنطلون شينو قماش متين بقصة مستقيمة. مش بيتكرمش بسهولة، وينفع مع تيشيرت أو قميص.",
      sizes: ["30", "32", "34", "36", "38"],
      colors: [
        { n: "بيج", h: "#c2b393", k: "beige" },
        { n: "كحلي", h: "#2b3550", k: "navy" }
      ]
    },
    {
      id: "jeans", slug: "jeans", sec: "pants",
      name: "بنطلون دنيم",
      kind: "دنيم 12 أونصة · قصة مستقيمة",
      price: 920, old: null,
      desc: "بنطلون دنيم خمس جيوب بقصة مستقيمة. القماش تقيل شوية وبياخد شكل جسمك مع اللبس.",
      sizes: ["30", "32", "34", "36", "38"],
      colors: [
        { n: "نيلة", h: "#2f4258", k: "indigo" },
        { n: "أسود", h: "#232323", k: "black" }
      ]
    },
    {
      id: "denim", slug: "denim", sec: "outer",
      name: "جاكيت دنيم",
      kind: "دنيم 12 أونصة · قصة كلاسيك",
      price: 1250, old: 1450,
      desc: "جاكيت دنيم بقصة كلاسيك، زراير معدنية وجيوب صدر. الدنيم بيلين مع اللبس والغسيل وبيبقى أنعم على الجسم، وده أحلى فيه.",
      sizes: ["S", "M", "L", "XL", "XXL"],
      colors: [
        { n: "نيلة غامق", h: "#2f4258", k: "indigo" },
        { n: "أسود", h: "#232323", k: "black" }
      ]
    },
    {
      id: "cardigan", slug: "cardigan", sec: "outer",
      name: "كارديجان صوف",
      kind: "خليط صوف · تريكو تخين",
      price: 1100, old: null,
      desc: "كارديجان تريكو دافي بزرار قدامي وجيبين. واسع شوية، فخد مقاسك العادي ومش محتاج تكبّر.",
      sizes: ["S", "M", "L", "XL"],
      colors: [
        { n: "بيج", h: "#cdbb9b", k: "beige" },
        { n: "رمادي", h: "#9a9a96", k: "grey" }
      ]
    },
    {
      id: "hoodie", slug: "hoodie", sec: "outer",
      name: "هودي قطن ثقيل",
      kind: "قطن مبطن 380 جرام · قصة عادية",
      price: 950, old: 1150,
      desc: "هودي تقيل بجيب قدامي ورباط كابوشة، دفا من غير ما يبقى تخين. الكم والوسط مظبوطين على القصة العادية.",
      sizes: ["S", "M", "L", "XL", "XXL"],
      colors: [
        { n: "رمادي", h: "#a9a7a2", k: "grey" },
        { n: "كحلي", h: "#2b3550", k: "navy" }
      ]
    },
    {
      id: "bomber", slug: "bomber", sec: "outer",
      name: "جاكيت بومبر",
      kind: "نايلون مبطن · قصة كلاسيك",
      price: 1350, old: 1550,
      desc: "جاكيت بومبر خفيف بحشوة بسيطة، سوستة قدامي وجيوب على الجنب. دفا من غير تقل.",
      sizes: ["S", "M", "L", "XL", "XXL"],
      colors: [
        { n: "أسود", h: "#1b1b1b", k: "black" },
        { n: "زيتي", h: "#5b5f42", k: "olive" }
      ]
    }
    ,
    {
      id: "shoeclassic", slug: "shoe-classic", sec: "shoes",
      name: "كلاسيك جلد",
      kind: "جلد طبيعي · نعل جلد",
      price: 1450, old: 1690,
      desc: "حذاء كلاسيك بجلد طبيعي مدبوغ ونعل جلد متين. مريح من أول لبسة، وبيلبس أحسن مع الوقت لو حافظت عليه.",
      sizes: ["40", "41", "42", "43", "44", "45"],
      faces: ["أمامي", "جانبي"],
      colors: [
        { n: "أسود", h: "#1d1d1f", k: "black" },
        { n: "بني", h: "#5b3a26", k: "brown" }
      ]
    },
    {
      id: "shoesneaker", slug: "shoe-sneaker", sec: "shoes",
      name: "سنيكرز قماش",
      kind: "قماش كانفاس · نعل مطاط",
      price: 890, old: 1050,
      desc: "سنيكرز كانفاس خفيف بنعل مطاط عريض. بيتنفس في الصيف، وينفع لبس كل يوم مع بنطلون أو شورت.",
      sizes: ["40", "41", "42", "43", "44", "45"],
      faces: ["أمامي", "جانبي"],
      colors: [
        { n: "أوف وايت", h: "#efece4", k: "white" },
        { n: "كحلي", h: "#2b3550", k: "navy" }
      ]
    },
    {
      id: "shoeboot", slug: "shoe-boot", sec: "shoes",
      name: "بوت جلد",
      kind: "جلد · قصّة تشيلسي",
      price: 1750, old: 1950,
      desc: "بوت تشيلسي بجلد ناعم وجنب مطاط بيلبس بسهولة. نعل سميك شوية بيمسك في الأرض، ومناسب للشتا.",
      sizes: ["40", "41", "42", "43", "44", "45"],
      faces: ["أمامي", "جانبي"],
      colors: [
        { n: "بني", h: "#6b4326", k: "brown" },
        { n: "أسود", h: "#1a1a1a", k: "black" }
      ]
    },
    {
      id: "shoeloafer", slug: "shoe-loafer", sec: "shoes",
      name: "موكاسان شمواه",
      kind: "شمواه · نعل جلد",
      price: 1290, old: null,
      desc: "موكاسان شمواه من غير رباط، بيدخل الرجل بسهولة وبيطلع شكل مرتب مع بنطلون قماش. شمواه بيتنضف بفرشة ناعمة.",
      sizes: ["40", "41", "42", "43", "44", "45"],
      faces: ["أمامي", "جانبي"],
      colors: [
        { n: "بني غامق", h: "#4a3524", k: "brown" },
        { n: "أسود", h: "#1c1c1c", k: "black" }
      ]
    }
    ,
    {
      id: "teeheavy", slug: "teeheavy", sec: "tees",
      name: "تيشيرت قطن تقيل",
      kind: "قطن ٢٤٠ جرام · قصة مستقيمة",
      price: 390, old: 480,
      desc: "تيشيرت قطن تقيل ماسك شكله. القماش مضغوط شوية فمش بيشف، والرقبة مش بترتخي مع الغسيل.",
      sizes: ["S", "M", "L", "XL", "XXL"],
      colors: [
        { n: "أسود", h: "#1d1d1f", k: "black" },
        { n: "أوف وايت", h: "#efe9db", k: "cream" }
      ]
    },
    {
      id: "teestripe", slug: "teestripe", sec: "tees",
      name: "تيشيرت مخطط",
      kind: "قطن ناعم · خطوط عريضة",
      price: 420, old: null,
      desc: "تيشيرت بخطوط عريضة وقماش قطن ناعم. الخطوط بتدّي شكل مختلف عن التيشيرت السادة، ومناسب للبس اليومي.",
      sizes: ["S", "M", "L", "XL", "XXL"],
      colors: [
        { n: "كحلي", h: "#2b3550", k: "navy" },
        { n: "رمادي", h: "#9a9a96", k: "grey" }
      ]
    },
    {
      id: "teepocket", slug: "teepocket", sec: "tees",
      name: "تيشيرت أوفرسايز بجيب",
      kind: "قطن · قصة واسعة",
      price: 470, old: 560,
      desc: "تيشيرت واسع بجيب صغير على الصدر. القصة الساقطة بتخليه مريح جدًا، ولو بتحب اللبس الواسع هيعجبك.",
      sizes: ["S", "M", "L", "XL", "XXL"],
      colors: [
        { n: "بيج", h: "#cdbb9b", k: "beige" },
        { n: "أسود", h: "#1d1d1f", k: "black" }
      ]
    },
    {
      id: "shirtstripe", slug: "shirtstripe", sec: "shirts",
      name: "قميص مخطط",
      kind: "قطن بوبلين · خطوط طولية",
      price: 810, old: 950,
      desc: "قميص بخطوط طولية رفيعة وقماش بوبلين ناعم. ينفع للشغل وللخروج، وبيتكوي بسهولة.",
      sizes: ["S", "M", "L", "XL", "XXL"],
      colors: [
        { n: "أزرق", h: "#7f9fc4", k: "blue" },
        { n: "أبيض", h: "#f6f3ec", k: "white" }
      ]
    },
    {
      id: "chambray", slug: "chambray", sec: "shirts",
      name: "قميص شامبري",
      kind: "دنيم خفيف · جيبين",
      price: 890, old: null,
      desc: "قميص شامبري بدنيم خفيف وجيبين على الصدر. خفيف عن الجاكيت الدنيم وبيلبس على تيشيرت أو لوحده.",
      sizes: ["S", "M", "L", "XL", "XXL"],
      colors: [
        { n: "نيلة", h: "#33455e", k: "indigo" },
        { n: "رمادي", h: "#8e8e8a", k: "grey" }
      ]
    },
    {
      id: "dressshirt", slug: "dressshirt", sec: "shirts",
      name: "قميص كلاسيك",
      kind: "قطن مكوي · قصة مستقيمة",
      price: 760, old: 880,
      desc: "قميص كلاسيك بقصة مستقيمة وياقة مكوية. مناسب للمناسبات والشغل، والقماش بيتنفس مش حرير.",
      sizes: ["S", "M", "L", "XL", "XXL"],
      colors: [
        { n: "أبيض", h: "#f7f5ef", k: "white" },
        { n: "أزرق فاتح", h: "#b9cfe2", k: "lightblue" }
      ]
    },
    {
      id: "trousers", slug: "trousers", sec: "pants",
      name: "بنطلون قماش",
      kind: "قطن · كسرتين قدام",
      price: 850, old: null,
      desc: "بنطلون قماش بكسرتين قدامي وقصة مستقيمة. واقع كويس على الجسم ومناسب للشغل.",
      sizes: ["30", "32", "34", "36", "38"],
      colors: [
        { n: "أسود", h: "#1f1f22", k: "black" },
        { n: "كحلي", h: "#2b3550", k: "navy" }
      ]
    },
    {
      id: "jogger", slug: "jogger", sec: "pants",
      name: "بنطلون جوج",
      kind: "قطن مبطن · أستيك",
      price: 590, old: 690,
      desc: "بنطلون جوج بأستيك من الوسط ومن تحت. مريح جدًا للبيت والخروج السريع، والقماش مبطن شوية.",
      sizes: ["S", "M", "L", "XL"],
      colors: [
        { n: "رمادي", h: "#a5a5a1", k: "grey" },
        { n: "أسود", h: "#1c1c1e", k: "black" }
      ]
    },
    {
      id: "cardiganfine", slug: "cardiganfine", sec: "outer",
      name: "كارديجان ميرينو",
      kind: "صوف ميرينو خفيف",
      price: 950, old: null,
      desc: "كارديجان تريكو ناعم بأزرار قدامي. خفيف ينفع على قميص أو تيشيرت، ومش بيبان تخين تحت الجاكيت.",
      sizes: ["S", "M", "L", "XL"],
      colors: [
        { n: "أسود", h: "#1b1b1d", k: "black" },
        { n: "بيج", h: "#d3c3a6", k: "beige" }
      ]
    },
    {
      id: "shacket", slug: "shacket", sec: "outer",
      name: "جاكيت أوفرشيرت",
      kind: "قطن ثقيل · جيبين",
      price: 1150, old: 1290,
      desc: "جاكيت أوفرشيرت قطن ثقيل بجيبين على الصدر. بينفع جاكيت خفيف في الجو المعتدل أو طبقة تحت جاكيت تقيل.",
      sizes: ["S", "M", "L", "XL", "XXL"],
      colors: [
        { n: "بيج", h: "#cbb896", k: "beige" },
        { n: "زيتي", h: "#5b5f42", k: "olive" }
      ]
    },
    {
      id: "turtleneck", slug: "turtleneck", sec: "outer",
      name: "بلوفر رقبة عالية",
      kind: "صوف ميرينو · تريكو ناعم",
      price: 1050, old: 1190,
      desc: "بلوفر برقبة عالية من صوف ميرينو ناعم. دافي من غير ما يهرش، وبيلبس تحت جاكيت أو لوحده.",
      sizes: ["S", "M", "L", "XL"],
      colors: [
        { n: "كحلي", h: "#2a3450", k: "navy" },
        { n: "رمادي", h: "#9c9c98", k: "grey" }
      ]
    }
  ];

  var PANELS = {
    sizes: {
      title: "دليل المقاسات",
      html:
        "<p>المقاسات بالسنتمتر ومقاسات الصدر محيطة بالجسم. لو بين مقاسين خد الأكبر.</p>" +
        "<table><thead><tr><th>المقاس</th><th>الصدر (سم)</th><th>الطول (سم)</th><th>يناسب وزن</th></tr></thead><tbody>" +
        "<tr><td>S</td><td>88 – 94</td><td>68</td><td>55 – 65 كجم</td></tr>" +
        "<tr><td>M</td><td>94 – 100</td><td>70</td><td>65 – 78 كجم</td></tr>" +
        "<tr><td>L</td><td>100 – 108</td><td>72</td><td>78 – 88 كجم</td></tr>" +
        "<tr><td>XL</td><td>108 – 116</td><td>74</td><td>88 – 98 كجم</td></tr>" +
        "<tr><td>XXL</td><td>116 – 124</td><td>76</td><td>98 – 110 كجم</td></tr>" +
        "</tbody></table>" +
        "<p>البناطيل بترقيم ٣٠ – ٣٨ (مقاس الوسط بالبوصة). الأحذية ٤٠ – ٤٥ بترقيم أوروبي، ولو بين مقاسين خد الأكبر.</p>" +
        "<p>ولو لسه مش متأكد، اكتبلنا على واتساب طولك ووزنك وإحنا نرشحلك المقاس.</p>"
    },
    about: {
      title: "عن خيط",
      html:
        "<p>خيط براند مصري صغير بدأ من حاجة بسيطة: هدوم تلبسها كل أسبوع من غير ما تحتاج تفكر فيها كتير. بنختار القطع بنفسنا، بنعملها بكميات صغيرة، وبنصوّرها زي ما هي من غير فلاتر ولا تعديل.</p>" +
        "<p><b>الخامات.</b> قطن مصري، كتان مغسول، دنيم تقيل، وجلد طبيعي في الأحذية. بنلبس القطعة الأول ونغسلها أكتر من مرة قبل ما تنزل، عشان اللي يوصلك يبقى زي اللي في الصورة.</p>" +
        "<p><b>الكميات.</b> كل موديل بينزل بعدد محدود. اللي بيخلص مش بيرجع تاني بنفس اللون، وعشان كده العلاقة بتتغيّر كل شهر.</p>" +
        "<p><b>الشحن.</b> بنشحن لكل المحافظات بستين جنيه، ومجاني فوق ١٥٠٠ ج.م. الطلب اللي بيتحجز قبل ٣ العصر بيطلع نفس اليوم، والتوصيل من يومين لأربعة أيام عمل.</p>" +
        "<p><b>الاستبدال.</b> ١٤ يوم من يوم الاستلام، بشرط إن القطعة ما اتلبستش ومكتوب عليها تاجها. ولو المقاس غلط بنستبدله من غير أي رسوم شحن عليك.</p>" +
        "<p><b>الدفع.</b> عند الاستلام، أو تحويل على المحفظة لو تحب.</p>" +
        "<p><b>كلمنا.</b> كل الطلبات والأسئلة على واتساب <a href=\"https://wa.me/" + WA + "\" target=\"_blank\" rel=\"noopener\">من هنا</a>. بنرد من ١٠ الصبح لـ ١٠ بالليل، ويوم الجمعة من ٢ العصر.</p>"
    },
    contact: {
      title: "تواصل",
      html:
        "<p>كل الطلبات والأسئلة على واتساب: <a href=\"https://wa.me/" + WA + "\" target=\"_blank\" rel=\"noopener\">كلمنا من هنا</a></p>" +
        "<p>الشحن 60 ج.م لكل المحافظات، ومجاني فوق 1500 ج.م. الدفع عند الاستلام.</p>" +
        "<p>الطلب بيتبعت في نفس اليوم لو اتحجز قبل 3 العصر، والتوصيل من يومين لأربعة أيام عمل.</p>"
    }
  };

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  var state = { id: PRODUCTS[0].id, face: "front", size: null, color: 0 };
  var stageSwiped = false;

  var touchOnly = window.matchMedia("(hover: none)").matches &&
    ("ontouchstart" in window || (navigator.maxTouchPoints || 0) > 0);
  if (touchOnly) document.documentElement.classList.add("touch");

  var catalog = $("#catalog");
  var detail = $("#detail");
  var stage = $("#dStage");
  var layers = Object.create(null);
  var shotOn = null;
  var hint = $("#hint");
  var panel = $("#panel");
  var lastFocus = null;
  var pvTimer = null;
  var livePreview = null;

  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function money(n) { return n + " ج.م"; }
  function byId(id) {
    for (var i = 0; i < PRODUCTS.length; i++) if (PRODUCTS[i].id === id) return PRODUCTS[i];
    return PRODUCTS[0];
  }
  function pos(id) {
    for (var i = 0; i < PRODUCTS.length; i++) if (PRODUCTS[i].id === id) return i;
    return 0;
  }
  function imgSrc(p, colorIndex, face) {
    var c = p.colors[colorIndex] || p.colors[0];
    return "assets/" + p.slug + "-" + c.k + "-" + (face === "back" ? "back" : "front") + ".webp";
  }

  /* ---------- images: every colour decoded before it is asked for ---------- */
  var imgCache = Object.create(null);
  function preload(src) {
    var e = imgCache[src];
    if (e) return e;
    var im = new Image();
    im.decoding = "async";
    im.src = src;
    e = imgCache[src] = { el: im, ready: null };
    e.ready = (im.decode ? im.decode() : Promise.resolve()).catch(function () {});
    return e;
  }
  function preloadPiece(p) {
    for (var ci = 0; ci < p.colors.length; ci++) {
      preload(imgSrc(p, ci, "front"));
      preload(imgSrc(p, ci, "back"));
    }
  }

  /* ---------- sections of rail ---------- */
  function buildSections() {
    SECTIONS.forEach(function (sec) {
      var items = PRODUCTS.filter(function (p) { return p.sec === sec.id; });
      var el = document.createElement("section");
      el.className = "sec";
      el.setAttribute("data-sec", sec.id);
      el.innerHTML =
        '<header class="sec-head">' +
          '<h2 class="sec-title">' + sec.title + '</h2>' +
          '<span class="sec-note">' + sec.note + '</span>' +
          '<span class="sec-count">' + items.length + " قطع</span>" +
        "</header>" +
        '<div class="rack">' +
          '<div class="rail" aria-hidden="true">' +
            '<div class="rail-tube"></div>' +
            '<span class="rail-end l"></span>' +
            '<span class="rail-end r"></span>' +
          "</div>" +
          '<div class="slots" style="--n:' + items.length + '"></div>' +
          '<div class="preview" aria-hidden="true">' +
            '<img alt="" decoding="async" loading="lazy">' +
            '<div class="pv-meta"><b></b><span></span>' +
            "<em>دوس على القطعة تشوف المقاسات والألوان</em></div>" +
          "</div>" +
        "</div>";
      catalog.appendChild(el);

      var slots = $(".slots", el);
      var pv = $(".preview", el);

      items.forEach(function (p, i) {
        var slot = document.createElement("div");
        slot.className = "slot";

        var item = document.createElement("article");
        item.className = "item";
        item.style.setProperty("--i", i);
        item.setAttribute("data-id", p.id);
        item.innerHTML =
          '<div class="piece">' +
            '<button class="piece-fav" type="button" data-fav="' + p.id + '" aria-label="ضيف للمفضلة" aria-pressed="false">♡</button>' +
            '<img src="' + imgSrc(p, 0, "front") + '" alt="' + p.name + '" ' +
              'decoding="async" width="900" height="1200" ' +
              'loading="' + (sec.id === SECTIONS[0].id ? "eager" : "lazy") + '" ' +
              'fetchpriority="' + (sec.id === SECTIONS[0].id && i === 0 ? "high" : "auto") + '" ' +
              'tabindex="0" role="button" ' +
              'aria-label="' + p.name + ' — ' + money(p.price) + '">' +
          "</div>" +
          '<div class="caption"><b>' + p.name + "</b><span>" + money(p.price) + "</span></div>";

        slot.appendChild(item);
        slots.appendChild(slot);

        var img = $("img", item);
        img.addEventListener("click", function () { openDetail(p.id); });
        img.addEventListener("keydown", function (e) {
          if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openDetail(p.id); }
        });
        img.addEventListener("mouseenter", function () { showPreview(pv, p); preloadPiece(p); });
        img.addEventListener("focus", function () { showPreview(pv, p); preloadPiece(p); });
        img.addEventListener("touchstart", function () { preloadPiece(p); }, { passive: true });
      });

      $$(".piece-fav", el).forEach(function (b) {
        b.addEventListener("click", function (e) { e.stopPropagation(); toggleFav(b.getAttribute("data-fav")); });
      });
      slots.addEventListener("mouseleave", function () { hidePreview(pv); });
      pv.addEventListener("mouseenter", function () { clearTimeout(pvTimer); });
    });
  }

  /* ---------- preview (never covers a neighbour) ---------- */
  function showPreview(pv, p) {
    if (touchOnly || !detail.hidden) return;
    clearTimeout(pvTimer);
    var img = $("img", pv);
    img.src = imgSrc(p, 0, "front");
    img.alt = p.name;
    $(".pv-meta b", pv).textContent = p.name;
    $(".pv-meta span", pv).textContent = money(p.price);
    if (livePreview && livePreview !== pv) livePreview.classList.remove("on");
    livePreview = pv;
    pv.classList.add("on");
    if (hint) hint.classList.add("gone");
  }
  function hidePreview(pv) {
    clearTimeout(pvTimer);
    pvTimer = setTimeout(function () { pv.classList.remove("on"); }, 90);
  }

  /* ---------- detail ---------- */
  function openDetail(id) {
    state.id = id;
    state.face = "front";
    state.size = byId(id).sizes[1] || byId(id).sizes[0];
    state.color = 0;
    if (livePreview) livePreview.classList.remove("on");
    var p = byId(id);
    preloadPiece(p);
    preload(imgSrc(PRODUCTS[(pos(id) + 1) % PRODUCTS.length], 0, "front"));
    preload(imgSrc(PRODUCTS[(pos(id) - 1 + PRODUCTS.length) % PRODUCTS.length], 0, "front"));
    renderDetail(true);
    lastFocus = document.activeElement;
    detail.hidden = false;
    document.documentElement.classList.add("detail-open");
    requestAnimationFrame(function () { detail.classList.add("in"); });
    setTimeout(function () { $("#dClose").focus(); }, 60);
  }
  function closeDetail() {
    if (/[?&]p=/.test(location.search)) {
      try { history.replaceState(null, "", location.pathname); } catch (e) {}
    }
    detail.classList.remove("in");
    setTimeout(function () { detail.hidden = true; document.documentElement.classList.remove("detail-open"); }, 280);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function orderHref() {
    var p = byId(state.id);
    var c = p.colors[state.color] ? p.colors[state.color].n : "";
    var txt = "أهلاً خيط، عايز أطلب: " + p.name + " — مقاس " + state.size + " — لون " + c + " — السعر " + money(p.price);
    return "https://wa.me/" + WA + "?text=" + encodeURIComponent(txt);
  }

  /* one layer per colour x face, all in the stage and decoded, so a switch is a class toggle */
  function ensureLayers(p) {
    var wanted = [];
    for (var ci = 0; ci < p.colors.length; ci++) {
      wanted.push(imgSrc(p, ci, "front"), imgSrc(p, ci, "back"));
    }
    Object.keys(layers).forEach(function (src) {
      if (wanted.indexOf(src) === -1) {
        if (layers[src].parentNode) layers[src].parentNode.removeChild(layers[src]);
        if (shotOn === layers[src]) shotOn = null;
        delete layers[src];
      }
    });
    wanted.forEach(function (src) {
      if (layers[src]) return;
      var im = document.createElement("img");
      im.className = "shot";
      im.alt = "";
      im.decoding = "async";
      im.src = src;
      stage.appendChild(im);
      layers[src] = im;
    });
  }

  function showShot(src, alt) {
    var el = layers[src];
    if (!el) {
      el = document.createElement("img");
      el.className = "shot";
      el.alt = "";
      el.decoding = "async";
      el.src = src;
      stage.appendChild(el);
      layers[src] = el;
      preload(src);
    }
    if (el === shotOn) return;
    el.alt = alt;
    el.classList.add("on");
    if (shotOn) shotOn.classList.remove("on");
    shotOn = el;
  }

  function renderDetail(reset) {
    var p = byId(state.id);
    var i = pos(p.id);
    ensureLayers(p);

    $("#dIndex").textContent = pad(i + 1);
    $("#dTotal").textContent = pad(PRODUCTS.length);
    $("#dKind").textContent = p.kind;
    $("#dTitle").textContent = p.name;
    $("#dPrice").textContent = money(p.price);
    var oldEl = $("#dOld");
    var offEl = $("#dOff");
    if (p.old) {
      oldEl.textContent = money(p.old);
      oldEl.hidden = false;
      offEl.textContent = "-" + Math.round((1 - p.price / p.old) * 100) + "%";
      offEl.hidden = false;
    } else {
      oldEl.hidden = true;
      offEl.hidden = true;
    }
    $("#dDesc").textContent = p.desc;

    var sizes = $("#dSizes");
    sizes.innerHTML = "";
    p.sizes.forEach(function (s) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "chip" + (s === state.size ? " on" : "");
      b.textContent = s;
      b.addEventListener("click", function () {
        state.size = s;
        $$("#dSizes .chip").forEach(function (x) { x.classList.toggle("on", x.textContent === s); });
        $("#dOrder").href = orderHref();
      });
      sizes.appendChild(b);
    });

    var colors = $("#dColors");
    colors.innerHTML = "";
    p.colors.forEach(function (c, ci) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "dot" + (ci === state.color ? " on" : "");
      b.style.background = c.h;
      b.setAttribute("aria-label", c.n);
      b.setAttribute("aria-pressed", ci === state.color ? "true" : "false");
      b.title = c.n;
      b.addEventListener("click", function () {
        state.color = ci;
        $$("#dColors .dot").forEach(function (x, xi) {
          x.classList.toggle("on", xi === ci);
          x.setAttribute("aria-pressed", xi === ci ? "true" : "false");
        });
        $("#dColorName").textContent = c.n;
        $("#dOrder").href = orderHref();
        showShot(imgSrc(p, ci, state.face), p.name + " — " + c.n);
      });
      colors.appendChild(b);
    });
    $("#dColorName").textContent = p.colors[state.color] ? p.colors[state.color].n : "";

    $("#dOrder").href = orderHref();

    var src = imgSrc(p, state.color, state.face);
    var alt = p.name + (state.face === "back" ? " — من ورا" : "");
    showShot(src, alt);
    if (typeof paintFavs === "function") paintFavs();
    if (typeof renderRelated === "function") renderRelated(p);
    if (typeof renderReviews === "function") renderReviews(p);
    try { history.replaceState(null, "", location.pathname + "?p=" + encodeURIComponent(p.slug)); } catch (e) {}
    var fl = p.faces || ["أمامي", "ظهر"];
    $$("#dSeg button").forEach(function (b) {
      b.classList.toggle("on", b.getAttribute("data-face") === state.face);
      b.textContent = b.getAttribute("data-face") === "back" ? fl[1] : fl[0];
    });
  }

  function step(dir) {
    var i = (pos(state.id) + dir + PRODUCTS.length) % PRODUCTS.length;
    state.id = PRODUCTS[i].id;
    state.face = "front";
    state.color = 0;
    state.size = byId(state.id).sizes[1] || byId(state.id).sizes[0];
    renderDetail(true);
  }

  /* ---------- panel ---------- */
  function openPanel(key) {
    var d = PANELS[key];
    $("#pTitle").textContent = d.title;
    $("#pBody").innerHTML = d.html;
    lastFocus = document.activeElement;
    panel.hidden = false;
    requestAnimationFrame(function () { panel.classList.add("in"); });
    setTimeout(function () { $("#pClose").focus(); }, 60);
  }
  function closePanel() {
    panel.classList.remove("in");
    setTimeout(function () { panel.hidden = true; }, 260);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  /* ---------- marquee ---------- */
  function buildMarquee() {
    var txt = "خيط · قطع محدودة كل شهر · شحن لكل المحافظات · استبدال خلال 14 يوم · الدفع عند الاستلام";
    var out = "";
    for (var i = 0; i < 9; i++) out += "<i>" + txt + "</i>";
    $("#marquee").innerHTML = out + out;
  }

  /* ---------- events ---------- */
  $$("[data-panel]").forEach(function (b) {
    b.addEventListener("click", function () { openPanel(b.getAttribute("data-panel")); });
  });
  $("#pClose").addEventListener("click", closePanel);
  panel.addEventListener("click", function (e) { if (e.target === panel) closePanel(); });

  $("#dClose").addEventListener("click", closeDetail);
  $("#dPrev").addEventListener("click", function () { step(-1); });
  $("#dNext").addEventListener("click", function () { step(1); });
  $$("#dSeg button").forEach(function (b) {
    b.addEventListener("click", function () {
      var f = b.getAttribute("data-face");
      if (state.face === f) return;
      state.face = f;
      $$("#dSeg button").forEach(function (x) {
        x.classList.toggle("on", x.getAttribute("data-face") === f);
      });
      var p = byId(state.id);
      showShot(imgSrc(p, state.color, f), p.name + (f === "back" ? " — من ورا" : ""));
    });
  });
  detail.addEventListener("click", function (e) { if (e.target === detail) closeDetail(); });

  document.addEventListener("keydown", function (e) {
    if (!detail.hidden && (!zoomEl || zoomEl.hidden)) {
      if (e.key === "Escape") closeDetail();
      if (e.key === "ArrowRight") step(-1);
      if (e.key === "ArrowLeft") step(1);
    } else if (!panel.hidden && e.key === "Escape") {
      closePanel();
    }
  });

  var tx = 0, ty = 0;
  $(".stage-wrap").addEventListener("touchstart", function (e) {
    tx = e.touches[0].clientX; ty = e.touches[0].clientY;
  }, { passive: true });
  $(".stage-wrap").addEventListener("touchend", function (e) {
    var dx = e.changedTouches[0].clientX - tx;
    var dy = e.changedTouches[0].clientY - ty;
    if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy)) { stageSwiped = true; step(dx < 0 ? 1 : -1); }
  }, { passive: true });

  catalog.addEventListener("touchstart", function () { if (hint) hint.classList.add("gone"); }, { passive: true, capture: true });


  buildSections();
  buildMarquee();

  /* ================= بحث وفلتر · مفضلة · سلة · دليل مقاسات · قطع مشابهة ================= */

  var LS_CART = "kheet.cart.v1", LS_FAV = "kheet.fav.v1";
  function load(key, fallback) {
    try { var v = JSON.parse(localStorage.getItem(key) || "null"); return v || fallback; } catch (e) { return fallback; }
  }
  function save(key, v) { try { localStorage.setItem(key, JSON.stringify(v)); } catch (e) {} }
  var cart = load(LS_CART, []);
  var favs = load(LS_FAV, []);

  /* ---- أشكال القلوب ---- */
  var HEART = "♡", HEART_ON = "♥";

  function isFav(id) { return favs.indexOf(id) > -1; }
  function toggleFav(id) {
    var i = favs.indexOf(id);
    if (i > -1) favs.splice(i, 1); else favs.push(id);
    save(LS_FAV, favs);
    paintFavs();
    if (!$("#drawer").hidden && drawerKind === "fav") renderFav();
  }
  function paintFavs() {
    $$("[data-fav]").forEach(function (b) {
      var on = isFav(b.getAttribute("data-fav"));
      b.textContent = on ? HEART_ON : HEART;
      b.classList.toggle("on", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    var d = $("#dFav");
    if (d) {
      var on2 = isFav(state.id);
      d.textContent = on2 ? HEART_ON : HEART;
      d.classList.toggle("on", on2);
    }
    var n = $("#favCount");
    if (n) { n.textContent = favs.length; n.hidden = !favs.length; }
  }

  /* ---- السلة ---- */
  function cartCount() { var t = 0; cart.forEach(function (c) { t += c.qty; }); return t; }
  function cartTotal() {
    var t = 0;
    cart.forEach(function (c) { var p = byId(c.id); if (p) t += p.price * c.qty; });
    return t;
  }
  function addToCart(id, size, color) {
    var found = null;
    cart.forEach(function (c) { if (c.id === id && c.size === size && c.color === color) found = c; });
    if (found) found.qty += 1;
    else cart.push({ id: id, size: size, color: color, qty: 1 });
    save(LS_CART, cart);
    paintCart();
    toast("اتضافت للسلة");
  }
  function removeFromCart(i) { cart.splice(i, 1); save(LS_CART, cart); paintCart(); renderCart(); }
  function paintCart() {
    var n = $("#cartCount"), c = cartCount();
    if (n) { n.textContent = c; n.hidden = !c; }
  }
  function cartHref() {
    var lines = ["أهلاً خيط، عايز أطلب:"];
    cart.forEach(function (c) {
      var p = byId(c.id); if (!p) return;
      var col = p.colors[c.color] ? p.colors[c.color].n : "";
      lines.push("• " + p.name + " — مقاس " + c.size + " — لون " + col + " — " + money(p.price) + (c.qty > 1 ? " × " + c.qty : ""));
    });
    lines.push("المجموع: " + money(cartTotal()));
    return "https://wa.me/" + WA + "?text=" + encodeURIComponent(lines.join("\n"));
  }

  /* ---- درج (سلة / مفضلة) ---- */
  var drawer = $("#drawer"), drawerKind = "";
  function openDrawer(kind) {
    drawerKind = kind;
    if (kind === "cart") renderCart(); else renderFav();
    drawer.hidden = false;
    requestAnimationFrame(function () { drawer.classList.add("in"); });
  }
  function closeDrawer() {
    drawer.classList.remove("in");
    setTimeout(function () { drawer.hidden = true; }, 240);
  }
  function renderCart() {
    $("#drawerTitle").textContent = "السلة";
    var body = $("#drawerBody"), foot = $("#drawerFoot");
    body.innerHTML = "";
    if (!cart.length) {
      body.innerHTML = '<p class="empty">السلة فاضية. دوس على أي قطعة واختار مقاسها ولونها، وبعدين «أضف للسلة».</p>';
      foot.innerHTML = "";
      return;
    }
    cart.forEach(function (c, i) {
      var p = byId(c.id); if (!p) return;
      var col = p.colors[c.color] ? p.colors[c.color].n : "";
      var row = document.createElement("div");
      row.className = "row";
      row.innerHTML =
        '<img src="' + imgSrc(p, c.color, "front") + '" alt="" loading="lazy" width="900" height="1200">' +
        '<div class="row-info"><b>' + p.name + "</b><span>مقاس " + c.size + " · " + col + "</span><span>" + money(p.price * c.qty) + "</span></div>";
      var rm = document.createElement("button");
      rm.type = "button"; rm.className = "row-x"; rm.textContent = "✕"; rm.setAttribute("aria-label", "شيل من السلة");
      rm.addEventListener("click", function () { removeFromCart(i); });
      row.appendChild(rm);
      body.appendChild(row);
    });
    foot.innerHTML = '<div class="total"><span>المجموع</span><b>' + money(cartTotal()) + '</b></div>' +
      '<a class="cta" id="cartOrder" target="_blank" rel="noopener" href="' + cartHref() + '">اطلب الكل على واتساب</a>';
  }
  function renderFav() {
    $("#drawerTitle").textContent = "المفضلة";
    var body = $("#drawerBody"), foot = $("#drawerFoot");
    body.innerHTML = "";
    foot.innerHTML = "";
    if (!favs.length) {
      body.innerHTML = '<p class="empty">مفيش قطع في المفضلة. دوس على القلب اللي على أي قطعة وهتلاقيها هنا.</p>';
      return;
    }
    favs.forEach(function (id) {
      var p = byId(id); if (!p) return;
      var row = document.createElement("div");
      row.className = "row row-tap";
      row.innerHTML =
        '<img src="' + imgSrc(p, 0, "front") + '" alt="" loading="lazy" width="900" height="1200">' +
        '<div class="row-info"><b>' + p.name + "</b><span>" + p.kind + "</span><span>" + money(p.price) + "</span></div>";
      row.addEventListener("click", function () { closeDrawer(); openDetail(p.id); });
      var rm = document.createElement("button");
      rm.type = "button"; rm.className = "row-x"; rm.textContent = "✕"; rm.setAttribute("aria-label", "شيل من المفضلة");
      rm.addEventListener("click", function (e) { e.stopPropagation(); toggleFav(p.id); });
      row.appendChild(rm);
      body.appendChild(row);
    });
  }

  /* ---- توست صغير ---- */
  var toastEl = null, toastT = null;
  function toast(msg) {
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.className = "toast";
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add("on");
    clearTimeout(toastT);
    toastT = setTimeout(function () { toastEl.classList.remove("on"); }, 1600);
  }

  /* ---- قطع مشابهة ---- */
  function renderRelated(p) {
    var box = $("#dRelated");
    if (!box) return;
    var sibs = PRODUCTS.filter(function (x) { return x.sec === p.sec && x.id !== p.id; });
    var pick = sibs.slice(0, 3);
    box.innerHTML = "";
    if (!pick.length) return;
    var h = document.createElement("span");
    h.className = "related-label";
    h.textContent = "قطع مشابهة";
    box.appendChild(h);
    var strip = document.createElement("div");
    strip.className = "related-strip";
    pick.forEach(function (x) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "rel";
      b.innerHTML = '<img src="' + imgSrc(x, 0, "front") + '" alt="" loading="lazy" width="900" height="1200"><b>' + x.name + "</b><span>" + money(x.price) + "</span>";
      b.addEventListener("click", function () { openDetail(x.id); });
      strip.appendChild(b);
    });
    box.appendChild(strip);
  }

  /* ---- بحث وفلتر ---- */
  var fSearch = $("#fSearch"), fSize = $("#fSize"), fColor = $("#fColor"), fPrice = $("#fPrice"), fClear = $("#fClear"), fCount = $("#fCount");
  function buildFilters() {
    if (!fSize) return;
    var sizes = [], cols = [];
    PRODUCTS.forEach(function (p) {
      p.sizes.forEach(function (s) { if (sizes.indexOf(s) === -1) sizes.push(s); });
      p.colors.forEach(function (c) { if (cols.indexOf(c.n) === -1) cols.push(c.n); });
    });
    sizes.forEach(function (s) { fSize.insertAdjacentHTML("beforeend", '<option value="' + s + '">' + s + "</option>"); });
    cols.forEach(function (c) { fColor.insertAdjacentHTML("beforeend", '<option value="' + c + '">' + c + "</option>"); });
  }
  function applyFilters() {
    if (!fSearch) return;
    var q = fSearch.value.trim().toLowerCase();
    var sz = fSize.value, col = fColor.value, pr = fPrice.value;
    var total = 0;
    $$(".sec").forEach(function (sec) {
      var shown = 0;
      $$(".item", sec).forEach(function (item) {
        var p = byId(item.getAttribute("data-id"));
        var ok = true;
        if (q && (p.name + " " + p.kind).toLowerCase().indexOf(q) === -1) ok = false;
        if (ok && sz && p.sizes.indexOf(sz) === -1) ok = false;
        if (ok && col && !p.colors.some(function (c) { return c.n === col; })) ok = false;
        if (ok && pr) {
          if (pr === "low" && p.price >= 600) ok = false;
          if (pr === "mid" && (p.price < 600 || p.price > 1100)) ok = false;
          if (pr === "high" && p.price <= 1100) ok = false;
        }
        item.hidden = !ok;
        if (ok) shown++;
      });
      sec.hidden = shown === 0;
      total += shown;
    });
    if (fCount) {
      var active = !!(q || sz || col || pr);
      fCount.textContent = active ? total + " قطعة مطابقة" : "";
      fCount.hidden = !active;
    }
    if (fClear) fClear.hidden = !(q || sz || col || pr);
  }
  if (fSearch) {
    buildFilters();
    ["input", "change"].forEach(function (ev) {
      fSearch.addEventListener(ev, applyFilters);
      fSize.addEventListener(ev, applyFilters);
      fColor.addEventListener(ev, applyFilters);
      fPrice.addEventListener(ev, applyFilters);
    });
    fClear.addEventListener("click", function () {
      fSearch.value = ""; fSize.value = ""; fColor.value = ""; fPrice.value = "";
      applyFilters();
    });
  }

  /* ---- ربط الأزرار ---- */
  var btnCart = $("#btnCart"), btnFav = $("#btnFav");
  if (btnCart) btnCart.addEventListener("click", function () { openDrawer("cart"); });
  if (btnFav) btnFav.addEventListener("click", function () { openDrawer("fav"); });
  $("#drawerClose").addEventListener("click", closeDrawer);
  drawer.addEventListener("click", function (e) { if (e.target === drawer) closeDrawer(); });
  $("#dFav").addEventListener("click", function () { toggleFav(state.id); });
  $("#dAdd").addEventListener("click", function () { addToCart(state.id, state.size, state.color); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !drawer.hidden) closeDrawer(); });

  /* ================= كوّن طقم ================= */
  var LS_BUILD = "kheet.build.v1";
  var BUILD_STEPS = [
    { key: "top",    label: "١ العلوي", title: "اختار العلوي", secs: ["tees", "shirts", "outer"] },
    { key: "bottom", label: "٢ السفلي", title: "اختار السفلي", secs: ["pants"] },
    { key: "shoe",   label: "٣ الحذاء", title: "اختار الحذاء", secs: ["shoes"] },
    { key: "look",   label: "٤ الطقم",  title: "طقمك",         secs: [] }
  ];
  var builder = $("#builder"), bBody = $("#bBody"), bFoot = $("#bFoot"), bSteps = $("#bSteps");
  var bStep = 0, bLastFocus = null;
  var bState = load(LS_BUILD, { top: null, bottom: null, shoe: null });

  function bFind(id) {
    for (var i = 0; i < PRODUCTS.length; i++) if (PRODUCTS[i].id === id) return PRODUCTS[i];
    return null;
  }
  function bDefSize(p) { return p.sizes[Math.min(1, p.sizes.length - 1)] || p.sizes[0]; }
  function bCandidates(step) {
    var secs = BUILD_STEPS[step].secs;
    return PRODUCTS.filter(function (p) { return secs.indexOf(p.sec) > -1; });
  }
  function bSanitize() {
    BUILD_STEPS.forEach(function (s) {
      if (s.key === "look") return;
      var sel = bState[s.key];
      if (!sel || !sel.id) { bState[s.key] = null; return; }
      var p = bFind(sel.id);
      if (!p || s.secs.indexOf(p.sec) === -1) { bState[s.key] = null; return; }
      if (p.sizes.indexOf(sel.size) === -1) sel.size = bDefSize(p);
      if (!p.colors[sel.color]) sel.color = 0;
    });
  }
  bSanitize();

  function bPick(key, id) {
    var p = bFind(id);
    if (!p) return;
    bState[key] = { id: id, color: 0, size: bDefSize(p) };
    save(LS_BUILD, bState);
  }
  function bReady() { return !!(bState.top && bState.bottom && bState.shoe); }
  function bTotal() {
    var t = 0;
    ["top", "bottom", "shoe"].forEach(function (k) {
      var sel = bState[k];
      if (!sel) return;
      var p = bFind(sel.id);
      if (p) t += p.price;
    });
    return t;
  }
  function buildHref() {
    var lines = ["أهلاً خيط، عايز أطلب طقم:"];
    [["top", "علوي"], ["bottom", "سفلي"], ["shoe", "حذاء"]].forEach(function (k) {
      var sel = bState[k[0]];
      if (!sel) return;
      var p = bFind(sel.id);
      if (!p) return;
      var col = p.colors[sel.color] ? p.colors[sel.color].n : "";
      lines.push("• " + k[1] + ": " + p.name + " — مقاس " + sel.size + " — لون " + col + " — " + money(p.price));
    });
    lines.push("المجموع: " + money(bTotal()));
    return "https://wa.me/" + WA + "?text=" + encodeURIComponent(lines.join("\n"));
  }

  function renderBuilder() {
    bSteps.innerHTML = "";
    BUILD_STEPS.forEach(function (s, i) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "bstep" + (i === bStep ? " on" : "") + (s.key !== "look" && bState[s.key] ? " done" : "");
      b.textContent = s.label;
      if (s.key === "look" && !bReady()) b.disabled = true;
      b.addEventListener("click", function () {
        bStep = i;
        renderBuilder();
        bBody.scrollTop = 0;
      });
      bSteps.appendChild(b);
    });
    $("#bTitle").textContent = BUILD_STEPS[bStep].title;
    bBody.innerHTML = "";
    bFoot.innerHTML = "";
    bBody.classList.toggle("is-look", bStep === 3);
    if (bStep < 3) renderPickStep(); else renderLook();
  }

  function renderPickStep() {
    var step = BUILD_STEPS[bStep], key = step.key, sel = bState[key];
    var wrap = document.createElement("div");
    wrap.className = "bcards";
    bCandidates(bStep).forEach(function (p) {
      var on = !!(sel && sel.id === p.id);
      var card = document.createElement("button");
      card.type = "button";
      card.className = "bcard" + (on ? " on" : "");
      card.setAttribute("data-id", p.id);
      card.setAttribute("aria-pressed", on ? "true" : "false");
      card.innerHTML =
        '<img src="' + imgSrc(p, on ? sel.color : 0, "front") + '" alt="" loading="lazy" width="900" height="1200">' +
        "<b>" + p.name + "</b><span>" + money(p.price) + "</span>";
      card.addEventListener("click", function () {
        bPick(key, p.id);
        $$(".bcard").forEach(function (c) {
          var isOn = c.getAttribute("data-id") === p.id;
          c.classList.toggle("on", isOn);
          c.setAttribute("aria-pressed", isOn ? "true" : "false");
          var im = c.querySelector("img");
          if (im) {
            var cp = bFind(c.getAttribute("data-id"));
            if (cp) im.src = imgSrc(cp, isOn ? bState[key].color : 0, "front");
          }
        });
        renderFoot(key);
      });
      wrap.appendChild(card);
    });
    bBody.appendChild(wrap);
    renderFoot(key);
  }

  function renderFoot(key) {
    bFoot.innerHTML = "";
    var sel = bState[key];
    var opts = document.createElement("div");
    opts.className = "bopts";
    var btns = document.createElement("div");
    btns.className = "bbtns";

    if (bStep > 0) {
      var back = document.createElement("button");
      back.type = "button"; back.className = "bback"; back.textContent = "رجوع";
      back.addEventListener("click", function () { bStep -= 1; renderBuilder(); bBody.scrollTop = 0; });
      btns.appendChild(back);
    }

    if (!sel) {
      opts.innerHTML = '<p class="bnote">دوس على أي قطعة تختارها، وبعدها ظبّط لونها ومقاسها.</p>';
      var dis = document.createElement("button");
      dis.type = "button"; dis.className = "bnext"; dis.textContent = "التالي"; dis.disabled = true;
      btns.appendChild(dis);
      bFoot.appendChild(opts);
      bFoot.appendChild(btns);
      return;
    }

    var p = bFind(sel.id);
    var colBox = document.createElement("div");
    colBox.className = "bopt";
    colBox.innerHTML = '<span class="opt-label">اللون: <b></b></span>';
    colBox.querySelector("b").textContent = p.colors[sel.color] ? p.colors[sel.color].n : "";
    var dots = document.createElement("div");
    dots.className = "dots";
    p.colors.forEach(function (c, ci) {
      var d = document.createElement("button");
      d.type = "button";
      d.className = "dot" + (ci === sel.color ? " on" : "");
      d.style.background = c.h;
      d.title = c.n;
      d.setAttribute("aria-label", c.n);
      d.setAttribute("aria-pressed", ci === sel.color ? "true" : "false");
      d.addEventListener("click", function () {
        sel.color = ci;
        save(LS_BUILD, bState);
        $$(".dot", dots).forEach(function (x, xi) {
          x.classList.toggle("on", xi === ci);
          x.setAttribute("aria-pressed", xi === ci ? "true" : "false");
        });
        colBox.querySelector("b").textContent = c.n;
        var onCard = $(".bcard.on img");
        if (onCard) onCard.src = imgSrc(p, ci, "front");
      });
      dots.appendChild(d);
    });
    colBox.appendChild(dots);

    var sizeBox = document.createElement("div");
    sizeBox.className = "bopt";
    sizeBox.innerHTML = '<span class="opt-label">المقاس</span>';
    var chips = document.createElement("div");
    chips.className = "chips";
    p.sizes.forEach(function (s) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "chip" + (s === sel.size ? " on" : "");
      b.textContent = s;
      b.addEventListener("click", function () {
        sel.size = s;
        save(LS_BUILD, bState);
        $$(".chip", chips).forEach(function (x) { x.classList.toggle("on", x.textContent === s); });
      });
      chips.appendChild(b);
    });
    sizeBox.appendChild(chips);

    opts.appendChild(colBox);
    opts.appendChild(sizeBox);

    var next = document.createElement("button");
    next.type = "button";
    next.className = "bnext";
    next.textContent = bStep === 2 ? "شوف الطقم" : "التالي";
    next.addEventListener("click", function () { bStep += 1; renderBuilder(); bBody.scrollTop = 0; });
    btns.appendChild(next);

    bFoot.appendChild(opts);
    bFoot.appendChild(btns);
  }

  var LOOK_CROP = {"bomber-black":0.1645,"bomber-olive":0.1709,"cardigan-beige":0.12,"cardigan-grey":0.1736,"cardiganfine-beige":0.1744,"cardiganfine-black":0.19,"cargo-beige":0.112,"cargo-olive":0.1275,"chambray-grey":0.1667,"chambray-indigo":0.1733,"chino-beige":0.0765,"chino-navy":0.0975,"denim-black":0.1782,"denim-indigo":0.1773,"dressshirt-lightblue":0.1456,"dressshirt-white":0.1544,"hoodie-grey":0.1764,"hoodie-navy":0.1764,"jeans-black":0.0993,"jeans-indigo":0.0929,"jogger-black":0.1509,"jogger-grey":0.1553,"oxford-lightblue":0.1627,"oxford-white":0.1682,"polo-black":0.1845,"polo-cream":0.1818,"polo-navy":0.1827,"shacket-beige":0.12,"shacket-olive":0.1811,"shirt-blue":0.1645,"shirt-cream":0.1691,"shirtss-beige":0.12,"shirtss-navy":0.12,"shirtstripe-blue":0.16,"shirtstripe-white":0.19,"shoe-boot-black":0.12,"shoe-boot-brown":0.12,"shoe-classic-black":0.12,"shoe-classic-brown":0.12,"shoe-loafer-black":0.12,"shoe-loafer-brown":0.1367,"shoe-sneaker-navy":0.12,"shoe-sneaker-white":0.12,"tee-black":0.19,"tee-cream":0.19,"teebasic-grey":0.19,"teebasic-navy":0.19,"teeheavy-black":0.1844,"teeheavy-cream":0.1722,"teepocket-beige":0.12,"teepocket-black":0.1767,"teestripe-grey":0.19,"teestripe-navy":0.1889,"trousers-black":0.122,"trousers-navy":0.0942,"turtleneck-grey":0.1578,"turtleneck-navy":0.1633};

  function renderLook() {
    var look = document.createElement("div");
    look.className = "look";
    var stage = document.createElement("div");
    stage.className = "look-stage";
    var stack = document.createElement("div");
    stack.className = "look-stack";
    var rows = "";
    [["top", "is-top", "العلوي"], ["bottom", "is-bottom", "السفلي"], ["shoe", "is-shoe", "الحذاء"]].forEach(function (k) {
      var sel = bState[k[0]];
      if (!sel) return;
      var p = bFind(sel.id);
      if (!p) return;
      var c = p.colors[sel.color] || p.colors[0];
      var crop = LOOK_CROP[p.slug + "-" + c.k] || 0;
      var fig = document.createElement("div");
      fig.className = "stack-piece " + k[1];
      var clip = document.createElement("div");
      clip.className = "stack-clip";
      clip.style.setProperty("--inv", (1 / (1 - crop)).toFixed(4));
      clip.style.setProperty("--neg", (-crop / (1 - crop)).toFixed(4));
      clip.innerHTML =
        '<img src="' + imgSrc(p, sel.color, "front") + '" alt="' + p.name + '" loading="lazy" width="900" height="1200">';
      fig.appendChild(clip);
      stack.appendChild(fig);
      rows +=
        "<li><i class=\"lk-dot\" style=\"background:" + c.h + "\"></i><b>" + p.name + "</b>" +
        "<span>" + k[2] + " · مقاس " + sel.size + " · " + c.n + "</span><em>" + money(p.price) + "</em></li>";
    });
    stage.appendChild(stack);
    var list = document.createElement("ul");
    list.className = "look-list";
    list.innerHTML = rows;

    var totalRow = document.createElement("div");
    totalRow.className = "look-total";
    totalRow.innerHTML = "<span>مجموع الطقم</span><b>" + money(bTotal()) + "</b>";

    var cta = document.createElement("a");
    cta.className = "cta";
    cta.href = buildHref();
    cta.target = "_blank";
    cta.rel = "noopener";
    cta.innerHTML = "<span>اطلب الطقم على واتساب</span>";

    var actions = document.createElement("div");
    actions.className = "look-actions";
    var edit = document.createElement("button");
    edit.type = "button"; edit.className = "bback"; edit.textContent = "غيّر القطع";
    edit.addEventListener("click", function () { bStep = 0; renderBuilder(); bBody.scrollTop = 0; });
    var again = document.createElement("button");
    again.type = "button"; again.className = "bback"; again.textContent = "طقم عشوائي";
    again.addEventListener("click", function () { randomOutfit(); });
    actions.appendChild(edit);
    actions.appendChild(again);

    var hint = document.createElement("p");
    hint.className = "look-hint";
    hint.textContent = "المقاسات والألوان اللي فوق هي اللي هتتبعت في رسالة واتساب. تحب تغيّر حاجة؟ ارجع للخطوات من فوق.";

    look.appendChild(stage);
    look.appendChild(list);
    look.appendChild(totalRow);
    look.appendChild(cta);
    look.appendChild(actions);
    look.appendChild(hint);
    bBody.appendChild(look);
  }

  /* ألوان بتليق على بعض: بيج/كريمي/بني عيلة دافية، كحلي/رمادي/أبيض عيلة باردة،
     الدنيم بيوصل بينهم، الأسود مع أي حاجة، والزيتي مع الدافي والدنيم. */
  var FAMILY = {
    "أوف وايت": "warm", "بيج": "warm", "بني": "warm", "بني غامق": "warm",
    "كحلي": "cool", "رمادي": "cool", "أبيض": "cool", "أزرق": "cool", "أزرق فاتح": "cool",
    "نيلة": "denim", "نيلة غامق": "denim",
    "زيتي": "olive", "أسود": "black"
  };
  var FAM_OK = {
    warm:  ["warm", "denim", "olive", "black"],
    cool:  ["cool", "denim", "black"],
    denim: ["denim", "warm", "cool", "olive", "black"],
    olive: ["olive", "warm", "denim", "black"],
    black: ["black", "warm", "cool", "denim", "olive"]
  };
  function famOf(p) { return FAMILY[p.colors[0].n] || "warm"; }
  function famOK(a, b) {
    if (a === "black" || b === "black") return true;
    return (FAM_OK[a] || []).indexOf(b) > -1;
  }
  function pickRand(a) { return a[Math.floor(Math.random() * a.length)]; }

  function randomOutfit() {
    var tops = bCandidates(0), bottoms = bCandidates(1), shoes = bCandidates(2);
    var top = pickRand(tops);
    var okBottoms = bottoms.filter(function (b) { return famOK(famOf(top), famOf(b)); });
    var bottom = pickRand(okBottoms.length ? okBottoms : bottoms);
    var style = top.sec === "shirts" ? ["shoeclassic", "shoeloafer"]
      : top.sec === "outer" ? ["shoeboot", "shoesneaker"]
      : ["shoesneaker", "shoeboot"];
    var pool = shoes.filter(function (s) { return style.indexOf(s.id) > -1; });
    if (!pool.length) pool = shoes;
    var shoe = pickRand(pool);
    bPick("top", top.id);
    bPick("bottom", bottom.id);
    bPick("shoe", shoe.id);
    bStep = 3;
    renderBuilder();
    bBody.scrollTop = 0;
    toast("طقم جديد");
  }

  function openBuilder(startStep) {
    if (typeof startStep === "number") bStep = startStep;
    else if (bReady()) bStep = 3;
    else if (bState.top && bState.bottom) bStep = 2;
    else if (bState.top) bStep = 1;
    else bStep = 0;
    bLastFocus = document.activeElement;
    builder.hidden = false;
    document.documentElement.classList.add("build-open");
    renderBuilder();
    requestAnimationFrame(function () { builder.classList.add("in"); });
    setTimeout(function () { $("#bClose").focus(); }, 60);
  }
  function closeBuilder() {
    builder.classList.remove("in");
    setTimeout(function () { builder.hidden = true; }, 260);
    document.documentElement.classList.remove("build-open");
    if (bLastFocus && bLastFocus.focus) bLastFocus.focus();
  }

  var btnBuild = $("#btnBuild");
  if (btnBuild) btnBuild.addEventListener("click", openBuilder);
  $("#bClose").addEventListener("click", closeBuilder);
  builder.addEventListener("click", function (e) { if (e.target === builder) closeBuilder(); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !builder.hidden) closeBuilder();
  });

  /* ================= تقييمات · مشاركة · تكبير · أكمل الطقم ================= */
  var REVIEW_POOL = [
    { n: "أحمد شعبان", t: "الخامة أحسن من اللي كنت متوقعها، والمقاس مظبوط زي الجدول." },
    { n: "منة الله فتحي", t: "وصل في يومين والتغليف نضيف. هطلب تاني أكيد." },
    { n: "كريم السيد", t: "اللون زي الصورة بالظبط، والقطعة تقيلة شوية بس بتستاهل." },
    { n: "نورا عبد الله", t: "خدت مقاس أكبر شوية وطلع مريح، والاستبدال كان سهل." },
    { n: "مصطفى حسن", t: "التقفيل نضيف والسعر مناسب للخامة." },
    { n: "سارة إبراهيم", t: "طلبت واحدة ليا وواحدة لأخويا، الاتنين عجبونا." },
    { n: "يوسف عادل", t: "طولي ١٧٨ والمقاس L طلع مظبوط عليا." },
    { n: "هبة مصطفى", t: "ردوا عليا على واتساب في دقايق، ووصل قبل الميعاد." },
    { n: "عمرو الجندي", t: "غسلتها مرتين وما قصرتش ولا بهتت." },
    { n: "دعاء سمير", t: "القطعة على الحقيقة أحلى من الصور بصراحة." }
  ];
  function hashStr(s) {
    var h = 0;
    for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
    return h;
  }
  function renderReviews(p) {
    var box = $("#dReviews");
    if (!box) return;
    var h = hashStr(p.id);
    var rating = Math.round((4.3 + (h % 7) / 10) * 10) / 10;
    var count = 24 + (h % 64);
    var w = Math.round((rating / 5) * 100);
    var start = h % REVIEW_POOL.length;
    var list = "";
    for (var i = 0; i < 3; i++) {
      var r = REVIEW_POOL[(start + i * 3) % REVIEW_POOL.length];
      list +=
        '<div class="rev"><span class="rev-a">' + r.n.charAt(0) + "</span>" +
        '<div class="rev-b"><b>' + r.n + "</b><em>★★★★★</em><span>" + r.t + "</span></div></div>";
    }
    box.innerHTML =
      '<div class="rev-head"><span class="rev-score">' + rating.toFixed(1) + "</span>" +
      '<span class="rev-stars">★★★★★<i style="width:' + w + '%">★★★★★</i></span>' +
      '<span class="rev-count">' + count + " تقييم</span></div>" +
      '<div class="rev-list">' + list + "</div>";
  }

  /* ---- مشاركة القطعة ---- */
  function shareUrl(p) {
    return location.origin + location.pathname + "?p=" + encodeURIComponent(p.slug);
  }
  function copyText(t) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(t);
    return new Promise(function (res, rej) {
      try {
        var ta = document.createElement("textarea");
        ta.value = t;
        ta.setAttribute("readonly", "");
        ta.style.cssText = "position:fixed;top:0;left:0;opacity:0";
        document.body.appendChild(ta);
        ta.select();
        ta.setSelectionRange(0, t.length);
        var ok = document.execCommand("copy");
        document.body.removeChild(ta);
        ok ? res() : rej(new Error("copy failed"));
      } catch (e) { rej(e); }
    });
  }
  function doShare() {
    var p = byId(state.id);
    var url = shareUrl(p);
    copyText(url).then(
      function () { toast("اتنسخ رابط القطعة"); },
      function () { toast("الرابط: " + url); }
    );
    if (navigator.share) {
      try { navigator.share({ title: p.name + " — خيط", url: url }).catch(function () {}); } catch (e) {}
    }
  }

  /* ---- أكمل الطقم من القطعة ---- */
  function buildFromPiece() {
    var p = byId(state.id);
    var key = p.sec === "pants" ? "bottom" : (p.sec === "shoes" ? "shoe" : "top");
    bState[key] = { id: p.id, color: state.color, size: state.size };
    save(LS_BUILD, bState);
    closeDetail();
    setTimeout(function () { openBuilder(key === "top" ? 1 : 0); }, 150);
  }

  /* ---- تكبير الصورة ---- */
  var zoomEl = $("#zoom"), zImg = $("#zImg"), zStage = $("#zStage"), zSeg = $("#zSeg");
  var zScale = 1, zX = 0, zY = 0, zPointers = new Map();
  var zStartDist = 0, zStartScale = 1, zStartX = 0, zStartY = 0;
  function zApply() {
    zImg.style.transform = "translate(" + zX + "px," + zY + "px) scale(" + zScale + ")";
    $("#zScale").textContent = zScale.toFixed(1) + "×";
  }
  function zReset() {
    zScale = 1; zX = 0; zY = 0;
    zStage.classList.remove("free", "drag");
    zApply();
  }
  function zFaceSet(face) {
    var p = byId(state.id);
    state.face = face;
    zImg.src = imgSrc(p, state.color, face);
    zImg.alt = p.name + (face === "back" ? " — من ورا" : "");
    $$("#zSeg button").forEach(function (b) {
      b.classList.toggle("on", b.getAttribute("data-face") === face);
    });
    $$("#dSeg button").forEach(function (b) {
      b.classList.toggle("on", b.getAttribute("data-face") === face);
    });
    showShot(imgSrc(p, state.color, face), zImg.alt);
    zReset();
  }
  function openZoom() {
    if (!zImg || !zoomEl) return;
    var p = byId(state.id);
    zImg.src = imgSrc(p, state.color, state.face);
    zImg.alt = p.name;
    $$("#zSeg button").forEach(function (b) {
      b.classList.toggle("on", b.getAttribute("data-face") === state.face);
    });
    zReset();
    zoomEl.hidden = false;
    document.documentElement.classList.add("zoom-open");
    requestAnimationFrame(function () { zoomEl.classList.add("in"); });
  }
  function closeZoom() {
    if (!zoomEl || zoomEl.hidden) return;
    zoomEl.classList.remove("in");
    setTimeout(function () { zoomEl.hidden = true; }, 230);
    document.documentElement.classList.remove("zoom-open");
    zPointers.clear();
  }
  if (zoomEl) {
    zStage.addEventListener("wheel", function (e) {
      e.preventDefault();
      zScale = Math.min(4, Math.max(1, zScale * Math.exp(-e.deltaY * 0.0016)));
      if (zScale === 1) { zX = 0; zY = 0; }
      zApply();
    }, { passive: false });
    zStage.addEventListener("pointerdown", function (e) {
      zPointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      zStage.classList.add("drag");
      if (zPointers.size === 1) {
        zStartX = e.clientX - zX;
        zStartY = e.clientY - zY;
      } else if (zPointers.size === 2) {
        var pts = Array.from(zPointers.values());
        zStartDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) || 1;
        zStartScale = zScale;
        zStage.classList.add("free");
      }
    });
    zStage.addEventListener("pointermove", function (e) {
      if (!zPointers.has(e.pointerId)) return;
      zPointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (zPointers.size === 2) {
        var pts = Array.from(zPointers.values());
        var d = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        zScale = Math.min(4, Math.max(1, zStartScale * (d / zStartDist)));
        if (zScale === 1) { zX = 0; zY = 0; }
        zApply();
      } else if (zPointers.size === 1 && zScale > 1) {
        zX = e.clientX - zStartX;
        zY = e.clientY - zStartY;
        zStage.classList.add("free");
        zApply();
      }
    });
    function zUp(e) {
      zPointers.delete(e.pointerId);
      if (!zPointers.size) zStage.classList.remove("drag", "free");
    }
    zStage.addEventListener("pointerup", zUp);
    zStage.addEventListener("pointercancel", zUp);
    zStage.addEventListener("dblclick", function () {
      zScale = zScale > 1.2 ? 1 : 2.4;
      if (zScale === 1) { zX = 0; zY = 0; }
      zStage.classList.remove("free");
      zApply();
    });
    $("#zClose").addEventListener("click", closeZoom);
    $$("#zSeg button").forEach(function (b) {
      b.addEventListener("click", function () { zFaceSet(b.getAttribute("data-face")); });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !zoomEl.hidden) closeZoom();
    });
  }

  var dStage = $("#dStage");
  if (dStage) {
    dStage.title = "دوس على الصورة تكبّرها";
    dStage.addEventListener("click", function () {
      if (stageSwiped) { stageSwiped = false; return; }
      openZoom();
    });
  }
  var dBuild = $("#dBuild"), dShare = $("#dShare");
  if (dBuild) dBuild.addEventListener("click", buildFromPiece);
  if (dShare) dShare.addEventListener("click", doShare);

  /* ---- فتح قطعة من لينك مشاركة (?p=slug) ---- */
  function openFromUrl() {
    var m = /[?&]p=([^&]+)/.exec(location.search);
    if (!m) return;
    var slug = m[1];
    try { slug = decodeURIComponent(m[1]); } catch (e) {}
    var hit = null;
    PRODUCTS.forEach(function (x) { if (x.slug === slug || x.id === slug) hit = x; });
    if (hit) setTimeout(function () { openDetail(hit.id); }, 80);
  }
  openFromUrl();

  paintCart();
  paintFavs();

})();
