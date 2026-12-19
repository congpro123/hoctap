const handbookData = {
  "math": {
    "id": "math",
    "name": "Toán 10",
    "icon": "📐",
    "color": "#4f46e5",
    "bg": "#eeeaff",
    "sections": [
      {
        "title": "Chương I: Mệnh đề & Tập hợp (Toán 10)",
        "badge": "Trọng tâm Đề 01 – Đề 10",
        "items": [
          {
            "name": "1. Mệnh đề toán học, Mệnh đề kéo theo & Mệnh đề đảo",
            "freq": "100% đề thi (Câu 1 Phần I hoặc Tự luận)",
            "forms": "Phần I (Trắc nghiệm), Phần IV (Tự luận)",
            "formula": "• Mệnh đề kéo theo: $P \\implies Q$ (\"Nếu $P$ thì $Q$\")<br>&nbsp;&nbsp;+ $P$ là giả thiết (điều kiện đủ) &nbsp;|&nbsp; $Q$ là kết luận (điều kiện cần)<br>&nbsp;&nbsp;+ $P \\implies Q$ chỉ SAI khi $P$ đúng mà $Q$ sai<br>• Mệnh đề đảo: $Q \\implies P$ (\"Nếu $Q$ thì $P$\")<br>• Mệnh đề tương đương: $P \\iff Q$ (\"$P$ khi và chỉ khi $Q$\", đúng khi cả $P$ và $Q$ cùng đúng hoặc cùng sai)",
            "desc": "Mệnh đề toán học là một câu khẳng định có tính đúng hoặc sai dứt khoát. Câu hỏi, câu cảm thán, câu cầu khiến/ra lệnh KHÔNG phải là mệnh đề.",
            "example": "• Đề bài: Cho \"Nếu hai tam giác bằng nhau thì diện tích hai tam giác đó bằng nhau\" ($P \\implies Q$).<br>&rArr; Mệnh đề đảo là: \"Nếu hai tam giác có diện tích bằng nhau thì hai tam giác đó bằng nhau\" ($Q \\implies P$).",
            "traps": "Mệnh đề đảo của một mệnh đề đúng KHÔNG nhất thiết phải đúng (ví dụ hai tam giác có diện tích bằng nhau thì chưa chắc đã bằng nhau)."
          },
          {
            "name": "2. Mệnh đề phủ định & Lượng từ Với mọi (∀), Tồn tại (∃)",
            "freq": "Xuất hiện ở tất cả 10 đề",
            "forms": "Phần I (Trắc nghiệm), Phần IV (Tự luận)",
            "formula": "★ QUY TẮC LẬP MỆNH ĐỀ PHỦ ĐỊNH:<br>• Phủ định của $(\\forall x \\in X, P(x))$ là: $$\\exists x \\in X, \\overline{P}(x)$$<br>• Phủ định của $(\\exists x \\in X, P(x))$ là: $$\\forall x \\in X, \\overline{P}(x)$$<br>• Đổi dấu quan hệ: $<$ thành $\\ge$ &nbsp;|&nbsp; $>$ thành $\\le$ &nbsp;|&nbsp; $=$ thành $\\ne$ &nbsp;|&nbsp; $\\le$ thành $>$ &nbsp;|&nbsp; $\\ge$ thành $<$",
            "desc": "Để phủ định một mệnh đề chứa lượng từ, ta vừa đổi lượng từ ($\\forall \\leftrightarrow \\exists$) vừa phủ định vị ngữ $P(x)$.",
            "example": "• Phủ định của \"$\\exists x \\in \\mathbb{R}, 2x - 1 < 0$\" là: \"$\\forall x \\in \\mathbb{R}, 2x - 1 \\ge 0$\".<br>• Mệnh đề $P$: \"$\\exists x \\in \\mathbb{R}, x^2 - 3x + 2 = 0$\" là mệnh đề ĐÚNG (vì có nghiệm $x=1, x=2$). Phủ định $\\overline{P}$ là: \"$\\forall x \\in \\mathbb{R}, x^2 - 3x + 2 \\ne 0$\".",
            "traps": "Rất nhiều học sinh quên dấu bằng khi phủ định: Phủ định của \"<\" là \"\\ge\" (phải có dấu bằng), không phải là \">\". Ngược lại, phủ định của \"\\le\" là \">\". Phủ định của dấu \"=\" là \"\\ne\"."
          },
          {
            "name": "3. Tập hợp, Các phép toán A ∩ B, A ∪ B, A \\ B & Số phần tử",
            "freq": "100% đề thi (Trắc nghiệm, Điền số, Tự luận)",
            "forms": "Phần I, Phần II, Phần III, Phần IV",
            "formula": "• Giao: $A \\cap B = \\{x \\mid x \\in A \\land x \\in B\\}$ (Lấy phần tử CHUNG)<br>• Hợp: $A \\cup B = \\{x \\mid x \\in A \\lor x \\in B\\}$ (Gộp TẤT CẢ phần tử, không lặp lại)<br>• Hiệu: $A \\setminus B = \\{x \\mid x \\in A \\land x \\notin B\\}$ (Thuộc $A$ nhưng BỎ phần thuộc $B$)<br>• Phần bù trong $\\mathbb{R}$: $C_\\mathbb{R} B = \\mathbb{R} \\setminus B$<br><br>★ CÔNG THỨC ĐẾM SỐ PHẦN TỬ: $$n(A \\cup B) = n(A) + n(B) - n(A \\cap B)$$<br>• Số tập con của tập có $n$ phần tử là: $2^n$ (tập rỗng $\\emptyset$ là tập con của mọi tập hợp)",
            "desc": "Bài toán thực tế học sinh tham gia các câu lạc bộ (CLB bóng đá, bóng rổ...) luôn dùng công thức cộng số phần tử để tìm số học sinh tham gia ít nhất 1 CLB hoặc không tham gia CLB nào.",
            "example": "• Cho $A = \\{x \\in \\mathbb{Z} \\mid -4 < x < 4\\} = \\{-3; -2; -1; 0; 1; 2; 3\\}$ (7 phần tử) và $B = \\{-2; 0; 2; 4; 6\\}$.<br>&rArr; $A \\cup B = \\{-3; -2; -1; 0; 1; 2; 3; 4; 6\\} \\implies n(A \\cup B) = 9$.<br>• Lớp 45 học sinh: 18 bóng đá, 15 bóng rổ, 10 cả hai &rArr; Không tham gia môn nào: $45 - (18 + 15 - 10) = 22$.",
            "traps": "Phân biệt tập số tự nhiên $\\mathbb{N} = \\{0, 1, 2, \\dots\\}$ với tập số nguyên $\\mathbb{Z}$. Nếu phương trình có nghiệm âm $x = -6$ thì $-6 \\notin \\mathbb{N}$, không được đưa vào tập hợp con của $\\mathbb{N}$!"
          },
          {
            "name": "4. Các tập con của số thực ℝ & Trục số",
            "freq": "100% đề thi (Khoảng, Đoạn, Nửa khoảng)",
            "forms": "Phần I (Trắc nghiệm), Phần II (Đúng/Sai)",
            "formula": "• Khoảng: $(a; b) = \\{x \\in \\mathbb{R} \\mid a < x < b\\} \\qquad (-\\infty; a) \\qquad (b; +\\infty)$<br>• Đoạn: $[a; b] = \\{x \\in \\mathbb{R} \\mid a \\le x \\le b\\}$ (Lấy cả 2 đầu mút $a$ và $b$)<br>• Nửa khoảng: $[a; b) = \\{x \\in \\mathbb{R} \\mid a \\le x < b\\} \\qquad (a; b] = \\{x \\in \\mathbb{R} \\mid a < x \\le b\\}$<br>&nbsp;&nbsp;$$[a; +\\infty) = \\{x \\in \\mathbb{R} \\mid x \\ge a\\} \\qquad (-\\infty; a] = \\{x \\in \\mathbb{R} \\mid x \\le a\\}$$",
            "desc": "Biểu diễn trên trục số: Gạch bỏ phần không thuộc tập hợp, rồi lấy giao (phần trắng chung) hoặc hợp (tất cả phần trắng nối liền nhau).",
            "example": "• Cho $A = [-2; 4)$ và $B = (0; +\\infty) \\implies A \\cap B = (0; 4)$.<br>• Cho $A = (-5; 4]$ và $B = (1; +\\infty) \\implies A \\cup B = (-5; +\\infty)$.",
            "traps": "Ngoặc tròn \"(\" nghĩa là KHÔNG lấy đầu mút ($<$ hoặc $>$). Ngoặc vuông \"[\" nghĩa là CÓ lấy đầu mút ($\\le$ hoặc $\\ge$). Viết tập hợp $\\{x \\in \\mathbb{R} \\mid -3 < x \\le 10\\}$ tương ứng với $(-3; 10]$."
          }
        ]
      },
      {
        "title": "Chương II: Bất phương trình & Hệ BPT bậc nhất hai ẩn",
        "badge": "Trọng tâm Đề 01 – Đề 10",
        "items": [
          {
            "name": "1. Bất phương trình bậc nhất hai ẩn & Điểm thuộc miền nghiệm",
            "freq": "Xuất hiện 10/10 đề thi",
            "forms": "Phần I (Trắc nghiệm)",
            "formula": "• Dạng tổng quát: $$ax + by \\le c \\quad (\\text{hoặc } \\ge, <, > c)$$ với $a, b$ không đồng thời bằng 0 ($a^2 + b^2 \\ne 0$).<br>• Đặc điểm: Các ẩn $x$ và $y$ chỉ mang số mũ 1, không có tích $xy$, không có căn $\\sqrt{x}, \\sqrt{y}$.<br>• Cách kiểm tra nghiệm: Thay tọa độ điểm $M(x_0; y_0)$ vào vế trái:<br>&nbsp;&nbsp;+ Nếu thỏa mãn bất đẳng thức &rArr; Điểm $M$ thuộc miền nghiệm.<br>&nbsp;&nbsp;+ Nếu không thỏa mãn &rArr; Điểm $M$ KHÔNG thuộc miền nghiệm.",
            "desc": "Mỗi bất phương trình bậc nhất hai ẩn xác định một nửa mặt phẳng có bờ là đường thẳng $(d): ax + by = c$.",
            "example": "• $2x + y \\le 1$ là BPT bậc nhất hai ẩn. Các biểu thức $2x^2 + y \\le 1$ hay $2x + y^2 \\le 1$ không phải vì có bậc 2.<br>• Điểm $A(-1; 3)$ thuộc miền nghiệm của $-3x + 2y - 4 > 0$ vì $-3(-1) + 2(3) - 4 = 5 > 0$.",
            "traps": "Chú ý dấu âm của tọa độ: Thay $x = -1$ vào $-3x$ là $-3(-1) = +3$. Tính nhầm dấu là nguyên nhân sai phổ biến nhất."
          },
          {
            "name": "2. Biểu diễn miền nghiệm trên Oxy & Đọc đồ thị miền nghiệm",
            "freq": "100% đề thi có câu đồ thị hình vẽ",
            "forms": "Phần I (Nhìn đồ thị chọn BPT), Phần IV (Tự luận)",
            "formula": "★ QUY TRÌNH XÁC ĐỊNH MIỀN NGHIỆM:<br>1. Vẽ đường thẳng bờ $(d): ax + by = c$: Tìm 2 điểm cắt trục: $(c/a; 0)$ trên $Ox$ và $(0; c/b)$ trên $Oy$.<br>2. Chọn điểm thử $O(0; 0)$ (nếu đường thẳng không qua $O$):<br>&nbsp;&nbsp;• Nếu $a(0) + b(0) \\le c$ đúng &rArr; Nửa mặt phẳng CHỨA $O$ là miền nghiệm.<br>&nbsp;&nbsp;• Nếu sai &rArr; Nửa mặt phẳng KHÔNG CHỨA $O$ là miền nghiệm.<br>3. Bờ đường thẳng: Dấu $\\le, \\ge$ vẽ nét liền (kể cả bờ); dấu $<, >$ vẽ nét đứt (không kể bờ).",
            "desc": "Khi đọc đồ thị có phần gạch chéo: Xác định phương trình đường thẳng bờ $d$ đi qua 2 điểm trên trục, sau đó thử tọa độ gốc $O(0; 0)$ để chọn dấu bất đẳng thức phù hợp.",
            "example": "• Đường thẳng $d$ cắt $Ox$ tại $(2; 0)$ và $Oy$ tại $(0; -1)$: Phương trình đoạn chắn là $\\frac{x}{2} + \\frac{y}{-1} = 1 \\iff x - 2y = 2$. Phần không bị gạch chéo chứa gốc $O(0; 0)$, thay $0 - 0 = 0 \\le 2$ &rArr; Bất phương trình tương ứng là $x - 2y \\le 2$.",
            "traps": "Nếu đề bài yêu cầu miền nghiệm \"kể cả bờ\" thì bất đẳng thức bắt buộc phải có dấu bằng ($\\le$ hoặc $\\ge$)."
          },
          {
            "name": "3. Diện tích miền nghiệm & Bài toán tối ưu quy hoạch tuyến tính",
            "freq": "Xuất hiện ở Phần III (Điền số) và Tự luận (Phần IV)",
            "forms": "Phần III (Điền số), Phần IV (Tự luận)",
            "formula": "• Miền nghiệm của hệ BPT là miền đa giác (tam giác, tứ giác...) giao của các nửa mặt phẳng.<br>• Diện tích tam giác vuông có 2 cạnh góc vuông $a, b$: $$S = \\frac{1}{2} a \\cdot b$$<br>★ ĐỊNH LÍ TỐI ƯU TUYẾN TÍNH: Biểu thức mục tiêu $F(x, y) = ax + by$ trên miền đa giác lồi luôn đạt Giá trị lớn nhất (Max) và Giá trị nhỏ nhất (Min) tại một trong các ĐỈNH của đa giác đó.<br>• Các bước giải: Lập hệ BPT &rArr; Xác định tọa độ các đỉnh &rArr; Tính giá trị tại từng đỉnh &rArr; Kết luận.",
            "desc": "Bài toán tối ưu thực tế (lợi nhuận sản xuất xưởng thủ công, chi phí trả lương nhân viên nhà hàng ca I, ca II...) luôn được giải bằng cách xét giá trị tại các đỉnh miền nghiệm.",
            "example": "• Miền nghiệm hệ $\\{x + y \\le 8; x \\ge 0; y \\ge 1\\}$ là tam giác vuông tại $A(0; 1)$ có $B(0; 8), C(7; 1) \\implies AB = 7, AC = 7 \\implies S = \\frac{1}{2} \\cdot 7 \\cdot 7 = 24{,}5$.<br>• Chi phí $T = 160x + 176y$ với điều kiện $\\{x \\ge 3; y \\le 10; y \\ge 2x; x + y \\ge 12\\}$: Các đỉnh $A(3; 9), B(3; 10), C(5; 10), D(4; 8) \\implies T$ nhỏ nhất tại $D(4; 8)$ là 2.048.000 đồng.",
            "traps": "Đừng quên các điều kiện tự nhiên trong bài toán thực tế: Số người, số sản phẩm phải là số tự nhiên ($x, y \\in \\mathbb{N}$). Khi tính diện tích tam giác vuông, độ dài cạnh $AB = |y_B - y_A|$ (lấy hiệu tung độ)."
          }
        ]
      },
      {
        "title": "Chương III: Hệ thức lượng trong tam giác",
        "badge": "Trọng tâm Đề 01 – Đề 10",
        "items": [
          {
            "name": "1. Giá trị lượng giác của một góc (0° đến 180°)",
            "freq": "100% đề thi (Trắc nghiệm, Đúng/Sai, Điền số)",
            "forms": "Phần I, Phần II, Phần III",
            "formula": "★ DẤU LƯỢNG GIÁC THEO GÓC:<br>• Với mọi góc trong tam giác ($0^\\circ < \\alpha < 180^\\circ$): Luôn có $$\\sin\\alpha > 0$$<br>• Góc nhọn ($0^\\circ < \\alpha < 90^\\circ$): $\\sin > 0, \\cos > 0, \\tan > 0, \\cot > 0$<br>• Góc tù ($90^\\circ < \\alpha < 180^\\circ$): $$\\sin > 0 \\quad \\cos < 0 \\quad \\tan < 0 \\quad \\cot < 0$$<br><br>★ CÔNG THỨC LƯỢNG GIÁC CƠ BẢN:<br>• $$\\sin^2\\alpha + \\cos^2\\alpha = 1 \\implies \\cos\\alpha = \\pm\\sqrt{1 - \\sin^2\\alpha}$$<br>• $$\\tan\\alpha = \\frac{\\sin\\alpha}{\\cos\\alpha} \\qquad \\cot\\alpha = \\frac{\\cos\\alpha}{\\sin\\alpha} \\qquad \\tan\\alpha \\cdot \\cot\\alpha = 1$$<br>• Hai góc bù nhau: $$\\sin(180^\\circ - \\alpha) = \\sin\\alpha \\qquad \\cos(180^\\circ - \\alpha) = -\\cos\\alpha$$",
            "desc": "Trong tam giác: Góc A nhọn &hArr; cos A > 0; góc A vuông &hArr; cos A = 0; góc A tù &hArr; cos A < 0.",
            "example": "• Cho $90^\\circ < \\alpha < 180^\\circ$ và $\\sin\\alpha = \\frac{5}{13}$. Vì $\\alpha$ tù nên $\\cos\\alpha = -\\sqrt{1 - (5/13)^2} = -\\frac{12}{13}$.<br>&rArr; $P = 3\\sin\\alpha + 2\\cos\\alpha = 3(5/13) + 2(-12/13) = -\\frac{9}{13}$.",
            "traps": "Bẫy góc tù: Góc tù có $\\cos$ mang dấu ÂM! Nếu quên dấu trừ $\\cos\\alpha = -12/13$, toàn bộ phép tính biểu thức $P$ hay định lí cosin sẽ bị sai hoàn toàn."
          },
          {
            "name": "2. Định lí Cosin, Định lí Sin & Bán kính ngoại tiếp R",
            "freq": "100% đề thi có định lí Sin và Cosin",
            "forms": "Phần I, Phần II, Phần III, Phần IV",
            "formula": "★ ĐỊNH LÍ COSIN (Tính cạnh thứ ba hoặc góc):<br>$$a^2 = b^2 + c^2 - 2bc \\cos A \\implies \\cos A = \\frac{b^2 + c^2 - a^2}{2bc}$$<br>$$b^2 = a^2 + c^2 - 2ac \\cos B \\qquad c^2 = a^2 + b^2 - 2ab \\cos C$$<br><br>★ ĐỊNH LÍ SIN (Tính cạnh, góc và bán kính ngoại tiếp $R$):<br>$$\\frac{a}{\\sin A} = \\frac{b}{\\sin B} = \\frac{c}{\\sin C} = 2R \\implies R = \\frac{a}{2\\sin A} = \\frac{b}{2\\sin B} = \\frac{c}{2\\sin C}$$",
            "desc": "Áp dụng định lí Cosin khi biết 2 cạnh và góc xen giữa, hoặc biết cả 3 cạnh. Áp dụng định lí Sin khi biết 1 cạnh và 2 góc, hoặc biết 2 cạnh và 1 góc đối diện.",
            "example": "• Cho tam giác $ABC$ có $AB = 13, AC = 16, \\cos A = 12/13$.<br>&rArr; $BC^2 = 13^2 + 16^2 - 2 \\cdot 13 \\cdot 16 \\cdot (12/13) = 169 + 256 - 384 = 41 \\implies BC = \\sqrt{41} \\approx 6{,}4$.<br>• $R = \\frac{BC}{2\\sin A} = \\frac{\\sqrt{41}}{2 \\cdot (5/13)} = \\frac{13\\sqrt{41}}{10}$.",
            "traps": "Công thức bán kính ngoại tiếp $R = \\frac{a}{2\\sin A}$: Rất nhiều bạn quên số 2 ở mẫu số! Hãy luôn nhớ mẫu là $2\\sin A$."
          },
          {
            "name": "3. 5 Công thức tính diện tích tam giác & Bán kính nội tiếp r",
            "freq": "Xuất hiện trong tất cả 10 đề",
            "forms": "Phần I, Phần II, Phần III",
            "formula": "1. Theo cạnh và đường cao tương ứng: $$S = \\frac{1}{2} a h_a = \\frac{1}{2} b h_b = \\frac{1}{2} c h_c$$<br>2. Theo 2 cạnh và sin góc xen giữa: $$S = \\frac{1}{2} ab \\sin C = \\frac{1}{2} bc \\sin A = \\frac{1}{2} ca \\sin B$$<br>3. Theo 3 cạnh và bán kính ngoại tiếp $R$: $$S = \\frac{abc}{4R} \\implies R = \\frac{abc}{4S}$$<br>4. Theo nửa chu vi $p = \\frac{a+b+c}{2}$ và bán kính nội tiếp $r$: $$S = p \\cdot r \\implies r = \\frac{S}{p}$$<br>5. Công thức Heron: S = $\\sqrt{p(p - a)(p - b)(p - c)}$ (khi biết cả 3 cạnh)",
            "desc": "Tùy theo giả thiết bài toán mà chọn công thức phù hợp. Thường gặp nhất là $S = \\frac{1}{2}bc\\sin A$ và tính $r = S/p$.",
            "example": "• Cho $AB = 13, AC = 16, \\cos A = 12/13 \\implies \\sin A = 5/13$.<br>&rArr; Diện tích $S = \\frac{1}{2} \\cdot 13 \\cdot 16 \\cdot \\frac{5}{13} = 40$.",
            "traps": "Nhớ $p$ trong công thức Heron và $S = pr$ là NỬA CHU VI ($p = \\frac{a+b+c}{2}$), không phải chu vi."
          },
          {
            "name": "4. Ứng dụng giải tam giác vào bài toán thực tế (Đo khoảng cách & Chiều cao)",
            "freq": "Dạng bài chốt điểm 9 – 10 (Đề 01 – Đề 10)",
            "forms": "Phần III (Điền số), Phần IV (Tự luận)",
            "formula": "★ DẠNG 1: HAI TÀU THỦY RỜI CẢNG $O$ GÓC $\\alpha$<br>• Sau thời gian $t$: $OM = v_1 t, ON = v_2 t$.<br>• Khoảng cách giữa 2 tàu dùng định lí Cosin: $MN = \\sqrt{OM^2 + ON^2 - 2 \\cdot OM \\cdot ON \\cdot \\cos\\alpha}$.<br><br>★ DẠNG 2: ĐO KHOẢNG CÁCH RA CÙ LAO / HẢI ĐĂNG $C$ ĐẾN BỜ $AB$<br>• Đo đoạn bờ $AB$ và 2 góc $\\widehat{A}, \\widehat{B} \\implies \\widehat{C} = 180^\\circ - (\\widehat{A} + \\widehat{B})$.<br>• Dùng định lí Sin tìm cạnh $AC$: $AC = \\frac{AB \\cdot \\sin B}{\\sin C}$.<br>• Khoảng cách từ $C$ ra bờ $AB$ là đường cao $h = AC \\cdot \\sin A$.<br><br>★ DẠNG 3: ĐO CHIỀU CAO CÂY / THÁP $CD$ TRÊN SƯỜN ĐỒI NGHIÊNG GÓC $\\beta$<br>• Xác định các góc trong tam giác ngắm $\\triangle ABD$ và dùng định lí Sin tính đoạn nối $BD$, sau đó dùng định lí Sin trong $\\triangle BCD$ để tính chiều cao $CD$.",
            "desc": "Các bài toán thực tế luôn quy về việc tìm các góc của một tam giác rồi dùng định lí Sin hoặc Cosin.",
            "example": "• Hai tàu xuất phát từ $O$ góc $60^\\circ$, vận tốc $50$ và $60$ km/h. Sau thời gian $t$: $MN = 10\\sqrt{31}t$. Để giữ liên lạc ra-đa trong phạm vi $30\\sqrt{31}$ km thì $10\\sqrt{31}t \\le 30\\sqrt{31} \\iff t \\le 3$ giờ.",
            "traps": "Đọc kĩ yêu cầu làm tròn của đề bài (ví dụ làm tròn đến hàng phần mười hay hàng đơn vị)."
          }
        ]
      },
      {
        "title": "Chương IV: Vectơ & Phương pháp tọa độ trong mặt phẳng",
        "badge": "Cuối kì I · Trọng tâm",
        "items": [
          {
            "name": "Vectơ, tổng – hiệu và tích của một số với vectơ",
            "freq": "Rất hay gặp",
            "forms": "Quy tắc 3 điểm, hình bình hành, trung điểm, trọng tâm",
            "formula": "• Quy tắc 3 điểm: $$\\overrightarrow{AB} + \\overrightarrow{BC} = \\overrightarrow{AC} \\qquad \\overrightarrow{AB} - \\overrightarrow{AC} = \\overrightarrow{CB}$$<br>• Quy tắc hình bình hành $ABCD$: $$\\overrightarrow{AB} + \\overrightarrow{AD} = \\overrightarrow{AC}$$<br>• Trung điểm $I$ của $AB$ (mọi điểm $M$): $\\overrightarrow{IA} + \\overrightarrow{IB} = \\vec{0}$, $\\overrightarrow{MA} + \\overrightarrow{MB} = 2\\overrightarrow{MI}$.<br>• Trọng tâm $G$ của $\\triangle ABC$: $\\overrightarrow{GA} + \\overrightarrow{GB} + \\overrightarrow{GC} = \\vec{0}$, $\\overrightarrow{MA} + \\overrightarrow{MB} + \\overrightarrow{MC} = 3\\overrightarrow{MG}$.<br>• Độ dài: $|k\\vec{a}| = |k|\\cdot|\\vec{a}|$ (luôn không âm).",
            "desc": "Vectơ cùng phương khi $\\vec{b} = k\\vec{a}$ ($\\vec{a} \\ne \\vec{0}$); cùng hướng nếu $k > 0$, ngược hướng nếu $k < 0$.",
            "example": "Hình chữ nhật $ABCD$ có $AB = 4, AD = 3$: $|\\overrightarrow{AB} + \\overrightarrow{AD}| = |\\overrightarrow{AC}| = \\sqrt{4^2 + 3^2} = 5$.",
            "traps": "Bẫy phổ biến: $|\\overrightarrow{AB} + \\overrightarrow{AD}| \\ne AB + AD$ ($5 \\ne 7$). Bẫy thứ hai: $|-3\\vec{b}| = 3|\\vec{b}|$, tuyệt đối không viết $-3|\\vec{b}|$.",
            "keywords": "vecto vector tong hieu quy tac ba diem hinh binh hanh trung diem trong tam tich mot so cung phuong cung huong"
          },
          {
            "name": "Tích vô hướng của hai vectơ & Ứng dụng Vật lí",
            "freq": "Rất hay gặp",
            "forms": "Tính góc, chứng minh vuông góc, tổng hợp lực",
            "formula": "$$\\vec{a}\\cdot\\vec{b} = |\\vec{a}|\\cdot|\\vec{b}|\\cdot\\cos(\\vec{a},\\vec{b}) = x_1 x_2 + y_1 y_2$$<br>• Điều kiện vuông góc: $$\\vec{a} \\perp \\vec{b} \\iff \\vec{a}\\cdot\\vec{b} = 0 \\iff x_1 x_2 + y_1 y_2 = 0$$<br>• Hợp lực hai lực $\\vec{F}_1, \\vec{F}_2$ hợp góc $\\alpha$: $$F = \\sqrt{F_1^2 + F_2^2 + 2F_1 F_2\\cos\\alpha}$$",
            "desc": "Nếu $\\vec{a}, \\vec{b}$ cùng hướng thì $\\vec{a}\\cdot\\vec{b} = |\\vec{a}|\\cdot|\\vec{b}|$; ngược hướng thì $-|\\vec{a}|\\cdot|\\vec{b}|$.",
            "example": "Hai lực $F_1 = 100\\text{ N}, F_2 = 120\\text{ N}$ hợp góc $60^\\circ$: $F = \\sqrt{100^2 + 120^2 + 2\\cdot 100\\cdot 120\\cdot 0{,}5} \\approx 190{,}79\\text{ N}$.",
            "traps": "Trong công thức $\\cos(\\vec{a},\\vec{b})$, tử số là $x_1 x_2 + y_1 y_2$ (dấu cộng). Với góc $\\widehat{ABC}$, phải xét vectơ cùng gốc $B$: $(\\overrightarrow{BA}, \\overrightarrow{BC})$.",
            "keywords": "tich vo huong vuong goc goc hai vecto hop luc ung dung vat li cosin"
          },
          {
            "name": "Tọa độ của điểm & Biểu thức tọa độ các phép toán vectơ",
            "freq": "Chắc chắn có",
            "forms": "Tìm tọa độ vectơ, hình bình hành, trực tâm, diện tích",
            "formula": "Cho $A(x_A; y_A)$, $B(x_B; y_B)$, $\\vec{a} = (x_1; y_1)$, $\\vec{b} = (x_2; y_2)$:<br>• $\\overrightarrow{AB} = (x_B - x_A;\\; y_B - y_A)$, $|\\overrightarrow{AB}| = \\sqrt{(x_B - x_A)^2 + (y_B - y_A)^2}$.<br>• $k\\vec{a} + m\\vec{b} = (kx_1 + mx_2;\\; ky_1 + my_2)$.<br>• $\\vec{a}$ cùng phương $\\vec{b} \\iff x_1 y_2 - x_2 y_1 = 0$.<br>• Trung điểm $I\\left(\\frac{x_A+x_B}{2}; \\frac{y_A+y_B}{2}\\right)$; trọng tâm $G\\left(\\frac{x_A+x_B+x_C}{3}; \\frac{y_A+y_B+y_C}{3}\\right)$.<br>• Diện tích $\\triangle ABC$: $$S = \\frac{1}{2}|x_{\\overrightarrow{AB}} y_{\\overrightarrow{AC}} - x_{\\overrightarrow{AC}} y_{\\overrightarrow{AB}}|$$",
            "desc": "Tứ giác $ABCD$ là hình bình hành $\\iff \\overrightarrow{AB} = \\overrightarrow{DC} \\iff D = A + C - B$. Trực tâm $H$: giải hệ $\\overrightarrow{AH}\\cdot\\overrightarrow{BC}=0$ và $\\overrightarrow{BH}\\cdot\\overrightarrow{AC}=0$.",
            "example": "$A(1; 2), B(4; 5), C(7; 4)$: $D = (1+7-4;\\; 2+4-5) = (4; 1)$.",
            "traps": "Chú ý thứ tự đỉnh hình bình hành! Ví dụ đề ghi $ADBC$ thì $\\overrightarrow{AD} = \\overrightarrow{CB} \\Rightarrow D = A + B - C$ (không phải $A + C - B$).",
            "keywords": "toa do vecto do dai trung diem trong tam hinh binh hanh truc tam dien tich tam giac cung phuong oxy"
          }
        ]
      },
      {
        "title": "Chương V: Số gần đúng, Sai số & Các số đặc trưng thống kê",
        "badge": "Cuối kì I · Trọng tâm",
        "items": [
          {
            "name": "Số gần đúng, Sai số tuyệt đối, Sai số tương đối & Quy tròn",
            "freq": "Hay gặp",
            "forms": "Quy tròn theo độ chính xác d, tính sai số",
            "formula": "• Sai số tuyệt đối: $\\Delta_a = |\\bar{a} - a| \\le d$ (với $\\bar{a} = a \\pm d$).<br>• Sai số tương đối: $$\\delta_a = \\frac{\\Delta_a}{|a|} \\le \\frac{d}{|a|}$$<br>• Quy tắc quy tròn khi biết $d$: làm tròn đến **hàng lớn hơn một bậc** so với hàng của chữ số khác $0$ đầu tiên bên trái của $d$.",
            "desc": "Ví dụ $d = 0{,}001$ (hàng phần nghìn) → quy tròn đến hàng phần trăm. $d = 300$ (hàng trăm) → quy tròn đến hàng nghìn.",
            "example": "$a = 3{,}1463 \\pm 0{,}001$ → quy tròn đến hàng phần trăm được $3{,}15$. $a = 8\\,141\\,378 \\pm 300$ → quy tròn đến hàng nghìn được $8\\,141\\,000$.",
            "traps": "Đừng nhầm “quy tròn đến hàng $0{,}001$” với “biết $d = 0{,}001$”. Khi đề cho $\\pm d$ thì phải làm tròn **trước** hàng của $d$ một bậc.",
            "keywords": "so gan dung sai so tuyet doi tuong doi quy tron do chinh xac lam tron"
          },
          {
            "name": "Các số đặc trưng đo xu thế trung tâm",
            "freq": "Chắc chắn có",
            "forms": "Trung bình, trung vị, tứ phân vị, mốt",
            "formula": "• Số trung bình: $$\\bar{x} = \\frac{n_1 x_1 + n_2 x_2 + \\dots + n_k x_k}{n}$$<br>• Trung vị $M_e = Q_2$: sắp tăng mẫu số liệu. $n$ lẻ → số chính giữa; $n$ chẵn → trung bình cộng 2 số chính giữa.<br>• Tứ phân vị: $Q_1$ là trung vị nửa dưới; $Q_3$ là trung vị nửa trên (nếu $n$ lẻ, không tính $M_e$ vào hai nửa).<br>• Mốt $M_o$: giá trị có **tần số lớn nhất**.",
            "desc": "Dùng để mô tả giá trị đại diện của mẫu số liệu không ghép nhóm. Trung vị ít bị ảnh hưởng bởi giá trị bất thường hơn số trung bình.",
            "example": "Mẫu $8, 8, 9, 15, 20$: $M_e = 9$, $M_o = 8$, $\\bar{x} = 12$.",
            "traps": "Lỗi cực hay gặp: **lấy tần số lớn nhất làm mốt** thay vì giá trị $x_i$ tương ứng! Và quên **sắp xếp tăng dần** trước khi tìm $M_e, Q_1, Q_3$.",
            "keywords": "so trung binh trung vi tu phan vi mot xu the trung tam q1 q2 q3 median mode"
          },
          {
            "name": "Độ phân tán & Giá trị bất thường (Ngoại lệ)",
            "freq": "Chắc chắn có",
            "forms": "Khoảng biến thiên, IQR, phương sai, độ lệch chuẩn, ngoại lệ",
            "formula": "• Khoảng biến thiên: $$R = x_{\\max} - x_{\\min}$$<br>• Khoảng tứ phân vị: $$\\Delta_Q = Q_3 - Q_1$$<br>• Phương sai & Độ lệch chuẩn: $$s^2 = \\frac{1}{n}\\sum n_i(x_i - \\bar{x})^2, \\qquad s = \\sqrt{s^2}$$<br>• Giá trị bất thường (ngoại lệ): nằm ngoài $[Q_1 - 1{,}5\\Delta_Q;\\; Q_3 + 1{,}5\\Delta_Q]$.",
            "desc": "Số liệu càng phân tán thì $s^2$ và $s$ càng lớn. Nếu cộng mọi giá trị của mẫu với cùng một hằng số $c$ thì $R, \\Delta_Q, s^2, s$ **không đổi**.",
            "example": "$Q_1 = 135, Q_3 = 205 \\Rightarrow \\Delta_Q = 70$. Ngưỡng bất thường: $< 30$ hoặc $> 310$.",
            "traps": "Luôn kiểm tra dấu hiệu: **độ lệch chuẩn $s$** là căn bậc hai của phương sai $s^2$. Đừng quên lấy căn khi đề hỏi độ lệch chuẩn!",
            "keywords": "khoang bien thien khoang tu phan vi iqr phuong sai do lech chuan gia tri bat thuong ngoai le phan tan"
          }
        ]
      }
    ]
  },
  "physics": {
    "id": "physics",
    "name": "Vật lý 10",
    "icon": "⚛️",
    "color": "#4b9ad8",
    "bg": "#e7f4ff",
    "sections": [
      {
        "title": "Chương I: Mở đầu & Phép đo trong Vật lý (Bài 1 – Bài 3)",
        "badge": "Trọng tâm Đề 01 – Đề 10",
        "items": [
          {
            "name": "1. Quy tắc an toàn & Biển cảnh báo trong phòng thực hành",
            "freq": "100% đề thi Vật lý có câu an toàn",
            "forms": "Phần I (Trắc nghiệm), Phần II (Đúng/Sai)",
            "formula": "★ CÁC BIỂN CẢNH BÁO NGUY HIỂM THƯỜNG GẶP TRONG ĐỀ THI:<br>• Biển tia Laser: Hình tam giác vàng có tia phát sáng &rArr; Nguy hiểm cho mắt, không nhìn trực tiếp.<br>• Biển điện cao thế: Hình tam giác có tia sét &rArr; Nguy hiểm điện giật chết người.<br>• Biển chất ăn mòn: Axit đổ ăn mòn tay/bề mặt &rArr; Đeo găng tay bảo hộ, kính bảo hộ.<br>• Biển chất độc hại: Hình đầu lâu xương chéo &rArr; Không ngửi, nếm, tiếp xúc.<br>• Biển nhiệt độ cao / chất dễ cháy: Hình ngọn lửa &rArr; Cấm mang nguồn nhiệt, cấm lửa.<br><br>★ NGUYÊN TẮC AN TOÀN:<br>• Chỉ cắm điện vào nguồn sau khi giáo viên đã kiểm tra mạch điện.<br>• Ngắt nguồn điện ngay lập tức sau khi làm xong thí nghiệm hoặc khi có sự cố chập cháy.",
            "desc": "Kiểm tra kiến thức thực hành thực tế theo định hướng GDPT 2018.",
            "example": "Khi sử dụng nguồn điện và máy biến áp trong phòng thí nghiệm: Phải để công tắc ở vị trí TẮT (OFF) trước khi cắm điện; chọn đúng thang đo và giới hạn đo của đồng hồ đa năng.",
            "traps": "Đừng nhầm lẫn giữa biển cấm (hình tròn viền đỏ, gạch chéo đỏ) và biển cảnh báo nguy hiểm (hình tam giác đều viền đen/đỏ, nền vàng)."
          },
          {
            "name": "2. Phép đo & Xác định sai số thực nghiệm",
            "freq": "100% đề thi (Câu phân loại & tính sai số)",
            "forms": "Phần I, Phần II, Phần III",
            "formula": "• PHÉP ĐO TRỰC TIẾP: Đo trực tiếp bằng dụng cụ đo (dùng thước đo độ dài, đồng hồ đo thời gian, cân đo khối lượng, nhiệt kế).<br>• PHÉP ĐO GIÁN TIẾP: Đo thông qua công thức liên hệ với các đại lượng đo trực tiếp (ví dụ đo tốc độ $v = s/t$, gia tốc $a = 2s/t^2$, khối lượng riêng $\\rho = m/V$).<br><br>★ CÁC CÔNG THỨC SAI SỐ CỐT LÕI:<br>1. Giá trị trung bình của $n$ lần đo: $$\\bar{A} = \\frac{A_1 + A_2 + \\dots + A_n}{n}$$<br>2. Sai số tuyệt đối của từng lần đo: $$\\Delta A_i = |\\bar{A} - A_i|$$<br>3. Sai số ngẫu nhiên trung bình: $$\\overline{\\Delta A} = \\frac{\\Delta A_1 + \\dots + \\Delta A_n}{n}$$<br>4. Sai số tuyệt đối toàn phần: $$\\Delta A = \\overline{\\Delta A} + \\Delta A_{dc}$$ (trong đó $\\Delta A_{dc}$ là sai số dụng cụ, thường lấy bằng nửa ĐCNN hoặc 1 ĐCNN theo đề bài)<br>5. Cách viết kết quả đo chuẩn: $$A = \\bar{A} \\pm \\Delta A$$",
            "desc": "Kết quả đo luôn phải đi kèm đơn vị đo và được biểu diễn theo dạng chuẩn $A = \\bar{A} \\pm \\Delta A$.",
            "example": "Đo 5 lần thời gian rơi: $t_1 = 0,401\\text{ s}, t_2 = 0,405\\text{ s}, t_3 = 0,403\\text{ s}, t_4 = 0,404\\text{ s}, t_5 = 0,407\\text{ s}$.<br>&rArr; Giá trị trung bình: $\\bar{t} = 0,404\\text{ s}$.<br>&rArr; Sai số ngẫu nhiên trung bình: $\\overline{\\Delta t} = 0,0016\\text{ s}$. Nếu $\\Delta t_{dc} = 0,001\\text{ s} \\implies \\Delta t = 0,003\\text{ s} \\implies t = 0,404 \\pm 0,003\\text{ s}$.",
            "traps": "Sai số dụng cụ $\\Delta A_{dc}$: Nếu đề bài không nói gì thì lấy bằng nửa độ chia nhỏ nhất (ĐCNN). Dụng cụ hiện số thì lấy bằng 1 ĐCNN."
          },
          {
            "name": "3. Quy tắc lan truyền sai số trong tính toán",
            "freq": "100% đề thi có câu hỏi lan truyền sai số",
            "forms": "Phần I, Phần II, Phần III (Điền số)",
            "formula": "★ SAI SỐ TỈ ĐỐI (Sai số tương đối): $$\\delta A = \\frac{\\Delta A}{\\bar{A}} \\times 100\\%$$<br>★ QUY TẮC LAN TRUYỀN SAI SỐ:<br>1. Phép cộng hoặc phép trừ: Sai số TUYỆT ĐỐI bằng TỔNG các sai số tuyệt đối:<br>$$\\text{Nếu } F = X + Y - Z \\implies \\Delta F = \\Delta X + \\Delta Y + \\Delta Z$$<br>2. Phép nhân hoặc phép chia lũy thừa: Sai số TỈ ĐỐI bằng TỔNG các sai số tỉ đối nhân với số mũ:<br>$$\\text{Nếu } F = \\frac{X^m \\cdot Y^n}{Z^k} \\implies \\delta F = m \\cdot \\delta X + n \\cdot \\delta Y + k \\cdot \\delta Z$$<br>$$\\implies \\Delta F = \\bar{F} \\cdot \\delta F$$<br>★ QUY TẮC CHỮ SỐ CÓ NGHĨA:<br>• Sai số tuyệt đối $\\Delta A$ thường chỉ viết đến 1 hoặc 2 chữ số có nghĩa.<br>• Giá trị trung bình $\\bar{A}$ được làm tròn đến bậc thập phân tương ứng với sai số tuyệt đối $\\Delta A$.",
            "desc": "Sai số tỉ đối đặc trưng cho độ chính xác của phép đo. Phép đo có sai số tỉ đối càng nhỏ thì càng chính xác.",
            "example": "Đo quãng đường $s = 20{,}0 \\pm 0{,}2\\text{ m}$ và thời gian $t = 4{,}0 \\pm 0{,}1\\text{ s}$.<br>&rArr; Tốc độ trung bình: $\\bar{v} = 20{,}0 / 4{,}0 = 5{,}0\\text{ m/s}$.<br>&rArr; $\\delta s = \\frac{0{,}2}{20} = 1\\%$, $\\delta t = \\frac{0{,}1}{4} = 2{,}5\\% \\implies \\delta v = 1\\% + 2{,}5\\% = 3{,}5\\%$.<br>&rArr; $\\Delta v = 5{,}0 \\times 3{,}5\\% = 0{,}175 \\approx 0{,}2\\text{ m/s} \\implies v = 5{,}0 \\pm 0{,}2\\text{ m/s}$.",
            "traps": "Dù là phép chia như $v = s/t$ hay $a = 2s/t^2$, sai số tỉ đối vẫn là PHÉP CỘNG: $\\delta v = \\delta s + \\delta t$, KHÔNG BAO GIỜ được trừ sai số!"
          }
        ]
      },
      {
        "title": "Chương II: Động học chất điểm (Bài 4 – Bài 11 Rơi tự do)",
        "badge": "Trọng tâm Đề 01 – Đề 10",
        "items": [
          {
            "name": "1. Độ dịch chuyển (d) & Quãng đường đi được (s)",
            "freq": "100% đề thi Vật lý 10",
            "forms": "Phần I, Phần II, Phần III",
            "formula": "• Quãng đường ($s$): Độ dài đường đi thực tế của vật trong thời gian chuyển động. Đại lượng vô hướng luôn không âm ($s \\ge 0$).<br>• Độ dịch chuyển ($\\vec{d}$): Vectơ nối từ vị trí đầu đến vị trí cuối. Đại lượng vectơ có hướng, có thể mang dấu DƯƠNG, ÂM hoặc bằng 0.<br><br>★ CÁC MỐI QUAN HỆ ĐẶC BIỆT:<br>• Đi thẳng không đổi chiều: $$d = s$$<br>• Đi thẳng rồi quay ngược lại: $$s = s_1 + s_2 \\qquad d = s_1 - s_2 \\implies d < s$$<br>• Chuyển động quay về vị trí ban đầu: $$d = 0 \\qquad s > 0$$<br>• Chuyển động theo 2 phương vuông góc (Bắc - Đông): $$d = \\sqrt{d_1^2 + d_2^2} \\qquad s = d_1 + d_2$$",
            "desc": "Độ dịch chuyển cho biết sự thay đổi vị trí của vật, không phụ thuộc vào hình dạng đường đi.",
            "example": "Một người đi về phía Bắc 3 km rồi rẽ sang phía Đông 4 km.<br>&rArr; Quãng đường đi được: $s = 3 + 4 = 7\\text{ km}$.<br>&rArr; Độ dịch chuyển: $d = \\sqrt{3^2 + 4^2} = 5\\text{ km}$ theo hướng Đông - Bắc.",
            "traps": "Khi vật chạy quanh một sân vận động 1 vòng rồi về đúng vạch xuất phát: Quãng đường $s = 400\\text{ m}$ nhưng độ dịch chuyển $d = 0$!"
          },
          {
            "name": "2. Tốc độ, Vận tốc & Vận tốc tổng hợp (Tính tương đối)",
            "freq": "100% đề thi có câu phân biệt tốc độ & vận tốc",
            "forms": "Phần I, Phần II, Phần III",
            "formula": "• Tốc độ trung bình (đặc trưng cho mức độ nhanh chậm của chuyển động): $$v_{\\text{tb}} = \\frac{s}{t} \\quad (s \\ge 0 \\implies v_{\\text{tb}} > 0)$$<br>• Vận tốc trung bình (đặc trưng cho hướng và độ nhanh chậm của sự dịch chuyển): $$\\vec{v} = \\frac{\\vec{d}}{t} \\implies v = \\frac{d}{t}$$<br>• Đổi đơn vị chuẩn: $$1\\text{ m/s} = 3{,}6\\text{ km/h} \\qquad 1\\text{ km/h} = \\frac{1}{3{,}6}\\text{ m/s}$$<br><br>★ VẬN TỐC TỔNG HỢP (Tính tương đối của chuyển động):<br>$$\\vec{v}_{1,3} = \\vec{v}_{1,2} + \\vec{v}_{2,3}$$<br>• Thuyền xuôi dòng: $v_{1,3} = v_{1,2} + v_{2,3}$ (vận tốc thuyền + vận tốc dòng nước)<br>• Thuyền ngược dòng: $v_{1,3} = v_{1,2} - v_{2,3}$ (vận tốc thuyền - vận tốc dòng nước)",
            "desc": "Tốc độ tức thời là độ lớn của vận tốc tức thời, được đo bằng tốc kế trên xe máy, ô tô.",
            "example": "Tốc độ $72\\text{ km/h} = 72 / 3{,}6 = 20\\text{ m/s}$. Tốc độ $15\\text{ m/s} = 15 \\times 3{,}6 = 54\\text{ km/h}$.",
            "traps": "Tốc độ trung bình KHÔNG PHẢI là trung bình cộng của 2 vận tốc! $v_{\\text{tb}} = \\frac{s_1 + s_2}{t_1 + t_2}$, bắt buộc phải tính tổng quãng đường chia tổng thời gian."
          },
          {
            "name": "3. Chuyển động thẳng biến đổi đều (Gia tốc a & 3 Công thức vàng)",
            "freq": "100% đề thi Vật lý 10",
            "forms": "Phần I, Phần II, Phần III (Điền số)",
            "formula": "• Định nghĩa Gia tốc: $$a = \\frac{v - v_0}{t} = \\frac{\\Delta v}{\\Delta t} \\quad (\\text{m/s}^2)$$<br>&nbsp;&nbsp;+ Nhanh dần đều: $\\vec{a}$ cùng chiều $\\vec{v} \\iff a \\cdot v > 0$ ($a$ và $v$ CÙNG DẤU)<br>&nbsp;&nbsp;+ Chậm dần đều: $\\vec{a}$ ngược chiều $\\vec{v} \\iff a \\cdot v < 0$ ($a$ và $v$ TRÁI DẤU)<br><br>★ 3 CÔNG THỨC VÀNG CỐT LÕI:<br>1. Vận tốc theo thời gian: $$v = v_0 + at$$<br>2. Độ dịch chuyển / Quãng đường: $$d = s = v_0 t + \\frac{1}{2}at^2$$<br>3. Công thức độc lập thời gian: $$v^2 - v_0^2 = 2ad = 2as$$",
            "desc": "Khi xe bắt đầu khởi hành từ trạng thái đứng yên: $v_0 = 0$. Khi xe hãm phanh đến khi dừng lại hẳn: $v = 0$.",
            "example": "Xe đang chạy $v_0 = 20\\text{ m/s}$ hãm phanh chuyển động chậm dần đều với gia tốc $a = -2\\text{ m/s}^2$.<br>&rArr; Thời gian để xe dừng lại ($v = 0$): $t = \\frac{0 - 20}{-2} = 10\\text{ s}$.<br>&rArr; Quãng đường xe đi được đến khi dừng hẳn: $s = \\frac{v^2 - v_0^2}{2a} = \\frac{0 - 20^2}{2(-2)} = 100\\text{ m}$.",
            "traps": "Trong chuyển động chậm dần đều, gia tốc $a$ bắt buộc phải mang DẤU ÂM (nếu chọn chiều dương là chiều chuyển động). Rất nhiều học sinh quên dấu trừ làm sai cả bài."
          },
          {
            "name": "4. Khai thác Đồ thị chuyển động (d - t và v - t)",
            "freq": "100% đề thi có bài toán đồ thị",
            "forms": "Phần I (Trắc nghiệm), Phần II (Đúng/Sai)",
            "formula": "★ ĐỒ THỊ ĐỘ DỊCH CHUYỂN - THỜI GIAN ($d - t$):<br>• Độ dốc (hệ số góc): Vận tốc $$v = \\frac{\\Delta d}{\\Delta t}$$<br>&nbsp;&nbsp;+ Đường dốc lên: $v > 0$ (tiến theo chiều dương)<br>&nbsp;&nbsp;+ Đường nằm ngang: $v = 0$ (vật ĐỨNG YÊN)<br>&nbsp;&nbsp;+ Đường dốc xuống: $v < 0$ (chuyển động theo chiều âm)<br><br>★ ĐỒ THỊ VẬN TỐC - THỜI GIAN ($v - t$):<br>• Độ dốc (hệ số góc): Gia tốc $$a = \\frac{\\Delta v}{\\Delta t}$$<br>&nbsp;&nbsp;+ Đường dốc lên: $a > 0$ &nbsp;|&nbsp; Đường dốc xuống: $a < 0$<br>&nbsp;&nbsp;+ Đường nằm ngang: $a = 0$ (CHUYỂN ĐỘNG THẲNG ĐỀU)<br>• DIỆN TÍCH hình phẳng giới hạn dưới đồ thị $v - t$: Chính là quãng đường / độ dịch chuyển $d$ (hình tam giác, hình thang, hình chữ nhật).",
            "desc": "Đọc kĩ trục tung là $d$ hay $v$. Đường nằm ngang ở đồ thị $d - t$ nghĩa là đứng yên, nhưng ở đồ thị $v - t$ là đang chạy với vận tốc không đổi!",
            "example": "Trên đồ thị $v - t$, trong 4s đầu vận tốc tăng đều từ 0 lên 10 m/s: Quãng đường là diện tích tam giác $s = \\frac{1}{2} \\times 4 \\times 10 = 20\\text{ m}$.",
            "traps": "Đừng nhầm lẫn giữa đồ thị $d-t$ và đồ thị $v-t$. Độ dốc của $d-t$ là vận tốc $v$, còn độ dốc của $v-t$ là gia tốc $a$."
          },
          {
            "name": "5. Sự rơi tự do (v₀ = 0, gia tốc trọng trường g)",
            "freq": "100% đề thi Vật lý 10 (Bài chốt giới hạn ôn tập)",
            "forms": "Phần I, Phần II, Phần III (Điền số)",
            "formula": "• ĐẶC ĐIỂM: Chuyển động thẳng nhanh dần đều theo phương thẳng đứng, chiều từ trên xuống dưới, chỉ chịu tác dụng của trọng lực.<br>• Tại cùng một nơi trên Trái Đất, mọi vật rơi tự do với cùng gia tốc trọng trường $g$ ($g \\approx 9{,}8\\text{ m/s}^2$ hoặc $10\\text{ m/s}^2$), không phụ thuộc khối lượng nặng nhẹ.<br><br>★ 3 CÔNG THỨC RƠI TỰ DO ($v_0 = 0$):<br>1. Vận tốc tại thời điểm $t$: $$v = gt$$<br>2. Quãng đường rơi / độ cao: $$h = \\frac{1}{2}gt^2 \\implies t = \\sqrt{\\frac{2h}{g}}$$ (thời gian chạm đất)<br>3. Liên hệ vận tốc và độ cao: $$v^2 = 2gh \\implies v = \\sqrt{2gh}$$ (vận tốc khi chạm đất)<br><br>★ QUÃNG ĐƯỜNG RƠI TRONG GIÂY THỨ $n$:<br>$$\\Delta h_n = h_n - h_{n-1} = \\frac{1}{2}g(2n - 1)$$<br>• Tỉ lệ quãng đường rơi trong các giây liên tiếp là: $$1 : 3 : 5 : 7 : 9 \\dots$$",
            "desc": "Nếu sức cản của không khí rất nhỏ so với trọng lực thì sự rơi của vật trong không khí có thể coi gần đúng là rơi tự do.",
            "example": "Thả một vật rơi tự do từ độ cao $h = 45\\text{ m}$, lấy $g = 10\\text{ m/s}^2$.<br>&rArr; Thời gian chạm đất: $t = \\sqrt{\\frac{2 \\times 45}{10}} = \\sqrt{9} = 3\\text{ s}$.<br>&rArr; Vận tốc chạm đất: $v = g \\cdot t = 10 \\times 3 = 30\\text{ m/s}$ (hoặc $v = \\sqrt{2 \\times 10 \\times 45} = 30\\text{ m/s}$).<br>&rArr; Quãng đường rơi trong giây thứ 3: $\\Delta h_3 = \\frac{1}{2}(10)(2 \\times 3 - 1) = 25\\text{ m}$.",
            "traps": "Phân biệt \"quãng đường đi được trong $n$ giây\" ($h = \\frac{1}{2}gt^2$) với \"quãng đường đi trong giây thứ $n$\" ($\\Delta h_n = h_n - h_{n-1}$). Nhiều bạn tính quãng đường giây thứ 3 bằng cách lấy $t = 3$ là sai!"
          }
        ]
      },
      {
        "title": "Chương II (Bổ sung): Đồ thị chuyển động & Chuyển động ném ngang",
        "badge": "Cuối kì I · Trọng tâm",
        "items": [
          {
            "name": "Đọc đồ thị $d\\text{–}t$ và $v\\text{–}t$",
            "freq": "Rất hay gặp",
            "forms": "Tìm vận tốc, gia tốc, quãng đường từ đồ thị",
            "formula": "• Đồ thị $d\\text{–}t$: độ dốc (hệ số góc) là vận tốc $v = \\frac{\\Delta d}{\\Delta t}$. Đoạn nằm ngang → vật đứng yên.<br>• Đồ thị $v\\text{–}t$: độ dốc là gia tốc $a = \\frac{\\Delta v}{\\Delta t}$; **diện tích phần giới hạn với trục $t$** là độ dịch chuyển/quãng đường.",
            "desc": "Diện tích tam giác = $\\frac{1}{2}\\cdot\\text{đáy}\\cdot\\text{cao}$; diện tích hình thang = $\\frac{1}{2}(v_0 + v)t$.",
            "example": "Đoàn tàu giảm tốc đều từ $v_0 = 100\\text{ m/s}$ về $0$ trong $500\\text{ s}$: $a = -0{,}2\\text{ m/s}^2$. Trong $100\\text{ s}$ đầu: $s = 100\\cdot 100 + \\frac{1}{2}(-0{,}2)100^2 = 9000\\text{ m}$.",
            "traps": "Chú ý đơn vị trên trục ($\\text{m}$ hay $\\text{km}$, $\\text{s}$ hay $\\text{h}$). Với đồ thị $v\\text{–}t$, phần diện tích dưới trục $t$ là độ dịch chuyển âm, nhưng quãng đường luôn lấy dương.",
            "keywords": "do thi d-t v-t van toc gia toc quang duong do doc dien tich"
          },
          {
            "name": "Chuyển động ném ngang",
            "freq": "Rất hay gặp",
            "forms": "Thời gian rơi, tầm ném xa, tốc độ chạm đất",
            "formula": "Từ độ cao $h$, ném ngang với tốc độ $v_0$:<br>• Phương ngang (thẳng đều): $x = v_0 t$, $v_x = v_0$.<br>• Phương thẳng đứng (rơi tự do): $y = \\frac{1}{2}gt^2$, $v_y = gt$.<br>• Thời gian chạm đất: $$t = \\sqrt{\\frac{2h}{g}}$$<br>• Tầm ném xa: $$L = v_0\\sqrt{\\frac{2h}{g}}$$<br>• Tốc độ lúc chạm đất: $$v = \\sqrt{v_0^2 + (gt)^2}$$",
            "desc": "Hai thành phần chuyển động theo phương ngang và thẳng đứng độc lập nhau. Quỹ đạo là nhánh parabol.",
            "example": "Ném ngang từ $h = 20\\text{ m}$ ($g = 10\\text{ m/s}^2$), $v_0 = 15\\text{ m/s}$: $t = \\sqrt{4} = 2\\text{ s}$, tầm xa $L = 15\\cdot 2 = 30\\text{ m}$.",
            "traps": "Thời gian rơi $t = \\sqrt{\\frac{2h}{g}}$ **chỉ phụ thuộc độ cao $h$**, không phụ thuộc tốc độ ném $v_0$ hay khối lượng $m$!",
            "keywords": "nem ngang tam bay tam nem xa thoi gian roi quy dao parabol"
          }
        ]
      },
      {
        "title": "Chương III: Động lực học & Cân bằng lực",
        "badge": "Cuối kì I · Trọng tâm",
        "items": [
          {
            "name": "Tổng hợp – Phân tích lực & Ba định luật Newton",
            "freq": "Chắc chắn có",
            "forms": "Hợp lực đồng quy, quán tính, cặp lực – phản lực",
            "formula": "• Hợp lực hai lực góc $\\alpha$: $$F = \\sqrt{F_1^2 + F_2^2 + 2F_1 F_2\\cos\\alpha}, \\quad |F_1 - F_2| \\le F \\le F_1 + F_2$$<br>• Định luật I: $\\vec{F}_{hl} = \\vec{0} \\Rightarrow$ đứng yên hoặc chuyển động thẳng đều (quán tính).<br>• Định luật II: $$\\vec{a} = \\frac{\\vec{F}_{hl}}{m}$$<br>• Định luật III: $$\\vec{F}_{AB} = -\\vec{F}_{BA}$$",
            "desc": "Khối lượng $m$ đặc trưng cho **mức quán tính** của vật. Cặp lực – phản lực xuất hiện và mất đi đồng thời, cùng phương, ngược chiều, cùng độ lớn, **đặt vào hai vật khác nhau**.",
            "example": "Hai lực $5\\text{ N}$ và $4\\text{ N}$ có hợp lực thỏa $1\\text{ N} \\le F \\le 9\\text{ N}$ (không thể bằng $12\\text{ N}$).",
            "traps": "Cặp lực – phản lực **không cân bằng nhau** vì đặt vào hai vật khác nhau. Và lực **không phải** nguyên nhân duy trì chuyển động.",
            "keywords": "newton dinh luat 1 2 3 quan tinh tong hop luc phan tich luc hop luc phan luc"
          },
          {
            "name": "Lực ma sát, Trọng lực, Lực căng dây & Lực đẩy Archimedes",
            "freq": "Chắc chắn có",
            "forms": "Lực ma sát trượt/nghỉ, lực đẩy Archimedes, lực kế",
            "formula": "• Trọng lực: $P = mg$.<br>• Lực ma sát trượt: $$F_{mst} = \\mu_t N$$ (không phụ thuộc diện tích tiếp xúc hay tốc độ).<br>• Lực đẩy Archimedes: $$F_A = \\rho\\cdot g\\cdot V$$ (trong đó $V$ là thể tích phần chất lỏng bị chiếm chỗ).<br>• Khi treo vật bằng lực kế trong chất lỏng: $F_A = P - F_{kế}$.",
            "desc": "Lực ma sát nghỉ giữ vật đứng yên trên mặt nghiêng có độ lớn $F_{msn} = mg\\sin\\alpha$ (nếu chưa trượt).",
            "example": "Lực kế chỉ $20\\text{ N}$ ngoài không khí và $10\\text{ N}$ khi chìm hẳn trong nước ($\\rho = 1000\\text{ kg/m}^3, g = 10$): $F_A = 10\\text{ N} \\Rightarrow V = 10^{-3}\\text{ m}^3 = 1000\\text{ cm}^3$.",
            "traps": "Nhớ đổi đơn vị: $1\\text{ g/cm}^3 = 1000\\text{ kg/m}^3$, $1\\text{ cm}^3 = 10^{-6}\\text{ m}^3$. Lực ma sát trượt tỉ lệ với áp lực $N$, **không** phải lúc nào $N$ cũng bằng $mg$.",
            "keywords": "ma sat truot ma sat nghi trong luc luc cang day archimedes luc day luc ke phan luc"
          },
          {
            "name": "Hệ vật nối dây, Ròng rọc & Mặt phẳng nghiêng",
            "freq": "Rất hay gặp",
            "forms": "Tính gia tốc, lực căng dây, lực nén lên trục ròng rọc",
            "formula": "• Vật trượt xuống mặt phẳng nghiêng góc $\\alpha$ (có ma sát $\\mu$):<br>$$a = g(\\sin\\alpha - \\mu\\cos\\alpha)$$<br>• Hệ hai vật $m_1$ treo, $m_2$ trên bàn ngang qua ròng rọc:<br>$$a = \\frac{m_1 g - \\mu m_2 g}{m_1 + m_2}, \\qquad T = m_1(g - a)$$<br>• Lực nén lên trục ròng rọc (hai nhánh dây hợp góc $\\beta$): $F_r = 2T\\cos\\frac{\\beta}{2}$ (vuông góc $\\beta = 90^\\circ \\Rightarrow F_r = T\\sqrt{2}$).",
            "desc": "Hệ hai vật $m_1, m_2$ trên mặt ngang chịu lực kéo $F$: $a = \\frac{F - \\mu(m_1+m_2)g}{m_1+m_2}$; lực căng dây nối giữa hai vật $T = m_{sau}(a + \\mu g)$.",
            "example": "$m_1 = 1\\text{ kg}$ treo, $m_2 = 3\\text{ kg}$ trên bàn ($\\mu = 0{,}2, g = 10$): $a = \\frac{10-6}{4} = 1\\text{ m/s}^2$, $T = 9\\text{ N}$, $F_r = 9\\sqrt{2} \\approx 12{,}73\\text{ N}$.",
            "traps": "Khi tính lực nén lên trục ròng rọc, phải cộng **vectơ** hai lực căng dây hai nhánh (không phải lấy $T$ hay $2T$ tùy tiện).",
            "keywords": "rong roc mat phang nghieng he vat noi day luc cang day luc nen truc rong roc"
          },
          {
            "name": "Momen lực & Điều kiện cân bằng của vật rắn",
            "freq": "Cần nắm",
            "forms": "Cánh tay đòn, quy tắc momen lực",
            "formula": "• Momen lực: $$M = F\\cdot d$$ (đơn vị: $\\text{N}\\cdot\\text{m}$; $d$ là **cánh tay đòn** — khoảng cách từ trục quay đến giá của lực).<br>• Quy tắc momen lực: tổng momen làm vật quay theo chiều kim đồng hồ bằng tổng momen làm vật quay ngược chiều kim đồng hồ.<br>• Cân bằng vật rắn: $\\sum \\vec{F} = \\vec{0}$ và $\\sum M = 0$.",
            "desc": "Ngẫu lực là hệ hai lực song song, ngược chiều, cùng độ lớn tác dụng vào một vật: momen ngẫu lực $M = F\\cdot d$.",
            "example": "Đòn bẩy cân bằng khi $F_1 d_1 = F_2 d_2$.",
            "traps": "Cánh tay đòn $d$ phải vuông góc với **giá của lực**, không phải khoảng cách từ trục quay đến điểm đặt lực (trừ khi lực đã vuông góc với thanh).",
            "keywords": "momen luc canh tay don ngau luc can bang vat ran"
          }
        ]
      }
    ]
  },
  "chemistry": {
    "id": "chemistry",
    "name": "Hóa học 10",
    "icon": "🧪",
    "color": "#059669",
    "bg": "#ecfdf5",
    "sections": [
      {
        "title": "Chương 1: Cấu tạo nguyên tử & Các loại hạt cơ bản",
        "badge": "Trọng tâm Đề 01 – Đề 10",
        "items": [
          {
            "name": "1. Thành phần nguyên tử & Bài toán lập hệ phương trình hạt (p, n, e)",
            "freq": "100% đề thi Hóa học 10 có bài toán hạt",
            "forms": "Phần I, Phần II, Phần III (Điền số)",
            "formula": "• 3 LOẠI HẠT CƠ BẢN:<br>&nbsp;&nbsp;+ Proton ($p$): Ở hạt nhân, mang điện tích $+1$, khối lượng $m_p \\approx 1\\text{ amu}$<br>&nbsp;&nbsp;+ Electron ($e$): Ở lớp vỏ, mang điện tích $-1$, khối lượng rất nhỏ $m_e \\approx 0{,}00055\\text{ amu}$<br>&nbsp;&nbsp;+ Neutron ($n$): Ở hạt nhân, KHÔNG mang điện ($q = 0$), khối lượng $m_n \\approx 1\\text{ amu}$<br>• Nguyên tử trung hòa về điện: Số hạt mang điện dương = số hạt mang điện âm $$p = e = Z$$ (với $Z$ là số hiệu nguyên tử).<br><br>★ HỆ PHƯƠNG TRÌNH HẠT KINH ĐIỂN TRONG ĐỀ THI:<br>$$\\begin{cases} 2Z + N = \\text{Tổng số hạt} \\\\ 2Z - N = \\text{Hạt mang điện nhiều hơn không mang điện} \\end{cases}$$<br>• Khối lượng nguyên tử: Tập trung gần như 100% ở hạt nhân vì khối lượng electron ở vỏ không đáng kể: $$m_{\\text{nguyên tử}} \\approx m_{\\text{hạt nhân}} \\approx (p + n) \\text{ amu}$$",
            "desc": "Kích thước nguyên tử khoảng $10^{-10}\\text{ m} = 0{,}1\\text{ nm}$, kích thước hạt nhân khoảng $10^{-14}\\text{ m} \\implies$ Nguyên tử có cấu tạo rỗng.",
            "example": "Nguyên tử nguyên tố $X$ có tổng số hạt là 40, trong đó số hạt mang điện nhiều hơn số hạt không mang điện là 12.<br>&rArr; Hệ: $\\begin{cases} 2Z + N = 40 \\\\ 2Z - N = 12 \\end{cases} \\implies 4Z = 52 \\implies Z = 13$ (Al, Nhôm) và $N = 14$.",
            "traps": "Đọc kĩ đề: \"Hạt mang điện\" là gồm CẢ PROTON VÀ ELECTRON (bằng $2Z$). Rất nhiều bạn chỉ tính $Z$ dẫn đến giải sai."
          },
          {
            "name": "2. Số khối A, Kí hiệu nguyên tử & Đồng vị",
            "freq": "100% đề thi Hóa học 10",
            "forms": "Phần I, Phần II, Phần III",
            "formula": "• SỐ KHỐI ($A$): Tổng số proton và neutron trong hạt nhân: $$A = Z + N$$<br>• KÍ HIỆU NGUYÊN TỬ: $${}_Z^A X$$ (Số trên là số khối $A$, số dưới là số hiệu $Z$).<br>• ĐỒNG VỊ: Là các nguyên tử của cùng một nguyên tố hóa học, có CÙNG số proton ($Z$) nhưng KHÁC số neutron ($N$), do đó số khối $A$ khác nhau.<br><br>★ CÔNG THỨC NGUYÊN TỬ KHỐI TRUNG BÌNH:<br>$$\\bar{A} = \\frac{A_1 \\cdot x_1 + A_2 \\cdot x_2 + \\dots + A_n \\cdot x_n}{100}$$ (với $x_1, x_2$ là phần trăm số nguyên tử của từng đồng vị, $\\sum x_i = 100\\%$).<br><br>★ BÀI TOÁN TÍNH % KHỐI LƯỢNG ĐỒNG VỊ TRONG HỢP CHẤT:<br>$$\\% m_{^{A_1}X} = \\frac{A_1 \\cdot x_1 \\cdot n_X}{M_{\\text{hợp chất}}} \\times 100\\%$$",
            "desc": "Các đồng vị có tính chất hóa học giống nhau (do cùng số e lớp ngoài cùng) nhưng tính chất vật lí khác nhau.",
            "example": "Clo có 2 đồng vị: $^{35}\\text{Cl}$ (chiếm $75\\%$) và $^{37}\\text{Cl}$ (chiếm $25\\%$).<br>&rArr; Nguyên tử khối trung bình của Clo: $\\bar{A} = \\frac{35 \\times 75 + 37 \\times 25}{100} = 35{,}5$.",
            "traps": "Cùng số $Z$ mới là đồng vị. Nếu hai nguyên tử có cùng số khối $A$ nhưng khác $Z$ (ví dụ ${}_{18}^{40}\\text{Ar}$ và ${}_{20}^{40}\\text{Ca}$) thì KHÔNG PHẢI là đồng vị của nhau."
          }
        ]
      },
      {
        "title": "Chương 2: Lớp, phân lớp electron & Cấu hình electron",
        "badge": "Trọng tâm Đề 01 – Đề 10",
        "items": [
          {
            "name": "1. Orbital nguyên tử (AO), Lớp & Phân lớp electron",
            "freq": "100% đề thi Hóa học 10",
            "forms": "Phần I, Phần II, Phần III",
            "formula": "• KHÁI NIỆM AO: Vùng không gian xung quanh hạt nhân mà tại đó xác suất tìm thấy electron là lớn nhất (khoảng $90\\%$).<br>• HÌNH DẠNG AO:<br>&nbsp;&nbsp;+ AO $s$: Có dạng hình cầu, tâm là hạt nhân.<br>&nbsp;&nbsp;+ AO $p$: Có dạng hình số 8 nổi, gồm 3 orbital định hướng theo 3 trục tọa độ: $p_x, p_y, p_z$.<br><br>★ SỐ ORBITAL VÀ ELECTRON TỐI ĐA TRONG PHÂN LỚP:<br>• Phân lớp $s$: Có 1 AO &rArr; Tối đa $2e$ ($s^2$)<br>• Phân lớp $p$: Có 3 AO &rArr; Tối đa $6e$ ($p^6$)<br>• Phân lớp $d$: Có 5 AO &rArr; Tối đa $10e$ ($d^{10}$)<br>• Phân lớp $f$: Có 7 AO &rArr; Tối đa $14e$ ($f^{14}$)<br><br>★ SỐ ELECTRON TỐI ĐA TRONG LỚP THỨ $n$ ($n \\le 4$): $$N_{\\max} = 2n^2$$<br>&nbsp;&nbsp;+ Lớp 1 ($K, n=1$): tối đa $2e$ &nbsp;|&nbsp; Lớp 2 ($L, n=2$): tối đa $8e$<br>&nbsp;&nbsp;+ Lớp 3 ($M, n=3$): tối đa $18e$ &nbsp;|&nbsp; Lớp 4 ($N, n=4$): tối đa $32e$",
            "desc": "Mỗi orbital chứa tối đa 2 electron có chiều tự quay (spin) ngược nhau (Nguyên lý loại trừ Pauli).",
            "example": "Lớp $M$ ($n = 3$) có 3 phân lớp là $3s, 3p, 3d$. Tổng số orbital trong lớp $M$ là $1 + 3 + 5 = 9$ AO. Số electron tối đa là $2(3^2) = 18e$.",
            "traps": "Phân biệt số electron tối đa trong PHÂN LỚP $p$ (là 6e) với số electron tối đa trong 1 ORBITAL $p$ (chỉ là 2e). Bất kì 1 AO nào cũng chỉ chứa tối đa 2e!"
          },
          {
            "name": "2. Cấu hình electron nguyên tử, Ion & Dự đoán tính chất",
            "freq": "100% đề thi có viết cấu hình e",
            "forms": "Phần I, Phần II, Phần III, Tự luận",
            "formula": "★ THỨ TỰ MỨC NĂNG LƯỢNG (Trật tự Klechkowski):<br>$$1s \\ 2s \\ 2p \\ 3s \\ 3p \\ 4s \\ 3d \\ 4p \\ 5s \\dots$$<br>(Sau khi điền theo năng lượng, nhớ sắp xếp lại theo thứ tự từng lớp: $3d$ viết trước $4s$).<br><br>★ 2 TRƯỜNG HỢP NGOẠI LỆ ĐẶC BIỆT CỰC HAY THI:<br>• Chromium ($Z = 24$): Bán bão hòa phân lớp $d$ bền hơn: $$[\\text{Ar}] 3d^5 4s^1 \\quad (\\text{không phải } 3d^4 4s^2)$$<br>• Copper ($Z = 29$): Bão hòa phân lớp $d$ bền hơn: $$[\\text{Ar}] 3d^{10} 4s^1 \\quad (\\text{không phải } 3d^9 4s^2)$$<br><br>★ CẤU HÌNH ELECTRON CỦA ION:<br>• Cation (ion dương $M^{n+}$): Mất electron ở LỚP NGOÀI CÙNG $4s$ trước rồi mới đến $3d$.<br>&nbsp;&nbsp;Ví dụ: $\\text{Fe} (Z=26): [\\text{Ar}]3d^6 4s^2 \\implies \\text{Fe}^{2+}: [\\text{Ar}]3d^6 \\implies \\text{Fe}^{3+}: [\\text{Ar}]3d^5$.<br>• Anion (ion âm $X^{m-}$): Nhận thêm $m$ electron vào phân lớp ngoài cùng: $\\text{Cl}^- [\\text{Ne}]3s^2 3p^6$.<br><br>★ DỰ ĐOÁN TÍNH CHẤT QUA SỐ e LỚP NGOÀI CÙNG:<br>• 1, 2, 3 e ngoài cùng: Kim loại (trừ H, He, B)<br>• 5, 6, 7 e ngoài cùng: Phi kim<br>• 8 e ngoài cùng (hoặc 2e ở He): Khí hiếm bền vững",
            "desc": "Quy tắc Hund: Trong cùng phân lớp, các electron phân bố sao cho số electron độc thân là lớn nhất (các spin song song $\\uparrow$).",
            "example": "Nguyên tử Fe ($Z = 26$) có cấu hình $[\\text{Ar}]3d^6 4s^2$. Phân lớp $3d^6$ có 4 electron độc thân. Fe có 2e lớp ngoài cùng nên là kim loại.",
            "traps": "Khi viết cấu hình ion $\\text{Fe}^{2+}$, electron bị bứt ra từ phân lớp $4s$ trước (vì $4s$ ở ngoài cùng), không phải bứt từ $3d$! Cấu hình $\\text{Fe}^{2+}$ là $[\\text{Ar}]3d^6$ (không còn $4s$)."
          }
        ]
      },
      {
        "title": "Chương 3: Bảng tuần hoàn & Quy luật biến đổi tuần hoàn",
        "badge": "Trọng tâm Đề 01 – Đề 10",
        "items": [
          {
            "name": "1. Cấu tạo Bảng tuần hoàn & Cách xác định vị trí",
            "freq": "100% đề thi có xác định vị trí trong BTH",
            "forms": "Phần I, Phần II, Phần III",
            "formula": "• Ô NGUYÊN TỐ: Số thứ tự ô = Số hiệu nguyên tử $Z$ (số proton).<br>• CHU KÌ: Số thứ tự chu kì = Số LỚP electron (từ chu kì 1 đến 7).<br>• NHÓM:<br>&nbsp;&nbsp;+ Nhóm A (nguyên tố $s, p$): Số thứ tự nhóm = Số electron LỚP NGOÀI CÙNG.<br>&nbsp;&nbsp;+ Nhóm B (nguyên tố $d, f$): Có cấu hình $(n-1)d^a ns^b$. Đặt tổng $S = a + b$:<br>&nbsp;&nbsp;&nbsp;&nbsp;* $S < 8 \\implies$ Nhóm $S\\text{B}$ (ví dụ $3d^3 4s^2 \\to$ nhóm VB)<br>&nbsp;&nbsp;&nbsp;&nbsp;* $S \\in \\{8, 9, 10\\} \\implies$ Nhóm VIIIB<br>&nbsp;&nbsp;&nbsp;&nbsp;* $S = 11 \\implies$ Nhóm IB &nbsp;|&nbsp; $S = 12 \\implies$ Nhóm IIB",
            "desc": "Bảng tuần hoàn gồm 118 nguyên tố, 7 chu kì (3 chu kì nhỏ 1, 2, 3; 4 chu kì lớn 4, 5, 6, 7) và 8 nhóm A, 8 nhóm B.",
            "example": "• Nguyên tố Al ($Z = 13$): $1s^2 2s^2 2p^6 3s^2 3p^1$. Ô 13, chu kì 3 (3 lớp e), nhóm IIIA (3e lớp ngoài cùng).<br>• Nguyên tố Cu ($Z = 29$): $[\\text{Ar}]3d^{10} 4s^1$. Ô 29, chu kì 4 (4 lớp e), nhóm IB (vì $S = 10 + 1 = 11$).",
            "traps": "Xác định nhóm B: Nếu phân lớp $d$ đã bão hòa $3d^{10}$ thì chỉ nhìn số e ở $4s^1$ (nhóm IB) hoặc $4s^2$ (nhóm IIB)."
          },
          {
            "name": "2. Quy luật biến đổi tuần hoàn tính chất các nguyên tố",
            "freq": "100% đề thi Hóa học 10 có câu so sánh tính chất",
            "forms": "Phần I, Phần II (Đúng/Sai)",
            "formula": "★ TRONG MỘT CHU KÌ (Đi từ TRÁI sang PHẢI, $Z$ tăng dần):<br>• Bán kính nguyên tử: GIẢM DẦN &nbsp;|&nbsp; Độ âm điện: TĂNG DẦN<br>• Tính kim loại: GIẢM DẦN &nbsp;|&nbsp; Tính phi kim: TĂNG DẦN<br>• Tính base của oxide/hydroxide: GIẢM DẦN &nbsp;|&nbsp; Tính acid: TĂNG DẦN<br><br>★ TRONG MỘT NHÓM A (Đi từ TRÊN xuống DƯỚI, $Z$ tăng dần):<br>• Bán kính nguyên tử: TĂNG DẦN &nbsp;|&nbsp; Độ âm điện: GIẢM DẦN<br>• Tính kim loại: TĂNG DẦN &nbsp;|&nbsp; Tính phi kim: GIẢM DẦN<br>• Tính base của oxide/hydroxide: TĂNG DẦN &nbsp;|&nbsp; Tính acid: GIẢM DẦN<br><br>★ NGUYÊN TẮC VÀNG:<br>• Bán kính và Tính kim loại luôn biến đổi CÙNG CHIỀU.<br>• Độ âm điện và Tính phi kim luôn biến đổi CÙNG CHIỀU.",
            "desc": "Phi kim mạnh nhất là Flo (F, độ âm điện lớn nhất = 3,98). Kim loại kiềm mạnh nhất là Franxi (Fr) hoặc Xesi (Cs).",
            "example": "So sánh tính kim loại của Na ($Z=11$), Mg ($Z=12$), Al ($Z=13$): Trong cùng chu kì 3, từ trái qua phải tính kim loại giảm dần $\\implies \\text{Na} > \\text{Mg} > \\text{Al}$.",
            "traps": "Tránh nhầm lẫn: Tính acid của oxide cao nhất tăng từ trái sang phải trong chu kì (ví dụ $\\text{SiO}_2 < \\text{P}_2\\text{O}_5 < \\text{SO}_3 < \\text{Cl}_2\\text{O}_7$)."
          },
          {
            "name": "3. Hóa trị cao nhất với Oxygen & Hợp chất khí với Hydrogen",
            "freq": "100% đề thi có câu hỏi hóa trị oxide/hydroxide",
            "forms": "Phần I, Phần II, Phần III",
            "formula": "• Hóa trị cao nhất với oxygen = Số thứ tự nhóm A ($n$ từ 1 đến 7)<br>&nbsp;&nbsp;+ Nhóm IA: $\\text{R}_2\\text{O}$ &nbsp;|&nbsp; Nhóm IIA: $\\text{RO}$ &nbsp;|&nbsp; Nhóm IIIA: $\\text{R}_2\\text{O}_3$<br>&nbsp;&nbsp;+ Nhóm IVA: $\\text{RO}_2$ &nbsp;|&nbsp; Nhóm VA: $\\text{R}_2\\text{O}_5$ &nbsp;|&nbsp; Nhóm VIA: $\\text{RO}_3$ &nbsp;|&nbsp; Nhóm VIIA: $\\text{R}_2\\text{O}_7$<br><br>• Hóa trị trong hợp chất khí với hydrogen (phi kim nhóm IVA đến VIIA): $$8 - n$$<br>&nbsp;&nbsp;+ Nhóm IVA: $\\text{RH}_4$ &nbsp;|&nbsp; Nhóm VA: $\\text{RH}_3$ &nbsp;|&nbsp; Nhóm VIA: $\\text{H}_2\\text{R}$ &nbsp;|&nbsp; Nhóm VIIA: $\\text{HR}$<br><br>★ HỆ THỨC: $$\\text{Hóa trị với O} + \\text{Hóa trị với H} = 8$$",
            "desc": "Dựa vào hóa trị cao nhất với O hoặc hợp chất khí với H để lập phương trình tính khối lượng mol nguyên tử của $R$.",
            "example": "Nguyên tố $R$ thuộc nhóm VIA &rArr; Hóa trị cao nhất với oxygen là 6 (công thức $\\text{RO}_3$), hóa trị với hydrogen là $8 - 6 = 2$ (công thức $\\text{H}_2\\text{R}$). Trong $\\text{RO}_3$, oxygen chiếm $60\\%$ khối lượng &rArr; $\\frac{48}{R + 48} = 0{,}6 \\implies R = 32$ (Lưu huỳnh, S).",
            "traps": "Kim loại nhóm IA, IIA, IIIA KHÔNG tạo hợp chất khí với hydrogen (chỉ có phi kim từ nhóm IVA đến VIIA mới có hợp chất khí với H)."
          }
        ]
      },
      {
        "title": "Chương 4: Liên kết hóa học (Quy tắc octet, Ion, Cộng hóa trị, Hydrogen)",
        "badge": "Cuối kì I · Trọng tâm",
        "items": [
          {
            "name": "Quy tắc octet & Sự hình thành ion, Liên kết ion",
            "freq": "Chắc chắn có",
            "forms": "Dự đoán điện tích ion, viết công thức hợp chất ion, tinh thể NaCl",
            "formula": "• Nguyên tử có xu hướng nhường/nhận/góp chung electron để đạt $8\\text{ e}$ lớp ngoài cùng bền vững (khí hiếm; riêng H, Li đạt $2\\text{ e}$).<br>• Kim loại điển hình (IA, IIA, IIIA) nhường $e \\to$ **cation** ($\\text{Na}^+, \\text{Mg}^{2+}, \\text{Al}^{3+}$).<br>• Phi kim điển hình (VIA, VIIA) nhận $e \\to$ **anion** ($\\text{O}^{2-}, \\text{S}^{2-}, \\text{F}^-, \\text{Cl}^-$).<br>• Liên kết ion = lực hút tĩnh điện giữa các ion mang điện tích trái dấu.",
            "desc": "Hợp chất ion (vd $\\text{NaCl}$) tồn tại dạng tinh thể rắn lập phương, nhiệt độ nóng chảy/sôi cao, tan tốt trong nước; **không dẫn điện ở trạng thái rắn**, dẫn điện khi nóng chảy hoặc tan trong nước.",
            "example": "Các ion có $10\\text{ e}$ giống Ne: $\\text{F}^-, \\text{O}^{2-}, \\text{N}^{3-}, \\text{Na}^+, \\text{Mg}^{2+}, \\text{Al}^{3+}$.",
            "traps": "Bẫy đề hay gặp: trong tinh thể $\\text{NaCl}$, số phối trí (số ion trái dấu bao quanh gần nhất) là **$6$**, không phải $8$! Ion dương là cation, ion âm là anion.",
            "keywords": "octet ion cation anion lien ket ion tinh the nacl dan dien nhiet do nong chay"
          },
          {
            "name": "Liên kết cộng hóa trị, Hiệu độ âm điện & Công thức Lewis",
            "freq": "Chắc chắn có",
            "forms": "Phân loại liên kết theo hiệu độ âm điện, liên kết cho–nhận",
            "formula": "Hiệu độ âm điện $\\Delta\\chi = |\\chi_A - \\chi_B|$:<br>• $0 \\le \\Delta\\chi < 0{,}4$: cộng hóa trị **không phân cực** (vd $\\text{H}_2, \\text{Cl}_2, \\text{O}_2, \\text{N}_2$).<br>• $0{,}4 \\le \\Delta\\chi < 1{,}7$: cộng hóa trị **có cực** (vd $\\text{HCl}, \\text{H}_2\\text{O}, \\text{NH}_3$).<br>• $\\Delta\\chi \\ge 1{,}7$: **liên kết ion** (vd $\\text{NaCl}, \\text{KCl}, \\text{CaO}$).",
            "desc": "Liên kết đơn ($1$ cặp e chung): $\\text{H}_2, \\text{Cl}_2, \\text{F}_2$. Liên kết đôi ($2$ cặp e chung): $\\text{O}_2, \\text{CO}_2$. Liên kết ba ($3$ cặp e chung): $\\text{N}_2$. Liên kết **cho – nhận** có trong $\\text{HNO}_3, \\text{H}_2\\text{SO}_4, \\text{NH}_4^+$.",
            "example": "Độ âm điện: $\\text{Na}(0{,}93), \\text{H}(2{,}20), \\text{Cl}(3{,}16), \\text{O}(3{,}44) \\Rightarrow \\Delta\\chi(\\text{NaCl}) = 2{,}23 > \\Delta\\chi(\\text{H}_2\\text{O}) = 1{,}24 > \\Delta\\chi(\\text{HCl}) = 0{,}96$.",
            "traps": "Phân tử $\\text{CO}_2$ có liên kết $\\text{C}=\\text{O}$ phân cực, nhưng do cấu tạo **thẳng** đối xứng nên cả phân tử $\\text{CO}_2$ **không phân cực**!",
            "keywords": "cong hoa tri phan cuc khong phan cuc hieu do am dien lewis cho nhan lien ket don doi ba"
          },
          {
            "name": "Sự xen phủ orbital nguyên tử & Liên kết $\\sigma$, $\\pi$",
            "freq": "Rất hay gặp",
            "forms": "Nhận diện xen phủ s-s, s-p, p-p; đếm liên kết sigma, pi",
            "formula": "• Xen phủ **trục** tạo liên kết $\\sigma$ (bền hơn):<br>&nbsp;&nbsp;+ $s\\text{–}s$: trong $\\text{H}_2$.<br>&nbsp;&nbsp;+ $s\\text{–}p$: trong $\\text{HCl}, \\text{HF}$.<br>&nbsp;&nbsp;+ $p\\text{–}p$: trong $\\text{Cl}_2, \\text{F}_2$.<br>• Xen phủ **bên** tạo liên kết $\\pi$ (kém bền hơn $\\sigma$).<br>• Đếm nhanh: liên kết đơn = $1\\sigma$; đôi = $1\\sigma + 1\\pi$; ba = $1\\sigma + 2\\pi$.",
            "desc": "Các chất chỉ có liên kết đơn ($\\text{CH}_4, \\text{H}_2\\text{O}, \\text{C}_2\\text{H}_6, \\text{NH}_3$) chỉ chứa liên kết $\\sigma$.",
            "example": "Phân tử $\\text{N}_2$ ($\\text{N}\\equiv\\text{N}$) có $1$ liên kết $\\sigma$ và $2$ liên kết $\\pi$.",
            "traps": "Liên kết đôi luôn gồm $1\\sigma + 1\\pi$ (không phải $2\\pi$). Chỉ có xen phủ trục mới tạo liên kết $\\sigma$.",
            "keywords": "xen phu orbital s-s s-p p-p sigma pi xen phu truc xen phu ben"
          },
          {
            "name": "Liên kết hydrogen & Tương tác van der Waals",
            "freq": "Rất hay gặp",
            "forms": "Chất tạo được liên kết hydrogen, giải thích nhiệt độ sôi / độ tan",
            "formula": "• **Liên kết hydrogen** ($\\text{X}-\\text{H}\\cdots\\text{Y}$): xuất hiện giữa nguyên tử $\\text{H}$ (đang liên kết với $\\text{N}, \\text{O}$ hoặc $\\text{F}$) với nguyên tử $\\text{N}, \\text{O}, \\text{F}$ khác có cặp e tự do.<br>• Làm **tăng mạnh nhiệt độ sôi** và **tăng độ tan trong nước** (vd $\\text{H}_2\\text{O}, \\text{HF}, \\text{NH}_3, \\text{C}_2\\text{H}_5\\text{OH}$).<br>• **Tương tác van der Waals**: lực hút tĩnh điện yếu giữa các phân tử, tăng theo khối lượng phân tử và diện tích tiếp xúc.",
            "desc": "Giải thích vì sao ethanol ($\\text{C}_2\\text{H}_5\\text{OH}$) tan vô hạn trong nước: do tạo được liên kết hydrogen với nước.",
            "example": "Trong dãy $\\text{C}_2\\text{H}_6, \\text{H}_2\\text{O}, \\text{NH}_3, \\text{PF}_3, \\text{C}_2\\text{H}_5\\text{OH}$, có $3$ chất tạo liên kết hydrogen là $\\text{H}_2\\text{O}, \\text{NH}_3, \\text{C}_2\\text{H}_5\\text{OH}$.",
            "traps": "$\\text{CH}_4, \\text{PH}_3, \\text{H}_2\\text{S}, \\text{HCl}, \\text{HBr}, \\text{HI}$ **không** tạo liên kết hydrogen liên phân tử (S, P, Cl, C không đủ độ âm điện lớn/bán kính nhỏ như N, O, F).",
            "keywords": "lien ket hydrogen van der waals nhiet do soi do tan ethanol nuoc"
          },
          {
            "name": "Khái niệm phản ứng oxi hóa – khử (mở rộng cuối kì)",
            "freq": "Cần nắm",
            "forms": "Xác định số oxi hóa, chất khử, chất oxi hóa",
            "formula": "• Quy tắc nhớ nhanh: **“Khử cho – O nhận”**<br>&nbsp;&nbsp;+ **Chất khử**: nhường electron, số oxi hóa **tăng** (bị oxi hóa).<br>&nbsp;&nbsp;+ **Chất oxi hóa**: nhận electron, số oxi hóa **giảm** (bị khử).<br>• Bảo toàn electron: $$\\sum n_{e\\text{ nhường}} = \\sum n_{e\\text{ nhận}}$$",
            "desc": "Tổng số oxi hóa trong phân tử trung hòa bằng $0$; trong ion đa nguyên tử bằng điện tích ion.",
            "example": "Trong $\\text{H}_2\\text{SO}_4$, số oxi hóa của S là $+6$.",
            "traps": "Chất khử bị oxi hóa (số oxi hóa tăng), chất oxi hóa bị khử (số oxi hóa giảm) — không được đảo ngược tên gọi.",
            "keywords": "oxi hoa khu so oxi hoa chat khu chat oxi hoa bao toan electron"
          }
        ]
      }
    ]
  },
  "agriculture": {
    "id": "agriculture",
    "name": "Công nghệ NN 10",
    "icon": "CN",
    "color": "var(--subject-agriculture-ink)",
    "bg": "var(--subject-agriculture-tint)",
    "sections": [
      {
        "title": "Chủ đề 3: Phân bón (Bài 7 – Bài 8)",
        "badge": "Cuối kì I · Trọng tâm",
        "items": [
          {
            "name": "Phân biệt phân hóa học, phân hữu cơ và phân vi sinh vật",
            "freq": "Chắc chắn có",
            "forms": "Đặc điểm, công dụng bón lót / bón thúc, bảo quản",
            "formula": "• **Phân hóa học**: dễ tan (trừ phân lân), hàm lượng dinh dưỡng cao, hiệu quả nhanh → chủ yếu **bón thúc**. Bón liên tục nhiều năm làm **đất chua và chai cứng**.<br>• **Phân hữu cơ**: thành phần dinh dưỡng đa dạng nhưng hàm lượng thấp, khó tan, phân giải chậm → chủ yếu **bón lót**, cần **ủ hoai** trước khi bón; giúp cải tạo đất.<br>• **Phân vi sinh vật**: chứa chủng vi sinh vật đặc hiệu giúp chuyển hóa dinh dưỡng khó tiêu; bón tùy từng loại cây, loại đất (không trộn chung phân hóa học).",
            "desc": "Ý nghĩa chỉ số **NPK 20-20-15**: đạm (N) chiếm 20%, lân (P₂O₅) chiếm 20%, kali (K₂O) chiếm 15%. Phân **đạm** hợp rau ăn lá (hơ lửa có mùi khai NH₃); phân **kali** giúp cây chống rét đậm.",
            "example": "Sản xuất rau sạch: kết hợp phân hóa học với phân hữu cơ, bón đúng liều lượng và **đảm bảo thời gian cách li**.",
            "traps": "Bảo quản phân hóa học: nơi khô ráo, **tránh ánh nắng trực tiếp và xa nguồn lửa**; không để trực tiếp nền đất/xi măng và không trộn chung tùy tiện.",
            "keywords": "phan bon hoa hoc huu co vi sinh npk dam lan kali bon lot bon thuc bao quan cai tao dat"
          },
          {
            "name": "Ứng dụng công nghệ cao trong sản xuất phân bón (Bài 8)",
            "freq": "Rất hay gặp",
            "forms": "Phân nano, phân tan chậm có kiểm soát, phân hữu cơ vi sinh",
            "formula": "• **Phân bón nano**: kích thước hạt siêu nhỏ (cỡ nguyên tử, phân tử, siêu phân tử), dễ xuyên qua vách tế bào → tỉ lệ hấp thụ có thể đạt tới **90%**. Cách dùng phổ biến nhất: **phun qua lá**.<br>• **Phân tan chậm có kiểm soát**: có **vỏ bọc polymer** giúp kiểm soát mức độ tan, hạn chế rửa trôi.<br>• **Phân hữu cơ vi sinh**: phối trộn vi sinh vật đặc hiệu với chất nền hữu cơ, hiệu quả nhanh hơn phân hữu cơ thường.",
            "desc": "Công nghệ cao dùng trong sản xuất phân bón gồm: công nghệ vi sinh, công nghệ nano, công nghệ lí – hóa.",
            "example": "Phân nano đạt hiệu quả cao nhất nhờ kích thước siêu nhỏ dễ hấp thụ qua tế bào lá.",
            "traps": "**Công nghệ gene** KHÔNG được sử dụng để sản xuất phân bón.",
            "keywords": "phan nano tan cham co kiem soat vo boc polymer phun qua la cong nghe cao huu co vi sinh"
          },
          {
            "name": "Nguyên tắc sử dụng phân bón hiệu quả (“nhìn trời, nhìn đất, nhìn cây”)",
            "freq": "Hay gặp tự luận",
            "forms": "Phân tích nguyên nhân thoái hóa đất, đề xuất giải pháp bền vững",
            "formula": "• **Nhìn trời (thời tiết)**: tránh bón khi nắng nóng, mưa lớn hoặc giá rét.<br>• **Nhìn đất**: căn cứ đặc tính đất (chua phèn, kiềm, mặn) và độ phì nhiêu (nghèo/giàu dinh dưỡng).<br>• **Nhìn cây**: căn cứ loại cây, giai đoạn sinh trưởng và tình trạng cây.",
            "desc": "Bón phân đạm liên tục nhiều năm làm mất cân bằng dinh dưỡng, đất chua – chai cứng, hại hệ vi sinh vật đất. Khắc phục: bón cân đối, tăng phân hữu cơ & vi sinh, luân canh, cải tạo đất.",
            "example": "Cây trồng mùa rét đậm cần tăng cường kali thay vì chỉ bón đạm.",
            "traps": "Không bón phân vi sinh vật phân giải chất hữu cơ bằng cách phun lên lá — phải bón trực tiếp vào đất.",
            "keywords": "nhin troi nhin dat nhin cay thoai hoa dat chua chai cung bon phan ben vung"
          }
        ]
      },
      {
        "title": "Chủ đề 4: Công nghệ giống cây trồng (Bài 9 – Bài 11)",
        "badge": "Cuối kì I · Trọng tâm",
        "items": [
          {
            "name": "Giống cây trồng & Yếu tố ảnh hưởng đến tính trạng (Bài 9)",
            "freq": "Chắc chắn có",
            "forms": "Vai trò giống, vật liệu nhân giống, ảnh hưởng môi trường (Hình 9.5)",
            "formula": "$$\\text{Tính trạng giống} = \\text{Kiểu gene} + \\text{Môi trường}$$<br>• **Kiểu gene**: yếu tố quyết định chủ yếu và **di truyền** cho đời sau.<br>• **Môi trường**: góp phần tạo sự khác biệt nhưng **không di truyền**.",
            "desc": "Tăng số vụ trong năm → cần giống **ngắn ngày, thích ứng rộng, chống chịu tốt**. Thu hoạch bằng máy → cần **chín tập trung, đồng đều, thân thấp gọn**. Vật liệu nhân giống có hiệu suất cao nhất là **mô tế bào**.",
            "example": "Hai quả bí đỏ trên cùng một cây (Hình 9.5) có màu vàng đậm và vàng nhạt khác nhau do **giống + ánh sáng**.",
            "traps": "Giống cây trồng KHÔNG có vai trò “tăng sức mua sản phẩm”.",
            "keywords": "giong cay trong tinh trang gene moi truong bi do anh sang ngan ngay thu hoach may mo te bao"
          },
          {
            "name": "Phương pháp chọn, tạo giống cây trồng (Bài 10)",
            "freq": "Chắc chắn có",
            "forms": "So sánh ưu/nhược điểm, quy trình tạo giống đột biến, đa bội thể, chuyển gene",
            "formula": "• **Chọn giống**: chọn lọc hỗn hợp / chọn lọc cá thể (tuyển lựa từ giống sẵn có).<br>• **Tạo giống**:<br>&nbsp;&nbsp;+ **Đột biến gene**: dùng tia X/gamma, hóa chất; quy trình: xử lí mẫu → xử lí tác nhân đột biến → chọn lọc → tạo giống mới. Hạn chế: tỉ lệ biến dị có lợi thấp.<br>&nbsp;&nbsp;+ **Đa bội thể**: tác nhân **colchicine** (vd dưa hấu không hạt tam bội $3n$). Hạn chế: tỉ lệ giống bất dục cao.<br>&nbsp;&nbsp;+ **Chuyển gene**: chuyển DNA tái tổ hợp (vd giống kháng sâu bệnh). Hạn chế: kĩ thuật cao, thiết bị phức tạp.<br>&nbsp;&nbsp;+ **Lai xa**: lai khác loài, con lai thường **bất thụ**.",
            "desc": "**Ưu thế lai**: con lai F1 có tính trạng vượt trội so với bố mẹ. **Nuôi cấy mô tế bào**: tạo giống sạch bệnh, giữ nguyên đặc tính di truyền của cây mẹ.",
            "example": "Dưa hấu tam bội ($3n$) tạo bằng phương pháp **đa bội thể** (dùng colchicine).",
            "traps": "Phân biệt rõ **hạn chế lớn nhất**: đa bội thể → *bất dục cao*; đột biến gene → *biến dị có lợi thấp*; chuyển gene → *kĩ thuật cao, thiết bị phức tạp*.",
            "keywords": "chon giong tao giong dot bien gene da boi the colchicine chuyen gene lai xa uu the lai nuoi cay mo"
          },
          {
            "name": "Phương pháp nhân giống cây trồng (Bài 11)",
            "freq": "Rất hay gặp",
            "forms": "Giâm, chiết, ghép, hạt — quy trình và đối tượng cây trồng",
            "formula": "• **Giâm cành** (hoa hồng, hoa giấy): chọn cành mẹ → cắt $10\\text{–}15\\text{ cm}$, tỉa bớt lá (giảm thoát hơi nước) → nhúng chất kích thích ra rễ → cắm nền giâm sâu $2\\text{–}5\\text{ cm}$ → tưới giữ ẩm.<br>• **Chiết cành** (cam, chanh, bưởi): tạo cây mới từ cành vẫn còn trên cây mẹ.<br>• **Ghép cành**: gắn cành/mắt/chồi lên gốc ghép (thường chọn **giống địa phương** chống chịu tốt).<br>• **Nhân giống bằng hạt** (lúa, ngô, rau cải): giữ tính đa dạng, tuổi thọ cao nhưng phân li tính trạng.",
            "desc": "Nhân giống vô tính (giâm, chiết, ghép, nuôi cấy mô) giữ nguyên đặc tính di truyền của cây mẹ và **rút ngắn thời gian sinh trưởng, cho thu hoạch sớm hơn** nhân giống hữu tính (bằng hạt).",
            "example": "Cắt cành giâm vát một góc $30^\\circ$ và cắt bớt lá giúp tăng tỉ lệ sống, hạn chế mất nước.",
            "traps": "Bẫy phổ biến: nhân giống vô tính cho thu hoạch **sớm hơn** (không phải muộn hơn) so với trồng bằng hạt.",
            "keywords": "nhan giong giam canh chiet canh ghep canh hat vo tinh huu tinh goc ghep dia phuong"
          }
        ]
      }
    ]
  }
};

const HANDBOOK_SUBJECT_KEY = 'hoctap-handbook-subject';
const HANDBOOK_MONOGRAMS = {
  math: 'TO',
  physics: 'VL',
  chemistry: 'HH',
  agriculture: 'CN'
};

function escapeHandbookHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[c]));
}

function buildHandbookContentHtml(activeSubject, filterQuery) {
  const query = (filterQuery || '').trim().toLowerCase();
  const safeQuery = escapeHandbookHtml((filterQuery || '').trim());
  const subj = handbookData[activeSubject];
  if (!subj) return '';

  const matchingSections = subj.sections.map((sec, sectionIndex) => {
    const filteredItems = sec.items.filter(item => {
      if (!query) return true;
      return item.name.toLowerCase().includes(query) ||
             item.formula.toLowerCase().includes(query) ||
             item.desc.toLowerCase().includes(query) ||
             (item.example && item.example.toLowerCase().includes(query)) ||
             (item.traps && item.traps.toLowerCase().includes(query)) ||
             (item.freq && item.freq.toLowerCase().includes(query)) ||
             (item.forms && item.forms.toLowerCase().includes(query)) ||
             (item.keywords && item.keywords.toLowerCase().includes(query)) ||
             sec.title.toLowerCase().includes(query);
    });

    if (filteredItems.length === 0) return '';

    const itemsHtml = filteredItems.map((item, itemIndex) => `
      <details class="handbook-item-card${item.formula.includes('handbook-table') ? ' handbook-item-wide' : ''}${item.lesson ? ' handbook-item-lesson' : ''}" ${query || (sectionIndex === 0 && itemIndex === 0) ? 'open' : ''}>
        <summary class="handbook-item-summary">
          <span class="handbook-item-title">${item.name}</span>
          <span class="handbook-item-summary-meta">
            ${item.freq ? `<span class="handbook-freq-badge">${item.freq}</span>` : ''}
            <span class="handbook-item-chevron" aria-hidden="true"></span>
          </span>
        </summary>
        <div class="handbook-item-content">
          ${item.forms ? `<div class="handbook-forms-line"><b>Dạng đề thi:</b> ${item.forms}</div>` : ''}
          <div class="handbook-reading-grid">
            <div class="handbook-core-content">
              <div class="formula-box">${item.formula}</div>
              <div class="handbook-item-desc">${item.desc}</div>
            </div>
            ${(item.example || item.reference || item.traps) ? `
              <aside class="handbook-note-stack">
                ${item.example ? `
                  <div class="example-box">
                    <span class="example-title">VÍ DỤ TRONG TÀI LIỆU</span>
                    <p>${item.example}</p>
                  </div>
                ` : ''}
                ${item.reference ? `<div class="handbook-reference">Đối chiếu: ${item.reference}</div>` : ''}
                ${item.traps ? `
                  <div class="trap-box">
                    <span class="trap-title">LƯU Ý KHI LÀM BÀI</span>
                    <p>${item.traps}</p>
                  </div>
                ` : ''}
              </aside>
            ` : ''}
          </div>
        </div>
      </details>
    `).join('');

    return `
      <section class="handbook-chapter-card" id="hb-${subj.id}-section-${sectionIndex}">
        <div class="handbook-chapter-head">
          <h3>${sec.title}</h3>
          <span class="badge" data-subject="${subj.id}">${sec.badge}</span>
        </div>
        <div class="handbook-grid">
          ${itemsHtml}
        </div>
      </section>
    `;
  }).filter(Boolean).join('');

  if (!matchingSections) {
    return `
      <div class="notice handbook-empty-state">
        <span class="ui-icon nav-icon-mask" style="--nav-icon:url('vendor/tabler/icons/search.svg');width:32px;height:32px;margin-bottom:8px;" aria-hidden="true"></span>
        <b>Không tìm thấy công thức phù hợp</b>
        <p>Không có kết quả nào khớp với từ khóa "<strong>${safeQuery}</strong>". Bạn hãy thử tìm bằng từ khóa khác hoặc xóa ô tìm kiếm.</p>
        <button type="button" class="btn btn-outline btn-sm" id="btn-handbook-clear-search">
          Xóa tìm kiếm
        </button>
      </div>
    `;
  }

  const monogram = HANDBOOK_MONOGRAMS[subj.id] || '10';
  const totalLessons = subj.sections.reduce((total, section) => total + section.items.length, 0);

  return `
    <div class="handbook-subject-block" id="hb-${subj.id}" data-subject="${subj.id}">
      <div class="handbook-subject-header">
        <div class="table-user-cell">
          <span class="handbook-subject-icon" data-subject="${subj.id}">${monogram}</span>
          <div>
            <h2>${subj.name}</h2>
            <small>Công thức, cách dùng và các điểm cần chú ý khi làm bài</small>
            ${subj.source ? `<p class="handbook-source">${subj.source}${subj.sourceHref ? ` <a href="${subj.sourceHref}" target="_blank" rel="noopener noreferrer">${subj.sourceLabel || 'Mở tài liệu nguồn'}</a>` : ''}</p>` : ''}
          </div>
        </div>
        <div class="handbook-subject-actions">
          <button type="button" class="btn btn-outline btn-sm" onclick="toggleHandbookDetails(true)">Mở tất cả</button>
          <button type="button" class="btn btn-outline btn-sm" onclick="toggleHandbookDetails(false)">Thu gọn</button>
        </div>
      </div>
      ${!query ? `
        <nav class="handbook-section-nav" aria-label="Mục lục nhanh ${subj.name}">
          <span>Mục lục:</span>
          ${subj.sections.map((sec, index) => `<button type="button" onclick="document.getElementById('hb-${subj.id}-section-${index}')?.scrollIntoView({behavior:'smooth',block:'start'})">${sec.title.replace(/^Bài\s+\d+\s*·\s*/i, '')}</button>`).join('')}
        </nav>
      ` : ''}
      ${matchingSections}
    </div>
  `;
}

function renderHandbookMath(container) {
  if (!container) return;
  try {
    if (typeof renderMathInElement === 'function') {
      renderMathInElement(container, {
        delimiters: [
          { left: '$$', right: '$$', display: true },
          { left: '$', right: '$', display: false }
        ],
        throwOnError: false
      });
    }
  } catch (err) {
    console.warn('KaTeX render error:', err);
  }
}

function updateHandbookContent(activeSubject, filterQuery) {
  const area = document.querySelector('.handbook-content-area');
  if (!area) return;
  area.innerHTML = buildHandbookContentHtml(activeSubject, filterQuery);
  renderHandbookMath(area);
  const clearBtn = document.getElementById('btn-handbook-clear-search');
  if (clearBtn) {
    clearBtn.onclick = () => {
      const input = document.getElementById('handbookSearchInput');
      if (input) {
        input.value = '';
        input.focus();
      }
      updateHandbookContent(activeSubject, '');
    };
  }
}

function renderHandbook(selectedSubject, filterQuery) {
  if (typeof window !== 'undefined' && window.auth && !window.auth.requireAuth('handbook')) return;
  window.currentView = 'handbook';
  if (typeof setNav === 'function') setNav('handbook');

  // Mỗi lần chỉ hiển thị một môn; mặc định Toán 10 hoặc môn vừa xem gần nhất.
  let fallbackSubject = 'math';
  try {
    const savedSubject = sessionStorage.getItem(HANDBOOK_SUBJECT_KEY);
    if (savedSubject && Object.prototype.hasOwnProperty.call(handbookData, savedSubject)) {
      fallbackSubject = savedSubject;
    }
  } catch (_) {}

  const activeSubject = (selectedSubject && selectedSubject !== 'all' && Object.prototype.hasOwnProperty.call(handbookData, selectedSubject))
    ? selectedSubject
    : (Object.prototype.hasOwnProperty.call(handbookData, fallbackSubject) ? fallbackSubject : 'math');

  try {
    sessionStorage.setItem(HANDBOOK_SUBJECT_KEY, activeSubject);
  } catch (_) {}

  const safeQuery = escapeHandbookHtml((filterQuery || '').trim());
  const app = document.getElementById('app');
  if (!app) return;

  app.innerHTML = `
    <div class="content">
      <div class="handbook-container">
        <div class="handbook-hero">
          <div>
            <h1>Sổ tay Công thức & Lý thuyết Trọng tâm Cuối kì I (Lớp 10)</h1>
            <p>Mỗi môn là một trang riêng. Chọn môn cần học, tra cứu nhanh theo từ khóa và ghi nhớ những lỗi dễ gặp trong đề.</p>
          </div>
          <div>
            <button type="button" class="btn btn-secondary" onclick="window.print()">
              In / Lưu PDF
            </button>
          </div>
        </div>

        <div class="handbook-toolbar">
          <div class="handbook-tabs">
            ${Object.values(handbookData).map(s => [s.id, s.name]).map(([id, label]) => `<button type="button" class="btn ${activeSubject === id ? 'btn-primary' : 'btn-outline'} btn-sm" data-handbook-subject="${id}">${label}</button>`).join('')}
          </div>

          <div class="handbook-search-wrap">
            <input
              type="text"
              class="handbook-search-input"
              id="handbookSearchInput"
              placeholder="Tìm kiến thức: vectơ, trung vị, định luật Newton, Archimedes, liên kết ion, phân nano..."
              aria-label="Tìm kiến thức trong sổ tay"
              value="${safeQuery}"
            />
          </div>
        </div>

        <div class="handbook-content-area"></div>

        <div class="handbook-footer-cta">
          <div>
            <strong>Đã nắm vững lý thuyết và các lỗi dễ gặp?</strong>
            <span>Thực hành trong kho đề và xem lại đáp án, lời giải sau khi nộp bài.</span>
          </div>
          <a href="#subjects" class="btn btn-primary">
            Vào phòng luyện thi ngay
            <span class="ui-icon nav-icon-mask" style="--nav-icon:url('vendor/tabler/icons/arrow-right.svg')" aria-hidden="true"></span>
          </a>
        </div>
      </div>
    </div>
  `;

  updateHandbookContent(activeSubject, filterQuery || '');

  app.querySelectorAll('[data-handbook-subject]').forEach(btn => {
    btn.addEventListener('click', () => {
      const nextSubj = btn.dataset.handbookSubject;
      renderHandbook(nextSubj, '');
    });
  });

  const searchInput = document.getElementById('handbookSearchInput');
  if (searchInput) {
    let isComposing = false;
    let debounceTimer = null;

    const scheduleFilter = () => {
      if (debounceTimer) clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        updateHandbookContent(activeSubject, searchInput.value);
      }, 180);
    };

    searchInput.addEventListener('compositionstart', () => {
      isComposing = true;
    });

    searchInput.addEventListener('compositionend', () => {
      isComposing = false;
      scheduleFilter();
    });

    searchInput.addEventListener('input', (e) => {
      if (isComposing || (e && e.isComposing)) return;
      scheduleFilter();
    });
  }

  const crumb = document.getElementById('crumb');
  if (crumb) {
    crumb.textContent = 'SỔ TAY CÔNG THỨC & LÝ THUYẾT';
  }
}

if (typeof window !== "undefined") {
  window.toggleHandbookDetails = function(open) {
    document.querySelectorAll('.handbook-content-area .handbook-item-card').forEach(item => {
      item.open = Boolean(open);
    });
  };
  window.renderHandbook = renderHandbook;
  window.handbookData = handbookData;
}
