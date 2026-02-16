# 🔍 تشخيص مشكلة المحفظين المتعددين

## ✅ التحديثات المطبقة:

1. ✅ إصلاح جلب أسماء المحفظين من قاعدة البيانات
2. ✅ استخدام `teachersProfilesMap` بشكل صحيح
3. ✅ إزالة الاعتماد على `t.profiles?.full_name` غير الموجود

## 🧪 خطوات الاختبار:

### الخطوة 1: تأكد من تطبيق ملف SQL
```sql
-- في Supabase SQL Editor، نفذ:
SELECT * FROM public.halaqa_teachers LIMIT 5;
```

**النتيجة المتوقعة:** يجب أن ترى صفوفاً تحتوي على `halaqa_id` و `teacher_id`

### الخطوة 2: تحقق من البيانات
```sql
-- تحقق من وجود محفظين لحلقة معينة
SELECT 
  h.name as halaqa_name,
  p.full_name as teacher_name
FROM public.halaqa_teachers ht
JOIN public.halaqat h ON h.id = ht.halaqa_id
JOIN public.profiles p ON p.id = ht.teacher_id
ORDER BY h.name;
```

**النتيجة المتوقعة:** قائمة بالحلقات ومحفظيها

### الخطوة 3: اختبر في المتصفح

1. **افتح صفحة الحلقات**
2. **افتح Console (F12)**
3. **ابحث عن أي أخطاء**
4. **تحقق من البيانات المعروضة**

## 🐛 المشاكل المحتملة والحلول:

### مشكلة 1: أسماء المحفظين تظهر "غير معروف"

**السبب المحتمل:**
- جدول `halaqa_teachers` فارغ
- لم يتم ترحيل البيانات القديمة

**الحل:**
```sql
-- ترحيل البيانات من teacher_id القديم
INSERT INTO public.halaqa_teachers (halaqa_id, teacher_id)
SELECT id, teacher_id 
FROM public.halaqat 
WHERE teacher_id IS NOT NULL
ON CONFLICT (halaqa_id, teacher_id) DO NOTHING;
```

### مشكلة 2: لا يمكن إضافة محفظ ثانٍ

**السبب المحتمل:**
- سياسات RLS تمنع الإضافة
- الجدول غير موجود

**الحل:**
```sql
-- تحقق من السياسات
SELECT * FROM pg_policies WHERE tablename = 'halaqa_teachers';

-- إذا لم تكن موجودة، نفذ:
CREATE POLICY "Admins can manage halaqa_teachers"
ON public.halaqa_teachers FOR ALL 
TO authenticated 
USING (public.is_admin())
WITH CHECK (public.is_admin());
```

### مشكلة 3: خطأ "table not found"

**الحل:**
```sql
-- أعد تحميل Schema
NOTIFY pgrst, 'reload schema';

-- تحقق من وجود الجدول
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name = 'halaqa_teachers';
```

## 🔧 الإصلاح السريع الشامل:

إذا كانت المشكلة مستمرة، نفذ هذا الكود الشامل:

```sql
-- 1. التأكد من وجود الجدول
CREATE TABLE IF NOT EXISTS public.halaqa_teachers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  halaqa_id UUID NOT NULL REFERENCES public.halaqat(id) ON DELETE CASCADE,
  teacher_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(halaqa_id, teacher_id)
);

-- 2. ترحيل البيانات القديمة
INSERT INTO public.halaqa_teachers (halaqa_id, teacher_id)
SELECT id, teacher_id 
FROM public.halaqat 
WHERE teacher_id IS NOT NULL
ON CONFLICT (halaqa_id, teacher_id) DO NOTHING;

-- 3. تفعيل RLS
ALTER TABLE public.halaqa_teachers ENABLE ROW LEVEL SECURITY;

-- 4. إضافة السياسات
DROP POLICY IF EXISTS "Everyone authenticated can view teacher assignments" ON public.halaqa_teachers;
DROP POLICY IF EXISTS "Admins can manage halaqa_teachers" ON public.halaqa_teachers;

CREATE POLICY "Everyone authenticated can view teacher assignments"
ON public.halaqa_teachers FOR SELECT 
TO authenticated 
USING (true);

CREATE POLICY "Admins can manage halaqa_teachers"
ON public.halaqa_teachers FOR ALL 
TO authenticated 
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- 5. إعادة تحميل Schema
NOTIFY pgrst, 'reload schema';
```

## ✅ التحقق من نجاح الإصلاح:

بعد تنفيذ الكود أعلاه:

1. **أعد تحميل صفحة التطبيق (F5)**
2. **اذهب إلى صفحة الحلقات**
3. **افتح حلقة موجودة**
4. **تحقق من ظهور أسماء المحفظين بشكل صحيح**
5. **جرب إضافة محفظ جديد**

## 📊 النتيجة المتوقعة:

- ✅ أسماء المحفظين تظهر بشكل صحيح
- ✅ يمكن إضافة محفظ ثانٍ وثالث
- ✅ يمكن إزالة محفظين
- ✅ التحديثات تُحفظ بنجاح

## 🆘 إذا استمرت المشكلة:

1. **افتح Console (F12)**
2. **انسخ أي رسائل خطأ**
3. **تحقق من Network Tab**
4. **ابحث عن الطلبات الفاشلة**

---

**تم التحديث:** 2026-02-09 19:58
