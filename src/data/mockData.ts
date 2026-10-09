export interface Medication {
  id: string;
  name: string;
  farsiName: string;
  dose: string;
  category: string;
  timing: string;
  instructions: string;
  taken: boolean;
  takenAt?: string;
  colorTag: string;
}

export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  avatarText: string;
  hospital: string;
  medicalCode: string;
  nextAvailableSlot: string;
  rating: number;
}

export type AppointmentStatus = 'upcoming' | 'in-progress' | 'completed' | 'cancelled';

export interface Appointment {
  id: string;
  doctorId: string;
  doctorName: string;
  doctorSpecialty: string;
  doctorAvatar: string;
  doctorMedicalCode: string;
  patientId: string;
  patientName: string;
  patientAge: number;
  patientAvatar?: string;
  date: string;
  time: string;
  type: 'video' | 'phone';
  typeTitle: string;
  reason: string;
  meetLink: string;
  status: AppointmentStatus;
}

export interface PatientProfile {
  id: string;
  fullName: string;
  age: number;
  nationalCode: string;
  emergencyContact: {
    name: string;
    relation: string;
    phone: string;
  };
  chronicConditions: string[];
  bloodPressure: string;
  bloodSugar: string;
  adherenceRate: number; // percentage
}

export const MOCK_PATIENT: PatientProfile = {
  id: 'pt-001',
  fullName: 'حاج احمد رضایی',
  age: 74,
  nationalCode: '۰۰۴-۵۶۷۸۹۱-۲',
  emergencyContact: {
    name: 'مهندس رضا رضایی (فرزند)',
    relation: 'پسر بزرگ',
    phone: '۰۹۱۲۳۴۵۶۷۸۹',
  },
  chronicConditions: ['فشار خون اولیه', 'دیابت نوع ۲ تحت کنترل'],
  bloodPressure: '۱۲/۸',
  bloodSugar: '۱۱۰',
  adherenceRate: 89,
};

export const MOCK_DOCTOR: Doctor = {
  id: 'doc-001',
  name: 'دکتر مریم رضایی',
  specialty: 'متخصص بیماری‌های داخلی و قلب سالمندان',
  avatarText: 'د.م',
  hospital: 'بیمارستان تخصصی قلب شهید رجایی',
  medicalCode: 'ن-۹۸۴۵۲',
  nextAvailableSlot: 'امروز ساعت ۱۱:۰۰ صبح',
  rating: 4.9,
};

export const MOCK_MEDICATIONS: Medication[] = [
  {
    id: 'med-1',
    name: 'Metformin',
    farsiName: 'قرص متفورمین ۵۰۰ میلی‌گرم',
    dose: '۵۰۰ میلی‌گرم (۱ قرص)',
    category: 'کنترل قند خون',
    timing: 'صبح‌ها بعد از صبحانه',
    instructions: 'همراه با یک لیوان آب خنک، بدون جویدن قرص',
    taken: true,
    takenAt: '۰۸:۱۵ صبح',
    colorTag: 'teal',
  },
  {
    id: 'med-2',
    name: 'Losartan',
    farsiName: 'قرص لوزارتان ۲۵ (فشار خون)',
    dose: '۲۵ میلی‌گرم (۱ قرص)',
    category: 'تنظیم فشار خون',
    timing: 'ظهر ساعت ۱۲:۰۰',
    instructions: 'نیم ساعت پیش از صرف ناهار',
    taken: false,
    colorTag: 'amber',
  },
  {
    id: 'med-3',
    name: 'Atorvastatin',
    farsiName: 'قرص آتورواستاتین ۲۰ (چربی خون)',
    dose: '۲۰ میلی‌گرم (۱ قرص)',
    category: 'کنترل چربی خون',
    timing: 'شب‌ها قبل از خواب',
    instructions: 'یک ساعت بعد از صرف شام',
    taken: false,
    colorTag: 'indigo',
  },
];

export const MOCK_APPOINTMENTS: Appointment[] = [
  {
    id: 'apt-001',
    doctorId: 'doc-001',
    doctorName: 'دکتر مریم رضایی',
    doctorSpecialty: 'فوق‌تخصص بیماری‌های قلب و عروق سالمندان',
    doctorAvatar: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=400',
    doctorMedicalCode: '۴۴۲۹۱',
    patientId: 'pt-001',
    patientName: 'حاج احمد رضایی',
    patientAge: 74,
    date: 'امروز - ۲۴ مهر ۱۴۰۵',
    time: '۱۷:۰۰',
    type: 'video',
    typeTitle: 'ویزیت تصویری مستقیم',
    reason: 'پایش فشار خون و بررسی تداخل داروی لوزارتان',
    meetLink: 'https://meet.jit.si/Panah-Doctor-doc-001',
    status: 'in-progress',
  },
  {
    id: 'apt-002',
    doctorId: 'doc-001',
    doctorName: 'دکتر مریم رضایی',
    doctorSpecialty: 'فوق‌تخصص بیماری‌های قلب و عروق سالمندان',
    doctorAvatar: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=400',
    doctorMedicalCode: '۴۴۲۹۱',
    patientId: 'pt-002',
    patientName: 'زهرا سادات حسینی',
    patientAge: 68,
    date: 'امروز - ۲۴ مهر ۱۴۰۵',
    time: '۱۸:۱۵',
    type: 'phone',
    typeTitle: 'مشاوره تلفنی فوری',
    reason: 'بررسی آزمایش خون جدید و کنترل سرگیجه صبحگاهی',
    meetLink: 'https://meet.jit.si/Panah-Doctor-doc-001',
    status: 'upcoming',
  },
  {
    id: 'apt-003',
    doctorId: 'doc-001',
    doctorName: 'دکتر مریم رضایی',
    doctorSpecialty: 'فوق‌تخصص بیماری‌های قلب و عروق سالمندان',
    doctorAvatar: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=400',
    doctorMedicalCode: '۴۴۲۹۱',
    patientId: 'pt-003',
    patientName: 'غلامحسین کمالی',
    patientAge: 81,
    date: 'دیروز - ۲۳ مهر ۱۴۰۵',
    time: '۱۹:۳۰',
    type: 'video',
    typeTitle: 'ویزیت تصویری تکمیلی',
    reason: 'پایش عملکرد قلب پس از تغییر دوز متفورمین',
    meetLink: 'https://meet.jit.si/Panah-Doctor-doc-001',
    status: 'completed',
  },
];

export const FAQS = [
  {
    question: 'آیا این سامانه برای سالمندانی که با گوشی هوشمند کار نکرده‌اند مناسب است؟',
    answer:
      'بله کاملاً. محیط سامانه با درشت‌ترین خط ممکن، دکمه‌های واضح و بدون هرگونه منوی سردرگم‌کننده طراحی شده است. ورود به جلسه ویزیت با دکتر یا تایید خوردن قرص فقط به فشردن یک دکمه نیاز دارد.',
  },
  {
    question: 'آیا برای ویزیت تصویری باید برنامه‌ای روی گوشی نصب شود؟',
    answer:
      'خیر، تمام فرآیند به صورت مستقیم در مرورگر گوشی یا تبلت کار می‌کند. کافیست روی لینک ارسال شده ضربه بزنید تا تصویر پزشک را ببینید.',
  },
  {
    question: 'اگر سالمند فراموش کند قرص خود را بخورد چه می‌شود؟',
    answer:
      'ابتدا سامانه با صدای زنگ رسا و اعلام صوتی پیام فارسی یادآوری می‌کند. اگر تا ۴۵ دقیقه پس از زمان موعد مصرف ثبت نشود، پیامکی آرامش‌بخش برای فرزند یا سرپرست خانواده فرستاده می‌شود تا موضوع را تلفنی جویا شوند.',
  },
  {
    question: 'اطلاعات پزشکی و پرونده سلامت تا چه اندازه امن است؟',
    answer:
      'تمامی داده‌ها طبق ضوابط محرمانگی پرونده الکترونیک سلامت محافظت شده و تنها پزشک معالج تایید شده و سرپرست قانونی معرفی‌شده به اطلاعات دسترسی دارند.',
  },
];
