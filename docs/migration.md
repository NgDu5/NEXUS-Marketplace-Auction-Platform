# Tham khảo demo và chuyển đổi dữ liệu

feature/nexus-private-demo được giữ để tham khảo, không merge toàn bộ vào khung main. Tại checkout riêng có thể git fetch origin rồi git show origin/feature/nexus-private-demo:<duong-dan> để đọc một file. Không checkout đè cả src hoặc cherry-pick toàn bộ demo mà chưa đối chiếu yêu cầu.

| Demo | Đích SRS v2 trên main |
| --- | --- |
| identity | identity, hoàn thiện auth/RBAC theo SRS |
| catalog | catalog, bổ sung revision/SKU/moderation |
| orders + payments | commerce |
| auctions | auction |
| inventory + fulfillment | fulfillment |
| operations/Jobs | platform cho job/audit; notification cho thông báo |
| public.* và DB21 | schema theo module; thiết kế migration có review |

Demo chỉ là một phần nghiệp vụ; payment simulator không chứng minh có VNPAY Sandbox, DELIVERED không tự đồng nghĩa Buyer confirmed/COMPLETED theo SRS v2. Các phần case/refund/payout/notification/outbox cần thiết kế và kiểm thử theo baseline.

Khung bỏ migration V1__projects.sql của sample và thay bằng V1 tạo schema Nexus. Chỉ dùng database nexus mới, rỗng. Database sample đã có Flyway V1 hoặc private-demo DB21 không được trỏ vào khung này: checksum/lịch sử khác nhau. Không xóa volume, không flyway clean/repair và không baseline tự động để che lỗi. Nếu cần giữ dữ liệu cũ, phải có kế hoạch export/transform/import riêng và thử trên bản sao.

Migration mới dùng V<UTC yyyyMMddHHmmss>__<module>_<description>.sql, chỉ ghi schema mình. Flyway history nằm ở platform. Local scaffold dùng một account để bootstrap; trước khi triển khai thật phải tách migration owner/runtime role và cấp quyền tối thiểu theo schema. Chưa có kế hoạch nâng cấp production hoặc dữ liệu nghiệp vụ được chuyển tự động.
