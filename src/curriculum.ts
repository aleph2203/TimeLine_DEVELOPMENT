export type CurriculumLesson = {
  id: string
  number: number
  title: string
  focus: string
}

export type CurriculumChapter = {
  id: string
  title: string
  theme: string
  lessons: CurriculumLesson[]
}

export type CurriculumBook = {
  id: string
  grade: 10 | 11 | 12
  title: string
  subtitle: string
  chapters: CurriculumChapter[]
}

export const curriculumBooks: CurriculumBook[] = [
  {
    id: 'history-10',
    grade: 10,
    title: 'Quyển 1 · Lịch sử 10',
    subtitle: 'Nhận thức lịch sử, các nền văn minh và lịch sử Việt Nam từ nguồn cội',
    chapters: [
      {
        id: '10-1', title: 'Chương I · Nhập môn lịch sử', theme: 'Nhận thức và phương pháp học tập',
        lessons: [
          { id: '10-1-1', number: 1, title: 'Hiện thực lịch sử và nhận thức lịch sử', focus: 'Phân biệt quá khứ khách quan với cách con người nhận thức quá khứ.' },
          { id: '10-1-2', number: 2, title: 'Tri thức lịch sử và cuộc sống', focus: 'Vai trò của lịch sử đối với cá nhân, cộng đồng và xã hội.' },
          { id: '10-1-3', number: 3, title: 'Sử học với các lĩnh vực khoa học', focus: 'Mối liên hệ giữa sử học, di sản văn hóa và du lịch.' },
        ],
      },
      {
        id: '10-2', title: 'Chương II · Các nền văn minh thế giới', theme: 'Từ phương Đông cổ đại đến thời Phục hưng',
        lessons: [
          { id: '10-2-1', number: 4, title: 'Văn minh Ai Cập và Lưỡng Hà cổ đại', focus: 'Điều kiện hình thành và những thành tựu tiêu biểu.' },
          { id: '10-2-2', number: 5, title: 'Văn minh Ấn Độ và Trung Hoa cổ – trung đại', focus: 'Tôn giáo, tư tưởng, chữ viết và khoa học kỹ thuật.' },
          { id: '10-2-3', number: 6, title: 'Văn minh Hy Lạp – La Mã và Phục hưng', focus: 'Nền tảng của văn minh phương Tây và giá trị nhân văn.' },
        ],
      },
      {
        id: '10-3', title: 'Chương III · Văn minh Việt Nam', theme: 'Cộng đồng dân tộc và di sản',
        lessons: [
          { id: '10-3-1', number: 7, title: 'Văn minh Văn Lang – Âu Lạc', focus: 'Đời sống vật chất, tinh thần và tổ chức nhà nước đầu tiên.' },
          { id: '10-3-2', number: 8, title: 'Văn minh Đại Việt', focus: 'Thành tựu chính trị, kinh tế, văn hóa và giáo dục.' },
          { id: '10-3-3', number: 9, title: 'Cộng đồng các dân tộc Việt Nam', focus: 'Sự đa dạng và sức mạnh đoàn kết trong lịch sử.' },
        ],
      },
    ],
  },
  {
    id: 'history-11',
    grade: 11,
    title: 'Quyển 2 · Lịch sử 11',
    subtitle: 'Cách mạng tư sản, chủ nghĩa xã hội và quá trình bảo vệ Tổ quốc',
    chapters: [
      {
        id: '11-1', title: 'Chương I · Cách mạng tư sản', theme: 'Sự hình thành chủ nghĩa tư bản',
        lessons: [
          { id: '11-1-1', number: 1, title: 'Một số vấn đề chung về cách mạng tư sản', focus: 'Tiền đề, mục tiêu, nhiệm vụ và lực lượng lãnh đạo.' },
          { id: '11-1-2', number: 2, title: 'Cách mạng tư sản Anh và chiến tranh giành độc lập ở Bắc Mỹ', focus: 'Con đường xác lập quan hệ sản xuất tư bản chủ nghĩa.' },
          { id: '11-1-3', number: 3, title: 'Cách mạng Pháp cuối thế kỷ XVIII', focus: 'Diễn biến, kết quả và ý nghĩa của một cuộc cách mạng điển hình.' },
        ],
      },
      {
        id: '11-2', title: 'Chương II · Chủ nghĩa xã hội', theme: 'Từ Cách mạng Tháng Mười Nga đến hiện nay',
        lessons: [
          { id: '11-2-1', number: 4, title: 'Sự ra đời của Liên bang Cộng hòa XHCN Xô viết', focus: 'Cách mạng Tháng Mười và sự thành lập nhà nước Xô viết.' },
          { id: '11-2-2', number: 5, title: 'Sự phát triển của chủ nghĩa xã hội sau năm 1945', focus: 'Không gian địa lý, thành tựu và những biến động lớn.' },
          { id: '11-2-3', number: 6, title: 'Chủ nghĩa xã hội từ năm 1991 đến nay', focus: 'Cải cách, đổi mới và những mô hình phát triển đương đại.' },
        ],
      },
      {
        id: '11-3', title: 'Chương III · Lịch sử giữ nước', theme: 'Chiến tranh bảo vệ Tổ quốc và khởi nghĩa',
        lessons: [
          { id: '11-3-1', number: 7, title: 'Các cuộc chiến tranh bảo vệ Tổ quốc trước năm 1945', focus: 'Vị trí địa chiến lược và truyền thống giữ nước.' },
          { id: '11-3-2', number: 8, title: 'Các cuộc khởi nghĩa và chiến tranh giải phóng', focus: 'Một số cuộc đấu tranh tiêu biểu và bài học lịch sử.' },
          { id: '11-3-3', number: 9, title: 'Lịch sử bảo vệ chủ quyền, quyền và lợi ích hợp pháp của Việt Nam ở Biển Đông', focus: 'Bằng chứng lịch sử và cơ sở pháp lý về chủ quyền biển đảo.' },
        ],
      },
    ],
  },
  {
    id: 'history-12',
    grade: 12,
    title: 'Quyển 3 · Lịch sử 12',
    subtitle: 'Thế giới hiện đại và hành trình độc lập, thống nhất, đổi mới của Việt Nam',
    chapters: [
      {
        id: '12-1', title: 'Chương I · Thế giới từ năm 1945', theme: 'Trật tự thế giới và quan hệ quốc tế',
        lessons: [
          { id: '12-1-1', number: 1, title: 'Liên Hợp Quốc', focus: 'Bối cảnh thành lập, mục tiêu, nguyên tắc và vai trò.' },
          { id: '12-1-2', number: 2, title: 'Trật tự thế giới trong Chiến tranh lạnh', focus: 'Sự hình thành, tồn tại và tan rã của trật tự hai cực Yalta.' },
          { id: '12-1-3', number: 3, title: 'ASEAN: Những chặng đường lịch sử', focus: 'Quá trình thành lập, phát triển và vai trò của Việt Nam.' },
        ],
      },
      {
        id: '12-2', title: 'Chương II · Việt Nam từ năm 1930 đến 1975', theme: 'Độc lập dân tộc và thống nhất đất nước',
        lessons: [
          { id: '12-2-1', number: 4, title: 'Cách mạng Tháng Tám năm 1945', focus: 'Thời cơ, diễn biến, nguyên nhân thắng lợi và ý nghĩa.' },
          { id: '12-2-2', number: 5, title: 'Kháng chiến chống thực dân Pháp (1945–1954)', focus: 'Đường lối kháng chiến và Chiến thắng Điện Biên Phủ.' },
          { id: '12-2-3', number: 6, title: 'Kháng chiến chống Mỹ, cứu nước (1954–1975)', focus: 'Các chiến lược chiến tranh và Đại thắng mùa Xuân 1975.' },
        ],
      },
      {
        id: '12-3', title: 'Chương III · Việt Nam từ năm 1975 đến nay', theme: 'Xây dựng, đổi mới và hội nhập',
        lessons: [
          { id: '12-3-1', number: 7, title: 'Xây dựng và bảo vệ Tổ quốc sau năm 1975', focus: 'Thống nhất đất nước về mặt nhà nước và bảo vệ biên giới.' },
          { id: '12-3-2', number: 8, title: 'Công cuộc Đổi mới từ năm 1986', focus: 'Bối cảnh, đường lối và thành tựu của công cuộc Đổi mới.' },
          { id: '12-3-3', number: 9, title: 'Hội nhập quốc tế và vị thế Việt Nam', focus: 'Thành tựu đối ngoại và bài học phát triển đất nước.' },
        ],
      },
    ],
  },
]

export const curriculumLessonCount = curriculumBooks.reduce(
  (total, book) => total + book.chapters.reduce((sum, chapter) => sum + chapter.lessons.length, 0),
  0,
)

export const curriculumOptions = curriculumBooks.flatMap(book =>
  book.chapters.flatMap(chapter =>
    chapter.lessons.map(lesson => ({
      id: lesson.id,
      label: `${book.title} · ${chapter.title} · Bài ${lesson.number}`,
      title: lesson.title,
    })),
  ),
)
