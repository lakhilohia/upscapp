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

## 4. Admin पैनल (अलग पेज)
- खोलें: `https://आपका-लिंक.netlify.app/admin.html` (या footer में छोटा **Admin** लिंक)
- Username `LAKHILOHIA`, Password `Lohia@2026`
- अंदर ये सेक्शन हैं:
  - **Dashboard** – कुल रजिस्ट्रेशन, Abandoned (पेमेंट क्लिक पर नहीं किया), VIP, Revenue, WhatsApp/Call बटन
  - **Users & leads** – सर्च, फ़िल्टर, Excel / PDF / CSV डाउनलोड
  - **Theme HTML editor** – Blogger जैसा "Edit HTML": वेबसाइट की हर फ़ाइल (HTML, CSS, JS, JSON) एडिट करें, Preview देखें, Publish करें
  - **Custom code** – बिना फ़ाइल छुए CSS / HTML / JS जोड़ें (Analytics, बैनर आदि)
  - **Questions (CSV & AI)** – प्रश्न CSV में एडिट/इम्पोर्ट/एक्सपोर्ट (Excel में खोल सकते हैं), AI से नए प्रश्न
  - **SEO & GEO**, **Ad slots**, **Backlinks**, **Payment & VIP**
  - **API keys** – OmniRoute/OpenRouter API key, GitHub token, Sheet key, बाकी keys। ये सिर्फ़ आपके ब्राउज़र में रहती हैं, यूज़र्स को कभी नहीं दिखतीं।
  - **Publish** – बदलाव सबके लिए लाइव करें

### Admin से 1-क्लिक Publish के लिए (सबसे अच्छा तरीका)
Netlify Drop की जगह Netlify को GitHub से जोड़ें:
1. Netlify → **Add new site → Import an existing project → GitHub** → repo `lakhilohia/upscapp` → branch चुनें → Publish directory `.` → Deploy
2. GitHub → Settings → Developer settings → **Fine-grained token** → सिर्फ़ इस repo पर *Contents: Read and write*
3. Admin → **API keys** → GitHub में token, owner, repo, branch डालें → *Test GitHub*
4. अब Theme editor या Publish में बटन दबाते ही वेबसाइट 1–2 मिनट में अपडेट।

(Drag-drop वाले तरीके में: Admin → Publish → *Download site-config.json* → फ़ोल्डर में बदलें → फिर से Netlify पर डालें।)

## 5. सभी यूज़र्स की लिस्ट (CRM) देखने के लिए
हर यूज़र का डेटा उसके फ़ोन में रहता है। सबकी लिस्ट Admin में देखने के लिए Google Sheet जोड़ें:
1. नई Google Sheet → Extensions → Apps Script → `docs/apps-script.gs` का कोड पेस्ट करें (GitHub repo में है)।
2. `ADMIN_KEY` में कोई लंबा पासवर्ड लिखें → Deploy → Web app → Anyone → URL कॉपी करें।
3. Admin → Payment/VIP → Lead Webhook URL में पेस्ट करें, Sheet read key में वही ADMIN_KEY → Save → Publish (स्टेप 4)।

## 6. ज़रूरी सीमाएँ
- बिना सर्वर के पेमेंट 100% वेरिफ़ाई नहीं होता (`?payment=success` कोई भी खोल सकता है)। Cashfree Dashboard से पेमेंट मिलान करते रहें।
- VIP उसी फ़ोन/ब्राउज़र पर चलता है जहाँ एक्टिव हुआ।
- 107 जाँचे हुए प्रश्न हैं; और प्रश्न Admin → Questions (AI) से जोड़ें – पब्लिश से पहले जाँच लें।
