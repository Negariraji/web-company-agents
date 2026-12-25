# سایت کامل: فرانت‌اند + بک‌اند

## اجرا
1. Node.js نسخه‌ی ۱۸ یا بالاتر نصب کن.
2. فایل zip را باز کن و در همان پوشه ترمینال بزن.
3. رمز مدیریت را خودت انتخاب کن و اجرا کن:
   - ویندوز (PowerShell): `$env:ADMIN_PASSWORD="یک-رمز-قوی"; node server.js`
   - لینوکس و مک: `ADMIN_PASSWORD="یک-رمز-قوی" node server.js`
4. سایت: http://localhost:3000 — مدیریت: http://localhost:3000/admin (نام کاربری `admin`)

## ساختار
- `public/index.html` فرانت‌اند
- `server.js` بک‌اند و API
- `admin.html` پنل مدیریت
- `data/` محصولات، خبرها، سفارش‌ها و پیام‌ها

## API
| روش | مسیر | کار |
|---|---|---|
| GET | /api/products , /api/news | خواندن |
| POST | /api/orders , /api/messages | ثبت سفارش و پیام |
| GET/POST/DELETE | /api/admin/... | مدیریت (با رمز) |

## هنوز انجام نشده
- پرداخت آنلاین و اتصال اقساطی: حساب پذیرنده و مستندات خود سرویس لازم است.
- انتشار روی اینترنت: هاست Node و HTTPS. پنل مدیریت را بدون HTTPS منتشر نکن.
