# RailLaw Arena – Netlify पर होस्ट करने की गाइड

## 1. वेबसाइट फ़ाइल
- `raillaw-arena-netlify.zip` डाउनलोड करें → **unzip (Extract) करें**।
- फ़ोल्डर के अंदर ये फ़ाइलें होनी चाहिए: `index.html`, `css/`, `js/`, `sw.js`, `manifest.json`, `icon.svg`, `robots.txt`, `site-config.json`, `netlify.toml`।

## 2. Netlify पर अपलोड (2 मिनट)
1. https://app.netlify.com/drop खोलें (लॉगिन/साइनअप करें)।
2. Extract किया हुआ **पूरा फ़ोल्डर** ड्रैग करके डालें।
3. आपको एक लिंक मिलेगा, जैसे `https://xyz-123.netlify.app` → वेबसाइट लाइव।
4. Site settings → **Change site name** → जैसे `raillaw-arena` → लिंक: `https://raillaw-arena.netlify.app`

> मोबाइल से: Netlify Drop मोबाइल पर ठीक से काम नहीं करता। कंप्यूटर/लैपटॉप से करें।

## 3. Cashfree सेटिंग (ज़रूरी)
Cashfree Dashboard → Payment Forms → `railway` → **Return / Redirect URL**:
```
https://raillaw-arena.netlify.app/?payment=success
```
(अपने असली Netlify लिंक के साथ बदलें)

## 4. Admin पैनल
- वेबसाइट के नीचे footer में **Admin** → Username `LAKHILOHIA`, Password `Lohia@2026`
- Admin में: CRM, Excel/PDF export, पेमेंट लिंक, ₹ कीमत, दिन, WhatsApp लिंक, SEO, Ads, HTML/CSS/JS एडिटर, AI प्रश्न जनरेटर।
- **ध्यान दें:** Admin में किए बदलाव सिर्फ़ आपके ब्राउज़र में रहते हैं। सबके लिए लाइव करने हेतु:
  Admin → 🚀 Publish → **Download site-config.json** → उसे फ़ोल्डर में पुरानी `site-config.json` की जगह रखें → Netlify → Deploys → फ़ोल्डर फिर से ड्रैग करें।

## 5. सभी यूज़र्स की लिस्ट (CRM) देखने के लिए
हर यूज़र का डेटा उसके फ़ोन में रहता है। सबकी लिस्ट Admin में देखने के लिए Google Sheet जोड़ें:
1. नई Google Sheet → Extensions → Apps Script → `docs/apps-script.gs` का कोड पेस्ट करें (GitHub repo में है)।
2. `ADMIN_KEY` में कोई लंबा पासवर्ड लिखें → Deploy → Web app → Anyone → URL कॉपी करें।
3. Admin → Payment/VIP → Lead Webhook URL में पेस्ट करें, Sheet read key में वही ADMIN_KEY → Save → Publish (स्टेप 4)।

## 6. ज़रूरी सीमाएँ
- बिना सर्वर के पेमेंट 100% वेरिफ़ाई नहीं होता (`?payment=success` कोई भी खोल सकता है)। Cashfree Dashboard से पेमेंट मिलान करते रहें।
- VIP उसी फ़ोन/ब्राउज़र पर चलता है जहाँ एक्टिव हुआ।
- 107 जाँचे हुए प्रश्न हैं; और प्रश्न Admin → Questions (AI) से जोड़ें – पब्लिश से पहले जाँच लें।
