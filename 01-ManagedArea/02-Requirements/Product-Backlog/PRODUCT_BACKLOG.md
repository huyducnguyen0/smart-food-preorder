# Product Backlog
Trạng thái: phạm vi của bản demo v1.0.0. Quy tắc theo [SRS](../SRS/SRS.md), bằng chứng theo [Test Results](../../04-Testing/Test-Results/README.md) và [Release](../../05-Releases/README.md).

## Input và cơ sở
- [Quy trình IT3180](../../../00-References/IT3180_PROJECT_PROCESS.md), Bước 5: story → estimate → NFR → ưu tiên → acceptance criteria → cập nhật và xác nhận lại.
- [Project Charter](../../01-ProjectManagement/Project-Charter/PROJECT_CHARTER.md), mục 4.4: phạm vi và 9 nguyên tắc nghiệp vụ.
- [Proposal Nhóm 15](../../../00-References/Proposal_Nhom15.pdf), mục 5.1, 7, 8.
- [WBS](../../01-ProjectManagement/WBS/WBS.md) nhóm 4, [Risk Register](../../01-ProjectManagement/Risk-Management/RISK_REGISTER.md).
- [SRS](../SRS/SRS.md): quy tắc nghiệp vụ BR-01–BR-33, trạng thái đơn, chức năng FR-01–FR-20, NFR.

Nguồn yêu cầu là mô hình do người dùng chọn cho dự án học phần, không phải kết quả khảo sát cửa hàng thật.

## Cách đọc
- **Thứ tự**: vị trí trong danh sách ưu tiên; mục trên làm trước. Đây là thông tin chính để chọn việc cho Sprint.
- **Priority**: High = thiếu thì không đạt mục tiêu cốt lõi của Charter; Medium = cần cho phạm vi đã duyệt nhưng làm sau luồng cốt lõi; Low = có thể thu gọn nếu thiếu thời gian. Thứ tự còn xét dependency và risk.
- **Estimate**: cỡ tương đối S < M < L, chưa quy đổi giờ vì chưa có dữ liệu năng suất. Điều chỉnh ở Sprint Planning.
- **AC**: điều kiện để story được chấp nhận. Quy tắc chi tiết tham chiếu mã `BR-xx` trong SRS thay vì chép lại, để chỉ có một nơi đặc tả.
- **Nguồn**: `NTn` = nguyên tắc số n trong Charter 4.4; `WBS x.y` = gói công việc.
- **Status**: `Backlog` (chưa chọn) → `Sprint N` (đã chọn vào Sprint) → `Done` (đạt Definition of Done trong README).
- ID là định danh cố định; story mới nhận ID tiếp theo, không đánh số lại.

## 1. Danh sách theo thứ tự ưu tiên

| Thứ tự | ID | Tóm tắt | Priority | Estimate | Phụ thuộc | Sprint | Status |
|---|---|---|---|---|---|---|---|
| 1 | PB-01 | Đăng nhập và phân quyền theo vai trò | High | M | — | Sprint 1 | Done |
| 2 | PB-02 | Xem menu | High | S | Dữ liệu món (PB-03 hoặc dữ liệu mẫu) | Sprint 1 | Done |
| 3 | PB-05 | Kiểm tra và giữ quota dùng chung | High | M | Điểm món, quota (PB-03, PB-04 hoặc dữ liệu mẫu) | Sprint 1 | Done |
| 4 | PB-06 | Giỏ hàng | High | S | PB-02 | Sprint 1 | Done |
| 5 | PB-07 | Đặt pre-order theo khung giờ, xác nhận tự động | High | M | PB-05, PB-06 | Sprint 1 | Done |
| 6 | PB-08 | Khách xem đơn, trạng thái và mã nhận | High | S | PB-07 | Sprint 1 | Done |
| 7 | PB-12 | Hàng chờ bếp | High | M | PB-07 | Sprint 1 | Done |
| 8 | PB-13 | Bếp cập nhật tiến độ theo đơn | High | S | PB-12 | Sprint 1 | Done |
| 9 | PB-16 | Ghi nhận thanh toán tại quầy | High | S | PB-07 | Sprint 1 (làm thêm) | Done |
| 10 | PB-15 | Quầy xác minh mã và bàn giao | High | M | PB-08, PB-13, PB-16 | Sprint 1 (làm thêm) | Done |
| 11 | PB-03 | Quản lý menu và tình trạng bán | High | M | PB-01 | Sprint 2 | Done |
| 12 | PB-04 | Cấu hình giờ mở cửa và quota theo khung | High | M | PB-01 | Sprint 2 | Done |
| 13 | PB-19 | Khách tự đăng ký tài khoản | High | S | PB-01 | Sprint 2 | Done |
| 14 | PB-11 | Tạo đơn walk-in sau khi khách đồng ý thời gian | High | M | PB-05, PB-16 | Sprint 2 | Done |
| 15 | PB-09 | Đề xuất khung giờ thay thế | High | M | PB-07 | Sprint 2 | Done |
| 16 | PB-10 | Khách hủy đơn | Medium | S | PB-07 | Sprint 3 | Done |
| 17 | PB-21 | Cửa hàng hủy đơn kèm lý do | Medium | M | PB-07, PB-11 | Sprint 3 | Done |
| 18 | PB-14 | Trang đơn tự cập nhật khi READY | Medium | S | PB-08, PB-13 | Sprint 3 | Done |
| 19 | PB-20 | Quản lý tài khoản nhân viên | Medium | S | PB-01 | Sprint 3 | Done |
| 20 | PB-17 | Theo dõi tải, đơn trễ và thống kê | Medium | M | PB-05, PB-13 | Sprint 3 | Done |
| 21 | PB-18 | Đánh dấu no-show | Low | S | PB-15 | Sprint 3 | Done |
| 22 | PB-22 | Lịch bếp: nhận đơn theo công suất bếp, làm trước lúc vắng, dành chỗ cho walk-in | High | L | PB-05, PB-11 | Sprint 4 | Done |
| 23 | PB-23 | Trang "Tôi" cho mọi vai trò và đổi mật khẩu | Medium | S | PB-01 | Sau v1.0.0 | Done |

Lý do sắp xếp:
- **1–10** tạo luồng tối giản đi hết vòng đời một đơn: đặt theo khung → giữ quota → bếp → thanh toán → bàn giao (hướng Sprint 1 trong README). PB-16 đứng trước PB-15 vì bàn giao yêu cầu đơn đã `PAID` (BR-29). Tài khoản, menu và quota dùng dữ liệu mẫu nên đăng ký và các màn quản lý chưa chặn luồng này.
- **11–12** màn quản lý menu và quota: vẫn High vì cửa hàng cần tự cấu hình, nhưng xếp sau luồng cốt lõi khi lập Sprint 1 (2026-10-08), do dữ liệu mẫu thay thế tạm được.
- **13–15** đăng ký, walk-in và đề xuất khung: hoàn thiện điều phối khi có hai kênh tranh quota; NFR-01 cần kiểm chứng cùng lúc (hướng Sprint 2).
- **16–21** hủy, ngoại lệ, quản trị và theo dõi (hướng Sprint 3).
- Sprint 1 chọn thứ tự 1–8, làm thêm 9–10 nếu dư thời gian: xem [Sprint 1 Backlog](../../01-ProjectManagement/SPRINT_1_BACKLOG.md).

## 2. Chi tiết User Story và Acceptance Criteria

### A. Tài khoản và menu
| ID | User Story | Acceptance Criteria | Nguồn |
|---|---|---|---|
| PB-01 | Là **người dùng hệ thống** (khách, nhân viên quầy, nhân viên bếp, quản lý), tôi muốn đăng nhập và chỉ thực hiện được thao tác của vai trò mình, để dữ liệu và thao tác được bảo vệ. | 1. Đúng thông tin thì vào chức năng của vai trò; sai thông tin hoặc tài khoản bị khóa thì báo lỗi và không cho vào.<br>2. Gọi thẳng thao tác ngoài quyền hoặc đơn của khách khác đều bị từ chối (BR-33, NFR-03).<br>3. Khách và quản lý đăng xuất từ mục “Tôi”. Nhân viên bếp và quầy đăng xuất từ đầu trang. Mọi vai trò đều có thể xác nhận hoặc hủy đăng xuất (PR #34).<br>4. Có sẵn tài khoản quản lý đầu tiên (BR-32). | Charter 4.4; proposal 7; WBS 4.2 |
| PB-19 | Là **khách**, tôi muốn tự đăng ký tài khoản, để đặt món trước được. | 1. Đăng ký bằng email hoặc số điện thoại chưa dùng, cùng mật khẩu (BR-31).<br>2. Email/SĐT đã tồn tại thì từ chối kèm lý do.<br>3. Mật khẩu không lưu dạng đọc được (NFR-06). | Charter 4.4; BR-31; WBS 4.2 |
| PB-20 | Là **quản lý**, tôi muốn tạo, khóa và mở khóa tài khoản nhân viên quầy/bếp, để kiểm soát ai được thao tác trong cửa hàng. | 1. Tạo tài khoản với vai trò quầy hoặc bếp.<br>2. Khóa thì tài khoản không đăng nhập được; mở khóa thì dùng lại được (BR-32).<br>3. Chỉ quản lý làm được. | BR-32; WBS 4.2 |
| PB-03 | Là **quản lý**, tôi muốn quản lý món, tình trạng còn bán/tạm hết và điểm công việc, để menu và quota phản ánh khả năng phục vụ. | 1. Tạo, sửa món với các thông tin ở BR-01; combo là một món (BR-02).<br>2. Chuyển còn bán ↔ tạm hết; ngừng bán thay cho xóa (BR-03).<br>3. Thay đổi chỉ ảnh hưởng đơn tạo sau đó; đơn đã xác nhận giữ nguyên (BR-05, BR-08).<br>4. Không quản lý tồn kho nguyên liệu. | Charter 4.4; WBS 4.3 |
| PB-02 | Là **khách pre-order** hoặc **nhân viên quầy**, tôi muốn xem menu và tình trạng còn bán/tạm hết, để chọn món đặt được. | 1. Hiển thị món đang bán theo nhóm, kèm giá và tình trạng.<br>2. Món tạm hết được đánh dấu, không chọn được (BR-04).<br>3. Món ngừng bán không hiển thị.<br>4. Xem được khi chưa đăng nhập; thêm vào giỏ cần đăng nhập (BR-34). | Charter 4.4; proposal 7; WBS 4.3; quyết định 2026-10-10 |

### B. Quota và điều phối
| ID | User Story | Acceptance Criteria | Nguồn |
|---|---|---|---|
| PB-04 | Là **quản lý**, tôi muốn cấu hình giờ mở cửa và công suất từng khoảng làm 15 phút để giới hạn lượng việc cửa hàng cam kết. | 1. Đặt giờ ca bếp và giờ quầy mặc định hoặc riêng cho ngày chọn, hệ thống chia khung 15 phút (BR-06).<br>2. Đặt công suất mặc định và riêng từng khoảng (BR-07).<br>3. Xem công suất, điểm xếp lịch và số đơn nhận.<br>4. Từ chối cấu hình khiến bếp không kịp đơn đã nhận hoặc làm mất khung đang có đơn (BR-11). | Charter 4.4, NT1, NT2; WBS 4.6; PB-22 |
| PB-05 | Là **chủ cửa hàng**, tôi muốn mọi đơn chỉ được xác nhận khi có thể giữ chỗ dùng chung, để bảo vệ cam kết với đơn trước. | PB-07, PB-09 và PB-11 dùng chung quy tắc này.<br>1. Điểm đơn tính và lưu theo BR-08.<br>2. Hai nguồn dùng chung một lịch bếp và giới hạn quầy (BR-09).<br>3. Tạo đơn và giữ chỗ cùng giao dịch (BR-10).<br>4. Bếp trống vẫn không làm kịp đơn trong cửa sổ thì từ chối (BR-12).<br>5. Giữ và hoàn chỗ theo BR-14.<br>6. Kiểm chứng đồng thời theo NFR-01. | Charter 4.4, NT1, NT2, NT5; proposal 7; WBS 4.6; RISK-04; PB-22 |

### C. Pre-order
| ID | User Story | Acceptance Criteria | Nguồn |
|---|---|---|---|
| PB-06 | Là **khách pre-order**, tôi muốn thêm, đổi số lượng và bỏ món trong giỏ, để chuẩn bị đơn trước khi đặt. | 1. Thêm, đổi số lượng, bỏ món; xem lại nội dung và tổng tiền.<br>2. Không thêm được món tạm hết hoặc ngừng bán (BR-04). | Charter 4.4; WBS 4.3 |
| PB-07 | Là **khách pre-order**, tôi muốn chọn khung giờ nhận trong ngày và gửi đơn, để được xác nhận ngay khi cửa hàng còn khả năng phục vụ. | 1. Chỉ hiển thị và cho chọn khung hợp lệ theo BR-15, kèm tình trạng còn chỗ (BR-36).<br>2. Đơn do khách chọn giờ hợp lệ và giữ được quota (PB-05) thì **tự động xác nhận**, cấp mã nhận, trạng thái `CONFIRMED`, thanh toán `UNPAID` (NT4, BR-28).<br>3. Đơn có món không còn bán hoặc khung không hợp lệ thì bị từ chối kèm lý do.<br>4. Gửi lại cùng yêu cầu không tạo thêm đơn (BR-17, NFR-02).<br>5. Khung hết quota mà chưa có PB-09 thì báo hết chỗ để khách chọn khung khác.<br>6. Giá hoặc tình trạng món thay đổi so với giỏ thì không tạo đơn, khách xem lại (BR-35); khách đã có đủ số đơn chưa kết thúc thì không đặt thêm (BR-37).<br>7. Với “Đặt lấy luôn”, hệ thống tự chọn khung sớm nhất còn chỗ và chờ bếp tối đa 60 giây theo SRS B.5 (PR #33). | Charter 4.4, NT4–NT6; proposal 7; WBS 4.4 |
| PB-08 | Là **khách pre-order**, tôi muốn xem đơn, trạng thái và mã nhận của mình, để biết tiến độ và có mã khi tới quầy. | 1. Xem danh sách và chi tiết đơn của chính mình: món, khung nhận, trạng thái, mã nhận, trạng thái thanh toán.<br>2. Trạng thái theo đúng mục B.5 của SRS; đơn bị cửa hàng hủy hiển thị lý do (BR-24). | Charter 4.4; proposal 5.1; WBS 4.7 |
| PB-09 | Là **khách pre-order**, tôi muốn được đề xuất khung giờ khác khi khung tôi chọn đã hết quota, để vẫn đặt được mà không phải thử lần lượt. | 1. Khung chọn không đủ quota thì không xác nhận; đề xuất tối đa 3 khung theo BR-16.<br>2. Khách chọn khung đề xuất thì đơn được kiểm tra lại qua PB-05.<br>3. Không còn khung phù hợp trong ngày thì báo hết chỗ. | Charter 4.2, 4.4; proposal 7; WBS 4.6 |
| PB-10 | Là **khách pre-order**, tôi muốn hủy đơn khi bếp chưa cần chuẩn bị, để không giữ chỗ khi không cần nữa. | 1. Hủy được khi đơn `CONFIRMED` và chưa vào cửa sổ chuẩn bị; quota được hoàn đủ (BR-23).<br>2. Các trường hợp khác bị từ chối kèm lý do. | Charter 4.4, 4.7; proposal 7; WBS 4.7; RISK-05 |

### D. Walk-in
| ID | User Story | Acceptance Criteria | Nguồn |
|---|---|---|---|
| PB-11 | Là **nhân viên quầy**, tôi muốn nhập nhanh đơn của khách trực tiếp, xem thời gian dự kiến sớm nhất và chỉ xác nhận khi khách đồng ý, để walk-in dùng chung quota mà khách vẫn tự quyết định. | 1. Nhập món, không cần thông tin khách (BR-20); không có chức năng POS đầy đủ.<br>2. Hiển thị khung dự kiến sớm nhất theo BR-18 trước khi xác nhận.<br>3. Chỉ xác nhận sau khi khách đồng ý; lúc xác nhận kiểm tra và giữ quota rồi mới thu tiền (BR-19, BR-27). Khung đã hết thì hiển thị khung mới để báo lại khách.<br>4. Khách không đồng ý thì không tạo đơn, không giữ quota (NT3).<br>5. Đơn xác nhận có mã nhận để nhân viên đưa cho khách và vào cùng hàng chờ bếp (NT7).<br>6. Bấm xác nhận lặp không tạo thêm đơn (NFR-02). | Charter 4.4, NT2, NT3, NT7; WBS 4.5; RISK-02 |

### E. Bếp và bàn giao
| ID | User Story | Acceptance Criteria | Nguồn |
|---|---|---|---|
| PB-12 | Là **nhân viên bếp**, tôi muốn xem đơn sắp tới, đơn cần chuẩn bị và đơn đang làm, để biết cần làm gì tiếp theo. | 1. Hiển thị đơn từ cả hai nguồn theo ba nhóm chế biến và nhóm chờ xác nhận riêng cho đơn lấy ngay (PR #33); nhóm sắp tới / cần chuẩn bị theo BR-21.<br>2. Sắp theo BR-22, không theo thời điểm tạo đơn (NT7).<br>3. Đơn trễ được đánh dấu (BR-26). | Charter 4.4, NT6, NT7; WBS 4.8 |
| PB-13 | Là **nhân viên bếp**, tôi muốn bấm bắt đầu và hoàn tất cho từng đơn, để quầy và khách biết khi nào nhận được món. | 1. Bếp có thể nhận hoặc từ chối yêu cầu lấy ngay còn hạn (PR #33). Đơn đã nhận chuyển theo `CONFIRMED` → `PREPARING` → `READY`, cập nhật theo cả đơn (BR-22).<br>2. Không có chuyển trạng thái nào khác ngoài mục B.5 SRS.<br>3. Chỉ nhân viên bếp làm được. | Charter 4.4; proposal 7; WBS 4.8 |
| PB-14 | Là **khách pre-order**, tôi muốn trang đơn tự cập nhật khi đơn sẵn sàng, để đến nhận đúng lúc mà không phải tải lại liên tục. | 1. Khi đơn chuyển `READY`, trang đơn của khách hiển thị trạng thái mới mà khách không cần thao tác.<br>2. Không dùng email/SMS. Khách walk-in được quầy gọi mã ngoài hệ thống. | Charter 4.2; proposal 3; WBS 4.9 |
| PB-16 | Là **nhân viên quầy**, tôi muốn ghi nhận đơn đã thanh toán và phương thức, để chỉ giao món đã trả tiền. | 1. Chuyển `UNPAID` → `PAID`, chọn tiền mặt hoặc chuyển khoản tại quầy (BR-27).<br>2. Pre-order mặc định `UNPAID` (BR-28).<br>3. Không tích hợp cổng thanh toán; không xử lý hoàn tiền trong hệ thống (BR-30). | Charter 4.4, NT8; WBS 4.11 |
| PB-15 | Là **nhân viên quầy**, tôi muốn xem đơn sẵn sàng, xác minh mã nhận và xác nhận bàn giao, để giao đúng đơn cho đúng người. | 1. Xem danh sách đơn `READY`.<br>2. Chỉ bàn giao khi đơn `READY`, mã đúng và `PAID`; ngược lại từ chối kèm lý do (BR-29).<br>3. Đơn đã bàn giao không bàn giao lại được. | Charter 4.4; WBS 4.10; RISK-05 |

### F. Hủy, ngoại lệ và vận hành
| ID | User Story | Acceptance Criteria | Nguồn |
|---|---|---|---|
| PB-21 | Là **quản lý** hoặc **nhân viên quầy**, tôi muốn hủy đơn đã xác nhận kèm lý do khi cửa hàng không phục vụ được hoặc khách walk-in đổi ý, để xử lý ngoại lệ trong hệ thống. | 1. Quyền và trạng thái được hủy theo BR-24; bắt buộc nhập lý do.<br>2. Quota hoàn đủ nếu hủy từ `CONFIRMED`, không hoàn nếu từ `PREPARING`.<br>3. Khách pre-order thấy lý do trên trang đơn. | Charter 4.4, 4.7; BR-24; WBS 4.7 |
| PB-17 | Là **quản lý**, tôi muốn xem mức tải theo cấu hình, đơn đang xử lý, đơn trễ và thống kê ngày để điều hành. | 1. Xem điểm dự kiến làm trên công suất từng khoảng và số đơn mỗi khung nhận.<br>2. Xem đơn đang xử lý và đơn trễ (BR-26).<br>3. Xem thống kê ngày và tải bếp còn lại theo FR-20.<br>4. Ghi rõ số liệu dựa trên công suất tự cấu hình (NT9). | Charter 4.4, NT9; proposal 5.1; WBS 4.12; RISK-03 |
| PB-18 | Là **nhân viên quầy** hoặc **quản lý**, tôi muốn đánh dấu đơn không đến nhận, để danh sách đơn sẵn sàng không bị tồn đọng. | 1. Liệt kê đơn `READY` đã quá hạn theo BR-25.<br>2. Đánh dấu `NO_SHOW`; quota không hoàn.<br>3. Đơn chưa quá hạn thì không đánh dấu được. | Charter 4.7; WBS 4.7; RISK-05 |
| PB-22 | Là **quản lý cửa hàng**, tôi muốn hệ thống nhận đơn theo khả năng làm thật của bếp, cho bếp làm trước lúc vắng và giữ chỗ cho khách tại quầy, để giờ đông bớt quá tải và khách bớt phải chờ. | 1. Đơn đặt trước nhận lúc S được xếp trong ca bếp để xong trước S; đơn được nhận khi bếp còn xếp kịp, không khoảng làm nào vượt công suất (BR-09, BR-39).<br>2. Đơn đặt trước dùng tối đa X% công suất mỗi khoảng; walk-in dùng phần còn lại (BR-40).<br>3. Mỗi khung nhận tối đa N đơn (BR-41).<br>4. Màn bếp cho biết đơn nên làm lúc nào theo lịch; quản lý xem điểm bếp dự kiến làm và chỉnh giờ ca, công suất, X, N.<br>5. Không bao giờ nhận vượt công suất khi nhiều người đặt cùng lúc (NFR-01). | Người dùng 2026-10-31: "làm trước phải giúp quán giảm quá tải, giúp khách bớt chờ"; phân tích và mô phỏng ở 02-FreeZone/2026-10-31_lich-bep |
| PB-23 | Là **người dùng hệ thống** (khách, quầy, bếp, quản lý), tôi muốn vào trang "Tôi" và tự đổi mật khẩu của mình, để giữ tài khoản an toàn mà không nhờ quản lý. | 1. Nhân viên quầy và bếp vào được trang "Tôi" từ tên ở đầu trang, như khách và quản lý.<br>2. Đổi mật khẩu phải nhập đúng mật khẩu hiện tại; sai thì báo lỗi ngay dưới ô đó và không đổi gì.<br>3. Mật khẩu mới tối thiểu 8 ký tự, tối đa 72 byte, khác mật khẩu cũ; lưu dạng băm (NFR-06).<br>4. Đổi xong, phiên hiện tại giữ nguyên và đăng nhập lần sau dùng mật khẩu mới.<br>5. Chỉ đổi được mật khẩu của chính mình; chưa đăng nhập thì từ chối (NFR-03). | PR #35 |

## 3. Yêu cầu phi chức năng (NFR)
NFR áp lên các story liên quan và có công việc kiểm chứng riêng. Tiêu chí nháp ở [SRS mục D](../SRS/SRS.md).

| ID | Yêu cầu | Áp lên | Priority | Estimate | Thời điểm kiểm chứng |
|---|---|---|---|---|---|
| NFR-01 | Nhất quán quota khi đồng thời | PB-05, PB-07, PB-09, PB-11 | High | L | Thiết kế từ Sprint 1; kiểm chứng đầy đủ khi có hai kênh (thứ tự 14) |
| NFR-02 | Không trùng đơn khi gửi lại | PB-07, PB-11 | High | M | Cùng PB-07 |
| NFR-03 | Phân quyền tại nơi xử lý | Mọi story theo vai trò | High | M | Từ Sprint đầu, theo từng story |
| NFR-04 | Hiệu năng theo workload công bố | PB-07, PB-12, PB-15 | Medium | M | Sau khi luồng chính ổn định |
| NFR-05 | Tách trách nhiệm đặt đơn / quota / bếp | Thiết kế chung | Medium | — | Khi thiết kế kiến trúc |
| NFR-06 | Mật khẩu không lưu dạng đọc được | PB-01, PB-19, PB-20 | High | S | Cùng PB-01 |

## 4. Đối chiếu độ phủ
| Phạm vi Charter 4.4 | Story |
|---|---|
| Đăng nhập, tài khoản, quyền | PB-01, PB-19, PB-20, NFR-03, NFR-06 |
| Menu, tình trạng bán | PB-02, PB-03 |
| Giỏ, chọn giờ, đặt, theo dõi, hủy | PB-06, PB-07, PB-08, PB-10 |
| Walk-in tối giản, đồng ý thời gian | PB-11 |
| Quota dùng chung, giữ quota, tìm/đề xuất thời gian | PB-04, PB-05, PB-09, PB-11, NFR-01, NFR-02 |
| Bếp | PB-12, PB-13 |
| Thông báo | PB-14 |
| Pickup | PB-15 |
| Thanh toán | PB-16 |
| Quản lý cấu hình và theo dõi | PB-03, PB-04, PB-17 |
| Ngoại lệ hủy/no-show (Charter 4.7) | PB-10, PB-18, PB-21 |

Mọi gói WBS 4.2–4.12 đều có story tương ứng. Không có story cho mục ngoài phạm vi.

Không đưa vào backlog:
- **Hai bếp có công suất độc lập theo kênh**: dự án dùng một bếp chung và giới hạn phần đặt trước theo PB-22.
- **Sửa đơn sau khi xác nhận**: Charter không đưa vào phạm vi; khách hủy và đặt lại.
- **Hoàn tiền trong hệ thống**: ngoài phạm vi (BR-30).

## Xác nhận và cập nhật
Backlog này chưa được xác nhận với khách hàng bên ngoài; mô hình do người dùng chọn. Phản hồi từ Sprint Review và thay đổi quy tắc trong SRS được cập nhật vào đây.

## Output chuyển giao
Danh sách có thứ tự, Priority, Estimate, AC và Status làm input cho Sprint Planning (Bước 6) và Use Case (Bước 8). Liên kết Use Case và test được thêm vào story khi có.
