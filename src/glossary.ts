export interface GlossaryItem {
  englishTerm: string;
  vietnameseTerm: string;
  category: 'Biology' | 'Chemistry' | 'Physics' | 'Earth & Space';
  definition: string;
}

export const GLOSSARY_DATA: GlossaryItem[] = [
  {
    englishTerm: "circulatory system",
    vietnameseTerm: "hệ tuần hoàn",
    category: "Biology",
    definition: "Hệ cơ quan có cấu tạo gồm tim, mạch máu và máu có nhiệm vụ mang chất dinh dưỡng và khí oxygen đi khắp cơ thể"
  },
  {
    englishTerm: "blood vessels",
    vietnameseTerm: "mạch máu",
    category: "Biology",
    definition: "Hệ thống ống dẫn đặc biệt có vai trò vận chuyển máu đi khắp cơ thể"
  },
  {
    englishTerm: "heart",
    vietnameseTerm: "tim",
    category: "Biology",
    definition: "Khối cơ đặc biệt có nhiệm vụ bơm máu đi khắp cơ thể"
  },
  {
    englishTerm: "lungs",
    vietnameseTerm: "phổi",
    category: "Biology",
    definition: "Cơ quan chúng ta sử dụng để hít thở"
  },
  {
    englishTerm: "windpipe",
    vietnameseTerm: "khí quản",
    category: "Biology",
    definition: "Ống dẫn khí mang không khí từ mũi và miệng đến phổi và ngược lại"
  },
  {
    englishTerm: "diaphragm",
    vietnameseTerm: "cơ hoành",
    category: "Biology",
    definition: "Cơ ở ngực giúp chúng ta hít vào và thở ra"
  },
  {
    englishTerm: "mucus",
    vietnameseTerm: "chất nhầy",
    category: "Biology",
    definition: "Chất dính có trong mũi, khí quản và các ống dẫn khí khác, có tác dụng giữ vi trùng lại"
  },
  {
    englishTerm: "puberty",
    vietnameseTerm: "tuổi dậy thì",
    category: "Biology",
    definition: "Độ tuổi một người trưởng thành và bắt đầu có khả năng sinh sản"
  },
  {
    englishTerm: "hormones",
    vietnameseTerm: "nội tiết tố",
    category: "Biology",
    definition: "Các chất hoá học trong cơ thể dẫn đến sự thay đổi của cơ thể trong giai đoạn dậy thì"
  },
  {
    englishTerm: "sperm",
    vietnameseTerm: "tinh trùng",
    category: "Biology",
    definition: "Tế bào sinh dục đực"
  },
  {
    englishTerm: "ova",
    vietnameseTerm: "buồng trứng (trứng)",
    category: "Biology",
    definition: "Tế bào sinh dục cái"
  },
  {
    englishTerm: "fertilisation",
    vietnameseTerm: "sự thụ tinh",
    category: "Biology",
    definition: "Sự kết hợp của một tế bào sinh dục đực (tinh trùng) và một tế bào sinh dục cái (trứng)"
  },
  {
    englishTerm: "backbone",
    vietnameseTerm: "xương sống",
    category: "Biology",
    definition: "Chuỗi xương chạy dọc lưng giúp nâng đỡ cơ thể và bảo vệ tủy sống"
  },
  {
    englishTerm: "menstruation",
    vietnameseTerm: "kinh nguyệt",
    category: "Biology",
    definition: "Khoảng thời gian bị chảy máu do bong niêm mạc tử cung và rụng trứng (trứng chưa được thụ tinh), xảy ra một lần mỗi tháng"
  },
  {
    englishTerm: "food chain",
    vietnameseTerm: "chuỗi thức ăn",
    category: "Biology",
    definition: "Sơ đồ thể hiện thứ tự động vật ăn thực vật và các động vật khác để lấy năng lượng, liên kết bằng các mũi tên"
  },
  {
    englishTerm: "food web",
    vietnameseTerm: "lưới thức ăn",
    category: "Biology",
    definition: "Hình ảnh nhiều chuỗi thức ăn liên kết với nhau nhằm thể hiện quan hệ dinh dưỡng chính xác hơn trong tự nhiên"
  },
  {
    englishTerm: "parasite",
    vietnameseTerm: "kí sinh trùng",
    category: "Biology",
    definition: "Vật sống cư trú trên hoặc trong cơ thể của một vật sống khác (vật chủ) và gây hại cho vật sống đó"
  },
  {
    englishTerm: "host",
    vietnameseTerm: "vật chủ",
    category: "Biology",
    definition: "Vật sống bị lây nhiễm hoặc là nơi cư trú của kí sinh trùng"
  },
  {
    englishTerm: "vectors",
    vietnameseTerm: "trung gian truyền bệnh",
    category: "Biology",
    definition: "Vật sống truyền bệnh (như muỗi lây sốt rét) nhưng bản thân lại không mắc bệnh"
  },
  {
    englishTerm: "hygiene",
    vietnameseTerm: "vệ sinh",
    category: "Biology",
    definition: "Giữ cho bản thân và mọi thứ xung quanh sạch sẽ để ngăn chặn bệnh lây lan"
  },
  {
    englishTerm: "melting point",
    vietnameseTerm: "nhiệt độ nóng chảy",
    category: "Chemistry",
    definition: "Nhiệt độ tại đó chất rắn biến đổi trạng thái thành dạng lỏng (Ví dụ: đá tan ở 0°C, vàng nóng chảy ở 1064°C)"
  },
  {
    englishTerm: "boiling",
    vietnameseTerm: "sự sôi",
    category: "Chemistry",
    definition: "Sự biến đổi từ chất lỏng thành chất khí xảy ra ở một nhiệt độ sôi xác định trong toàn bộ chất lỏng"
  },
  {
    englishTerm: "evaporating",
    vietnameseTerm: "sự bay hơi",
    category: "Chemistry",
    definition: "Sự biến đổi từ chất lỏng thành chất khí diễn ra trên bề mặt chất lỏng và xảy ra ở mọi nhiệt độ"
  },
  {
    englishTerm: "solute",
    vietnameseTerm: "chất tan",
    category: "Chemistry",
    definition: "Chất bị hòa tan trong dung môi (như đường, muối)"
  },
  {
    englishTerm: "solvent",
    vietnameseTerm: "dung môi",
    category: "Chemistry",
    definition: "Chất dùng để hòa tan chất tan (như nước)"
  },
  {
    englishTerm: "solution",
    vietnameseTerm: "dung dịch",
    category: "Chemistry",
    definition: "Hỗn hợp đồng nhất giữa chất tan và dung môi"
  },
  {
    englishTerm: "reversible change",
    vietnameseTerm: "biến đổi thuận nghịch",
    category: "Chemistry",
    definition: "Biến đổi vật lý mà một chất có thể trở về trạng thái cũ trước đó (Ví dụ: nóng chảy, đóng băng)"
  },
  {
    englishTerm: "irreversible change",
    vietnameseTerm: "biến đổi bất thuận nghịch",
    category: "Chemistry",
    definition: "Biến đổi mà chất ban đầu không thể trở về trạng thái cũ, thường đi kèm với phản ứng hoá học (Ví dụ: đốt que diêm)"
  },
  {
    englishTerm: "chemical reaction",
    vietnameseTerm: "phản ứng hoá học",
    category: "Chemistry",
    definition: "Hiện tượng các chất trộn với nhau, biến đổi và hình thành nên chất mới"
  },
  {
    englishTerm: "reactants",
    vietnameseTerm: "chất phản ứng",
    category: "Chemistry",
    definition: "Các chất tương tác với nhau trong một phản ứng hoá học"
  },
  {
    englishTerm: "products",
    vietnameseTerm: "sản phẩm",
    category: "Chemistry",
    definition: "Chất mới được tạo thành trong một phản ứng hoá học"
  },
  {
    englishTerm: "mass",
    vietnameseTerm: "khối lượng",
    category: "Physics",
    definition: "Lượng vật chất có trong một vật, đo bằng ki-lô-gam (kg) hoặc gam (g), không thay đổi ở mọi nơi"
  },
  {
    englishTerm: "weight",
    vietnameseTerm: "trọng lượng",
    category: "Physics",
    definition: "Đo bằng Newton (N), là độ lớn của lực hấp dẫn tác dụng lên vật, thay đổi khi trọng lực thay đổi"
  },
  {
    englishTerm: "forcemeter",
    vietnameseTerm: "lực kế",
    category: "Physics",
    definition: "Dụng cụ dùng để đo lực tác dụng hoặc trọng lượng của vật bằng đơn vị Newton (N)"
  },
  {
    englishTerm: "upthrust",
    vietnameseTerm: "lực nổi / lực đẩy lên",
    category: "Physics",
    definition: "Lực đẩy vật lên phía trên khi vật ở trong nước hoặc không khí"
  },
  {
    englishTerm: "conduction",
    vietnameseTerm: "sự dẫn nhiệt",
    category: "Physics",
    definition: "Sự truyền nhiệt lượng từ vật này sang vật khác qua tiếp xúc trực tiếp"
  },
  {
    englishTerm: "thermal conductors",
    vietnameseTerm: "chất dẫn nhiệt",
    category: "Physics",
    definition: "Các chất và vật liệu dẫn nhiệt tốt (như kim loại: đồng, nhôm)"
  },
  {
    englishTerm: "electrical conductors",
    vietnameseTerm: "chất dẫn điện",
    category: "Physics",
    definition: "Các chất và vật liệu cho dòng điện truyền qua dễ dàng (như đồng, nhôm)"
  },
  {
    englishTerm: "series circuit",
    vietnameseTerm: "đoạn mạch nối tiếp",
    category: "Physics",
    definition: "Mạch điện mà dòng điện chỉ có một đường dẫn duy nhất. Nếu 1 bóng đèn hỏng, cả mạch sẽ hở"
  },
  {
    englishTerm: "parallel circuit",
    vietnameseTerm: "đoạn mạch song song",
    category: "Physics",
    definition: "Mạch điện có nhiều hơn một đường dẫn dòng điện, các thiết bị hoạt động độc lập"
  },
  {
    englishTerm: "volt (V)",
    vietnameseTerm: "volt (V)",
    category: "Physics",
    definition: "Đơn vị đo lượng điện hoặc điện áp (hiệu điện thế)"
  },
  {
    englishTerm: "voltage",
    vietnameseTerm: "hiệu điện thế (điện áp)",
    category: "Physics",
    definition: "Mức độ mạnh của điện cần thiết để làm cho một linh kiện hoặc thiết bị điện hoạt động"
  },
  {
    englishTerm: "conventional symbol",
    vietnameseTerm: "kí hiệu quy ước",
    category: "Physics",
    definition: "Kí hiệu được công nhận trên toàn thế giới dùng để vẽ sơ đồ mạch điện"
  },
  {
    englishTerm: "reflection",
    vietnameseTerm: "sự phản xạ ánh sáng",
    category: "Physics",
    definition: "Hiện tượng ánh sáng bị đổi hướng khi gặp bề mặt nhẵn bóng như gương phẳng"
  },
  {
    englishTerm: "incident ray",
    vietnameseTerm: "tia tới",
    category: "Physics",
    definition: "Tia sáng truyền từ nguồn sáng chiếu đến gương hoặc bề mặt phản xạ"
  },
  {
    englishTerm: "reflected ray",
    vietnameseTerm: "tia phản xạ",
    category: "Physics",
    definition: "Tia sáng bị hắt trở lại môi trường cũ sau khi gặp mặt gương"
  },
  {
    englishTerm: "normal",
    vietnameseTerm: "pháp tuyến",
    category: "Physics",
    definition: "Đường thẳng được vẽ ở vị trí vuông góc (90°) với mặt gương tại điểm tới"
  },
  {
    englishTerm: "refraction",
    vietnameseTerm: "hiện tượng khúc xạ",
    category: "Physics",
    definition: "Hiện tượng tia sáng bị bẻ gãy khi truyền xiên góc qua các môi trường truyền khác nhau (như nước, thủy tinh, không khí)"
  },
  {
    englishTerm: "lens",
    vietnameseTerm: "thấu kính",
    category: "Physics",
    definition: "Vật liệu trong suốt có ít nhất một mặt cong có khả năng khúc xạ ánh sáng"
  },
  {
    englishTerm: "focal point",
    vietnameseTerm: "tiêu điểm",
    category: "Physics",
    definition: "Điểm hội tụ của các tia sáng sau khi đi qua thấu kính lồi"
  },
  {
    englishTerm: "optical illusion",
    vietnameseTerm: "ảo ảnh quang học",
    category: "Physics",
    definition: "Hình ảnh mắt chúng ta nhìn thấy do hiện tượng bẻ gãy ánh sáng nhưng không có thật"
  },
  {
    englishTerm: "igneous rock",
    vietnameseTerm: "đá mắc ma",
    category: "Earth & Space",
    definition: "Loại đá hình thành khi dung nham hoặc mắc ma nóng chảy nguội đi và đông cứng thành đá"
  },
  {
    englishTerm: "intrusive igneous rock",
    vietnameseTerm: "đá mắc ma xâm nhập",
    category: "Earth & Space",
    definition: "Đá mắc ma hình thành khi mắc ma nguội đi chậm bên trong lớp vỏ Trái Đất, có tinh thể lớn nhìn thấy bằng mắt thường (Ví dụ: đá hoa cương)"
  },
  {
    englishTerm: "extrusive igneous rock",
    vietnameseTerm: "đá mắc ma phun trào",
    category: "Earth & Space",
    definition: "Đá mắc ma hình thành từ dung nham nguội đi nhanh trên bề mặt Trái Đất, tinh thể rất nhỏ (Ví dụ: đá bazan)"
  },
  {
    englishTerm: "sedimentary rock",
    vietnameseTerm: "đá trầm tích",
    category: "Earth & Space",
    definition: "Loại đá hình thành theo lớp từ các mảnh đá nhỏ (trầm tích) gắn kết với nhau dưới áp suất (Ví dụ: đá cát kết, đá vôi)"
  },
  {
    englishTerm: "metamorphic rock",
    vietnameseTerm: "đá biến chất",
    category: "Earth & Space",
    definition: "Đá bị biến đổi đặc tính và cấu trúc dưới tác động của nhiệt độ cao và áp suất lớn (Ví dụ: đá cẩm thạch biến chất từ đá vôi)"
  },
  {
    englishTerm: "fossils",
    vietnameseTerm: "hoá thạch",
    category: "Earth & Space",
    definition: "Di tích hoặc dấu vết được bảo tồn của động, thực vật tìm thấy trong đá trầm tích"
  },
  {
    englishTerm: "rock cycle",
    vietnameseTerm: "vòng tuần hoàn của đá",
    category: "Earth & Space",
    definition: "Mô hình mô tả đá trên Trái Đất được biến đổi liên tục từ loại này sang loại khác qua hàng triệu năm"
  },
  {
    englishTerm: "loam",
    vietnameseTerm: "đất mùn",
    category: "Earth & Space",
    definition: "Loại đất có sự cân bằng giữa cát, đất sét và chất hữu cơ, là loại tốt nhất để trồng trọt"
  },
  {
    englishTerm: "waxing Moon",
    vietnameseTerm: "Mặt Trăng tròn dần",
    category: "Earth & Space",
    definition: "Sự gia tăng kích thước của phần được chiếu sáng của Mặt Trăng nhìn từ Trái Đất trong chu kì hằng tháng"
  },
  {
    englishTerm: "waning Moon",
    vietnameseTerm: "Mặt Trăng khuyết dần",
    category: "Earth & Space",
    definition: "Sự giảm kích thước của phần được chiếu sáng của Mặt Trăng nhìn từ Trái Đất trong chu kì hằng tháng"
  }
];
