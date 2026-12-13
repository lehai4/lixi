/**
 * Đọc JSON an toàn ở phía trình duyệt: phản hồi rỗng hoặc trang HTML lỗi
 * không làm vỡ giao diện mà biến thành `{ error }` dễ hiểu.
 */
export async function readJson<T extends object>(res: Response): Promise<T & { error?: string }> {
  try {
    return await res.json();
  } catch {
    return { error: `Máy chủ trả về lỗi ${res.status}` } as T & { error?: string };
  }
}
