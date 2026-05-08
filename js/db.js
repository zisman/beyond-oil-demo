/* =====================================================
   SkyWings DB - LocalStorage Data Layer
   ===================================================== */

const DB = (() => {
  const PREFIX = 'sw_';

  const defaults = {
    members: [
      { id: 1, name: 'דניאל לוי', phone: '054-2341567', email: 'daniel@email.com', status: 'active', type: 'full', joinDate: '2021-03-12', lastFlight: '2026-04-28', totalFlights: 187, certLevel: 'P3', equipment: 'personal', payments: 'ok', notes: '' },
      { id: 2, name: 'מיכל כהן', phone: '052-7893412', email: 'michal@email.com', status: 'active', type: 'full', joinDate: '2020-07-05', lastFlight: '2026-05-01', totalFlights: 243, certLevel: 'P4', equipment: 'personal', payments: 'ok', notes: '' },
      { id: 3, name: 'יוסי אברהמי', phone: '053-1234567', email: 'yossi@email.com', status: 'active', type: 'basic', joinDate: '2022-11-18', lastFlight: '2026-03-15', totalFlights: 64, certLevel: 'P2', equipment: 'club', payments: 'late', notes: 'פגרת חורף' },
      { id: 4, name: 'נועה שמיר', phone: '050-9876543', email: 'noa@email.com', status: 'active', type: 'full', joinDate: '2019-05-22', lastFlight: '2026-04-20', totalFlights: 412, certLevel: 'P4', equipment: 'personal', payments: 'ok', notes: 'מדריכה' },
      { id: 5, name: 'רון ברקת', phone: '054-5556677', email: 'ron@email.com', status: 'active', type: 'full', joinDate: '2023-01-08', lastFlight: '2026-05-03', totalFlights: 38, certLevel: 'P2', equipment: 'club', payments: 'ok', notes: '' },
      { id: 6, name: 'תמר גולן', phone: '052-3344556', email: 'tamar@email.com', status: 'inactive', type: 'basic', joinDate: '2021-08-30', lastFlight: '2025-12-10', totalFlights: 95, certLevel: 'P3', equipment: 'personal', payments: 'ok', notes: 'פסיבי זמנית' },
      { id: 7, name: 'עמי דרורי', phone: '053-7788990', email: 'ami@email.com', status: 'active', type: 'full', joinDate: '2018-03-14', lastFlight: '2026-05-05', totalFlights: 680, certLevel: 'P5', equipment: 'personal', payments: 'ok', notes: 'מדריך בכיר' },
      { id: 8, name: 'שירה פרץ', phone: '050-1122334', email: 'shira@email.com', status: 'active', type: 'basic', joinDate: '2024-02-11', lastFlight: '2026-04-12', totalFlights: 22, certLevel: 'P1', equipment: 'club', payments: 'ok', notes: '' },
      { id: 9, name: 'אלי מזרחי', phone: '054-6677889', email: 'eli@email.com', status: 'active', type: 'full', joinDate: '2020-09-17', lastFlight: '2026-04-30', totalFlights: 155, certLevel: 'P3', equipment: 'personal', payments: 'ok', notes: '' },
      { id: 10, name: 'חנה ויס', phone: '052-9900112', email: 'chana@email.com', status: 'active', type: 'full', joinDate: '2022-06-04', lastFlight: '2026-05-02', totalFlights: 78, certLevel: 'P3', equipment: 'personal', payments: 'late', notes: '' },
      { id: 11, name: 'ברק שלום', phone: '053-4455667', email: 'barak@email.com', status: 'active', type: 'vip', joinDate: '2017-11-20', lastFlight: '2026-05-06', totalFlights: 1240, certLevel: 'P5', equipment: 'personal', payments: 'ok', notes: 'מייסד המועדון' },
      { id: 12, name: 'ורד אלמוג', phone: '050-3344556', email: 'vered@email.com', status: 'inactive', type: 'basic', joinDate: '2023-09-01', lastFlight: '2026-01-20', totalFlights: 14, certLevel: 'P1', equipment: 'club', payments: 'debt', notes: 'חוב תשלום' }
    ],

    students: [
      { id: 1, name: 'גל ניסן', phone: '054-1112223', email: 'gal@email.com', courseType: 'basic', instructor: 'עמי דרורי', startDate: '2026-03-01', status: 'active', theory: 75, practical: 60, lessonsCompleted: 9, totalLessons: 20, certifications: [], notes: 'התקדמות מצוינת' },
      { id: 2, name: 'ספיר כהן', phone: '052-4445556', email: 'sapir@email.com', courseType: 'basic', instructor: 'נועה שמיר', startDate: '2026-03-10', status: 'active', theory: 90, practical: 70, lessonsCompleted: 12, totalLessons: 20, certifications: ['תיאוריה בסיסית'], notes: '' },
      { id: 3, name: 'ניר אבוטבול', phone: '053-7778889', email: 'nir@email.com', courseType: 'advanced', instructor: 'עמי דרורי', startDate: '2026-01-15', status: 'active', theory: 100, practical: 85, lessonsCompleted: 18, totalLessons: 25, certifications: ['P1', 'P2'], notes: 'קרוב לסיום' },
      { id: 4, name: 'יעל גרוס', phone: '050-2223334', email: 'yael@email.com', courseType: 'basic', instructor: 'נועה שמיר', startDate: '2026-04-01', status: 'active', theory: 40, practical: 20, lessonsCompleted: 4, totalLessons: 20, certifications: [], notes: '' },
      { id: 5, name: 'אדם שפירא', phone: '054-8889990', email: 'adam@email.com', courseType: 'basic', instructor: 'ברק שלום', startDate: '2026-02-20', status: 'completed', theory: 100, practical: 100, lessonsCompleted: 20, totalLessons: 20, certifications: ['P1'], notes: 'סיים בהצלחה' },
      { id: 6, name: 'לימור דהן', phone: '052-0011223', email: 'limor@email.com', courseType: 'tandem', instructor: 'ברק שלום', startDate: '2026-04-15', status: 'active', theory: 55, practical: 30, lessonsCompleted: 6, totalLessons: 15, certifications: [], notes: '' },
      { id: 7, name: 'עוז ריבלין', phone: '053-3344455', email: 'oz@email.com', courseType: 'advanced', instructor: 'עמי דרורי', startDate: '2025-11-01', status: 'active', theory: 100, practical: 95, lessonsCompleted: 24, totalLessons: 25, certifications: ['P1','P2','P3'], notes: 'בוגיא ל-P4' }
    ],

    experienceFlights: [
      { id: 1, customerName: 'ליאור בן-דוד', phone: '054-9090909', email: 'lior@gmail.com', date: '2026-05-15', time: '09:00', instructor: 'ברק שלום', location: 'מצפה הושעיה', type: 'tandem', status: 'booked', price: 450, paid: true, notes: 'יום הולדת 40', createdAt: '2026-05-01' },
      { id: 2, customerName: 'מורן עוז', phone: '052-8080808', email: 'moran@gmail.com', date: '2026-05-15', time: '11:00', instructor: 'נועה שמיר', location: 'מצפה הושעיה', type: 'tandem', status: 'booked', price: 450, paid: false, notes: '', createdAt: '2026-05-03' },
      { id: 3, customerName: 'תמיר שגיא', phone: '053-7070707', email: 'tamir@gmail.com', date: '2026-05-10', time: '08:30', instructor: 'עמי דרורי', location: 'מגידו', type: 'tandem', status: 'completed', price: 450, paid: true, notes: '', createdAt: '2026-04-28' },
      { id: 4, customerName: 'חברת "מטיילים" - קבוצה', phone: '050-6060606', email: 'tours@email.com', date: '2026-05-20', time: '08:00', instructor: 'ברק שלום', location: 'רמת הנדיב', type: 'group', status: 'booked', price: 3600, paid: true, notes: '8 משתתפים', createdAt: '2026-04-15' },
      { id: 5, customerName: 'אורן פישר', phone: '054-5050505', email: 'oren@gmail.com', date: '2026-05-08', time: '10:00', instructor: 'עמי דרורי', location: 'מצפה הושעיה', type: 'tandem', status: 'cancelled', price: 450, paid: false, notes: 'ביטול עקב רוח', createdAt: '2026-05-02' },
      { id: 6, customerName: 'ריבה קורן', phone: '052-4040404', email: 'riva@gmail.com', date: '2026-06-01', time: '09:00', instructor: 'נועה שמיר', location: 'מגידו', type: 'tandem', status: 'booked', price: 450, paid: false, notes: 'מתנה מהמשפחה', createdAt: '2026-05-06' },
      { id: 7, customerName: 'אירוע חברת HiTech Ltd', phone: '03-1234567', email: 'events@hitech.com', date: '2026-05-25', time: '08:00', instructor: 'ברק שלום', location: 'מצפה הושעיה', type: 'event', status: 'booked', price: 8500, paid: true, notes: 'אירוע גיבוש לחברה - 18 עובדים', createdAt: '2026-04-10' }
    ],

    equipment: [
      { id: 1,  name: 'כנף Advance Omega X-Alps', type: 'glider', brand: 'Advance', model: 'Omega X-Alps', serial: 'ADV-2023-441', owner: 'club', ownerId: null, purchaseDate: '2023-06-01', lastMaintenance: '2025-11-15', nextMaintenance: '2026-11-15', status: 'active', condition: 'good', flightHours: 280, launches: 310, notes: '' },
      { id: 2,  name: 'כנף Ozone Rush 6', type: 'glider', brand: 'Ozone', model: 'Rush 6', serial: 'OZ-2022-887', owner: 'club', ownerId: null, purchaseDate: '2022-03-15', lastMaintenance: '2025-09-10', nextMaintenance: '2026-09-10', status: 'active', condition: 'good', flightHours: 420, launches: 480, notes: '' },
      { id: 3,  name: 'כנף Gin Bonanza 3 (תלמידים)', type: 'glider', brand: 'Gin', model: 'Bonanza 3', serial: 'GIN-2024-102', owner: 'club', ownerId: null, purchaseDate: '2024-01-20', lastMaintenance: '2026-01-20', nextMaintenance: '2027-01-20', status: 'active', condition: 'excellent', flightHours: 95, launches: 120, notes: 'כנף הדרכה' },
      { id: 4,  name: 'כנף Nova Mentor 7', type: 'glider', brand: 'Nova', model: 'Mentor 7', serial: 'NOV-2023-567', owner: 'member', ownerId: 2, purchaseDate: '2023-08-10', lastMaintenance: '2025-08-10', nextMaintenance: '2026-08-10', status: 'active', condition: 'good', flightHours: 200, launches: 220, notes: '' },
      { id: 5,  name: 'רתמה Kortel Kolibri 2', type: 'harness', brand: 'Kortel', model: 'Kolibri 2', serial: 'KOR-2023-331', owner: 'club', ownerId: null, purchaseDate: '2023-04-12', lastMaintenance: '2025-10-05', nextMaintenance: '2026-10-05', status: 'active', condition: 'good', flightHours: 310, launches: 350, notes: '' },
      { id: 6,  name: 'רתמה Sup\'Air Altirando', type: 'harness', brand: "Sup'Air", model: 'Altirando', serial: 'SUP-2024-220', owner: 'club', ownerId: null, purchaseDate: '2024-02-08', lastMaintenance: '2026-02-08', nextMaintenance: '2027-02-08', status: 'active', condition: 'excellent', flightHours: 85, launches: 95, notes: '' },
      { id: 7,  name: 'מצנח בטיחות Gin Yeti 3', type: 'reserve', brand: 'Gin', model: 'Yeti 3', serial: 'GIN-R-2022-889', owner: 'club', ownerId: null, purchaseDate: '2022-05-20', lastMaintenance: '2025-05-20', nextMaintenance: '2026-05-20', status: 'warning', condition: 'ok', flightHours: 0, launches: 1, notes: 'צריך אוורור שנתי - דחוף!' },
      { id: 8,  name: 'קסדת Icaro 2000 Carrera', type: 'helmet', brand: 'Icaro', model: 'Carrera', serial: 'ICA-2023-445', owner: 'club', ownerId: null, purchaseDate: '2023-07-14', lastMaintenance: '2025-07-14', nextMaintenance: '2026-07-14', status: 'active', condition: 'good', flightHours: 290, launches: 310, notes: '' },
      { id: 9,  name: 'קסדת Icaro 2000 Carrera', type: 'helmet', brand: 'Icaro', model: 'Carrera', serial: 'ICA-2023-446', owner: 'club', ownerId: null, purchaseDate: '2023-07-14', lastMaintenance: '2025-07-14', nextMaintenance: '2026-07-14', status: 'active', condition: 'good', flightHours: 260, launches: 285, notes: '' },
      { id: 10, name: 'GPS Flymaster GPS M2', type: 'instrument', brand: 'Flymaster', model: 'GPS M2', serial: 'FM-2024-100', owner: 'club', ownerId: null, purchaseDate: '2024-03-01', lastMaintenance: '2026-03-01', nextMaintenance: '2027-03-01', status: 'active', condition: 'excellent', flightHours: 80, launches: 90, notes: '' },
      { id: 11, name: 'רדיו Yaesu FT-60R', type: 'radio', brand: 'Yaesu', model: 'FT-60R', serial: 'YAE-2022-331', owner: 'club', ownerId: null, purchaseDate: '2022-01-10', lastMaintenance: '2025-01-10', nextMaintenance: '2026-01-10', status: 'repair', condition: 'poor', flightHours: 0, launches: 0, notes: 'תקלה בביפר - בתיקון' },
      { id: 12, name: 'כנף Ozone Mojo 6 (תלמידים)', type: 'glider', brand: 'Ozone', model: 'Mojo 6', serial: 'OZ-2021-554', owner: 'club', ownerId: null, purchaseDate: '2021-09-01', lastMaintenance: '2025-03-01', nextMaintenance: '2026-03-01', status: 'warning', condition: 'fair', flightHours: 650, launches: 800, notes: 'בדיקת קווים נדרשת' }
    ],

    suppliers: [
      { id: 1, name: 'SkySport Israel', category: 'ציוד טיסה', contact: 'יורם כהן', phone: '03-5556677', email: 'sky@skysport.co.il', website: 'skysport.co.il', status: 'active', lastOrder: '2026-03-10', notes: 'מפיץ Advance ו-Gin בישראל' },
      { id: 2, name: 'Paraglide Pro', category: 'ציוד טיסה', contact: 'אלכס גרין', phone: '04-7788990', email: 'info@paraglidepro.co.il', website: 'paraglidepro.co.il', status: 'active', lastOrder: '2026-01-20', notes: 'מפיץ Ozone ו-Nova' },
      { id: 3, name: 'Rescue Air', category: 'מצנחי בטיחות ורתמות', contact: 'דינה לוי', phone: '054-1234567', email: 'd@rescueair.il', website: 'rescueair.il', status: 'active', lastOrder: '2025-11-05', notes: 'שירות ואוורור מצנחי בטיחות' },
      { id: 4, name: 'מטאו-גלשן', category: 'מכשירים ומדידה', contact: 'רועי ניר', phone: '052-9988776', email: 'roni@meteogl.com', website: 'meteogl.com', status: 'active', lastOrder: '2025-09-15', notes: 'ציוד מדידת מזג אוויר ו-GPS' },
      { id: 5, name: 'Wings Academy Shop', category: 'ביגוד וציוד אביזרים', contact: 'שרה בר', phone: '053-6655443', email: 'shop@wings.co.il', website: 'wings.co.il', status: 'active', lastOrder: '2026-02-28', notes: 'ביגוד, תיקים, אוהלים' },
      { id: 6, name: 'ChutePatch Ltd', category: 'תיקונים וטכנאות', contact: 'יגאל שמש', phone: '03-3344556', email: 'fix@chutepatch.com', website: 'chutepatch.com', status: 'active', lastOrder: '2025-12-01', notes: 'תיקון בדים ותפירות' }
    ],

    leads: [
      { id: 1, name: 'אריאל מנדל', phone: '054-1234321', email: 'ariel@gmail.com', source: 'instagram', status: 'new', interest: 'course_basic', createdAt: '2026-05-01', followUp: '2026-05-10', notes: 'ראה סרטון בינסטגרם' },
      { id: 2, name: 'רינת עזרן', phone: '052-9876123', email: 'rinat@email.com', source: 'referral', status: 'contacted', interest: 'tandem', createdAt: '2026-04-28', followUp: '2026-05-09', notes: 'הגיעה דרך מיכל כהן' },
      { id: 3, name: 'יובל ניר', phone: '053-5554443', email: 'yuval@gmail.com', source: 'website', status: 'qualified', interest: 'course_basic', createdAt: '2026-04-20', followUp: '2026-05-12', notes: 'פנה לאתר, מעוניין בקורס מלא' },
      { id: 4, name: 'שני מורג', phone: '050-2223331', email: 'shani@email.com', source: 'facebook', status: 'proposal', interest: 'course_advanced', createdAt: '2026-04-15', followUp: '2026-05-08', notes: 'ניסיון בגלישה, רוצה קורס מתקדם' },
      { id: 5, name: 'אמיר ברוש', phone: '054-8887776', email: 'amir@gmail.com', source: 'event', status: 'won', interest: 'tandem', createdAt: '2026-04-10', followUp: '', notes: 'נרשם לטיסת חוויה' },
      { id: 6, name: 'טל שוורץ', phone: '052-5554443', email: 'tal@email.com', source: 'google', status: 'lost', interest: 'course_basic', createdAt: '2026-04-05', followUp: '', notes: 'נרשם למועדון אחר' },
      { id: 7, name: 'גליה ארז', phone: '053-1112223', email: 'galia@gmail.com', source: 'instagram', status: 'new', interest: 'tandem', createdAt: '2026-05-05', followUp: '2026-05-12', notes: 'שאלה על מחיר טיסת חוויה' },
      { id: 8, name: 'דרור כץ', phone: '050-9998887', email: 'dror@email.com', source: 'tiktok', status: 'contacted', interest: 'course_basic', createdAt: '2026-05-03', followUp: '2026-05-11', notes: 'צעיר, 22, נלהב' }
    ],

    campaigns: [
      { id: 1, name: 'קמפיין קיץ 2026 - טיסות חוויה', channel: 'instagram', budget: 2500, spent: 1800, leads: 24, conversions: 8, status: 'active', startDate: '2026-04-01', endDate: '2026-06-30' },
      { id: 2, name: 'קורסים אביב - גוגל אדס', channel: 'google', budget: 3000, spent: 2200, leads: 31, conversions: 6, status: 'active', startDate: '2026-03-01', endDate: '2026-05-31' },
      { id: 3, name: 'פייסבוק - חברי מועדון חדשים', channel: 'facebook', budget: 1500, spent: 1500, leads: 18, conversions: 4, status: 'completed', startDate: '2026-01-01', endDate: '2026-03-31' },
      { id: 4, name: 'TikTok - קהל צעיר', channel: 'tiktok', budget: 1000, spent: 350, leads: 12, conversions: 2, status: 'active', startDate: '2026-05-01', endDate: '2026-07-31' }
    ],

    routes: [
      { id: 1, name: 'מצפה הושעיה', region: 'גליל', lat: 32.7534, lng: 35.2889, altitude: 490, difficulty: 'beginner', windDir: 'מערב', season: 'כל השנה', description: 'אתר פתיחה מצוין למתחילים. רוח מערבית יציבה. נחיתה בשטח פתוח.', status: 'active', photo: '🏔️' },
      { id: 2, name: 'מגידו', region: 'עמק יזרעאל', lat: 32.5849, lng: 35.1795, altitude: 320, difficulty: 'intermediate', windDir: 'צפון-מערב', season: 'אביב-קיץ', description: 'אתר תרמי מצוין. מתאים לטיסות XC. דורש ניסיון.', status: 'active', photo: '🗻' },
      { id: 3, name: 'רמת הנדיב', region: 'כרמל', lat: 32.5421, lng: 34.9628, altitude: 270, difficulty: 'beginner', windDir: 'דרום-מערב', season: 'חורף-אביב', description: 'אתר שגרות נוח. גינות יפות בנחיתה. מתאים גם לטנדם.', status: 'active', photo: '🌿' },
      { id: 4, name: 'גבעת ניל"י', region: 'שרון', lat: 32.4756, lng: 35.0123, altitude: 185, difficulty: 'advanced', windDir: 'מערב', season: 'כל השנה', description: 'אתר דינמי. דורש ניסיון רב. טיסות ארוכות לכיוון ים התיכון.', status: 'active', photo: '🌊' },
      { id: 5, name: 'מצוק ארבל', region: 'גליל', lat: 32.8143, lng: 35.5127, altitude: 600, difficulty: 'expert', windDir: 'מזרח', season: 'חורף', description: 'אתר מורכב לבקיאים. תנאי תרמיים חזקים. נוף מרהיב על הכינרת.', status: 'seasonal', photo: '⛰️' }
    ],

    posts: [
      { id: 1, author: 'ברק שלום', role: 'מנהל המועדון', avatar: 'ב', category: 'הודעה', title: 'תוצאות יום עיון בטיחות 2026', content: 'תודה לכולם שהגיעו ליום העיון המצוין שלנו! השתתפו 28 חברי מועדון ולמדנו על נושאי בטיחות, קריסות, ומזג אוויר. המצגות זמינות בלינק המצורף.', createdAt: '2026-05-03', likes: 18, comments: 5 },
      { id: 2, author: 'עמי דרורי', role: 'מדריך בכיר', avatar: 'ע', category: 'טיסה', title: 'XC מדהים מגבעת ניל"י למגידו', content: 'היום הצלחתי טיסת XC של 38 ק"מ! יצאתי מניל"י בשעה 11:00, תרמים מצוינים עד 1800 מ׳, נחתתי ליד שדה המרעה במגידו בשעה 14:30. מי שרוצה לשמוע על הנתיב - ישלח הודעה פרטית.', createdAt: '2026-05-04', likes: 24, comments: 8 },
      { id: 3, author: 'מיכל כהן', role: 'חברת מועדון', avatar: 'מ', category: 'ציוד', title: 'חוות דעת על כנף Nova Mentor 7', content: 'אחרי שנה עם ה-Mentor 7 - כנף מדהימה! טיסת XC נוחה, בטיחות גבוהה, ואם מישהו שוקל לקנות כנף B דינמית זה הכיוון. מוכנה לענות שאלות.', createdAt: '2026-05-02', likes: 14, comments: 3 },
      { id: 4, author: 'יוסי אברהמי', role: 'חבר מועדון', avatar: 'י', category: 'שאלה', title: 'מישהו מכיר מנוחת רוח טובה ליד טבריה?', content: 'תכנן לטוס בסוף השבוע הקרוב באזור הכינרת. מישהו מכיר אתרים בשביל P2 שלא דורשים ניסיון רב? תודה!', createdAt: '2026-05-01', likes: 4, comments: 6 },
      { id: 5, author: 'נועה שמיר', role: 'מדריכה', avatar: 'נ', category: 'אירוע', title: 'מפגש חברים - ערב קיץ ביוני', content: 'ארגנו ערב מועדון ביוני! נכלל: טיסות שקיעה, ברביקיו, הקרנת סרטוני XC. נא להירשם עד 20 למאי. עלות: 120 ש"ח.', createdAt: '2026-04-29', likes: 31, comments: 12 }
    ],

    courses: [
      { id: 1, title: 'קורס מצנח רחיפה - בסיסי P1-P2', level: 'beginner', instructor: 'ברק שלום', duration: '20 שיעורים', modules: 5, enrolled: 4, status: 'active', thumb: '🪂', description: 'קורס הבסיס לעולם מצנחי הרחיפה. מיועד לאנשים ללא ניסיון קודם.' },
      { id: 2, title: 'קורס מתקדם P3-P4', level: 'advanced', instructor: 'עמי דרורי', duration: '25 שיעורים', modules: 7, enrolled: 2, status: 'active', thumb: '🌤️', description: 'קורס מתקדם לבעלי רישיון P2 ומעלה. כולל טיסות XC, תרמיקה ומנג\'ובר.' },
      { id: 3, title: 'קורס SIV - בטיחות ותרגול', level: 'intermediate', instructor: 'עמי דרורי', duration: '5 ימים', modules: 3, enrolled: 0, status: 'upcoming', thumb: '🛡️', description: 'קורס בטיחות מעל מים. תרגול קריסות סימטריות ואסימטריות.' },
      { id: 4, title: 'סדנת XC - טיסות שטח', level: 'advanced', instructor: 'נועה שמיר', duration: '3 ימים', modules: 2, enrolled: 5, status: 'active', thumb: '🗺️', description: 'סדנה לטיסות XC: ניתוח מטאורולוגיה, קריאת תרמיקה, ניווט.' },
      { id: 5, title: 'כניסה לעולם הטנדם', level: 'beginner', instructor: 'ברק שלום', duration: '10 שיעורים', modules: 4, enrolled: 1, status: 'active', thumb: '👥', description: 'קורס לטייסי טנדם מוסמכים. כולל היבטים בטיחותיים ומנהלתיים.' }
    ],

    notifications: [
      { id: 1, type: 'maintenance', title: 'תחזוקה נדרשת', message: 'מצנח בטיחות Gin Yeti 3 - אוורור שנתי באיחור!', time: '2026-05-08', read: false },
      { id: 2, type: 'payment', title: 'חוב תשלום', message: 'ורד אלמוג - חוב של 2 חודשים', time: '2026-05-07', read: false },
      { id: 3, type: 'student', title: 'תלמיד קרוב לסיום', message: 'ניר אבוטבול - 18/25 שיעורים, קרוב לגמר קורס', time: '2026-05-06', read: true },
      { id: 4, type: 'lead', title: 'ליד חדש', message: 'גליה ארז פנתה דרך אינסטגרם - מעוניינת בטיסת חוויה', time: '2026-05-05', read: false },
      { id: 5, type: 'weather', title: 'תנאי טיסה מצוינים', message: 'מחר: רוח 15-20 קמ"ש מהמערב במצפה הושעיה', time: '2026-05-08', read: true }
    ],

    settings: {
      clubName: 'SkyWings - מועדון מצנחי רחיפה',
      clubLocation: 'גליל, ישראל',
      contactPhone: '04-6668899',
      contactEmail: 'info@skywings.co.il',
      currentUser: { name: 'ברק שלום', role: 'מנהל מועדון', initials: 'ב' }
    }
  };

  function load(key) {
    try {
      const raw = localStorage.getItem(PREFIX + key);
      return raw ? JSON.parse(raw) : null;
    } catch { return null; }
  }

  function save(key, data) {
    try { localStorage.setItem(PREFIX + key, JSON.stringify(data)); } catch(e) { console.warn('DB save failed', e); }
  }

  function get(key) {
    const cached = load(key);
    if (cached !== null) return cached;
    const def = defaults[key];
    if (def !== undefined) { save(key, def); return def; }
    return null;
  }

  function set(key, data) { save(key, data); return data; }

  function getAll(key) { return get(key) || []; }

  function insert(key, item) {
    const list = getAll(key);
    const maxId = list.reduce((m, r) => Math.max(m, r.id || 0), 0);
    item.id = maxId + 1;
    list.push(item);
    save(key, list);
    return item;
  }

  function update(key, id, patch) {
    const list = getAll(key);
    const idx = list.findIndex(r => r.id === id);
    if (idx === -1) return null;
    list[idx] = { ...list[idx], ...patch };
    save(key, list);
    return list[idx];
  }

  function remove(key, id) {
    const list = getAll(key).filter(r => r.id !== id);
    save(key, list);
  }

  function find(key, id) {
    return getAll(key).find(r => r.id === id) || null;
  }

  function reset() {
    Object.keys(defaults).forEach(k => { localStorage.removeItem(PREFIX + k); });
  }

  return { get, set, getAll, insert, update, remove, find, reset, defaults };
})();
