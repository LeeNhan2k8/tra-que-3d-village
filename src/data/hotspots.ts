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
    id: 'gieng-co',
    short: 'Giếng cổ',
    eyebrow: 'Điểm 3 · Gánh nước tưới rau',
    title: 'Giếng nước cổ',
    lead: 'Giếng khơi thành đá, mạch nước ngọt nằm ngay sát sông. Cả làng tưới rau bằng tay, không máy bơm, không hệ thống phun.',
    body: [
      'Nước được múc lên, rót vào đôi thùng tre, gánh qua đòn gánh rồi tưới đều từng luống. Một người có thể gánh vài chục gánh trong một buổi sáng, chân đặt gọn vào rãnh đất hẹp giữa hai luống để không đạp lên phần đất đã đánh tơi.',
      'Động tác quan trọng nhất là “tưới xoè”: nghiêng gáo cho nước rơi thành mưa nhỏ, trải đều mặt luống mà không làm rạp lá non. Nhìn dễ, nhưng phải tập.',
      'Khách tham quan thường được mượn áo nông dân và nón lá để thử đánh luống, bón rong và gánh nước — trải nghiệm “một ngày làm nông dân Trà Quế” đã thành sản phẩm du lịch chính của làng.',
    ],
    facts: [
      { label: 'Dụng cụ', value: 'Đôi thùng tre' },
      { label: 'Nguồn nước', value: 'Giếng khơi' },
      { label: 'Nhịp tưới', value: 'Sáng sớm & chiều mát' },
      { label: 'Trải nghiệm', value: 'Khách cùng làm' },
    ],
    accent: '#8aa9b8',
    camera: [-21, 4.8, 16],
    target: [-28.5, 1.3, 8],
  },
  {
    id: 'nha-co',
    short: 'Nhà cổ',
    eyebrow: 'Điểm 4 · Kiến trúc và vị giác',
    title: 'Nhà cổ mái ngói âm dương',
    lead: 'Tường vôi vàng đặc trưng Hội An, mái lợp ngói âm dương: viên ngửa xen viên úp, tạo thành những rãnh sóng chạy dọc mái.',
    body: [
      'Cách lợp ấy không chỉ để đẹp. Viên ngửa (âm) dẫn nước mưa, viên úp (dương) che khe nối; giữa hai lớp còn lại một lớp khí mỏng giúp nhà mát giữa mùa hè Quảng Nam và ấm hơn khi mưa dầm.',
      'Bếp của những căn nhà như thế này giữ món Tam Hữu — “ba người bạn”: một con tôm đất, một miếng thịt heo ba chỉ và một nhúm rau Trà Quế, cuốn lại rồi buộc bằng một cọng hành lá đã trụng mềm. Ba vị khác nhau buộc chung một mối, ăn kèm nước chấm.',
      'Rau của làng cũng là phần không thể thiếu của cao lầu, mì Quảng và bánh xèo Hội An. Nhiều quán trong phố cổ lấy rau từ đây mỗi sáng.',
    ],
    facts: [
      { label: 'Mái', value: 'Ngói âm dương' },
      { label: 'Tường', value: 'Vôi vàng Hội An' },
      { label: 'Món làng', value: 'Tam Hữu' },
      { label: 'Rau đi kèm', value: 'Cao lầu, mì Quảng' },
    ],
    accent: '#e0a33c',
    camera: [19.5, 7.6, 28],
    target: [30, 3.2, 16],
  },
  {
    id: 'dam-tra-que',
    short: 'Đầm & lễ hội',
    eyebrow: 'Điểm 5 · Nguồn nước và lễ hội',
    title: 'Đầm Trà Quế & Lễ hội Cầu Bông',
    lead: 'Đầm nước lợ ôm lấy mặt bắc của làng. Đây là nơi vớt rong, cũng là nguồn nước điều hoà độ ẩm cho cả vùng đất cát.',
    body: [
      'Rong sông nổi thành từng vạt xanh sát bờ. Sáng sớm, người làng xuống đầm vớt rong bằng rổ tre, chất lên xe rồi đẩy về rải luống — một vòng tuần hoàn khép kín giữa đầm và ruộng rau, không cần mua gì từ bên ngoài.',
      'Mùng 7 tháng Giêng âm lịch, làng mở Lễ hội Cầu Bông. Dân làng dâng hương ở miếu Thành hoàng, cầu cho rau trái tốt tươi — “bông” ở đây là hoa, là mùa, là cái tốt lành của một năm canh tác.',
      'Sau phần lễ là hội: thi gánh nước, thi đánh luống trồng rau, rồi mâm cỗ dọn ngay bên ruộng với rau vừa hái tại luống.',
    ],
    facts: [
      { label: 'Loại nước', value: 'Nước lợ' },
      { label: 'Thu hoạch', value: 'Rong bón ruộng' },
      { label: 'Lễ hội', value: 'Cầu Bông' },
      { label: 'Thời gian', value: 'Mùng 7 tháng Giêng' },
    ],
    accent: '#56a3a0',
    camera: [2.5, 6.8, -14],
    target: [0, 0.3, -34],
  },
]
