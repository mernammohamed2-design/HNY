# تشغيل الموقع

محتاج استضافة بتشغل Node.js 18 أو أحدث (مش استضافة ملفات HTML بس).

## إعداد الإيميل (Resend)
1. اعملي حساب على resend.com بنفس الإيميل: mernammohamed2@gmail.com
2. من API Keys اعملي مفتاح جديد.
3. ضيفي المتغيرين في Environment Variables بالاستضافة (أو في ملف `.env`):
   - RESEND_API_KEY = المفتاح (بيبدأ بـ re_)
   - TO_EMAIL = mernammohamed2@gmail.com
4. اعملي Redeploy أو Restart.

## التشغيل
    npm install
    npm start
وبعدين افتحي http://localhost:3000

## ملاحظات
- ارفعي الملفات من غير `node_modules`، وماترفعيش `.env` على GitHub.
- بعض الاستضافات المجانية بتمنع إرسال الإيميل ، اتأكدي من ده قبل ما تختاري.
- جربي إرسال رسالة بعد الرفع واتأكدي إنها وصلت (وبصي في Spam).
