# Nhóm 15 - Project IT3180
Hệ thống đặt món trước và điều phối nhận món theo năng lực phục vụ.

## Làm việc cùng AI

[AGENTS.md](AGENTS.md) quy định vai trò kỹ sư thực thi kiêm người hướng dẫn intern, nguồn quy trình và cách cộng tác trong repository. Đây là chỉ dẫn cho công cụ, không phải artifact bàn giao của môn. Trạng thái ở phần dưới; quyết định nghiệp vụ và kỹ thuật nằm trong tài liệu tương ứng.

Khi mở chat mới trong dự án, có thể yêu cầu: “Tiếp tục theo AGENTS.md, đọc trạng thái trong README và hướng dẫn tao làm bước tiếp theo.”

## Đặt món trên SnapBite

Khách có thể **chọn giờ nhận** để được xác nhận ngay khi còn chỗ hoặc **đặt lấy luôn** để hệ thống tìm khung sớm nhất và chờ bếp xác nhận trong 60 giây. Nếu bếp từ chối hoặc hết hạn, hệ thống trả lại chỗ và khách có thể chọn giờ khác. Mục “Tôi” hiển thị tài khoản và cho phép xác nhận đăng xuất. Xem [quy tắc trạng thái đơn](01-ManagedArea/02-Requirements/SRS/SRS.md#b5-trạng-thái-đơn) và [PR #33](https://github.com/huyducnguyen0/smart-food-preorder/pull/33).

Khách đặt trước chọn khoảng nên tới quầy. Bếp lên lịch để xong từ đầu khung, có thể bắt đầu sớm và báo giờ xong mới khi trễ. Quản lý đặt giờ ca bếp và giờ quầy riêng theo ngày. Khách mua trực tiếp được giữ suất trước khi quầy thu tiền. Quy tắc hiện hành nằm ở [SRS](01-ManagedArea/02-Requirements/SRS/SRS.md).

Khách và quản lý đổi mật khẩu trong mục “Tôi”. Nhân viên bếp và quầy bấm tên ở đầu trang để vào tài khoản.

## Bản demo v1.0.0

Ngày 2026-11-26 hoàn thiện PB-22 để kiểm tra cả hai nguồn đơn trên cùng một lịch bếp, áp dụng cửa sổ bắt đầu theo BR-39 và sửa cách tính tải bếp còn lại. Docker demo đã qua bốn vai trò, kiểm tra tranh công suất và bàn giao. Bộ kiểm tra gồm 443 test backend và 151 test frontend.

- [Chạy bản demo](03-SourceCodes/README.md).
- [Kết quả kiểm thử](01-ManagedArea/04-Testing/Test-Results/README.md).
- [Sprint Review và Release v1.0.0](01-ManagedArea/05-Releases/README.md).
- [Cấu hình chạy public bằng Caddy](03-SourceCodes/README.md#chạy-cấu-hình-public-bằng-caddy).

## Nguồn và các mốc thực hiện

Các dòng dưới ghi trạng thái tại thời điểm từng mốc.
- [Quy trình project IT3180](00-References/IT3180_PROJECT_PROCESS.md): nguồn dùng để tổ chức và thực hiện dự án.
- [Proposal Nhóm 15](00-References/Proposal_Nhom15.pdf): nội dung đề xuất ban đầu; chưa có bằng chứng phê duyệt trong repository.
- Đã cập nhật [Project Charter](01-ManagedArea/01-ProjectManagement/Project-Charter/PROJECT_CHARTER.md) theo nội dung người dùng duyệt ngày 2026-09-29: một cửa hàng fast-food, pre-order và walk-in tối giản dùng chung quota, bảo vệ mọi đơn đã xác nhận/giữ quota; walk-in đồng ý thời gian dự kiến trước khi xác nhận. Ghi nhận thanh toán trong phạm vi, gateway production ngoài phạm vi.
- Đây là mô hình dự án do người dùng lựa chọn, không phải quy trình thương hiệu đã được khảo sát xác nhận. Charter đã có nội dung bối cảnh/phạm vi được duyệt trong trao đổi, chưa có phê duyệt toàn bộ tài liệu sau cập nhật.
- Đã lập [WBS ban đầu](01-ManagedArea/01-ProjectManagement/WBS/WBS.md) từ Charter: quản lý, yêu cầu, thiết kế, xây dựng phần mềm, kiểm thử, review/release. Chưa estimate/phân công; các gói triển khai sẽ được chia nhỏ tiếp khi yêu cầu rõ.
- Đã lập [Risk Register sơ bộ](01-ManagedArea/01-ProjectManagement/Risk-Management/RISK_REGISTER.md): 12 rủi ro, nhận định định tính, phòng ngừa và ứng phó, liên kết WBS. Chưa review toàn bộ, chưa xác nhận owner và chưa có bằng chứng xử lý rủi ro. Các tài liệu nghiệp vụ/thiết kế/test còn lại vẫn là mẫu.
- Đã lập [Product Backlog nháp](01-ManagedArea/02-Requirements/Product-Backlog/PRODUCT_BACKLOG.md) ngày 2026-10-08: 21 story xếp theo thứ tự ưu tiên (PB-01–21) và 6 NFR, có priority, estimate cỡ S-M-L, AC tham chiếu quy tắc SRS và nguồn từng story. Người dùng chưa duyệt thứ tự; chưa xác nhận với stakeholder ngoài. Chưa Sprint Planning.
- Ngày 2026-10-08 người dùng chốt các quy tắc nghiệp vụ mở (quota theo điểm công việc, khung 15 phút, đặt trong ngày trước ≥30 phút, trả tại quầy và chỉ bàn giao khi đã trả, hủy trước cửa sổ chuẩn bị, cửa hàng hủy kèm lý do, bếp cập nhật theo đơn, khách tự đăng ký). Đã ghi vào [SRS nháp](01-ManagedArea/02-Requirements/SRS/SRS.md): BR-01–33, state machine, FR-01–20, NFR với ngưỡng nháp. Chưa có Use Case.
- Đã lập [Sprint 1 Backlog](01-ManagedArea/01-ProjectManagement/SPRINT_1_BACKLOG.md) ngày 2026-10-08: Sprint 2 tuần (12/10–25/10/2026), chọn PB-01, 02, 05, 06, 07, 08, 12, 13 (làm thêm PB-16, 15), 30 task. Công nghệ người dùng chọn: Spring Boot, PostgreSQL, React. Người dùng tạm duyệt kế hoạch và cách thực hiện task ngày 2026-10-09.
- Bước 4 (Git) thực hiện ngày 2026-10-09 qua task T-01: commit toàn bộ tài liệu, tạo remote GitHub public, chốt quy ước nhánh/commit/PR (mục Git workflow).
- Ngày 2026-10-09 người dùng bỏ estimate theo giờ khỏi Sprint 1; lượng việc theo cỡ S-M-L và Task Board.
- T-03 (khung dự án) thực hiện ngày 2026-10-09 trên nhánh `chore/T-03-project-skeleton`: Spring Boot 4.1 (Java 25), React + Vite (TypeScript), PostgreSQL 18 bằng Docker Compose, Flyway, `/api/health`; hướng dẫn chạy ở [03-SourceCodes](03-SourceCodes/README.md). Đã merge (PR #2).
- T-02 (coding convention) thực hiện ngày 2026-10-09 trên nhánh `chore/T-02-coding-convention`: [CODING_CONVENTION.md](03-SourceCodes/CODING_CONVENTION.md) theo 8 nhóm của Bước 15; Java dùng Spotless + Palantir (4 space, 120 ký tự) và Checkstyle, TypeScript dùng Prettier và oxlint; `.gitattributes` buộc LF. Đã merge (PR #3).
- T-04 (Use Case Model) thực hiện ngày 2026-10-10 trên nhánh `docs/T-04-use-case-model`: [Use Cases](01-ManagedArea/02-Requirements/Use-Cases/README.md) gồm 5 actor, 16 use case tổng quan, phân rã và sơ đồ PlantUML. Người dùng chọn PlantUML cho sơ đồ UML và cho khách chưa đăng nhập xem menu (BR-34). Đã merge (PR #4).
- T-05 (Use Case Specification) thực hiện ngày 2026-10-10 trên nhánh `docs/T-05-use-case-specification`: 6 đặc tả cho Sprint 1 (UC-02, 03, 04, 05, 12, 17) ở [Use Cases](01-ManagedArea/02-Requirements/Use-Cases/README.md) mục 5. Người dùng chốt thêm BR-35–BR-38 (kiểm tra lại giá khi gửi, hiển thị khung, tối đa N = 3 đơn chưa kết thúc, định dạng mã nhận) và chấp nhận RISK-13 (chưa giới hạn đăng nhập sai). Đã merge (PR #5).
- T-06 (Activity Diagram) thực hiện ngày 2026-10-12 trên nhánh `docs/T-06-activity-diagrams`: [Activity Diagrams](01-ManagedArea/02-Requirements/Activity-Diagrams/README.md) cho UC-04 Đặt pre-order (gồm vùng UC-17) và UC-12 Xử lý đơn tại bếp, phủ đủ mọi luồng A/E của đặc tả. Người dùng review, đã merge (PR #6) ngày 2026-10-17.
- T-07 → T-11 (thiết kế) thực hiện ngày 2026-10-17 trên nhánh `docs/T-07-T-11-design`, một PR: [Analysis Model](01-ManagedArea/03-Design/Analysis-Model/README.md) (BCE, sequence đặt đơn có giữ quota), [Architecture](01-ManagedArea/03-Design/Architecture/ARCHITECTURE.md) (module theo nghiệp vụ, session phía server, REST API và mã lỗi), [Database Design](01-ManagedArea/03-Design/Database/DATABASE_DESIGN.md) (ERD, 7 bảng), [Class Design](01-ManagedArea/03-Design/Class-Design/README.md) (giao dịch đặt đơn, giữ quota bằng câu cập nhật có điều kiện), [UI Prototype](01-ManagedArea/03-Design/UI-Prototype/README.md) (7 wireframe, bảng màu, prototype HTML). Người dùng review, chấp thuận prototype v2 và merge (PR #7) ngày 2026-10-21.
- T-12 (backend xác thực) thực hiện ngày 2026-10-21 trên nhánh `feature/PB-01-auth-backend`: đăng nhập, đăng xuất, session phía server, chống CSRF, phân quyền theo đường dẫn, tài khoản mẫu ([03-SourceCodes](03-SourceCodes/README.md)). Test chạy trên PostgreSQL 18 thật khởi động trong test (không cần Docker). Đã merge (PR #8).
- T-16 (giữ quota, UC-17) thực hiện trên nhánh `feature/PB-05-quota-service`: `QuotaService` giữ quota bằng một câu `UPDATE` có điều kiện trong giao dịch bắt buộc, bảng `store_settings`, `time_slots` (migration V3), dữ liệu mẫu giờ mở cửa và quota. Có test đồng thời trên PostgreSQL thật. Đã merge (PR #9).
- T-23 (test black-box) thực hiện ngày 2026-10-24 trên nhánh `docs/T-23-black-box-test-cases`: [131 test case](01-ManagedArea/04-Testing/Test-Cases/BLACK_BOX_TEST_CASES.md) cho UC-02, 03, 04, 05, 12, 17, phủ mọi AC của 8 story Sprint 1 và mọi luồng A/E; chưa chạy test nào. Chờ review và merge PR.
- T-14 (test phân quyền) ngày 2026-10-24: ma trận 5 vai trò × 13 đường dẫn API (68 ca) chạy trên ứng dụng thật, cộng ca phiên giả mạo và leo thang vai trò. Phần "đơn của khách khác" cần API đơn nên bổ sung ở T-20. Chờ review và merge PR.
- T-13 (frontend đăng nhập) và T-15 (menu) thực hiện ngày 2026-10-24: khung React có định tuyến theo vai trò, màn đăng nhập, API và màn xem thực đơn, dữ liệu mẫu 8 món. Có thể chạy toàn bộ ứng dụng không cần Docker (xem [03-SourceCodes](03-SourceCodes/README.md)). Chờ review và merge PR.
- T-24 (white-box quota) ngày 2026-10-24: Control Flow Graph, 5 đường độc lập của `QuotaService.reserve`, bảng giá trị biên của câu SQL giữ quota, độ phủ đo bằng JaCoCo (nhánh 8/8, dòng 24/24); thêm 18 test. Chờ review và merge PR.
- T-18 (API danh sách khung và đặt đơn) thực hiện ngày 2026-10-24 trên nhánh `feature/PB-07-order-api`, xếp chồng lên nhánh T-15 vì cần dữ liệu món: `GET /api/slots`, `POST /api/orders` trong một giao dịch (khóa theo khách, chống trùng, giữ quota), mã nhận, bảng `orders`, `order_lines` (migration V5). Có test đồng thời trên PostgreSQL thật (30 khách tranh một khung, gửi lại đồng thời). Chờ review và merge PR.
- T-17 (giỏ hàng) thực hiện ngày 2026-10-24 trên nhánh `feature/PB-06-cart`, xếp chồng lên nhánh T-15: thêm món từ thực đơn (hỏi lại tình trạng món, UC-04 E1), màn Giỏ hàng đổi số lượng và bỏ món, thanh giỏ dính đáy, số phần trên biểu tượng giỏ. Giỏ lưu trên trình duyệt, mỗi tài khoản một giỏ (quyết định 2026-10-10). Chờ review và merge PR.
- T-19 (chọn khung giờ và gửi đơn) thực hiện ngày 2026-10-24 trên nhánh `feature/PB-07-checkout`: màn `/checkout` lưới khung theo giờ, xác nhận đặt với mã yêu cầu không đổi khi gửi lại, xử lý lỗi E5–E11 theo UI Prototype, màn kết quả với mã nhận. Chờ review và merge PR.
- T-20 (đơn của tôi) thực hiện ngày 2026-10-24 trên nhánh `feature/PB-08-my-orders`, xếp chồng lên nhánh T-19: `GET /api/orders`, `GET /api/orders/{id}` (đơn của khách khác trả 404 như đơn không tồn tại), màn danh sách và màn chi tiết tải theo mã. Bổ sung ca "đơn của khách khác" của T-14 (NFR-03). Chờ review và merge PR.
- T-21 (hàng chờ bếp) thực hiện ngày 2026-10-24 trên nhánh `feature/PB-12-kitchen-queue`, xếp chồng lên nhánh T-20: `GET /api/kitchen/queue` chia ba nhóm (đang làm, cần chuẩn bị, sắp tới), sắp theo giờ khung rồi giờ xác nhận, cờ trễ; màn `/kitchen` tự làm mới 30 giây. Chưa có nút Bắt đầu và Hoàn tất (T-22). Chờ review và merge PR.
- T-22 (chuyển trạng thái tại bếp) thực hiện ngày 2026-10-25 trên nhánh `feature/PB-13-kitchen-status`: `POST /api/kitchen/orders/{id}/start` và `/complete` (chỉ `CONFIRMED → PREPARING → READY`, chỉ bếp, hai bếp cùng bấm thì một người thành công), nút Bắt đầu và Hoàn tất ở màn `/kitchen`. Đã chạy thật trên trình duyệt: đặt đơn, bếp bắt đầu và hoàn tất, khách thấy "READY". Chờ review và merge PR.
- T-25 (chạy test) thực hiện ngày 2026-10-25 trên nhánh `test/T-25-run-tests`: 131 ca black-box, **130 Passed**, 1 chưa chạy (TC-MY-05, Sprint sau), 0 Failed; backend 323 test, frontend 96 test. Phát hiện và sửa lỗi hết phiên giữa chừng chưa chuyển tới đăng nhập. Luồng `docker compose` đã chạy thật (database giữ dữ liệu sau khi khởi động lại container). Bằng chứng và giới hạn: [Test Results](01-ManagedArea/04-Testing/Test-Results/README.md). Chờ review và merge PR.
- T-29 (ghi nhận thanh toán, làm thêm) thực hiện ngày 2026-10-26 trên nhánh `feature/PB-16-payment`: đặc tả ngắn [UC-08](01-ManagedArea/02-Requirements/Use-Cases/specifications/UC-08-ghi-nhan-thanh-toan.md), migration V6, `GET /api/counter/orders` và `POST /api/counter/orders/{id}/payment` (quầy và quản lý), màn `/counter` (tìm theo mã nhận, thu tiền mặt hoặc chuyển khoản). Test tự động `CounterPaymentBlackBoxTest`; chưa chạy trên trình duyệt thật. Chờ review và merge PR.
- T-30 (bàn giao, làm thêm) thực hiện ngày 2026-10-26 trên nhánh `feature/PB-15-handover`, xếp chồng lên nhánh T-29: đặc tả ngắn [UC-09](01-ManagedArea/02-Requirements/Use-Cases/specifications/UC-09-ban-giao-don.md), migration V7, `POST /api/counter/orders/{id}/handover` (chỉ đơn READY, đúng mã, đã PAID), ô nhập mã và nút Bàn giao ở màn `/counter`. Test `CounterHandoverBlackBoxTest` gồm một vòng đời trọn vẹn (đặt, bếp làm, thu tiền, bàn giao). Chờ review và merge PR.
- Sprint 2 thực hiện ngày 2026-10-28 theo chế độ "mỗi lần prompt một Sprint" (người dùng chọn), nhánh `feature/sprint-2`: [Sprint 2 Backlog](01-ManagedArea/01-ProjectManagement/SPRINT_2_BACKLOG.md). Xong PB-03 quản lý món, PB-04 giờ và quota, PB-19 đăng ký, PB-11 walk-in (kiểm chứng NFR-01 hai kênh), PB-09 khung thay thế. Backend 399 test, frontend 129 test pass. Review và Retro là nháp chờ người dùng duyệt. Chờ người dùng duyệt PR.
- Sprint 3 thực hiện ngày 2026-10-28 cùng chế độ, nhánh `feature/sprint-3` (dựa trên nhánh Sprint 2): [Sprint 3 Backlog](01-ManagedArea/01-ProjectManagement/SPRINT_3_BACKLOG.md). Xong PB-10 khách hủy, PB-21 cửa hàng hủy kèm lý do, PB-18 no-show, PB-14 trang đơn tự cập nhật (gọi lại mỗi 15 giây), PB-20 tài khoản nhân viên, PB-17 theo dõi vận hành; đo NFR-04 ở máy dev (p95 mọi loại < 1 giây). Backend 427 test, frontend 144 test pass; sửa một lỗi đăng xuất có từ Sprint 1. Review và Retro là nháp chờ người dùng duyệt. Chờ người dùng duyệt PR.
- Chuẩn bị phát hành ngày 2026-10-28, nhánh `release/v1-prep` (dựa trên nhánh Sprint 3): Dockerfile cho backend và frontend (nginx), `compose.yaml` thêm profile `app` chạy toàn hệ thống bằng một lệnh (`docker compose --profile app up -d --build --wait`, mở http://localhost:8000). Đã chạy thật: vòng đời đơn 14 bước qua nginx đúng, dữ liệu giữ sau khởi động lại ([Test Results](01-ManagedArea/04-Testing/Test-Results/README.md)). Rà soát database cùng ngày: Database Design cập nhật khớp schema thật (V10); sửa chế độ triển khai không có dữ liệu mẫu (cấu hình cửa hàng ở V10, quản lý đầu tiên từ biến môi trường `INITIAL_MANAGER_*`); thêm `scripts/demo-data.sh`. Theo quyết định của người dùng: nhóm "Món khác" luôn có (V11); walk-in chỉ tính trễ từ giờ kết thúc khung (BR-26 sửa đổi). **Chưa phát hành**: theo Bước 17, Release cần increment được chấp nhận (Review Sprint 1–3 còn là nháp). Chờ người dùng duyệt PR.
- Review lại luồng sản phẩm ngày 2026-10-31 theo yêu cầu người dùng, nhánh `fix/review-findings`: tìm và sửa 4 lỗi (đơn tồn từ ngày trước chặn khách, khách tự hủy đơn đã trả tiền, khóa tài khoản không có tác dụng với phiên đang mở, đổi giờ cùng lúc đặt đơn lọt đơn ngoài giờ). Điểm thứ năm (bếp bắt đầu sớm làm khách mất quyền hủy) người dùng quyết định giữ việc làm trước vì giờ đông cần bếp làm sẵn; thay vào đó trang đơn ghi rõ hạn và điều kiện tự hủy. Phân tích làm trước và mô phỏng lịch bếp lưu ở [02-FreeZone](02-FreeZone/2026-10-31_lich-bep/README.md), đưa vào Sprint 4. Sửa BR-23, BR-32, BR-37 theo quyết định của người dùng; cập nhật Architecture, Class Design, Database, UI Prototype, Analysis Model, Risk Register, WBS cho khớp code. Backend 444, frontend 149 test pass ([Test Results](01-ManagedArea/04-Testing/Test-Results/README.md)).
- Sprint 4 thực hiện ngày 2026-10-31, nhánh `feature/sprint-4` (dựa trên nhánh sửa sau review): [Sprint 4 Backlog](01-ManagedArea/01-ProjectManagement/SPRINT_4_BACKLOG.md). PB-22 **lịch bếp**: đơn nhận theo công suất bếp mỗi 15 phút, bếp làm trước tối đa 45 phút trước giờ nhận, đơn đặt trước dùng tối đa 70% công suất (phần còn lại cho walk-in), quầy tối đa 8 đơn mỗi khung; quản lý đổi được cả bốn (migration V12). Backend 442, frontend 150 test pass; 8 ca TC-PLAN Passed. Review và Retro là nháp. Chờ người dùng duyệt PR.
- [PR #34](https://github.com/huyducnguyen0/smart-food-preorder/pull/34) bổ sung hộp thoại xác nhận đăng xuất cho cả bốn vai trò (PB-01, UC-02). Khách và quản lý vào mục “Tôi”. Bếp và quầy dùng nút ở đầu trang. Chọn “Ở lại”, nhấn Esc hoặc bấm nền để hủy.
- Tích hợp v1.0.0 dùng một PR squash vào `main` từ đầu chuỗi Sprint 4 đã sửa. Các PR #22, #23 và #25–#29 giữ lịch sử thay đổi theo từng phần. Sau v1.0.0, dự án chuyển sang bảo trì và xử lý phản hồi theo Bước 19.

## Cấu trúc
Cấu trúc chính bám mục 8 của nguồn. `00-References` giữ nguyên tài liệu đầu vào; các file cấu hình Git/editor phục vụ làm việc, không phải tài liệu bàn giao môn học.

```text
Project_SE/
├── AGENTS.md
├── 00-References/
├── 01-ManagedArea/
│   ├── 01-ProjectManagement/
│   │   ├── Project-Charter/
│   │   ├── WBS/
│   │   └── Risk-Management/
│   ├── 02-Requirements/
│   │   ├── Product-Backlog/
│   │   ├── SRS/
│   │   ├── Use-Cases/
│   │   └── Activity-Diagrams/
│   ├── 03-Design/
│   │   ├── Analysis-Model/
│   │   ├── Architecture/
│   │   ├── Database/
│   │   ├── Class-Design/
│   │   └── UI-Prototype/
│   ├── 04-Testing/
│   │   ├── Test-Cases/
│   │   └── Test-Results/
│   └── 05-Releases/
├── 02-FreeZone/
├── 03-SourceCodes/
├── 04-Users/
└── README.md
```

## Định hướng thực hiện đã thống nhất

Chuẩn bị yêu cầu và thiết kế tổng thể tương đối kỹ, sau đó triển khai bằng Agile/Scrum gọn cho 1–2 người. Bộ tài liệu vẫn bám nguồn IT3180; không thêm loại tài liệu riêng cho cách tổ chức này.

- Trước Sprint đầu: làm rõ bài toán, Charter, WBS, rủi ro, Product Backlog, SRS và thiết kế tổng thể đủ để triển khai. Phần đã rõ được ghi đầy đủ; không cần hoàn thiện mọi chi tiết của mọi chức năng mới được bắt đầu.
- Mỗi Sprint: chọn một mục tiêu và phần backlog vừa sức; làm rõ yêu cầu/thiết kế liên quan, code, test và tạo phần sản phẩm chạy được theo Definition of Done.
- Planning chọn mục tiêu và công việc; Daily Scrum kiểm tra tiến độ và điều chỉnh kế hoạch; Review kiểm tra sản phẩm và việc tiếp theo; Retrospective chọn cải tiến cụ thể. Thực hiện ngắn, ghi kết quả có ích trong các mẫu sẵn có.
- Dùng lại SRS và thiết kế hiện hành, chỉ cập nhật phần bị ảnh hưởng. Không viết lại bộ tài liệu mỗi Sprint và không cố tạo thay đổi yêu cầu.
- Giữ các trách nhiệm Product Owner, Scrum Master và Developers; ghi đúng việc kiêm nhiệm/người thực hiện khi tổ chức Sprint. Nếu chỉ một người, ghi rõ hạn chế về phối hợp và phản hồi độc lập; không dựng cuộc họp hay review của người khác.
- Không bắt buộc story point, velocity hoặc cuộc họp riêng ngoài những hoạt động đã thống nhất. Estimate và Task Board vẫn phục vụ chọn lượng việc thực tế.
- Kết thúc khi phạm vi đã thống nhất đáp ứng yêu cầu và chất lượng, không kéo dài vòng lặp chỉ để đủ hình thức.

Hướng chia dự kiến, chưa phải Sprint Backlog hoặc lịch cam kết:

| Sprint | Mục tiêu dự kiến |
|---|---|
| 1 | Luồng tối giản từ đặt món theo slot đến bếp xử lý và quầy bàn giao |
| 2 | Hoàn thiện điều phối capacity, đề xuất slot và xử lý request đồng thời |
| 3 | Hoàn thiện hủy đơn, ngoại lệ và các chức năng còn lại được chọn trong phạm vi |

Giới hạn slot cơ bản và kiểm thử có từ Sprint đầu; Sprint sau mở rộng độ đầy đủ. Chốt độ dài Sprint và khối lượng khi lập Sprint Planning, không mặc định mỗi dòng trên chắc chắn vừa một Sprint.

Nghiệp vụ do người thực hiện chủ động xác định từ quan sát hoặc tham khảo. Ghi rõ đâu là quan sát, đâu là nguồn tham khảo và đâu là quy tắc lựa chọn cho mô hình dự án; không bắt buộc phỏng vấn cửa hàng hoặc tạo bằng chứng xác nhận không có thật.

## Quy trình theo nguồn
```text
Nghiên cứu tiền khả thi
→ Project Charter
→ WBS + Risk Management
→ Thiết lập cấu trúc project + repository
→ Thu thập và phân tích yêu cầu
→ Product Backlog
→ Sprint Planning + Sprint Backlog
→ SRS
→ Use Case Model + Use Case Specification
→ Activity Diagram
→ Analysis Model + Sequence Diagram
→ Architecture / Package Design
→ Database Design + Detailed Class Design
→ UI Prototype
→ Implementation
→ Testing
→ Sprint Review / Release
→ Feedback → cập nhật Product Backlog
```

Sprint Retrospective tạo hành động cải tiến cách làm cho Sprint tiếp theo. Khi còn backlog, quay lại Sprint Planning; khi hoàn thành phạm vi chính, chuyển sang vận hành/bảo trì.

Thu thập yêu cầu bắt đầu trước Product Backlog. Trong Sprint, tiếp tục làm rõ yêu cầu và cập nhật SRS cùng tài liệu liên quan. Nguồn không yêu cầu hoàn thiện SRS toàn hệ thống trước Sprint đầu tiên.

## Input và output từng bước
Bám phần quy trình chi tiết Bước 0–19 trong nguồn; nơi lưu là cách bố trí các đầu ra đã được nguồn nêu.

| Bước | Input | Công việc / Output | Nơi lưu |
|---|---|---|---|
| 0. Tiền khả thi | Nhu cầu, bối cảnh, stakeholder, nguồn lực | Thu thập dữ liệu; làm rõ mục tiêu, scope, giả định, ràng buộc và khả thi để viết Charter | Thông tin đầu vào và nội dung liên quan trong Charter |
| 1. Charter | Kết quả nghiên cứu ban đầu | Thống nhất thông tin dự án, đội ngũ, stakeholder, phạm vi, truyền thông, phê duyệt → Project Charter | [Project Charter](01-ManagedArea/01-ProjectManagement/Project-Charter/PROJECT_CHARTER.md) |
| 2. WBS | Charter, scope, deliverable | Phân rã thành work package → WBS | [WBS](01-ManagedArea/01-ProjectManagement/WBS/WBS.md) |
| 3. Risk | Charter, WBS, nguồn lực, giả định | Nhận diện, đánh giá, xử lý → Risk Register | [Risk Register](01-ManagedArea/01-ProjectManagement/Risk-Management/RISK_REGISTER.md) |
| 4. Repository | Artifact, team, workflow | Tổ chức thư mục, version, quyền truy cập, Git workflow | Repository này |
| 5. Backlog | Nhu cầu stakeholder, business process, scope | Thu thập yêu cầu, viết story, estimate, ưu tiên, acceptance criteria → Product Backlog | [Product Backlog](01-ManagedArea/02-Requirements/Product-Backlog/PRODUCT_BACKLOG.md) |
| 6. Sprint Planning | Backlog, capacity nhóm, dependency, risk | Chọn story, chia task, estimate, phân công → Sprint Goal, Sprint Backlog, Task Board | [Sprint Backlog mẫu](01-ManagedArea/01-ProjectManagement/SPRINT_BACKLOG_TEMPLATE.md) |
| 7. SRS | Story, acceptance criteria, nghiệp vụ | Khảo sát, phân rã chức năng, đặc tả chức năng/NFR → SRS | [SRS](01-ManagedArea/02-Requirements/SRS/SRS.md) |
| 8. Use Case Model | SRS, chức năng, vai trò | Xác định actor, use case, vẽ tổng quan/phân rã | [Use Cases](01-ManagedArea/02-Requirements/Use-Cases/README.md) |
| 9. Use Case Specification | Model, SRS, business rules | Đặc tả điều kiện, luồng chính, thay thế và lỗi | [Mẫu đặc tả](01-ManagedArea/02-Requirements/Use-Cases/USE_CASE_TEMPLATE.md) |
| 10. Activity | Luồng Use Case, điều kiện nghiệp vụ | Vẽ action, decision, branch, merge, start/end | [Activity Diagrams](01-ManagedArea/02-Requirements/Activity-Diagrams/README.md) |
| 11. Analysis | Use Case, đặc tả, Activity | Boundary/Controller/Entity, phân bổ trách nhiệm, Sequence | [Analysis Model](01-ManagedArea/03-Design/Analysis-Model/README.md) |
| 12. Architecture | Analysis, Use Case, NFR, constraint | Tổ chức kiến trúc/package và trách nhiệm | [Architecture](01-ManagedArea/03-Design/Architecture/ARCHITECTURE.md) |
| 13. Detailed Design | Architecture, analysis, sequence, SRS | ERD, relational schema, detailed class diagram | [Database](01-ManagedArea/03-Design/Database/DATABASE_DESIGN.md), [Class Design](01-ManagedArea/03-Design/Class-Design/README.md) |
| 14. UI | SRS, Use Case, Activity, actor | Layout, wireframe, phối màu, navigation, đánh giá và chỉnh sửa | [UI Prototype](01-ManagedArea/03-Design/UI-Prototype/README.md) |
| 15. Implementation | Sprint Backlog, design, prototype, convention | Code, local test, commit, PR, review/merge | [Source Codes](03-SourceCodes/README.md) |
| 16. Testing | SRS, Use Case, AC, code, hệ thống chạy | White-box/black-box; thiết kế test, chạy và ghi kết quả | [Test Cases](01-ManagedArea/04-Testing/Test-Cases/README.md), [Test Results](01-ManagedArea/04-Testing/Test-Results/README.md) |
| 17. Review/Release | Increment, test results, AC, Sprint Goal | Demo, chấp nhận/yêu cầu sửa, release và feedback | [Releases](01-ManagedArea/05-Releases/README.md) |
| 18. Retrospective | Dữ liệu Sprint, blocker, trải nghiệm nhóm | Xác định điều tốt/chưa tốt và hành động cải tiến | [Mẫu Retrospective](01-ManagedArea/05-Releases/RETROSPECTIVE_TEMPLATE.md) |
| 19. Tiếp tục/bảo trì | Feedback, backlog còn lại | Cập nhật backlog, Sprint tiếp theo hoặc bảo trì | Product Backlog và công việc tương ứng |

## Quy tắc chuyển giao
Theo mục 9 của nguồn:
- Requirement → Design: yêu cầu, Use Case, main/alternative flow và business rules đủ rõ.
- Design → Implementation: hiểu data model, responsibility, interaction và UI flow.
- Implementation → Testing: có code, yêu cầu kiểm thử được và expected behavior.
- Testing → Release: test bắt buộc pass, acceptance criteria đạt, review chấp nhận.

## Git workflow
Chọn feature/bug → checkout nhánh phù hợp → pull mới nhất → tạo nhánh → code và commit → push → Pull Request → review/merge.

Quy ước áp dụng (chốt ở task T-01, Sprint 1):
- Remote: [github.com/huyducnguyen0/smart-food-preorder](https://github.com/huyducnguyen0/smart-food-preorder) (public). `main` luôn ở trạng thái chạy được; không commit thẳng vào `main`.
- Nhánh: `feature/<PB-id>-<tên-ngắn>` cho story, `fix/<mô-tả>` cho lỗi, `docs/<mô-tả>` cho tài liệu, `chore/<T-id>-<mô-tả>` cho thiết lập. Ví dụ: `feature/PB-07-place-order`.
- Commit theo Conventional Commits: `feat|fix|docs|test|refactor|chore(<phạm vi>): <mô tả>`, ghi mã PB/BR/T liên quan khi có.
- Pull Request vào `main`: mô tả làm gì, liên kết story/task, cách đã kiểm tra. Người dùng tự review theo checklist, có AI hỗ trợ review; không có reviewer độc lập (RISK-08). Merge kiểu squash để mỗi PR là một commit trên `main`, rồi xóa nhánh.
- Không đưa bí mật lên repo; `.env` nằm trong `.gitignore`, chỉ commit `.env.example`.

## Definition of Done
Theo mục 11 của nguồn:
- [ ] Requirement rõ.
- [ ] User Story có Acceptance Criteria.
- [ ] Use Case/flow được làm rõ nếu cần.
- [ ] Design đủ để implement.
- [ ] Code tuân thủ convention.
- [ ] Code đã commit/push.
- [ ] Pull Request đã review.
- [ ] Test Cases đã thiết kế.
- [ ] Test bắt buộc đã pass.
- [ ] Acceptance Criteria đạt.
- [ ] Tài liệu liên quan cập nhật.
- [ ] Feature demo được trong Sprint Review.

## Truy vết
Theo mục 5 của nguồn, liên kết nhu cầu → story → Sprint Backlog → SRS → Use Case → Activity → Analysis/Sequence → Design/UI → code → test → acceptance.
Ghi liên kết tới tài liệu, mục, commit/PR và test tương ứng ngay trong nội dung làm việc. Không bắt buộc thêm tài liệu truy vết riêng.
