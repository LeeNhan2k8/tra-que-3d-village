# Làng Rau Trà Quế — Tour ảo 3D

Trang web dựng lại **làng rau Trà Quế** (Hội An, Quảng Nam) thành một mô hình 3D chạy
thẳng trong trình duyệt, đi lại được bằng cả chuột lẫn ngón tay.

Toàn bộ hình khối, vật liệu và tiếng nền đều được **sinh ra bằng code ngay lúc chạy**.
Dự án không tải một tệp `.glb`, `.gltf`, `.hdr`, `.jpg` hay `.mp3` nào từ bên ngoài,
nên không có request nào có thể 404 và trang mở gần như tức thì.

---

## Có gì trong làng

Tám điểm tham quan, dựng theo các địa điểm có thật trong làng:

| Điểm | Nội dung |
|---|---|
| **Cổng làng Trà Quế** | Vị trí làng, hơn 300 năm tuổi nghề, di sản văn hoá phi vật thể quốc gia (2022), danh hiệu UN Tourism (2024) |
| **Luống rau & rong sông Đế Võng** | Rãnh 30 phân giữa hai luống, lối bê tông, cách bón rong hữu cơ, tấm che tàu dừa nước và lưới đen |
| **Giếng đá Trà Quế** | Giếng Chăm khoảng thế kỷ XV — thân trên vuông, phần dưới tròn; tập quán gánh nước tưới rau |
| **Lăng Thượng thư Nguyễn Điển** | Di tích cấp tỉnh (2008): khuôn viên 14,3 × 12,35 m, nấm mộ sa thạch xám, hai trụ biểu, hàng rào chấn song |
| **Miếu Ngũ Hành Tiên Nương** | Tục thờ Nữ thần ở Trà Quế và Lễ hội Cầu Bông mùng 7 tháng Giêng |
| **Nhà trải nghiệm** | “Một ngày làm nông dân”, ngâm chân nước lá, lớp nấu cao lầu / mì Quảng / Tam Hữu |
| **Nhà cổ mái ngói âm dương** | Lối lợp ngói úp – ngửa, tường vôi vàng Hội An, nay nhiều căn làm homestay |
| **Đầm Trà Quế** | Nguồn nước và nơi vớt rong bón ruộng |

Trên các luống có bốn giống rau chính, mỗi giống một dáng lá và màu riêng:
**húng quế**, **tía tô**, **rau răm** và **diếp cá**.

## Ngôn ngữ

Trang có hai thứ tiếng: **tiếng Việt** và **tiếng Anh**. Nút `VI / EN` nằm ở thanh
trên cùng. Lần đầu mở, trang tự chọn theo ngôn ngữ trình duyệt; sau đó nhớ lựa chọn
của bạn trong `localStorage` và đặt lại `<html lang>` cho đúng.

Tên riêng giữ nguyên tiếng Việt ở cả hai bản — Trà Quế, Đế Võng, Cầu Bông, Tam Hữu,
húng quế, tía tô, rau răm, diếp cá. Dịch chúng ra thì mất đúng cái thứ người ta tới
đây để tìm. Tấm biển gỗ ở cổng làng trong mô hình cũng vẫn là chữ Việt, vì ngoài đời
nó là như vậy.

## Cách điều khiển

**Máy tính**

| Phím / thao tác | Tác dụng |
|---|---|
| `W` `A` `S` `D` hoặc phím mũi tên | Đi lại trong làng |
| Giữ `Shift` | Đi nhanh hơn |
| Kéo chuột | Quay hướng nhìn |
| Lăn chuột | Tiến gần / lùi xa (chế độ tham quan) |
| Bấm vào luống rau | Gánh nước tới tưới |
| `1` … `5` | Nhảy tới từng điểm tham quan |
| `Tab` | Đổi giữa tham quan theo điểm và tự do khám phá |
| `L` | Đổi sáng sớm ⇄ hoàng hôn |
| `M` | Bật / tắt tiếng nền |
| `F` | Bật / tắt bảng hiệu năng |
| `H` | Mở hướng dẫn |

**Điện thoại / máy tính bảng**

- Cần lái ảo ở góc dưới bên trái để đi lại
- Quét một ngón để quay hướng nhìn
- Chụm hai ngón để tiến gần hoặc lùi xa
- Chạm vào luống rau để tưới

---

## Kỹ thuật

**Công nghệ:** Vite · React 19 · TypeScript · Tailwind CSS 4 · Three.js (`@react-three/fiber`, `@react-three/drei`)

**Những điểm đáng nói về hiệu năng**

- **Gộp lệnh vẽ.** Mọi thứ lặp lại đều dùng `THREE.InstancedMesh`: hàng nghìn bụi rau,
  cỏ dại, tấm che luống, cọc rào tre, cây cau, bụi tre, ngói âm dương. Hình học tĩnh của cổng làng,
  giếng, nhà cổ và rổ rong được gộp sẵn theo vật liệu (`src/scene/merge.ts`), nên cả bốn
  công trình chỉ còn một nhúm lệnh vẽ thay vì gần một trăm.
  Kết quả: **khoảng 35–50 lệnh vẽ** cho toàn cảnh.
- **Gió thổi trên GPU.** Chuyển động của rau, cỏ lác và lá tre tính hoàn toàn trong vertex
  shader, tiêm vào `MeshStandardMaterial` qua `onBeforeCompile` (`src/shaders/windSway.ts`).
  CPU chỉ cập nhật đúng một uniform `uTime` mỗi frame.
- **Tia nước cũng trên GPU.** 900 giọt nước với quỹ đạo ném xiên tính trong shader; mỗi lượt
  tưới chỉ đổi ba uniform (`src/shaders/spray.ts`).
- **Lá ướt.** Sau khi tưới, lá quanh điểm vừa tưới giảm độ nhám và sẫm lại rồi khô dần
  trong 7 giây — xử lý trong fragment shader, không đụng tới CPU.
- **Texture sinh tạo.** Đất cát pha, bê tông, tường vôi, ngói, tre, đá, lưới che, tàu dừa nước, rong và cả bốn
  kiểu lá đều vẽ bằng Canvas 2D lúc khởi động (`src/textures/`).
- **Tiếng nền tổng hợp.** Gió, lá xào xạc và nước vỗ bờ dựng từ nhiễu hồng qua chuỗi bộ lọc
  Web Audio, điều biến bằng LFO (`src/audio/ambience.ts`).
- Giới hạn pixel ratio ở `[1, 2]`, bật frustum culling, tự hạ mức chi tiết trên máy yếu,
  và giải phóng geometry / material / texture khi rời scene.

### Cấu trúc thư mục

```
src/
├── audio/        tiếng nền tổng hợp bằng Web Audio
├── components/   lớp giao diện tiếng Việt (HUD, thẻ thuyết minh, cần lái, hướng dẫn)
├── controls/     rig camera hai chế độ và xử lý bàn phím / cảm ứng
├── data/         nội dung văn hoá của 5 điểm tham quan
├── scene/        dựng cảnh: địa hình, luống rau, công trình, đầm, khí quyển
├── shaders/      gió, mặt nước, tia nước
└── textures/     bộ sinh texture bằng Canvas 2D
```

---

## Chạy thử tại máy

```bash
npm install
```

```bash
npm run dev
```

Mở địa chỉ mà Vite in ra (mặc định `http://localhost:5173`).

Dựng bản production và xem thử:

```bash
npm run build
```

```bash
npm run preview
```

---

## Triển khai lên GitHub Pages

Repo đã có sẵn workflow `.github/workflows/deploy.yml`: mỗi lần đẩy lên nhánh `main`,
GitHub Actions sẽ tự dựng và đưa thư mục `dist/` lên Pages.

Chỉ cần bật một lần trong repo:

**Settings → Pages → Build and deployment → Source: GitHub Actions**

Sau đó đẩy mã lên là xong — địa chỉ trang sẽ hiện trong tab **Actions** ở bước *Triển khai*.

> `vite.config.ts` đặt `base: './'` nên mọi đường dẫn tài nguyên đều là tương đối.
> Nhờ vậy trang chạy đúng cả ở `localhost` lẫn dưới đường dẫn con
> `https://<tên-tài-khoản>.github.io/<tên-repo>/`.

---

## Dựng theo tư liệu nào

Mô hình bám theo mô tả trong tài liệu của Trung tâm Quản lý Bảo tồn Di sản Hội An
về tri thức dân gian trồng rau ở Trà Quế, cùng các bài mô tả thực địa. Mấy điểm
cụ thể đã nắn lại cho đúng thực tế thay vì dựng theo cảm tính:

| Chi tiết | Theo tư liệu |
|---|---|
| Khe giữa hai luống | **≈ 30 phân**, là rãnh đất để đặt chân, không phải lối đi |
| Lối đi trong làng | Dải **bê tông** hẹp giữa các vạt ruộng — không phải gạch nung |
| Che luống | **Tàu dừa nước** phủ luống mới gieo, **lưới đen** trên vòm tre cho rau non; xưa dùng nan tre đan thành tấm dài bằng luống |
| Giàn tre | Vài giàn lợp lá nhô lên trong ruộng, cho bí bầu leo và tránh nắng |
| Mùa nắng | Luống được đánh thấp hơn bờ rãnh để giữ ẩm |
| Giếng đá | Giếng Chăm, thân trên vuông – phần dưới tròn, khoảng thế kỷ XV |
| Lăng Nguyễn Điển | Khuôn viên 14,3 × 12,35 m, nấm mộ sa thạch 258 × 115 × 91 cm, hướng Tây Nam |
| Cụm miếu | Thổ Thần, Thần Nông, Ngũ Hành Tiên Nương, Bà Yàng |

## Ghi chú về nội dung

Phần thuyết minh dựa trên những thông tin đã được ghi nhận rộng rãi về làng rau Trà Quế:
vị trí ở xã Cẩm Hà (Hội An, Quảng Nam), khoảng 40 ha đất canh tác với hơn 200 hộ, tập quán
bón rong vớt từ sông Đế Võng và đầm Trà Quế, Lễ hội Cầu Bông mùng 7 tháng Giêng âm lịch,
việc nghề trồng rau được ghi vào Danh mục Di sản văn hoá phi vật thể quốc gia năm 2022 và
danh hiệu “Làng Du lịch tốt nhất thế giới” của UN Tourism năm 2024.

Mô hình 3D là một bản dựng gợi ý về không gian làng, không phải bản đo đạc chính xác.
