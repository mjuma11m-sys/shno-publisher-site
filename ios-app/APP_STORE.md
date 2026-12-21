# رفع «سالفة ستوديو» لـ App Store (DW-167)

> يحتاج: Mac + Xcode 16+ + حساب Apple Developer (99$/سنة). لا يمكن البناء من Linux.

## 1) على الـ Mac
```bash
git clone https://github.com/mjuma11m-sys/shno-publisher-site && cd shno-publisher-site/ios-app
npm install
npm run add:ios        # يبني www (الموقع العام) ويضيف مشروع ios
npm run open           # يفتح Xcode
```
- Bundle ID: `com.shnoalsalfa.salfastudio` (غيّره بـ `capacitor.config.json` لو مسجّل عندك غيره).
- Xcode ← Signing & Capabilities ← اختر Team ← فعّل Automatic signing.
- Version 1.0.0 / Build 1. أيقونة التطبيق: `../assets/icon-1024.png` (بدون شفافية) ← Assets.xcassets.
- Product ← Archive ← Distribute App ← App Store Connect ← Upload (أو Transporter).

## 2) App Store Connect (التعبئة)
| الحقل | القيمة |
|---|---|
| الاسم | سالفة ستوديو |
| الفئة | Entertainment (أو News) |
| العمر | 4+ |
| الخصوصية | رابط: https://salfa-studio.vercel.app/about.html (يوجد قسم البيانات) · حذف البيانات: /data-deletion.html |
| جمع البيانات | Data Not Collected للزائر العادي. الإشعارات اختيارية (لا نربطها بهوية). |
| تسجيل الدخول | غير مطلوب للمحتوى. لا تضع بيانات دخول للمراجع. |

**الوصف (عربي، بصراحة):** «كل حلقات وشورتات قناة شنو السالفة؟ مع مصدرين لكل رقم. احفظ الأرقام اللي تعجبك وشاركها، وابحث بالحلقات والنص الكامل. التطبيق من صاحب القناة.»
**ملاحظات للمراجع:** «التطبيق يعرض حلقات وأرقام القناة ومصادرها ويسمح بحفظ الأرقام ومشاركتها. لا يحتاج حساب. صفحات إدارة القناة غير مضمّنة بالتطبيق.»

## 3) قبل ما ترسل للمراجعة (مهم)
- [ ] لقطات شاشة iPhone 6.9" و6.5" من التطبيق نفسه (من محاكي Xcode).
- [ ] جرّب على جهاز حقيقي: المحفوظات، المشاركة (Share الأصلي)، البحث، وضع الطيران (يعرض المحتوى المضمّن).
- [ ] **الإشعارات:** push الحالي (VAPID) لا يشتغل داخل Capacitor. فعّل التنبيه بالتطبيق يحتاج APNs (`@capacitor/push-notifications` + مفتاح .p8 من حسابك). حالياً زر الجرس بالتطبيق يودّي ليوتيوب/RSS فقط. لا تذكر «إشعارات» بوصف التطبيق قبل ما تنبني.
- [ ] مخاطرة 4.2: المحتوى مضمّن بالتطبيق (مو رابط بعيد فقط) + ميزات أصلية (Share، Haptics)، لكن المراجع قد يطلب أكثر. الخطة البديلة: فعّل APNs أو أضف ودجت.

## 4) ما يرفعه كلود
لا شي. الرفع والتوقيع وإرسال المراجعة بيدك.
