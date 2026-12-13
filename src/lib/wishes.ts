// Câu chúc ngẫu nhiên khi mở bao. Thêm bớt tuỳ ý.
export const WISHES = [
  "An khang thịnh vượng, vạn sự như ý!",
  "Tiền vào như nước, tiền ra nhỏ giọt.",
  "Năm mới sức khoẻ dồi dào, tiền vào rủng rỉnh.",
  "Học hành tấn tới, công việc thuận lợi.",
  "Cười nhiều hơn, lo ít đi, ăn Tết thật vui.",
  "Một năm bình an, gia đình hạnh phúc.",
  "Lương tăng đều đều, sếp thương nhân đôi.",
  "Ăn không lo béo, ngủ dậy là giàu.",
  "Mã đáo thành công, tiền đầy túi áo.",
  "Năm mới, mọi điều tốt lành đều tìm đến bạn.",
];

export function randomWish(): string {
  return WISHES[Math.floor(Math.random() * WISHES.length)];
}
