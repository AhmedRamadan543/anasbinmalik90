
import { GoogleGenAI } from "@google/genai";
import { AttendanceRecord } from "../types";

export const getAttendanceInsights = async (records: AttendanceRecord[]) => {
  if (!records.length) return "بانتظار تسجيل الحضور اليومي للبدء في تحليل البيانات وتقديم التوصيات الذكية.";

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  // نرسل ملخصاً إحصائياً بدلاً من السجلات الكاملة لتقليل استهلاك التوكنز والحصول على نتائج أسرع
  const stats = {
    totalRecords: records.length,
    present: records.filter(r => r.status === 'حاضر').length,
    absent: records.filter(r => r.status === 'غائب').length,
    late: records.filter(r => r.status === 'متأخر').length,
    excused: records.filter(r => r.status === 'غائب بعذر').length,
    topAbsentClasses: Array.from(new Set(records.map(r => r.className))).map(cls => ({
      name: cls,
      count: records.filter(r => r.className === cls && r.status === 'غائب').length
    })).sort((a, b) => b.count - a.count).slice(0, 3)
  };

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `بصفتك محلل بيانات تعليمي خبير في مدرسة "أنس بن مالك الذكية"، حلل هذه البيانات: ${JSON.stringify(stats)}. 
      قدم تقريراً تربوياً مختصراً (باللغة العربية) يتضمن:
      1. تقييم عام لمستوى الانضباط (ممتاز/جيد/يحتاج تحسين).
      2. تحديد أكثر صف دراسي يعاني من الغياب وربطه بفرضيات تربوية.
      3. نصيحة "ذكية" واحدة للمعلمين للتعامل مع الطلاب المتأخرين صباحاً لتعزيز ثقافة الالتزام بالوقت.
      اجعل الأسلوب مهنياً، مشجعاً، وموجهاً لصناع القرار في المدرسة.`,
      config: {
        temperature: 0.75,
      }
    });

    return response.text || "لم يتمكن النظام من صياغة التقرير حالياً.";
  } catch (error) {
    console.error("Gemini AI Error:", error);
    return "مساعد الذكاء الاصطناعي يقوم بتحديث قواعد بياناته حالياً، سيتم عرض التحليل في الزيارة القادمة.";
  }
};
