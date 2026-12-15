# Tri thức khoá học: nhét full digest vào prompt, sau boundary swap được

**Trợ lý tư vấn AI** cần dữ liệu khoá học để trả lời. Với 21 `Course`, ta **nhét toàn bộ digest vào system prompt** mỗi request thay vì dựng RAG/retrieval — đơn giản, luôn đồng bộ với data, và 21 khoá thừa sức nằm gọn trong context window của Gemini Flash. Nguồn dữ liệu được đặt sau **một** hàm `getCourseKnowledge()` (hiện đọc từ `lib/site-data`); khi data khoá học chuyển sang **database** (PostgreSQL — xem ADR-0008, `docs/plan/production-plan.md`), chỉ hàm này đổi, route và logic ráp prompt giữ nguyên.

## Considered Options

- **RAG / embeddings + retrieve top-k** — cần thiết khi data lớn, nhưng là hạ tầng thừa ở quy mô 21 khoá.
- **Chỉ gửi metadata gọn (bỏ syllabus)** — nhẹ token nhưng bot không trả lời được chi tiết chương trình học.
- **Full digest sau boundary (đã chọn)** — đơn giản nhất cho demo, dễ migrate sau.

## Consequences

- Token mỗi request lớn hơn (gửi cả 21 khoá), chấp nhận được ở quy mô hiện tại; cần xem lại khi số khoá tăng mạnh hoặc digest vượt context.
- `getCourseKnowledge()` là điểm migrate duy nhất khi chuyển sang database — không sửa route/prompt.
- Có thể cần quay lại RAG nếu dữ liệu vượt ngưỡng nhét-thẳng; quyết định này khi đó sẽ được supersede.
