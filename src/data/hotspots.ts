import type { L } from '../i18n'

export interface HotspotFact {
  label: L
  value: L
}

export interface Hotspot {
  id: string
  /** Nhãn ngắn hiện trên thanh điều hướng. */
  short: L
  eyebrow: L
  title: L
  lead: L
  body: L[]
  facts: HotspotFact[]
  /** Màu nhấn của thẻ thông tin, lấy theo vật liệu có thật ở điểm đó. */
  accent: string
  /** Vị trí camera khi bay tới điểm này. */
  camera: [number, number, number]
  /** Điểm camera hướng vào. */
  target: [number, number, number]
}

export const HOTSPOTS: Hotspot[] = [
  {
    id: 'cong-lang',
    short: { vi: 'Cổng làng', en: 'Village gate' },
    eyebrow: { vi: 'Điểm 1 · Cửa ngõ vào làng', en: 'Stop 1 · The way in' },
    title: { vi: 'Cổng làng Trà Quế', en: 'The village gate' },
    lead: {
      vi: 'Cách phố cổ Hội An chừng 2–3 km về phía tây bắc, làng rau Trà Quế nằm gọn giữa sông Đế Võng và đầm Trà Quế, trên dải đất cát pha hiếm có của xứ Quảng.',
      en: 'Two or three kilometres north-west of Hội An Ancient Town, Trà Quế sits on a narrow spit of sandy loam held between the Đế Võng river and Trà Quế lagoon.',
    },
    body: [
      {
        vi: 'Tên làng gắn với hương thơm của rau: lá nhỏ, mùi đậm như quế. Người xưa gọi vùng này là Nhự Quế, về sau đọc thành Trà Quế và thành tên chính thức.',
        en: 'The name comes from the smell of the herbs: small leaves, a scent as strong as cinnamon (quế). The old name was Nhự Quế; over time it softened into Trà Quế and stuck.',
      },
      {
        vi: 'Nghề trồng rau ở đây được giữ gần như nguyên vẹn qua nhiều đời: vẫn luống đất đánh bằng tay, vẫn gánh nước tưới, vẫn bón rong vớt từ sông. Năm 2022, “Nghề trồng rau Trà Quế” được đưa vào Danh mục Di sản văn hoá phi vật thể quốc gia.',
        en: 'The way of farming here has barely changed across generations: beds still raised by hand, water still carried in, river algae still spread instead of fertiliser. In 2022 the craft was added to Vietnam’s national list of intangible cultural heritage.',
      },
      {
        vi: 'Tháng 11/2024, Trà Quế được UN Tourism vinh danh trong mạng lưới “Làng Du lịch tốt nhất thế giới” — ghi nhận cho một làng nghề vừa sản xuất vừa làm du lịch mà không đánh mất nếp cũ.',
        en: 'In November 2024, UN Tourism named Trà Quế one of its “Best Tourism Villages” — recognition for a working village that took up tourism without giving up its own habits.',
      },
    ],
    facts: [
      { label: { vi: 'Tuổi nghề', en: 'Age of the craft' }, value: { vi: 'Hơn 300 năm', en: '300+ years' } },
      { label: { vi: 'Diện tích', en: 'Growing area' }, value: { vi: '≈ 40 ha', en: '≈ 40 hectares' } },
      { label: { vi: 'Hộ canh tác', en: 'Farming households' }, value: { vi: '200+ hộ', en: '200+' } },
      { label: { vi: 'Giống rau', en: 'Herb varieties' }, value: { vi: '20+ loại', en: '20+' } },
    ],
    accent: '#8fbf6a',
    camera: [0, 4.6, 50],
    target: [0, 2.4, 35],
  },
  {
    id: 'luong-rau',
    short: { vi: 'Luống rau', en: 'The beds' },
    eyebrow: { vi: 'Điểm 2 · Bí quyết bón rong', en: 'Stop 2 · Fed on river algae' },
    title: {
      vi: 'Luống rau thẳng tắp & rong sông Đế Võng',
      en: 'The beds, and the algae that feeds them',
    },
    lead: {
      vi: 'Luống đánh cao, mặt phẳng, chạy dài song song. Giữa hai luống chỉ chừa một rãnh đất chừng 30 phân — vừa đặt bàn chân khi tưới và hái, không phải lối đi.',
      en: 'Beds raised high, flat on top, running in long parallel lines. Between any two there is only a furrow about 30 cm wide — just enough for a foot while watering or picking. It is not a path.',
    },
    body: [
      {
        vi: 'Lối đi thật của làng là những dải bê tông hẹp chạy giữa các vạt ruộng. Khách tham quan chỉ được đi trên những dải ấy: bước xuống luống là giẫm lên nguồn sống của cả nhà.',
        en: 'The real paths are the narrow concrete strips running between the plots. Visitors keep to those: step onto a bed and you are standing on a family’s income.',
      },
      {
        vi: 'Người Trà Quế không dùng phân hoá học. Họ vớt rong từ sông Đế Võng và đầm Trà Quế, để ráo bớt nước rồi rải đều lên mặt luống. Rong phân huỷ chậm, vừa giữ ẩm cho nền cát vừa nhả dinh dưỡng đều đặn suốt vụ.',
        en: 'No chemical fertiliser is used here. Farmers rake algae out of the Đế Võng river and the lagoon, let it drain, then spread it across the beds. It breaks down slowly, holding moisture in the sand and feeding the crop steadily through the season.',
      },
      {
        vi: 'Luống mới gieo được phủ tàu dừa nước để che sương che mưa cho cây con; luống rau non thì căng lưới đen trên những vòm tre uốn cắm hai mép. Ngày trước, người làng đan nan tre thành tấm dài đúng bằng luống để làm việc đó.',
        en: 'Newly sown beds are covered with nipa palm fronds to keep dew and rain off the seedlings; young plants get black shade netting stretched over bamboo hoops pushed into both edges. In earlier days the villagers wove bamboo slats into mats cut to the exact length of a bed.',
      },
      {
        vi: 'Bốn giống bạn gặp trên các luống ở đây: húng quế lá xanh bóng, tía tô mặt lá tím thẫm, rau răm lá nhọn viền nâu, và diếp cá lá hình tim mép hơi đỏ.',
        en: 'Four herbs grow in the beds you can see: húng quế (sweet basil), glossy and green; tía tô (perilla), deep purple on top; rau răm (Vietnamese coriander), narrow with a dark chevron; and diếp cá (fish mint), heart-shaped with reddish edges.',
      },
    ],
    facts: [
      { label: { vi: 'Phân bón', en: 'Fertiliser' }, value: { vi: '100% rong sông', en: '100% river algae' } },
      { label: { vi: 'Rãnh giữa luống', en: 'Furrow width' }, value: { vi: '≈ 30 phân', en: '≈ 30 cm' } },
      { label: { vi: 'Lối đi', en: 'Paths' }, value: { vi: 'Bê tông hẹp', en: 'Narrow concrete' } },
      { label: { vi: 'Vòng vụ', en: 'Crop cycle' }, value: { vi: '20–30 ngày', en: '20–30 days' } },
    ],
    accent: '#6fa84a',
    camera: [-5.5, 7.8, 28],
    target: [-12.5, 0.9, 14],
  },
  {
    id: 'gieng-cham',
    short: { vi: 'Giếng đá Chăm', en: 'Cham stone well' },
    eyebrow: { vi: 'Điểm 3 · Di tích thế kỷ XV', en: 'Stop 3 · A 15th-century well' },
    title: { vi: 'Giếng đá Trà Quế', en: 'The Trà Quế stone well' },
    lead: {
      vi: 'Giếng xây đá, dáng rất riêng: thân trên hình vuông, phần dưới hình tròn. Các nhà nghiên cứu cho rằng giếng do người Chămpa dựng, khoảng thế kỷ XV.',
      en: 'A stone well with an unmistakable shape: square at the top, round below. Researchers attribute it to the Chăm, built around the 15th century.',
    },
    body: [
      {
        vi: 'Người Đại Việt đến sau không phá đi mà tiếp tục dùng và giữ gìn. Mạch nước ngọt nằm ngay sát sông, nên giếng không bao giờ cạn — đó là lý do cả một làng rau sống được trên nền cát.',
        en: 'The Vietnamese who settled here later did not tear it down; they kept using it and kept it in repair. The freshwater seam runs close to the river, so the well never dries up — which is why a whole herb village can live on sand.',
      },
      {
        vi: 'Cả làng tưới rau bằng tay, không máy bơm. Nước múc lên, rót vào đôi thùng tre, gánh qua đòn gánh rồi tưới đều từng luống. Một người có thể gánh vài chục gánh trong một buổi sáng.',
        en: 'The whole village waters by hand, with no pumps. Water is drawn up, poured into a pair of bamboo buckets, carried on a shoulder pole and spread bed by bed. One person may carry dozens of loads in a single morning.',
      },
      {
        vi: 'Động tác quan trọng nhất là “tưới xoè”: nghiêng gáo cho nước rơi thành mưa nhỏ, trải đều mặt luống mà không làm rạp lá non. Nhìn dễ, nhưng phải tập.',
        en: 'The move that matters is the fanning pour: tilt the dipper so the water falls as fine rain, covering the bed evenly without flattening the young leaves. It looks easy. It is not.',
      },
    ],
    facts: [
      { label: { vi: 'Niên đại', en: 'Dating' }, value: { vi: 'Khoảng TK XV', en: 'c. 15th century' } },
      { label: { vi: 'Người dựng', en: 'Builders' }, value: { vi: 'Chămpa', en: 'The Chăm' } },
      { label: { vi: 'Dáng giếng', en: 'Form' }, value: { vi: 'Trên vuông, dưới tròn', en: 'Square above, round below' } },
      { label: { vi: 'Dụng cụ tưới', en: 'Watering gear' }, value: { vi: 'Đôi thùng tre', en: 'Bamboo bucket pair' } },
    ],
    accent: '#8aa9b8',
    camera: [-18.5, 6.2, 15.5],
    target: [-27.5, 0.9, 6],
  },
  {
    id: 'lang-nguyen-dien',
    short: { vi: 'Lăng Nguyễn Điển', en: 'Nguyễn Điển tomb' },
    eyebrow: { vi: 'Điểm 4 · Di tích cấp tỉnh', en: 'Stop 4 · Provincial heritage site' },
    title: {
      vi: 'Lăng Thượng thư Nguyễn Điển',
      en: 'Tomb of Minister Nguyễn Điển',
    },
    lead: {
      vi: 'Cách giếng đá vài chục mét là khu mộ Thượng thư Bộ binh Nguyễn Điển, người con của làng. Di tích được xếp hạng cấp tỉnh năm 2008.',
      en: 'A few dozen metres from the well lies the tomb of Nguyễn Điển, Minister of War and a son of this village. It was listed as a provincial heritage site in 2008.',
    },
    body: [
      {
        vi: 'Khuôn viên rộng 14,3 × 12,35 m, mặt tiền quay hướng Tây Nam, nền lát gạch thẻ. Quanh mộ là hàng rào chấn song, lối vào dựng hai trụ biểu.',
        en: 'The enclosure measures 14.3 × 12.35 m, faces south-west, and is floored with fired brick. A baluster railing runs around it, and two stele pillars stand at the entrance.',
      },
      {
        vi: 'Nấm mộ bằng sa thạch xám, khối chữ nhật 258 × 115 × 91 phân. Sau mộ là tấm bình phong chắn hướng gió — lối bố trí quen thuộc của mộ quan triều Nguyễn ở xứ Quảng.',
        en: 'The grave itself is grey sandstone, a rectangular block 258 × 115 × 91 cm. Behind it stands a screen wall against the wind — the familiar arrangement for a Nguyễn-dynasty official’s tomb in this region.',
      },
      {
        vi: 'Ngôi mộ nằm ngay giữa ruộng rau, không tách khỏi làng. Người Trà Quế vẫn gánh nước đi qua mỗi sáng, như đã đi qua suốt hơn một thế kỷ.',
        en: 'The tomb sits right among the vegetable beds, not fenced off from the village. People still carry water past it every morning, as they have for over a century.',
      },
    ],
    facts: [
      { label: { vi: 'Xếp hạng', en: 'Listed' }, value: { vi: 'Cấp tỉnh, 2008', en: 'Provincial, 2008' } },
      { label: { vi: 'Khuôn viên', en: 'Enclosure' }, value: { vi: '14,3 × 12,35 m', en: '14.3 × 12.35 m' } },
      { label: { vi: 'Nấm mộ', en: 'Grave block' }, value: { vi: 'Sa thạch xám', en: 'Grey sandstone' } },
      { label: { vi: 'Hướng', en: 'Orientation' }, value: { vi: 'Tây Nam', en: 'South-west' } },
    ],
    accent: '#a9a394',
    camera: [-12.5, 12.5, 1],
    target: [-27, 1, -13],
  },
  {
    id: 'mieu-ngu-hanh',
    short: { vi: 'Miếu Ngũ Hành', en: 'Ngũ Hành shrine' },
    eyebrow: { vi: 'Điểm 5 · Tín ngưỡng thờ Nữ thần', en: 'Stop 5 · Worship of the goddesses' },
    title: {
      vi: 'Miếu Ngũ Hành Tiên Nương',
      en: 'Shrine of the Five Element Ladies',
    },
    lead: {
      vi: 'Trà Quế giữ tục thờ Nữ thần đậm hơn nhiều làng khác. Rải trong làng là cả một cụm miếu nhỏ: Thổ Thần, Thần Nông, Ngũ Hành Tiên Nương, Bà Yàng.',
      en: 'Trà Quế keeps the worship of female deities more strongly than most villages. Small shrines are scattered through it: to the Earth God, the God of Agriculture, the Five Element Ladies, and Bà Yàng.',
    },
    body: [
      {
        vi: 'Miếu dựng nhỏ, mái ngói hai dốc, hốc thờ quay ra ruộng. Trước miếu đặt lư hương đá. Không bia, không hoành phi — những gì người ta biết về các vị thần ở đây chủ yếu truyền miệng qua các đời.',
        en: 'The shrine is small, with a two-slope tiled roof and its altar niche turned toward the fields. A stone incense burner sits in front. There is no stele and no inscribed board — what people know of these deities has passed down mostly by word of mouth.',
      },
      {
        vi: 'Ngũ Hành Tiên Nương là năm vị nữ thần ứng với kim, mộc, thuỷ, hoả, thổ. Với một làng sống bằng đất và nước, việc thờ các bà không phải chuyện hình thức.',
        en: 'The Five Element Ladies correspond to metal, wood, water, fire and earth. For a village that lives off soil and water, honouring them is not a formality.',
      },
      {
        vi: 'Mùng 7 tháng Giêng âm lịch, làng mở Lễ hội Cầu Bông, dâng hương cầu cho rau trái tốt tươi — “bông” ở đây là hoa, là mùa, là cái tốt lành của một năm canh tác.',
        en: 'On the seventh day of the first lunar month the village holds Cầu Bông, burning incense for a good crop. “Bông” means blossom — the season, and whatever good a year of farming may bring.',
      },
    ],
    facts: [
      { label: { vi: 'Thờ', en: 'Dedicated to' }, value: { vi: 'Ngũ Hành Tiên Nương', en: 'The Five Element Ladies' } },
      { label: { vi: 'Cụm miếu', en: 'Other shrines' }, value: { vi: 'Thổ Thần, Thần Nông, Bà Yàng', en: 'Thổ Thần, Thần Nông, Bà Yàng' } },
      { label: { vi: 'Lễ hội', en: 'Festival' }, value: { vi: 'Cầu Bông', en: 'Cầu Bông' } },
      { label: { vi: 'Thời gian', en: 'When' }, value: { vi: 'Mùng 7 tháng Giêng', en: '7th day, 1st lunar month' } },
    ],
    accent: '#c89a74',
    camera: [16.5, 4.6, -9],
    target: [26.5, 1.5, -9],
  },
  {
    id: 'trai-nghiem',
    short: { vi: 'Ngâm chân & nấu ăn', en: 'Foot soak & cooking' },
    eyebrow: { vi: 'Điểm 6 · Một ngày làm nông dân', en: 'Stop 6 · A day as a farmer' },
    title: { vi: 'Nhà trải nghiệm của làng', en: 'The village experience house' },
    lead: {
      vi: 'Khách mượn áo nông dân và nón lá, ra ruộng cuốc đất, bón rong, gánh nước. Xong việc thì về đây ngâm chân nước lá và học nấu ăn.',
      en: 'Visitors borrow a farmer’s shirt and a conical hat, go out to hoe the beds, spread algae and carry water. When the work is done they come back here for a herbal foot soak and a cooking class.',
    },
    body: [
      {
        vi: 'Nước ngâm chân nấu từ chính lá và thảo mộc trồng ngoài luống. Sau một buổi lội ruộng cát, đó là thứ khách nhớ lâu hơn cả tấm ảnh.',
        en: 'The soak is brewed from the same leaves and herbs growing in the beds outside. After a morning in wet sand, it is the part people remember longer than the photographs.',
      },
      {
        vi: 'Lớp nấu ăn dạy những món gắn với rau của làng: bánh xèo, mì Quảng, cao lầu, và Tam Hữu — “ba người bạn”: một con tôm đất, một miếng thịt heo ba chỉ, một nhúm rau Trà Quế, cuốn lại rồi buộc bằng cọng hành lá trụng mềm.',
        en: 'The class teaches dishes built around the village’s herbs: bánh xèo, mì Quảng, cao lầu, and Tam Hữu — “three friends”: one river prawn, one slice of pork belly and a pinch of Trà Quế herbs, rolled together and tied with a blanched chive.',
      },
      {
        vi: 'Khoảng hai trăm hộ trong làng cùng tham gia làm du lịch cộng đồng, nên phần lớn dịch vụ là do chính các gia đình ở đây đứng ra lo.',
        en: 'Around two hundred households take part in community tourism here, so most of what a visitor is offered is run by the families themselves.',
      },
    ],
    facts: [
      { label: { vi: 'Trải nghiệm', en: 'Experience' }, value: { vi: 'Một ngày làm nông dân', en: 'A day as a farmer' } },
      { label: { vi: 'Ngâm chân', en: 'Foot soak' }, value: { vi: 'Nước lá tại vườn', en: 'Herbs from the beds' } },
      { label: { vi: 'Lớp nấu ăn', en: 'Cooking class' }, value: { vi: 'Cao lầu, mì Quảng', en: 'Cao lầu, mì Quảng' } },
      { label: { vi: 'Món làng', en: 'Village dish' }, value: { vi: 'Tam Hữu', en: 'Tam Hữu' } },
    ],
    accent: '#d8a04a',
    camera: [13.5, 3.9, 27],
    target: [26.5, 1.2, 27],
  },
  {
    id: 'nha-co',
    short: { vi: 'Nhà cổ', en: 'Old house' },
    eyebrow: { vi: 'Điểm 7 · Kiến trúc Hội An', en: 'Stop 7 · Hội An architecture' },
    title: {
      vi: 'Nhà cổ mái ngói âm dương',
      en: 'The yin-yang tiled house',
    },
    lead: {
      vi: 'Tường vôi vàng đặc trưng Hội An, mái lợp ngói âm dương: viên ngửa xen viên úp, tạo thành những rãnh sóng chạy dọc mái.',
      en: 'Yellow lime-washed walls in the Hội An manner, under a yin-yang tiled roof: channel tiles laid face up, cover tiles face down over the joints, together making the ribbed waves that run down the slope.',
    },
    body: [
      {
        vi: 'Cách lợp ấy không chỉ để đẹp. Viên ngửa (âm) dẫn nước mưa, viên úp (dương) che khe nối; giữa hai lớp còn lại một lớp khí mỏng giúp nhà mát giữa mùa hè Quảng Nam và ấm hơn khi mưa dầm.',
        en: 'The arrangement is not decoration. The upturned tile (âm) carries the rain away, the capping tile (dương) seals the seam, and the thin layer of air trapped between them keeps the house cool through a Quảng Nam summer and warmer through the long rains.',
      },
      {
        vi: 'Nhiều căn trong làng nay vừa là nhà ở vừa là homestay. Khách ngủ lại một đêm, sáng sớm theo chủ nhà ra ruộng khi trời còn chưa tỏ — giờ người Trà Quế thật sự bắt đầu một ngày.',
        en: 'Many houses here are now both home and homestay. A guest who stays the night follows the family out to the beds before first light — the hour the village actually starts its day.',
      },
      {
        vi: 'Rau của làng là phần không thể thiếu của cao lầu, mì Quảng và bánh xèo Hội An. Nhiều quán trong phố cổ lấy rau từ đây mỗi sáng.',
        en: 'The village’s herbs are inseparable from cao lầu, mì Quảng and Hội An bánh xèo. Many kitchens in the old town take their delivery from here each morning.',
      },
    ],
    facts: [
      { label: { vi: 'Mái', en: 'Roof' }, value: { vi: 'Ngói âm dương', en: 'Yin-yang tiles' } },
      { label: { vi: 'Tường', en: 'Walls' }, value: { vi: 'Vôi vàng Hội An', en: 'Hội An yellow limewash' } },
      { label: { vi: 'Công năng', en: 'Use today' }, value: { vi: 'Nhà ở & homestay', en: 'Home & homestay' } },
      { label: { vi: 'Rau đi kèm', en: 'Herbs served with' }, value: { vi: 'Cao lầu, mì Quảng', en: 'Cao lầu, mì Quảng' } },
    ],
    accent: '#e0a33c',
    camera: [19.5, 7.6, 28],
    target: [30, 3.2, 16],
  },
  {
    id: 'dam-tra-que',
    short: { vi: 'Đầm Trà Quế', en: 'The lagoon' },
    eyebrow: { vi: 'Điểm 8 · Nguồn nước của làng', en: 'Stop 8 · Where the water comes from' },
    title: { vi: 'Đầm Trà Quế', en: 'Trà Quế lagoon' },
    lead: {
      vi: 'Đầm nước lợ ôm lấy mặt bắc của làng. Đây là nơi vớt rong, cũng là nguồn nước điều hoà độ ẩm cho cả vùng đất cát.',
      en: 'A brackish lagoon wrapping the northern edge of the village. This is where the algae is gathered, and what keeps moisture in the sand across the whole area.',
    },
    body: [
      {
        vi: 'Rong sông nổi thành từng vạt xanh sát bờ. Sáng sớm, người làng xuống đầm vớt rong bằng rổ tre, chất lên xe rồi đẩy về rải luống — một vòng tuần hoàn khép kín giữa đầm và ruộng rau, không cần mua gì từ bên ngoài.',
        en: 'The algae floats in green mats near the bank. At first light villagers wade in with bamboo baskets, load the catch onto carts and push it back to spread on the beds — a closed loop between lagoon and field that needs nothing bought from outside.',
      },
      {
        vi: 'Đế Võng và đầm Trà Quế cùng ôm lấy làng, nên dải đất này gần như là một cù lao. Đó vừa là cái may — nước ngọt quanh năm, rong vớt không hết — vừa là cái lo mỗi mùa nước lớn.',
        en: 'The Đế Võng and the lagoon together enclose the village, leaving it very nearly an island. That is the luck of the place — fresh water all year, more algae than can be used — and also its worry, every flood season.',
      },
      {
        vi: 'Chiều xuống, mặt đầm phẳng lặng hắt lại cả vệt nắng cuối ngày. Đây là chỗ nhiều người dừng lại lâu nhất trước khi rời làng.',
        en: 'Late in the day the water goes flat and throws the last of the light straight back. This is where most people stand longest before leaving.',
      },
    ],
    facts: [
      { label: { vi: 'Loại nước', en: 'Water' }, value: { vi: 'Nước lợ', en: 'Brackish' } },
      { label: { vi: 'Thu hoạch', en: 'Harvest' }, value: { vi: 'Rong bón ruộng', en: 'Algae for the beds' } },
      { label: { vi: 'Bao quanh làng', en: 'Encircled by' }, value: { vi: 'Sông Đế Võng', en: 'The Đế Võng river' } },
      { label: { vi: 'Thời điểm đẹp', en: 'Best time' }, value: { vi: 'Chiều tà', en: 'Late afternoon' } },
    ],
    accent: '#56a3a0',
    camera: [2.5, 6.8, -14],
    target: [0, 0.3, -34],
  },
]
