export interface HotspotFact {
  label: string
  value: string
}

export interface Hotspot {
  id: string
  /** Nhãn ngắn hiện trên thanh điều hướng. */
  short: string
  eyebrow: string
  title: string
  lead: string
  body: string[]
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
    short: 'Cổng làng',
    eyebrow: 'Điểm 1 · Cửa ngõ vào làng',
    title: 'Cổng làng Trà Quế',
    lead: 'Cách phố cổ Hội An chừng 2–3 km về phía tây bắc, làng rau Trà Quế nằm gọn giữa sông Đế Võng và đầm Trà Quế, trên dải đất cát pha hiếm có của xứ Quảng.',
    body: [
      'Tên làng gắn với hương thơm của rau: lá nhỏ, mùi đậm như quế. Người xưa gọi vùng này là Nhự Quế, về sau đọc thành Trà Quế và thành tên chính thức.',
      'Nghề trồng rau ở đây được giữ gần như nguyên vẹn qua nhiều đời: vẫn luống đất đánh bằng tay, vẫn gánh nước tưới, vẫn bón rong vớt từ sông. Năm 2022, “Nghề trồng rau Trà Quế” được đưa vào Danh mục Di sản văn hoá phi vật thể quốc gia.',
      'Tháng 11/2024, Trà Quế được UN Tourism vinh danh trong mạng lưới “Làng Du lịch tốt nhất thế giới” — ghi nhận cho một làng nghề vừa sản xuất vừa làm du lịch mà không đánh mất nếp cũ.',
    ],
    facts: [
      { label: 'Tuổi nghề', value: 'Hơn 300 năm' },
      { label: 'Diện tích', value: '≈ 40 ha' },
      { label: 'Hộ canh tác', value: '200+ hộ' },
      { label: 'Giống rau', value: '20+ loại' },
    ],
    accent: '#8fbf6a',
    camera: [0, 4.6, 50],
    target: [0, 2.4, 35],
  },
  {
    id: 'luong-rau',
    short: 'Luống rau',
    eyebrow: 'Điểm 2 · Bí quyết bón rong',
    title: 'Luống rau thẳng tắp & rong sông Đế Võng',
    lead: 'Luống đánh cao, mặt phẳng, chạy dài song song. Giữa hai luống chỉ chừa một rãnh đất chừng 30 phân — vừa đặt bàn chân khi tưới và hái, không phải lối đi.',
    body: [
      'Lối đi thật của làng là những dải bê tông hẹp chạy giữa các vạt ruộng. Khách tham quan chỉ được đi trên những dải ấy: bước xuống luống là giẫm lên nguồn sống của cả nhà.',
      'Người Trà Quế không dùng phân hoá học. Họ vớt rong từ sông Đế Võng và đầm Trà Quế, để ráo bớt nước rồi rải đều lên mặt luống. Rong phân huỷ chậm, vừa giữ ẩm cho nền cát vừa nhả dinh dưỡng đều đặn suốt vụ.',
      'Luống mới gieo được phủ tàu dừa nước để che sương che mưa cho cây con; luống rau non thì căng lưới đen trên những vòm tre uốn cắm hai mép. Ngày trước, người làng đan nan tre thành tấm dài đúng bằng luống để làm việc đó.',
      'Bốn giống bạn gặp trên các luống ở đây: húng quế lá xanh bóng, tía tô mặt lá tím thẫm, rau răm lá nhọn viền nâu, và diếp cá lá hình tim mép hơi đỏ.',
    ],
    facts: [
      { label: 'Phân bón', value: '100% rong sông' },
      { label: 'Rãnh giữa luống', value: '≈ 30 phân' },
      { label: 'Lối đi', value: 'Bê tông hẹp' },
      { label: 'Vòng vụ', value: '20–30 ngày' },
    ],
    accent: '#6fa84a',
    camera: [-5.5, 7.8, 28],
    target: [-12.5, 0.9, 14],
  },
  {
    id: 'gieng-cham',
    short: 'Giếng đá Chăm',
    eyebrow: 'Điểm 3 · Di tích thế kỷ XV',
    title: 'Giếng đá Trà Quế',
    lead: 'Giếng xây đá, dáng rất riêng: thân trên hình vuông, phần dưới hình tròn. Các nhà nghiên cứu cho rằng giếng do người Chămpa dựng, khoảng thế kỷ XV.',
    body: [
      'Người Đại Việt đến sau không phá đi mà tiếp tục dùng và giữ gìn. Mạch nước ngọt nằm ngay sát sông, nên giếng không bao giờ cạn — đó là lý do cả một làng rau sống được trên nền cát.',
      'Cả làng tưới rau bằng tay, không máy bơm. Nước múc lên, rót vào đôi thùng tre, gánh qua đòn gánh rồi tưới đều từng luống. Một người có thể gánh vài chục gánh trong một buổi sáng.',
      'Động tác quan trọng nhất là “tưới xoè”: nghiêng gáo cho nước rơi thành mưa nhỏ, trải đều mặt luống mà không làm rạp lá non. Nhìn dễ, nhưng phải tập.',
    ],
    facts: [
      { label: 'Niên đại', value: 'Khoảng TK XV' },
      { label: 'Người dựng', value: 'Chămpa' },
      { label: 'Dáng giếng', value: 'Trên vuông, dưới tròn' },
      { label: 'Dụng cụ tưới', value: 'Đôi thùng tre' },
    ],
    accent: '#8aa9b8',
    camera: [-18.5, 6.2, 15.5],
    target: [-27.5, 0.9, 6],
  },
  {
    id: 'lang-nguyen-dien',
    short: 'Lăng Nguyễn Điển',
    eyebrow: 'Điểm 4 · Di tích cấp tỉnh',
    title: 'Lăng Thượng thư Nguyễn Điển',
    lead: 'Cách giếng đá vài chục mét là khu mộ Thượng thư Bộ binh Nguyễn Điển, người con của làng. Di tích được xếp hạng cấp tỉnh năm 2008.',
    body: [
      'Khuôn viên rộng 14,3 × 12,35 m, mặt tiền quay hướng Tây Nam, nền lát gạch thẻ. Quanh mộ là hàng rào chấn song, lối vào dựng hai trụ biểu.',
      'Nấm mộ bằng sa thạch xám, khối chữ nhật 258 × 115 × 91 phân. Sau mộ là tấm bình phong chắn hướng gió — lối bố trí quen thuộc của mộ quan triều Nguyễn ở xứ Quảng.',
      'Ngôi mộ nằm ngay giữa ruộng rau, không tách khỏi làng. Người Trà Quế vẫn gánh nước đi qua mỗi sáng, như đã đi qua suốt hơn một thế kỷ.',
    ],
    facts: [
      { label: 'Xếp hạng', value: 'Cấp tỉnh, 2008' },
      { label: 'Khuôn viên', value: '14,3 × 12,35 m' },
      { label: 'Nấm mộ', value: 'Sa thạch xám' },
      { label: 'Hướng', value: 'Tây Nam' },
    ],
    accent: '#a9a394',
    camera: [-12.5, 12.5, 1],
    target: [-27, 1, -13],
  },
  {
    id: 'mieu-ngu-hanh',
    short: 'Miếu Ngũ Hành',
    eyebrow: 'Điểm 5 · Tín ngưỡng thờ Nữ thần',
    title: 'Miếu Ngũ Hành Tiên Nương',
    lead: 'Trà Quế giữ tục thờ Nữ thần đậm hơn nhiều làng khác. Rải trong làng là cả một cụm miếu nhỏ: Thổ Thần, Thần Nông, Ngũ Hành Tiên Nương, Bà Yàng.',
    body: [
      'Miếu dựng nhỏ, mái ngói hai dốc, hốc thờ quay ra ruộng. Trước miếu đặt lư hương đá. Không bia, không hoành phi — những gì người ta biết về các vị thần ở đây chủ yếu truyền miệng qua các đời.',
      'Ngũ Hành Tiên Nương là năm vị nữ thần ứng với kim, mộc, thuỷ, hoả, thổ. Với một làng sống bằng đất và nước, việc thờ các bà không phải chuyện hình thức.',
      'Mùng 7 tháng Giêng âm lịch, làng mở Lễ hội Cầu Bông, dâng hương cầu cho rau trái tốt tươi — “bông” ở đây là hoa, là mùa, là cái tốt lành của một năm canh tác.',
    ],
    facts: [
      { label: 'Thờ', value: 'Ngũ Hành Tiên Nương' },
      { label: 'Cụm miếu', value: 'Thổ Thần, Thần Nông, Bà Yàng' },
      { label: 'Bao quanh làng', value: 'Sông Đế Võng' },
      { label: 'Thời điểm đẹp', value: 'Chiều tà' },
    ],
    accent: '#c89a74',
    camera: [16.5, 4.6, -9],
    target: [26.5, 1.5, -9],
  },
  {
    id: 'trai-nghiem',
    short: 'Ngâm chân & nấu ăn',
    eyebrow: 'Điểm 6 · Một ngày làm nông dân',
    title: 'Nhà trải nghiệm của làng',
    lead: 'Khách mượn áo nông dân và nón lá, ra ruộng cuốc đất, bón rong, gánh nước. Xong việc thì về đây ngâm chân nước lá và học nấu ăn.',
    body: [
      'Nước ngâm chân nấu từ chính lá và thảo mộc trồng ngoài luống. Sau một buổi lội ruộng cát, đó là thứ khách nhớ lâu hơn cả tấm ảnh.',
      'Lớp nấu ăn dạy những món gắn với rau của làng: bánh xèo, mì Quảng, cao lầu, và Tam Hữu — “ba người bạn”: một con tôm đất, một miếng thịt heo ba chỉ, một nhúm rau Trà Quế, cuốn lại rồi buộc bằng cọng hành lá trụng mềm.',
      'Khoảng hai trăm hộ trong làng cùng tham gia làm du lịch cộng đồng, nên phần lớn dịch vụ là do chính các gia đình ở đây đứng ra lo.',
    ],
    facts: [
      { label: 'Trải nghiệm', value: 'Một ngày làm nông dân' },
      { label: 'Ngâm chân', value: 'Nước lá tại vườn' },
      { label: 'Lớp nấu ăn', value: 'Cao lầu, mì Quảng' },
      { label: 'Món làng', value: 'Tam Hữu' },
    ],
    accent: '#d8a04a',
    camera: [13.5, 3.9, 27],
    target: [26.5, 1.2, 27],
  },
  {
    id: 'nha-co',
    short: 'Nhà cổ',
    eyebrow: 'Điểm 7 · Kiến trúc Hội An',
    title: 'Nhà cổ mái ngói âm dương',
    lead: 'Tường vôi vàng đặc trưng Hội An, mái lợp ngói âm dương: viên ngửa xen viên úp, tạo thành những rãnh sóng chạy dọc mái.',
    body: [
      'Cách lợp ấy không chỉ để đẹp. Viên ngửa (âm) dẫn nước mưa, viên úp (dương) che khe nối; giữa hai lớp còn lại một lớp khí mỏng giúp nhà mát giữa mùa hè Quảng Nam và ấm hơn khi mưa dầm.',
      'Nhiều căn trong làng nay vừa là nhà ở vừa là homestay. Khách ngủ lại một đêm, sáng sớm theo chủ nhà ra ruộng khi trời còn chưa tỏ — giờ người Trà Quế thật sự bắt đầu một ngày.',
      'Rau của làng là phần không thể thiếu của cao lầu, mì Quảng và bánh xèo Hội An. Nhiều quán trong phố cổ lấy rau từ đây mỗi sáng.',
    ],
    facts: [
      { label: 'Mái', value: 'Ngói âm dương' },
      { label: 'Tường', value: 'Vôi vàng Hội An' },
      { label: 'Công năng', value: 'Nhà ở & homestay' },
      { label: 'Rau đi kèm', value: 'Cao lầu, mì Quảng' },
    ],
    accent: '#e0a33c',
    camera: [19.5, 7.6, 28],
    target: [30, 3.2, 16],
  },
  {
    id: 'dam-tra-que',
    short: 'Đầm Trà Quế',
    eyebrow: 'Điểm 8 · Nguồn nước của làng',
    title: 'Đầm Trà Quế',
    lead: 'Đầm nước lợ ôm lấy mặt bắc của làng. Đây là nơi vớt rong, cũng là nguồn nước điều hoà độ ẩm cho cả vùng đất cát.',
    body: [
      'Rong sông nổi thành từng vạt xanh sát bờ. Sáng sớm, người làng xuống đầm vớt rong bằng rổ tre, chất lên xe rồi đẩy về rải luống — một vòng tuần hoàn khép kín giữa đầm và ruộng rau, không cần mua gì từ bên ngoài.',
      'Đế Võng và đầm Trà Quế cùng ôm lấy làng, nên dải đất này gần như là một cù lao. Đó vừa là cái may — nước ngọt quanh năm, rong vớt không hết — vừa là cái lo mỗi mùa nước lớn.',
      'Chiều xuống, mặt đầm phẳng lặng hắt lại cả vệt nắng cuối ngày. Đây là chỗ nhiều người dừng lại lâu nhất trước khi rời làng.',
    ],
    facts: [
      { label: 'Loại nước', value: 'Nước lợ' },
      { label: 'Thu hoạch', value: 'Rong bón ruộng' },
      { label: 'Bao quanh làng', value: 'Sông Đế Võng' },
      { label: 'Thời điểm đẹp', value: 'Chiều tà' },
    ],
    accent: '#56a3a0',
    camera: [2.5, 6.8, -14],
    target: [0, 0.3, -34],
  },
]
