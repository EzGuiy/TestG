/**
 * ข้อมูลจำลอง (Mockup Data) สำหรับทดสอบ UI หน้าผลการเรียน
 * ไม่ใช่เอกสารผลการเรียนอย่างเป็นทางการ สามารถปรับแก้ตัวเลขได้ตามต้องการเพื่อทดสอบการแสดงผล
 */
window.TRANSCRIPT_DATA = {
  student: {
    id: "67091861",
    name: "กวิน สุพจนันทบูลย์",
    cgpa: 2.94,
    statusLabel: "ดี",
    totalCredits: 89,
    totalCourses: 32,
    totalTerms: 7,
    asOfTerm: "1/2569",
  },

  // คำอธิบายเกรดแต่ละระดับ (จำนวน count จะใช้ค่าที่นับจริงจากรายการรายวิชา หรือ fallback จากค่านี้)
  gradeMeta: {
    A: {
      code: "A",
      points: 4.0,
      pointsText: "4.0",
      meaning: "ดีเยี่ยม",
      english: "Excellent",
      description: "ผลการเรียนอยู่ในระดับยอดเยี่ยม เข้าใจและประยุกต์เนื้อหาได้อย่างครบถ้วน",
      tone: "tone-a",
      count: 8,
    },
    "B+": {
      code: "B+",
      points: 3.5,
      pointsText: "3.5",
      meaning: "ดีมาก",
      english: "Very Good",
      description: "ผลการเรียนอยู่ในระดับดีมาก สามารถทำงานและทดสอบได้เกินเกณฑ์มาตรฐาน",
      tone: "tone-b",
      count: 3,
    },
    B: {
      code: "B",
      points: 3.0,
      pointsText: "3.0",
      meaning: "ดี",
      english: "Good",
      description: "ผลการเรียนอยู่ในระดับดี มีความเข้าใจในสาระสำคัญของรายวิชาเป็นอย่างดี",
      tone: "tone-b",
      count: 5,
    },
    "C+": {
      code: "C+",
      points: 2.5,
      pointsText: "2.5",
      meaning: "ค่อนข้างดี",
      english: "Fairly Good",
      description: "ผลการเรียนสูงกว่าระดับปานกลาง สามารถพัฒนาต่อยอดได้อีกเล็กน้อย",
      tone: "tone-c",
      count: 4,
    },
    C: {
      code: "C",
      points: 2.0,
      pointsText: "2.0",
      meaning: "พอใช้",
      english: "Fair",
      description: "ผลการเรียนอยู่ในระดับปานกลาง ผ่านเกณฑ์มาตรฐานของรายวิชา",
      tone: "tone-c",
      count: 5,
    },
    "D+": {
      code: "D+",
      points: 1.5,
      pointsText: "1.5",
      meaning: "อ่อน",
      english: "Poor",
      description: "ผลการเรียนค่อนข้างต่ำ ควรทบทวนพื้นฐานสำคัญของเนื้อหาเพิ่มเติม",
      tone: "tone-d",
      count: 2,
    },
    D: {
      code: "D",
      points: 1.0,
      pointsText: "1.0",
      meaning: "อ่อนมาก",
      english: "Very Poor",
      description: "ผ่านเกณฑ์ขั้นต่ำของรายวิชา แนะนำให้ทบทวนเนื้อหาก่อนเรียนวิชาต่อเนื่อง",
      tone: "tone-d",
      count: 2,
    },
    S: {
      code: "S",
      subLabel: "ผ่าน",
      points: null,
      pointsText: "ไม่คิดเกรด",
      meaning: "ผ่าน",
      english: "Satisfactory",
      description:
        "เป็นเกรดสำหรับรายวิชาที่ประเมินแบบผ่าน/ไม่ผ่าน (S/U) เช่น รายวิชากิจกรรม การฝึกงาน หรือวิชาเลือกเฉพาะบางกลุ่ม โดยจะนับหน่วยกิตสะสมเมื่อสอบผ่าน แต่ไม่นำไปคำนวณรวมใน GPA และ CGPA",
      tone: "tone-s",
      count: 3,
    },
  },

  // ข้อมูลกราฟ GPA รายภาค และ CGPA (อ้างอิงตามภาพผลการเรียนรายภาค)
  chartTerms: [
    { label: "1/67", gpa: 2.67, cgpa: 2.67 },
    { label: "2/67", gpa: 2.69, cgpa: 2.68 },
    { label: "3/67", gpa: 3.25, cgpa: 2.77 },
    { label: "1/68", gpa: 2.41, cgpa: 2.63 },
    { label: "2/68", gpa: 3.25, cgpa: 2.8 },
    { label: "3/68", gpa: 4.0, cgpa: 2.91 },
    { label: "1/69", gpa: 3.41, cgpa: 2.94 },
  ],

  // รายการปีการศึกษา (เปิด/ปิดดูแต่ละภาคได้)
  academicYears: [
    {
      year: "2569",
      termsCount: 1,
      coursesCount: 6,
      cgpa: 2.94,
      defaultOpen: true,
      terms: [
        {
          id: "1/2569",
          title: "ภาค 1/2569",
          credits: 18,
          gpa: 3.41, // ค่าจำลองสำหรับทดสอบ UI (ใส่ null หากต้องการให้คำนวณอัตโนมัติจากรายวิชา)
          cgpa: 2.94,
          courses: [
            {
              code: "CSI400",
              name: "เว็บเซอร์วิส",
              credits: 3,
              grade: "C",
            },
            {
              code: "CSI402",
              name: "การเชื่อมต่อโปรแกรมส่วนหน้ากับโปรแกรมส่วนหลัง",
              credits: 3,
              grade: "A",
            },
            {
              code: "EBC21667",
              name: "การอ่านและการเขียนภาษาอังกฤษในชีวิตประจำวัน",
              credits: 3,
              grade: "B",
            },
            {
              code: "EBC23267",
              name: "การเล่าเรื่องภาษาอังกฤษ",
              credits: 3,
              grade: "B",
            },
            {
              code: "EBC36267",
              name: "ภาษาอังกฤษเพื่อการทำงานอย่างมืออาชีพ",
              credits: 3,
              grade: "B",
            },
            {
              code: "EBC11267",
              name: "อังกฤษไวยากรณ์",
              credits: 3,
              grade: "D",
            },
          ],
        },
      ],
    },
    {
      year: "2568",
      termsCount: 3,
      coursesCount: 13,
      cgpa: 2.91,
      defaultOpen: false,
      terms: [
        {
          id: "3/2568",
          title: "ฤดูร้อน/2568",
          credits: 6,
          gpa: null, // 4.00
          cgpa: 2.91,
          courses: [
            {
              code: "CSI204",
              name: "ดิจิทัลแพลตฟอร์มสำหรับพัฒนาซอฟต์แวร์",
              credits: 3,
              grade: "A",
            },
            {
              code: "UID10667",
              name: "เทคโนโลยีสารสนเทศเพื่ออาชีพ และ การทำงาน",
              credits: 1,
              grade: "A",
            },
            {
              code: "ULC10467",
              name: "ภาษาไทยเพื่อการสื่อสารและการนำเสนอ",
              credits: 2,
              grade: "A",
            },
          ],
        },
        {
          id: "2/2568",
          title: "ภาค 2/2568",
          credits: 16,
          gpa: null, // 3.25
          cgpa: 2.8,
          courses: [
            {
              code: "CSI203",
              name: "สถาปัตยกรรมดิจิทัลและระบบปฏิบัติการ",
              credits: 3,
              grade: "C",
            },
            {
              code: "CSI206",
              name: "ฐานข้อมูลและการจัดการข้อมูลขนาดใหญ่",
              credits: 3,
              grade: "A",
            },
            {
              code: "CSI401",
              name: "การพัฒนาโปรแกรมส่วนหลัง",
              credits: 6,
              grade: "B+",
            },
            {
              code: "UEN20367",
              name: "การอ่านและการออกเสียงภาษาอังกฤษ",
              credits: 2,
              grade: "C+",
            },
            {
              code: "USM11667",
              name: "เศรษฐกิจหมุนเวียนในศตวรรษที่ 21",
              credits: 2,
              grade: "A",
            },
          ],
        },
        {
          id: "1/2568",
          title: "ภาค 1/2568",
          credits: 17,
          gpa: null, // 2.41
          cgpa: 2.63,
          courses: [
            {
              code: "CSI201",
              name: "วิเคราะห์ความต้องการทางธุรกิจเพื่อการพัฒนาซอฟต์แวร์",
              credits: 3,
              grade: "D",
            },
            {
              code: "CSI202",
              name: "วิเคราะห์และออกแบบระบบงานธุรกิจดิจิทัล",
              credits: 3,
              grade: "B+",
            },
            {
              code: "CSI205",
              name: "การพัฒนาโปรแกรมส่วนหน้า",
              credits: 6,
              grade: "C+",
            },
            {
              code: "CSI208",
              name: "การออกแบบประสบการณ์ผู้ใช้และการเชื่อมต่อประสานผู้ใช้",
              credits: 3,
              grade: "D+",
            },
            {
              code: "UEN10167",
              name: "ทักษะการสื่อสารภาษาอังกฤษ",
              credits: 2,
              grade: "A",
            },
          ],
        },
      ],
    },
    {
      year: "2567",
      termsCount: 3,
      coursesCount: 13,
      cgpa: 2.77,
      defaultOpen: false,
      terms: [
        {
          id: "3/2567",
          title: "ฤดูร้อน/2567",
          credits: 4,
          gpa: null, // 3.25
          cgpa: 2.77,
          courses: [
            {
              code: "UID10167",
              name: "ดิจิทัลเพื่อชีวิตสมัยใหม่",
              credits: 2,
              grade: "B",
            },
            {
              code: "ULC20367",
              name: "เทคนิคการเล่าเรื่อง",
              credits: 2,
              grade: "B+",
            },
          ],
        },
        {
          id: "2/2567",
          title: "ภาค 2/2567",
          credits: 13,
          gpa: null, // 2.69
          cgpa: 2.68,
          courses: [
            {
              code: "CSI103",
              name: "คณิตศาสตร์เพื่อการคิดวิเคราะห์",
              credits: 3,
              grade: "C",
            },
            {
              code: "CSI104",
              name: "สถิติและความน่าจะเป็นสำหรับการใช้คอมพิวเตอร์",
              credits: 3,
              grade: "B",
            },
            {
              code: "CSI105",
              name: "ขั้นตอนวิธีและการแก้ปัญหาปัญญาประดิษฐ์",
              credits: 3,
              grade: "C",
            },
            {
              code: "USC10567",
              name: "ผู้ประกอบการเพื่อสังคม",
              credits: 2,
              grade: "A",
            },
            {
              code: "USM12467",
              name: "คณิตศาสตร์และสถิติทั่วไป",
              credits: 2,
              grade: "B",
            },
          ],
        },
        {
          id: "1/2567",
          title: "ภาค 1/2567",
          credits: 15,
          gpa: null, // 2.67
          cgpa: 2.67,
          courses: [
            {
              code: "CSI101",
              name: "การโปรแกรมดิจิทัล",
              credits: 3,
              grade: "B",
            },
            {
              code: "CSI102",
              name: "คณิตศาสตร์สำหรับใช้คอมพิวเตอร์",
              credits: 3,
              grade: "C",
            },
            {
              code: "CSI106",
              name: "กระบวนการคิดเชิงออกแบบเพื่อนวัตกรรม",
              credits: 3,
              grade: "B",
            },
            {
              code: "CSI199",
              name: "เปิดโลกทัศน์สู่เส้นทางอาชีพทางด้านวิทยาการคอมพิวเตอร์และนวัตกรรมการพัฒนาซอฟต์แวร์",
              credits: 1,
              grade: "S",
            },
            {
              code: "USC10967",
              name: "การเสริมสร้างสมรรถนะเพื่อการเรียนรู้",
              credits: 2,
              grade: "S",
            },
            {
              code: "USC12067",
              name: "ทักษะในอนาคต",
              credits: 3,
              grade: "S",
            },
          ],
        },
      ],
    },
  ],
};
