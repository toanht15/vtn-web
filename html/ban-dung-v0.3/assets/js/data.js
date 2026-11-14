/* Dữ liệu MẪU cho bản dựng — dev thay bằng database thật.
   Nguồn danh sách khoá/trường: tab "Danh mục khoá học" trong VTN_Home_Dev_Handoff_Template. */
window.VTN = window.VTN || {};

VTN.categories = [
  {id:"vtlt",  name:"Văn thư lưu trữ",                    short:"Văn thư<br>lưu trữ"},
  {id:"ktt",   name:"Kế toán trưởng Hành chính sự nghiệp", short:"Kế toán trưởng<br>Hành chính<br>sự nghiệp"},
  {id:"bc",    name:"Báo chí",                             short:"Báo chí"},
  {id:"tlhd",  name:"Tâm lý học đường",                    short:"Tâm lý<br>học đường"},
  {id:"kns",   name:"Kỹ năng sống",                        short:"Kỹ năng<br>sống"},
  {id:"cv",    name:"Chuyên viên",                         short:"Chuyên viên"},
  {id:"cvc",   name:"Chuyên viên chính",                   short:"Chuyên viên<br>chính"},
  {id:"nvsp",  name:"NVSP các cấp",                        short:"NVSP<br>các cấp"},
  {id:"cdnn",  name:"CDNN Giáo viên",                      short:"CDNN<br>Giáo viên"},
  {id:"ta",    name:"Tiếng Anh (A1 - B2)",                 short:"Tiếng Anh<br>(A1 - B2)"},
  {id:"th",    name:"Tin học",                             short:"Tin học"},
  {id:"kt",    name:"Kế toán",                             short:"Kế toán"}
];

/* Mỗi danh mục 1 khoá đại diện để demo HOME-04 và COURSE-04. "demo:true" = nội dung tạm. */
VTN.courses = {
  vtlt:{title:"Nghiệp vụ Văn thư – Lưu trữ (Khóa 29)", img:"vtlthcm-home04-img.jpg",
    lecturers:"ThS. Hoàng Quang Cương, ThS. Lê Thị Vị, ThS. Mai Thanh Xuân, ThS. Tô Huỳnh Ngọc Nhã, …",
    time:"15 buổi, (18g30 – 21g30) học vào thứ 2 – 4 – 6.", sessions:"15 buổi",
    audience:"người đang làm việc trong lĩnh vực văn thư – lưu trữ chưa có văn bằng đúng chuyên ngành, bổ sung chứng chỉ nghiệp vụ để hoàn thiện hồ sơ thi tuyển viên chức, công chức; các cá nhân chưa qua đào tạo nghiệp vụ có nhu cầu học để làm việc tại vị trí văn thư – lưu trữ.",
    cert:"do Trường ĐH KHXH&NV, ĐHQG-HCM cấp, có giá trị sử dụng lâu dài trên toàn quốc.",
    format:"trực tuyến trên Google Meet.", fee:"Liên hệ để nhận học phí ưu đãi.",
    program:["Tổng quan công tác văn thư – lưu trữ.","Soạn thảo và ban hành văn bản.","Quản lý văn bản đi, đến và lập hồ sơ.","Nghiệp vụ lưu trữ và số hoá tài liệu."],
    deadline:5, demo:true},
  ktt:{title:"Kế toán trưởng Doanh nghiệp – Kế toán trưởng Hành chính sự nghiệp (Khóa 12)", img:"nvsp1-home04-img.jpg", demo:true},
  bc:{title:"Nghiệp vụ Báo chí (Khóa 8)", img:"nvsp2-home04-img.jpg", demo:true},
  tlhd:{title:"Tư vấn tâm lý học đường (Khóa 21)", img:"nvsp3-home04-img.jpg", demo:true},
  kns:{title:"Phương pháp giảng dạy Giá trị sống và Kỹ năng sống – Tổ chức hoạt động trải nghiệm và hoạt động giáo dục ngoài giờ (Khóa 34) – Dự kiến khai giảng 29/06/2026",
    img:"nvsp4-home04-img.jpg",
    lecturers:"PGS.TS Nguyễn Văn Tường, TS. Nguyễn Viên Thống, TS. Mai Đăng Khoa, TS. Hồ Võ Quế Chi, TS. Hà Văn Tú, TS. Cao Thị Châu Thủy, ThS. Nguyễn Thị Anh Thư, ThS. Đặng Thị Mai Ly.",
    sessions:"14 buổi", time:"14 buổi.",
    audience:"giáo viên, cán bộ quản lý, người làm công tác giáo dục kỹ năng sống tại các trường và trung tâm.",
    cert:"do Trường ĐH KHXH&NV, ĐHQG-HCM cấp, có giá trị sử dụng lâu dài trên toàn quốc.",
    format:"trực tuyến trên Google Meet.",
    fee:"3.000.000 đồng/học viên (giảm thêm 200.000 đồng khi học theo nhóm 2 người).",
    program:["<b>Chuyên đề 1:</b> Tổng quan về giá trị sống và kỹ năng sống.",
      "<b>Chuyên đề 2:</b> Phương pháp và kỹ thuật giảng dạy giá trị sống và kỹ năng sống, hình thức tổ chức dạy, kiểm tra và đánh giá.",
      "<b>Chuyên đề 3:</b> Tổ chức hoạt động trải nghiệm và hoạt động giáo dục ngoài giờ.",
      "<b>Chuyên đề 4:</b> Hướng dẫn thiết kế giáo án và thực hành phương pháp giảng dạy giá trị sống và kỹ năng sống."],
    deadline:9},
  cv:{title:"Bồi dưỡng ngạch Chuyên viên (Khóa 15)", img:"nvsp-home04-img.jpg", demo:true},
  cvc:{title:"Bồi dưỡng ngạch Chuyên viên chính (Khóa 7)", img:"nvsp1-home04-img.jpg", demo:true},
  nvsp:{title:"Nghiệp vụ sư phạm các cấp – Tiểu học, THCS, THPT (Khóa 40)", img:"nvsp2-home04-img.jpg", demo:true},
  cdnn:{title:"Chức danh nghề nghiệp Giáo viên (Khóa 18)", img:"nvsp3-home04-img.jpg", demo:true},
  ta:null,   /* để trống → minh hoạ trạng thái "chưa có khoá học" */
  th:{title:"Tin học văn phòng – Tin học cơ bản (Khóa 11)", img:"nvsp4-home04-img.jpg", demo:true},
  kt:{title:"Kế toán tổng hợp (Khóa 6)", img:"nvsp-home04-img.jpg", demo:true}
};

/* Bộ gợi ý tìm kiếm — tên khoá + đơn vị (lấy từ tab Danh mục khoá học) */
VTN.search = [
 ["Văn thư lưu trữ","ĐH KHXH&NV","vtlt"],["Hành chính Văn thư lưu trữ","ĐH KHXH&NV","vtlt"],["Văn thư lưu trữ – Hà Nội","ĐH KHXH&NV Hà Nội","vtlt"],
 ["Thông tin – Thư viện","ĐH KHXH&NV"],["CDNN Thư viện","ĐH KHXH&NV"],["Thư viện – Thiết bị trường học","ĐH Công nghệ Sài Gòn"],
 ["CDNN Giảng viên Đại học","ĐH KHXH&NV","cdnn"],["Kỹ năng sống","ĐH KHXH&NV","kns"],["Kỹ năng sống và Tổ chức hoạt động ngoại khóa","Toàn Cầu","kns"],
 ["Kỹ năng mềm","ĐH KHXH&NV","kns"],["Thư ký Văn phòng","ĐH KHXH&NV"],["Nghiệp vụ Kế toán","ĐH KHXH&NV","kt"],["Kế toán viên","ĐH Công nghiệp Hà Nội","kt"],
 ["Kế toán trưởng Doanh nghiệp – Hành chính sự nghiệp","ĐH Công nghiệp Hà Nội","ktt"],["Kế toán tổng hợp","ĐH Công nghiệp Hà Nội","kt"],["Kế toán thuế","ĐH Công nghệ Sài Gòn","kt"],
 ["CDNN Kế toán viên, Kế toán chính","Đối tác","kt"],["Tư vấn tâm lý học đường","ĐH KHXH&NV","tlhd"],["Nghiệp vụ Báo chí","ĐH KHXH&NV","bc"],["Nghiệp vụ Truyền thông","ĐH KHXH&NV","bc"],
 ["Tư vấn hiểu tâm lý con để làm cha mẹ tích cực","ĐH KHXH&NV","tlhd"],["Sử dụng SPSS trong nghiên cứu xã hội học","ĐH KHXH&NV"],
 ["Quản trị nhân sự hiện đại","ĐH KHXH&NV"],["Công tác xã hội","ĐH KHXH&NV"],["Phương pháp STEAM","ĐH KHXH&NV"],["CDNN Tư vấn học sinh","ĐH KHXH&NV","cdnn"],
 ["Năng lực thực thi công vụ – chính quyền địa phương 2 cấp","Học viện Quản lý giáo dục","cv"],["Năng lực điều hành và quản trị – chính quyền địa phương 2 cấp","Học viện Quản lý giáo dục","cvc"],
 ["NVSP Tiểu học các môn","ĐHSP Hà Nội 2, ĐH Vinh","nvsp"],["NVSP THCS các môn","ĐHSP Hà Nội 2, ĐH Vinh","nvsp"],["NVSP THPT các môn","ĐHSP Hà Nội 2, ĐH Vinh","nvsp"],
 ["NVSP THCS & THPT các môn","ĐHSP Hà Nội 2, ĐH Vinh","nvsp"],["NVSP Giảng viên Cao đẳng – Đại học","ĐHSP Hà Nội 2, ĐH Vinh","nvsp"],["NVSP Mầm non","Toàn Cầu","nvsp"],
 ["NVSP Trung cấp – Cao đẳng","Viện ĐT & PT nhân lực","nvsp"],["NVSP Sơ cấp","Viện ĐT & PT nhân lực","nvsp"],["NVSP môn Âm nhạc/Mỹ thuật","Toàn Cầu","nvsp"],
 ["CDNN Giáo viên","ĐH Vinh, HV Quản lý giáo dục","cdnn"],["CDNN Mầm non","ĐH Vinh","cdnn"],["CDNN Tiểu học","Đối tác","cdnn"],["CDNN Giáo vụ","Cao đẳng Huế","cdnn"],
 ["Công tác Đội cho Giáo viên làm Tổng phụ trách Đội","Toàn Cầu"],["Giáo dục người khuyết tật","Viện ĐT & PT nhân lực"],
 ["Bảo mẫu","Trung cấp Tây Nam Á"],["Cấp dưỡng","Trung cấp Tây Nam Á"],["Quản lý trường mầm non","Trung cấp Tây Nam Á"],["Hiệu trưởng trường mầm non","Trung cấp Tây Nam Á"],
 ["Hướng dẫn viên Du lịch","COETI"],["Điều hành tour Du lịch","COETI"],["Môi giới Bất động sản","ĐH Công nghệ Sài Gòn"],["Định giá Bất động sản","Đối tác"],
 ["Vận hành nhà chung cư","ĐH Công nghệ Sài Gòn"],["Toán tư duy","ĐH Công nghệ Sài Gòn"],["Tư vấn du học","ĐH Công nghệ Sài Gòn"],["Nghiệp vụ Lễ tân","ĐH Công nghệ Sài Gòn"],
 ["Nghiệp vụ Buồng phòng","ĐH Công nghệ Sài Gòn"],["Kỹ thuật chế biến món ăn","ĐH Công nghệ Sài Gòn"],["Nghiệp vụ Bartender","ĐH Công nghệ Sài Gòn"],["Pha chế cơ bản","ĐH Công nghệ Sài Gòn"],
 ["Chăm sóc người cao tuổi","ĐH Công nghệ Sài Gòn"],["Chăm sóc da","ĐH Công nghệ Sài Gòn"],["Nghệ thuật trang điểm","ĐH Công nghệ Sài Gòn"],["Xoa bóp bấm huyệt – Vật lý trị liệu","ĐH Công nghệ Sài Gòn"],
 ["Nghiệp vụ giáo dục trẻ đặc biệt","ĐH Công nghệ Sài Gòn"],["Nghiệp vụ giáo dục trẻ hoà nhập","ĐH Công nghệ Sài Gòn"],["Huấn luyện viên Aerobic","ĐH Công nghệ Sài Gòn"],
 ["Tiếng Anh A1 – B1","THEdu","ta"],["Tiếng Anh A2","Đối tác","ta"],["Tin học văn phòng","THEdu","th"],["Tin học cơ bản","Trường Bưu chính Viễn thông","th"],
 ["Chuyên viên","Trường CB Quản lý Văn hoá & Du lịch","cv"],["Chuyên viên chính","Trường CB Quản lý Văn hoá & Du lịch","cvc"],
 ["Năng lực điều hành và quản trị","VSBA"],["Công tác thủ quỹ","VSBA"],["Đấu thầu","VSBA"],["CDNN Dược sĩ","Đối tác"],["CDNN Hộ sinh","Đối tác"],["CDNN Thiết bị Thí nghiệm","Đối tác"]
];

VTN.blogCats = [
  {id:"tin-tuc",  name:"Tin tức",   icon:"paper.svg"},
  {id:"su-kien",  name:"Sự kiện",   icon:"megaphone.svg"},
  {id:"uu-dai",   name:"Ưu đãi",    icon:"fire.svg"},
  {id:"cong-dong",name:"Cộng đồng", icon:"world-humanitarian-day.svg"},
  {id:"thu-vien", name:"Thư viện",  icon:"files.svg"}
];

(function(){
  const titles = {
    "tin-tuc":["Bộ trưởng Bộ GD&ĐT Hoàng Minh Sơn: Rà soát các hội thi để giáo viên tập trung vào chuyên môn.","Chính phủ định hướng sắp xếp, sáp nhập trường học trên cả nước.","Cập nhật quy định mới về chứng chỉ bồi dưỡng chức danh nghề nghiệp."],
    "su-kien":["Khai giảng lớp Văn thư – Lưu trữ khoá 29 tại TP.HCM.","Hội thảo trực tuyến: Định hướng nghề nghiệp cho giáo viên trẻ.","Lễ trao chứng chỉ khoá Kỹ năng sống tháng 6."],
    "uu-dai":["Hot tháng 7 – Giảm 200K cho các khóa học nghiệp vụ sư phạm!","Đăng ký nhóm 2 người – giảm thêm 200.000đ/học viên.","Ưu đãi học phí cho học viên cũ đăng ký khoá mới."],
    "cong-dong":["Câu chuyện học viên: từ văn thư hợp đồng đến viên chức chính thức.","Cộng đồng giáo viên chia sẻ giáo án Kỹ năng sống.","Góc hỏi đáp: kinh nghiệm hoàn thiện hồ sơ thi tuyển."],
    "thu-vien":["Tài liệu tham khảo: Mẫu văn bản hành chính thông dụng.","Bộ câu hỏi ôn tập nghiệp vụ sư phạm.","Biểu mẫu hồ sơ đăng ký khoá bồi dưỡng."]
  };
  const dates=["Hôm nay","16/5/2026","14/5/2026","12/5/2026","10/5/2026","8/5/2026"];
  const views=["2.8K","1.9K","3.4K","986","1.2K","4.1K"];
  const ex="Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Quis ipsum suspendisse ultrices gravida. Risus commodo viverra maecenas accumsan lacus vel facilisis.";
  const posts=[]; let id=1;
  for(let round=0;round<3;round++){
    VTN.blogCats.forEach((c,ci)=>{ posts.push({id:id++,cat:c.id,catName:c.name,title:titles[c.id][round],date:dates[(round*2+ci)%dates.length],views:views[(ci+round)%views.length],excerpt:ex}); });
  }
  /* [Chốt 24/10] Hashtag của bài (demo tự gắn theo chuyên mục + chủ đề trong tiêu đề; dev: lấy từ trường "tags" do biên tập viên nhập trong CMS) */
  const catTag={"tin-tuc":"#tintuc","su-kien":"#sukien","uu-dai":"#uudai","cong-dong":"#congdong","thu-vien":"#thuvien"};
  const topic=[[/văn thư|lưu trữ|văn bản/i,"#vanthuluutru"],[/sư phạm|giáo án|giáo viên/i,"#nghiepvusupham"],[/kỹ năng sống/i,"#kynangsong"],[/chứng chỉ|bồi dưỡng|chức danh/i,"#chungchiboiduong"],
    [/hồ sơ|thi tuyển|viên chức/i,"#hosothituyen"],[/học phí|giảm|ưu đãi/i,"#hocphi"],[/trường|GD&ĐT|Chính phủ|quy định/i,"#giaoducvietnam"],[/nghề nghiệp/i,"#dinhhuongnghenghiep"]];
  posts.forEach(p=>{p.tags=[catTag[p.cat]].concat(topic.filter(([r])=>r.test(p.title)).map(t=>t[1]));});
  VTN.posts=posts;
})();


/* [Chốt 25/10] Lớp học thực tế (nhật ký lớp học) — dữ liệu MẪU dùng cho trang lop-hoc-thuc-te.html, dải ảnh ở Home (HOME-08) và ô tìm kiếm chung.
   Dev: lấy từ CMS (bài do AI chuyển từ Fanpage theo khung cố định). photos = chỉ số ảnh trong VTN.journalPool (ảnh tạm). */
VTN.journalPool=["vtlthcm-home04-img.jpg","nvsp-home04-img.jpg","nvsp1-home04-img.jpg","nvsp2-home04-img.jpg","nvsp3-home04-img.jpg","nvsp4-home04-img.jpg","banner-course04-info.jpg","banner-blog01-headbanner.jpg","minhhoa3-about03-story.jpg","minhhoa4-about03-story.jpg","minhhoa5-about03-story.jpg","banner-home01-headbanner.jpg"];
VTN.journal=[
 {slug:"be-giang-van-thu-luu-tru-k29-tphcm-10-2026",type:"Bế giảng",cat:"vtlt",course:"Nghiệp vụ Văn thư – Lưu trữ",k:29,date:"2026-10-18",place:"TP. Hồ Chí Minh",mode:"Trực tuyến qua Google Meet",students:46,cert:"Trường ĐH KHXH&NV, ĐHQG-HCM",
  title:"Bế giảng lớp Nghiệp vụ Văn thư – Lưu trữ khoá 29 tại TP.HCM",
  body:["Sau 15 buổi học buổi tối, 46 học viên lớp Nghiệp vụ Văn thư – Lưu trữ khoá 29 đã hoàn thành chương trình và tham dự buổi bế giảng trực tuyến.","Học viên chủ yếu là cán bộ văn thư tại các trường học, UBND phường và doanh nghiệp đang cần bổ sung chứng chỉ nghiệp vụ để hoàn thiện hồ sơ thi tuyển viên chức. Chứng chỉ do Trường ĐH KHXH&NV, ĐHQG-HCM cấp, có giá trị sử dụng lâu dài trên toàn quốc.","Trong buổi tổng kết, giảng viên ôn lại quy trình soạn thảo – ban hành văn bản theo Nghị định 30 và giải đáp các tình huống lập hồ sơ thực tế mà học viên gặp tại cơ quan."],
  photos:[0,6,1,8,2]},
 {slug:"trao-chung-chi-nvsp-thcs-thpt-10-2026",type:"Trao chứng chỉ",cat:"nvsp",course:"Nghiệp vụ sư phạm THCS – THPT",k:40,date:"2026-10-10",place:"TP. Hồ Chí Minh",mode:"Trực tiếp tại văn phòng tuyển sinh",students:38,cert:"ĐHSP Hà Nội 2",
  title:"Trao chứng chỉ Nghiệp vụ sư phạm THCS – THPT khoá 40",
  body:["38 học viên khoá 40 đã nhận chứng chỉ Nghiệp vụ sư phạm THCS – THPT do ĐHSP Hà Nội 2 cấp.","Phần lớn học viên là kỹ sư, cử nhân chuyên ngành muốn chuyển sang giảng dạy tại các trường THCS, THPT và trung tâm. Chứng chỉ là điều kiện bắt buộc trong hồ sơ tuyển dụng giáo viên theo quy định hiện hành."],
  photos:[3,9,4]},
 {slug:"khai-giang-ky-nang-song-k34-06-2026",type:"Khai giảng",cat:"kns",course:"Phương pháp giảng dạy Giá trị sống & Kỹ năng sống",k:34,date:"2026-06-29",place:"Toàn quốc",mode:"Trực tuyến qua Google Meet",students:52,cert:"Trường ĐH KHXH&NV, ĐHQG-HCM",
  title:"Khai giảng lớp Phương pháp giảng dạy Giá trị sống & Kỹ năng sống khoá 34",
  body:["Lớp khoá 34 khai giảng với 52 học viên là giáo viên tiểu học, THCS và cán bộ phụ trách hoạt động trải nghiệm tại các trường trên cả nước.","Chương trình 14 buổi gồm 4 chuyên đề: tổng quan giá trị sống – kỹ năng sống, phương pháp giảng dạy, tổ chức hoạt động trải nghiệm và thực hành thiết kế giáo án."],
  photos:[10,5,11]},
 {slug:"buoi-hoc-thuc-hanh-van-thu-k29-09-2026",type:"Buổi học",cat:"vtlt",course:"Nghiệp vụ Văn thư – Lưu trữ",k:29,date:"2026-09-24",place:"TP. Hồ Chí Minh",mode:"Trực tuyến qua Google Meet",students:46,cert:"Trường ĐH KHXH&NV, ĐHQG-HCM",
  title:"Buổi thực hành lập hồ sơ lưu trữ – lớp Văn thư khoá 29",
  body:["Buổi học thứ 9, học viên thực hành phân loại, lập và chỉnh lý hồ sơ trên bộ tài liệu mẫu, sau đó trình bày cách làm của nhóm để giảng viên góp ý."],
  photos:[7,2]},
 {slug:"be-giang-tu-van-tam-ly-hoc-duong-k21-08-2026",type:"Bế giảng",cat:"tlhd",course:"Tư vấn tâm lý học đường",k:21,date:"2026-08-16",place:"TP. Hồ Chí Minh",mode:"Trực tuyến qua Google Meet",students:33,cert:"Trường ĐH KHXH&NV, ĐHQG-HCM",
  title:"Bế giảng lớp Tư vấn tâm lý học đường khoá 21",
  body:["33 học viên là giáo viên chủ nhiệm, cán bộ đoàn đội và chuyên viên tư vấn học đường đã hoàn thành khoá 21.","Buổi bế giảng có phần trình bày ca tư vấn mẫu theo nhóm, giúp học viên áp dụng ngay các kỹ thuật lắng nghe và hỗ trợ học sinh tại trường."],
  photos:[8,4,9,0]}
];
VTN.journalReviews=[
 {name:"Chị N.T.H",job:"Văn thư trường THCS",course:"Văn thư – Lưu trữ K29",date:"2026-10-19",text:"Lịch học buổi tối nên mình vẫn đi làm bình thường. Giảng viên giải đáp kỹ phần lập hồ sơ, đúng việc mình đang làm ở trường."},
 {name:"Anh T.Q.M",job:"Kỹ sư chuyển ngành giáo viên",course:"NVSP THCS – THPT K40",date:"2026-10-11",text:"Tư vấn viên hướng dẫn từ lúc làm hồ sơ đến khi nhận chứng chỉ, mình không phải tự chạy thủ tục."},
 {name:"Cô L.T.A",job:"Giáo viên tiểu học",course:"Kỹ năng sống K34",date:"2026-07-20",text:"Phần thực hành thiết kế giáo án rất sát lớp học thật, mình dùng lại được cho tiết sinh hoạt lớp."},
 {name:"Chị P.N.T",job:"Giáo viên chủ nhiệm",course:"Tâm lý học đường K21",date:"2026-08-17",text:"Các ca tư vấn mẫu giúp mình tự tin hơn khi nói chuyện với học sinh và phụ huynh."}
];

VTN.faq = [
  ["Chưa đóng học phí đủ có được tham gia vào lớp học không","[Nội dung trả lời mẫu — chờ VTN cung cấp] Học viên vui lòng liên hệ Phòng Đào tạo 038.260.2840 để được hướng dẫn hình thức đóng học phí phù hợp."],
  ["Học xong bao lâu sẽ nhận được chứng chỉ","[Nội dung trả lời mẫu — chờ VTN cung cấp] Thời gian cấp chứng chỉ phụ thuộc lịch của Trường/Viện đối tác cho từng khoá."],
  ["Chứng chỉ có giá trị trong thời gian bao lâu","[Nội dung trả lời mẫu — chờ VTN cung cấp] Chứng chỉ do Trường/Viện đối tác cấp theo đúng quy định."],
  ["Trong quá trình học cần giấy xác nhận đang theo học để nộp hồ sơ thì có được hỗ trợ không","[Nội dung trả lời mẫu — chờ VTN cung cấp]"],
  ["Đã có chứng chỉ, nhưng bị mất/thất lạc thì có được hỗ trợ cấp lại chứng chỉ mới không","[Nội dung trả lời mẫu — chờ VTN cung cấp]"]
];
