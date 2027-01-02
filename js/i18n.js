/**
 * Reliance Infotech — Bilingual (English / नेपाली) i18n Engine
 * ------------------------------------------------------------
 * - Supports instant lossless switching between English ('en') and Nepali ('ne').
 * - Persists selected language in localStorage ('reliance_lang').
 * - Uses data-i18n-html for compound headings (natural Nepali word order + preserved spans).
 * - Translates plain text nodes, placeholders, select options, titles & meta descriptions.
 * - Handles dynamically cloned elements (Owl Carousel, infinite marquees).
 */
(function () {
  'use strict';

  var STORAGE_KEY = 'reliance_lang';
  var DEFAULT_LANG = 'en';

  // Compound HTML translations (preserves <span>, <br>, icons, links with natural Nepali grammar)
  var HTML_DICT = {
    // --- index.html ---
    'hero-title': 'नेपालका कार्यालय र विद्यालयका लागि<br>भरपर्दो <span class="ve-highlight">आईटी सामग्री र स्मार्टबोर्ड</span>',
    'hero-slide2-title': 'सुरक्षित <span class="ve-highlight">नेटवर्किङ, सीसीटीभी</span><br>र भरपर्दो एएमसी सपोर्ट',
    'hero-slide3-title': 'फुल-स्ट्याक <span class="ve-highlight">वेबसाइट,</span><br><span class="ve-highlight">होस्टिङ</span> र मोबाइल एप',
    'sb-digital-note': '<strong>विद्यालय, कार्यालय र व्यवसायका लागि फुल-स्ट्याक वेबसाइट, क्लाउड होस्टिङ र मोबाइल एप</strong> पनि बनाउँदैछौं। <a href="quote.html?pkg=digital#quote-packages">हाम्रो टिमलाई सोध्नुहोस् &rarr;</a>',
    'smartboard-title': 'इन्टर्‍याक्टिभ <span>स्मार्टबोर्ड</span> र डिजिटल कक्षाकोठा',
    'md-title': 'हाम्रा प्रबन्ध निर्देशकको <span>व्यक्तिगत सन्देश</span>',
    'home-services-title': 'व्यापक आईटी <span>समाधानहरू</span>',
    'home-whyus-title': 'भरपर्दो आईटीमार्फत तपाईंको <span>व्यवसाय सशक्त</span> बनाउँदै',
    'home-testi-title': 'हाम्रा साझेदारहरू के <span>भन्छन्</span>',
    'home-cta-title': 'भरपर्दो <span>आईटी सपोर्ट र आपूर्ति</span> खोज्दै हुनुहुन्छ?',
    'home-insights-title': 'पछिल्ला प्रविधि <span>जानकारीहरू</span>',

    // --- about.html ---
    'about-hero-title': 'भरपर्दो <span>आईटी पूर्वाधार</span>को अग्रणी',
    'about-who-title': '<span>विश्वसनीयता</span> र नवप्रवर्तनमा निर्मित संस्था',
    'about-mvv-title': 'लक्ष्य, दृष्टिकोण र <span>मूल्यहरू</span>',
    'about-team-title': 'हाम्रो प्राविधिक <span>नेतृत्व</span>',

    // --- services.html ---
    'services-hero-title': 'व्यापक <span>आईटी सेवा र आपूर्ति</span>',
    'services-core-title': 'आधुनिक पूर्वाधारका लागि <span>पूर्ण समाधानहरू</span>',
    'services-workflow-title': 'हामी कसरी <span>उत्कृष्टता</span> प्रदान गर्छौं',
    'services-faq-title': 'प्रायः सोधिने <span>प्रश्नहरू</span>',
    'services-faq-desc': 'विशेष आवश्यकता वा साइट निरीक्षण चाहिएको छ? <a href="contact.html" style="color:var(--ve-gold);">हाम्रा इन्जिनियरहरूसँग सम्पर्क गर्नुहोस्</a> र हामी तुरुन्त सहयोग गर्नेछौं।',
    'services-cta-title': 'आफ्नो कार्यालयको <span>प्रविधि पूर्वाधार</span> स्तरोन्नति गर्नुहोस्',

    // --- solutions.html ---
    'solutions-hero-title': 'उद्योगअनुसार <span>आईटी समाधानहरू</span>',
    'solutions-grid-title': 'तपाईंको उद्योगका लागि निर्मित <span>पूर्ण आईटी प्रणाली</span>',
    'solutions-adv-title': 'प्रमुख कम्पनीहरूले किन <span>रिलायन्स इन्फोटेक</span> रोज्छन्',

    // --- contact.html ---
    'contact-hero-title': 'तपाईंका <span>आईटी आवश्यकताहरू</span>बारे छलफल गरौं',
    'quote-hero-title': 'आधिकारिक <span>भ्याट कोटेशन</span> अनुरोध गर्नुहोस्',
    'quote-pkg-title': 'प्याकेज छान्नुहोस् वा <span>आफ्नै कोटेशन सूची बनाउनुहोस्</span>',
    'contact-form-title': '<span>मूल्य उद्धरण वा साइट भिजिट</span> अनुरोध गर्नुहोस्',
    'support-ticket-title': '<span>सपोर्ट / मर्मत टिकट</span> दर्ता गर्नुहोस्',
    'contact-addr-card': 'पुतलीसडक, काठमाडौं, नेपाल<br><small>स्टार मलको ठीक अपोजिट</small>',
    'contact-phone-card': '०१-५३६७८६७ / ०१-५३४३७१८<br><small>आइत–शुक्र, बिहान ९:३० – बेलुका ६:००</small>',
    'contact-email-card': 'info@relianceit.com.np<br><small>४ घण्टाभित्र छिटो कोटेशन</small>',

    // --- post.html / post-2.html ---
    'post-hero-title': 'प्रविधि <span>जानकारी र गाइडहरू</span>',

    // --- single-post.html ---
    'single-hero-title': 'स्ट्रक्चर्ड केबलिङ र <span>वाइफाइ ६ स्तरोन्नति</span> गाइड',

    // --- elements.html ---
    'elements-hero-title': 'यूआई <span>इलिमेन्ट र कम्पोनेन्टहरू</span>',

    // --- shared ---
    'clients-title': 'हाम्रो सेवा <span class="text-danger-red">मन पराउनेहरू</span>'
  };

  // Document <title> translations keyed by exact English title
  var TITLE_DICT = {
    'Reliance Infotech Pvt. Ltd. — Smartboards, IT Hardware & Networking Nepal': 'रिलायन्स इन्फोटेक प्रा. लि. — स्मार्टबोर्ड, आईटी हार्डवेयर र नेटवर्किङ नेपाल',
    'Reliance Infotech - IT Solutions & Hardware Supplies': 'रिलायन्स इन्फोटेक - आईटी समाधान र हार्डवेयर आपूर्ति',
    'About Us — Reliance Infotech Pvt. Ltd.': 'हाम्रो बारेमा — रिलायन्स इन्फोटेक प्रा. लि.',
    'About Us — Reliance Infotech': 'हाम्रो बारेमा — रिलायन्स इन्फोटेक',
    'IT Services, Hardware & Smartboards — Reliance Infotech Pvt. Ltd.': 'आईटी सेवा, हार्डवेयर र स्मार्टबोर्ड — रिलायन्स इन्फोटेक प्रा. लि.',
    'Our IT Services & Supplies — Reliance Infotech': 'हाम्रा आईटी सेवा र आपूर्ति — रिलायन्स इन्फोटेक',
    'Enterprise IT Solutions — Reliance Infotech Pvt. Ltd.': 'इन्टरप्राइज आईटी समाधान — रिलायन्स इन्फोटेक प्रा. लि.',
    'Enterprise IT Solutions — Reliance Infotech Nepal': 'इन्टरप्राइज आईटी समाधान — रिलायन्स इन्फोटेक नेपाल',
    'Contact Us — Reliance Infotech': 'सम्पर्क गर्नुहोस् — रिलायन्स इन्फोटेक',
    'Request a Quote & Packages — Reliance Infotech Pvt. Ltd.': 'कोटेशन र प्याकेजहरू — रिलायन्स इन्फोटेक प्रा. लि.',
    'Tech Insights & Articles — Reliance Infotech': 'प्रविधि जानकारी र लेखहरू — रिलायन्स इन्फोटेक',
    'Tech Insights & Articles — Page 2 — Reliance Infotech': 'प्रविधि जानकारी र लेखहरू — पृष्ठ २ — रिलायन्स इन्फोटेक',
    'Guide to Structured Cabling & Wi-Fi 6 — Reliance Infotech': 'स्ट्रक्चर्ड केबलिङ र वाइफाइ ६ गाइड — रिलायन्स इन्फोटेक',
    'UI Elements — Reliance Infotech': 'यूआई इलिमेन्टहरू — रिलायन्स इन्फोटेक'
  };

  // Meta description translations
  var META_DESC_DICT = {
    'Reliance Infotech - Leading provider of IT Infrastructure, Networking Solutions, Hardware Supplies, and Technology Services in Nepal.': 'रिलायन्स इन्फोटेक - नेपालमा आईटी पूर्वाधार, नेटवर्किङ समाधान, हार्डवेयर आपूर्ति र प्रविधि सेवाको अग्रणी प्रदायक।',
    'Learn about Reliance Infotech — our mission, IT engineering expertise, hardware supply capabilities, and customer commitment.': 'रिलायन्स इन्फोटेकको बारेमा जान्नुहोस् — हाम्रो लक्ष्य, आईटी इन्जिनियरिङ दक्षता, हार्डवेयर आपूर्ति क्षमता र ग्राहक प्रतिबद्धता।',
    'Reliance Infotech provides Enterprise Networking, Computer Hardware Supplies, CCTV Security, AMC Support, and Custom Software Solutions.': 'रिलायन्स इन्फोटेकले इन्टरप्राइज नेटवर्किङ, कम्प्युटर हार्डवेयर आपूर्ति, सीसीटीभी सुरक्षा, एएमसी सपोर्ट र कस्टम सफ्टवेयर समाधान प्रदान गर्दछ।',
    'Tailored Enterprise IT Solutions by Reliance Infotech Nepal — Banking networks, College lab setups, Hospital CCTV & PACS, Corporate infrastructure.': 'रिलायन्स इन्फोटेक नेपालको विशेष इन्टरप्राइज आईटी समाधान — बैंकिङ नेटवर्क, कलेज ल्याब, अस्पताल सीसीटीभी र कर्पोरेट पूर्वाधार।',
    'Get in touch with Reliance Infotech for hardware inquiries, network installations, AMC maintenance, or tech support.': 'हार्डवेयर सोधपुछ, नेटवर्क जडान, एएमसी मर्मत वा प्राविधिक सहयोगको लागि रिलायन्स इन्फोटेकमा सम्पर्क गर्नुहोस्।',
    'Reliance Infotech Knowledge Hub — Tech articles, networking guides, hardware procurement tips, and IT maintenance best practices.': 'रिलायन्स इन्फोटेक नलेज हब — प्रविधि लेखहरू, नेटवर्किङ गाइड, हार्डवेयर खरिद टिप्स र आईटी मर्मतका उत्तम अभ्यासहरू।'
  };

  // Comprehensive exact normalized text translations (English -> नेपाली)
  var TEXT_DICT = {
    // --- Navbar & Dropdown ---
    'Home': 'गृहपृष्ठ',
    'About': 'हाम्रो बारेमा',
    'About Us': 'हाम्रो बारेमा',
    'Services': 'सेवाहरू',
    'Our Services': 'हाम्रा सेवाहरू',
    'Solutions': 'समाधानहरू',
    'Insights': 'जानकारी',
    'Contact': 'सम्पर्क',
    'UI Elements': 'यूआई इलिमेन्ट',
    "MD's Message": 'प्रबन्ध निर्देशकको सन्देश',
    'Interactive Smartboards': 'इन्टर्‍याक्टिभ स्मार्टबोर्ड',
    'Computers & Printers': 'कम्प्युटर र प्रिन्टर',
    'CCTV & Biometrics': 'सीसीटीभी र बायोमेट्रिक',
    'Servers & Networking': 'सर्भर र नेटवर्किङ',
    'Get a Quote': 'कोटेशन लिनुहोस्',
    'Corporate IT Setup': 'कर्पोरेट आईटी सेटअप',
    'Banking & FinTech': 'बैंकिङ र फिनटेक',
    'Education & Labs': 'शिक्षा र ल्याब',
    'Hospital & Healthcare': 'अस्पताल र स्वास्थ्य सेवा',
    'Retail & Hospitality': 'खुद्रा र आतिथ्य',
    'Retail & POS Systems': 'खुद्रा र पीओएस प्रणाली',

    // --- Hero (index.html) ---
    'Enterprise IT Services  ·  Hardware Supplies': 'इन्टरप्राइज आईटी सेवा  ·  हार्डवेयर आपूर्ति',
    'Enterprise IT Services · Hardware Supplies': 'इन्टरप्राइज आईटी सेवा · हार्डवेयर आपूर्ति',
    'Reliance Infotech empowers enterprises, schools, and offices with robust networking, genuine computer hardware supplies, CCTV security, and expert 24/7 maintenance support.': 'रिलायन्स इन्फोटेकले व्यवसाय, विद्यालय र कार्यालयहरूलाई भरपर्दो नेटवर्किङ, मौलिक कम्प्युटर हार्डवेयर आपूर्ति, सीसीटीभी सुरक्षा र २४/७ विशेषज्ञ मर्मत सहयोग प्रदान गर्दछ।',
    'Explore Services': 'सेवाहरू हेर्नुहोस्',
    'Learn More': 'थप जान्नुहोस्',
    'Businesses Supported': 'सपोर्ट गरिएका संस्था तथा व्यवसाय',
    'Uptime SLA': 'निरन्तर सेवा विश्वसनीयता',
    'Years Experience': 'वर्षको विश्वसनीय अनुभव',
    'Active IT Support': 'सक्रिय आईटी सपोर्ट',
    '24/7': '२४/७',
    '500+': '५००+',
    '99.9%': '९९.९%',
    '99.99%': '९९.९९%',
    '10+': '१०+',

    // --- Marquee Trust Bar ---
    'Enterprise Network Security': 'इन्टरप्राइज नेटवर्क सुरक्षा',
    'Genuine OEM Warranty': 'मौलिक ओईएम वारेन्टी',
    '500+ Corporate Clients': '५००+ कर्पोरेट ग्राहकहरू',
    'Certified IT Engineers': 'प्रमाणित आईटी इन्जिनियरहरू',
    'Fast Hardware Delivery': 'छिटो हार्डवेयर डेलिभरी',
    'Rapid On-Site Response': 'तुरुन्त अन-साइट सेवा',

    // --- Index Services ---
    'What We Offer': 'हाम्रा सेवाहरू',
    'From office network setup to hardware procurement and AMC support — we handle your entire technology lifecycle.': 'कार्यालयको नेटवर्क सेटअपदेखि हार्डवेयर खरिद र एएमसी सपोर्टसम्म — हामी तपाईंको सम्पूर्ण प्रविधि आवश्यकता व्यवस्थापन गर्छौं।',
    'Network & Infrastructure': 'नेटवर्क र पूर्वाधार',
    'Structured LAN/WAN cabling, Cisco & Mikrotik routing, high-density Wi-Fi, and server rack management.': 'स्ट्रक्चर्ड ल्यान/व्यान केबलिङ, सिस्को र मिक्रोटिक राउटिङ, हाई-डेन्सिटी वाइफाइ र सर्भर र्‍याक व्यवस्थापन।',
    'Computer Hardware Supplies': 'कम्प्युटर हार्डवेयर आपूर्ति',
    'Corporate laptops, desktop PCs, workstation units, printers, UPS systems, and genuine computer accessories.': 'कर्पोरेट ल्यापटप, डेस्कटप पीसी, वर्कस्टेशन, प्रिन्टर, यूपीएस प्रणाली र मौलिक कम्प्युटर उपकरणहरू।',
    'CCTV & Surveillance': 'सीसीटीभी र निगरानी',
    'High-definition IP surveillance, biometric time-attendance, access control, and centralized video storage.': 'हाई-डेफिनिशन आईपी निगरानी, बायोमेट्रिक हाजिरी, एक्सेस कन्ट्रोल र केन्द्रीकृत भिडियो भण्डारण।',
    'Annual Maintenance (AMC)': 'वार्षिक मर्मत सम्झौता (एएमसी)',
    'Preventive maintenance contracts, routine system health checks, on-call troubleshooting, and hardware repair.': 'नियमित मर्मत सम्झौता, प्रणाली जाँच, अन-कल समस्या समाधान र हार्डवेयर मर्मत सेवा।',
    'Software & Web Development': 'सफ्टवेयर र वेब विकास',
    'Modern responsive websites, custom ERP and accounting integrations, and tailored business web applications.': 'आधुनिक रेस्पोन्सिभ वेबसाइट, कस्टम ईआरपी र लेखा प्रणाली एकीकरण र विशेष वेब एप्लिकेसनहरू।',
    'Data Backup & Security': 'डाटा ब्याकअप र सुरक्षा',
    'Automated cloud backup, network firewalls, endpoint antivirus protection, and disaster recovery planning.': 'स्वचालित क्लाउड ब्याकअप, नेटवर्क फायरवाल, एन्टिभाइरस सुरक्षा र विपद् पुनःस्थापना योजना।',
    'Learn more': 'थप जान्नुहोस्',
    'Request Quote': 'कोटेशन माग्नुहोस्',

    // --- Why Us ---
    'Why Reliance Infotech': 'किन रिलायन्स इन्फोटेक',
    'Years of IT Excellence': 'वर्षको आईटी उत्कृष्टता',
    'We combine deep hardware expertise with experienced networking engineers to keep your office operations smooth, secure, and always connected.': 'तपाईंको कार्यालयको कामकाज सुचारु, सुरक्षित र सधैं जडान राख्न हामी गहिरो हार्डवेयर अनुभवलाई दक्ष नेटवर्किङ इन्जिनियरहरूसँग जोड्छौं।',
    'Prompt On-Site Support': 'तुरुन्त अन-साइट सपोर्ट',
    'Fast dispatch of skilled technicians for urgent network and hardware troubleshooting.': 'आपतकालीन नेटवर्क र हार्डवेयर समस्या समाधानका लागि दक्ष प्राविधिकहरूको छिटो परिचालन।',
    '100% Genuine Supplies': '१००% मौलिक सामग्री',
    'Direct sourcing from authorized OEM distributors with full manufacturer warranties.': 'पूर्ण निर्माता वारेन्टीसहित आधिकारिक ओईएम वितरकबाट सिधा आपूर्ति।',
    'Tailored SLA Contracts': 'अनुकूल एसएलए सम्झौता',
    'Flexible Annual Maintenance Contracts designed to fit your office size and budget.': 'तपाईंको कार्यालयको आकार र बजेटअनुसार लचिलो वार्षिक मर्मत सम्झौताहरू।',
    'Discover Our Story': 'हाम्रो कथा जान्नुहोस्',

    // --- Counters ---
    'Corporate Clients': 'कर्पोरेट ग्राहकहरू',
    'Hardware Units Delivered': 'डेलिभर गरिएका हार्डवेयर',
    'Networks Deployed': 'जडान गरिएका नेटवर्क',
    'Issue Resolution Rate': 'समस्या समाधान दर',

    // --- Testimonials ---
    'Client Stories': 'ग्राहकका अनुभवहरू',
    'Trusted by corporate enterprises, educational institutions, hospitals, and trading hubs across Nepal.': 'नेपालभरका कर्पोरेट संस्था, शैक्षिक प्रतिष्ठान, अस्पताल र व्यापारिक केन्द्रहरूद्वारा विश्वसनीय।',
    'Server & Networking': 'सर्भर र नेटवर्किङ',
    'Hardware Procurement': 'हार्डवेयर खरिद',
    'AMC & Maintenance': 'एएमसी र मर्मत',
    'Software & Web': 'सफ्टवेयर र वेब',
    'Wi-Fi 6 Cabling': 'वाइफाइ ६ केबलिङ',
    '"Reliance Infotech set up our multi-rack server room and office networking seamlessly. Zero network drops and fast file transfer speeds throughout our 4-floor office."': '"रिलायन्स इन्फोटेकले हाम्रो मल्टि-र्‍याक सर्भर रूम र कार्यालयको नेटवर्किङ उत्कृष्ट रूपमा सेटअप गर्‍यो। ४ तले कार्यालयमा शून्य नेटवर्क ड्रप र छिटो फाइल ट्रान्सफर छ।"',
    '"We procured 50+ business laptops and heavy-duty network printers through Reliance Infotech. Best pricing, quick delivery, and prompt warranty support."': '"हामीले रिलायन्स इन्फोटेकमार्फत ५०+ बिजनेस ल्यापटप र हेभी-ड्युटी नेटवर्क प्रिन्टर खरिद गर्‍यौं। उत्तम मूल्य, छिटो डेलिभरी र तुरुन्त वारेन्टी सपोर्ट पायौं।"',
    '"Their IP CCTV and biometric access installation gave our multi-building healthcare facility complete security. Highly responsive and skilled technical engineers."': '"उहाँहरूको आईपी सीसीटीभी र बायोमेट्रिक एक्सेस जडानले हाम्रो स्वास्थ्य संस्थालाई पूर्ण सुरक्षा दियो। अत्यन्तै जिम्मेवार र दक्ष प्राविधिक इन्जिनियरहरू छन्।"',
    '"Our Annual Maintenance Contract with Reliance Infotech saved our office thousands in repair costs. Their technician arrives within 2 hours whenever we call."': '"रिलायन्स इन्फोटेकसँगको वार्षिक मर्मत सम्झौताले मर्मत खर्चमा ठूलो बचत गर्‍यो। बोलाएको २ घण्टाभित्रै प्राविधिक आइपुग्छन्।"',
    '"Reliance Infotech built our internal inventory and billing platform. It has simplified our entire supply chain workflow. Outstanding development team!"': '"रिलायन्स इन्फोटेकले हाम्रो आन्तरिक इन्भेन्ट्री र बिलिङ प्लेटफर्म बनाइदियो। यसले सम्पूर्ण आपूर्ति शृङ्खला सहज बनाएको छ। उत्कृष्ट विकास टोली!"',
    '"Flawless Cat6 structured cabling and high-density Wi-Fi 6 deployment across our commercial complex. 100+ employees connected without any latency issues."': '"हाम्रो व्यावसायिक कम्प्लेक्समा उत्कृष्ट क्याट६ केबलिङ र वाइफाइ ६ जडान। १००+ कर्मचारी बिना कुनै ल्याटेन्सी जोडिएका छन्।"',
    'Ramesh Shrestha': 'रमेश श्रेष्ठ',
    'Operations Head, FinTech Nepal': 'सञ्चालन प्रमुख, फिनटेक नेपाल',
    'Dr. Suman Maharjan': 'डा. सुमन महर्जन',
    'IT Director, Educational Hub': 'आईटी निर्देशक, एजुकेशनल हब',
    'Pooja Joshi': 'पूजा जोशी',
    'Facility Manager, Healthcare Group': 'सुविधा प्रबन्धक, हेल्थकेयर ग्रुप',
    'Bikash Adhikari': 'विकास अधिकारी',
    'Managing Director, Himalayan Trading': 'प्रबन्ध निर्देशक, हिमालयन ट्रेडिङ',
    'Sunita Shakya': 'सुनिता शाक्य',
    'CTO, Everest Digital Hub': 'सीटीओ, एभरेष्ट डिजिटल हब',
    'Anup Pradhan': 'अनुप प्रधान',
    'Infrastructure Lead, Star Commercial': 'पूर्वाधार प्रमुख, स्टार कमर्सियल',
    'Operations Manager': 'सञ्चालन प्रबन्धक',
    'IT Director': 'आईटी निर्देशक',
    'Facility Head': 'सुविधा प्रमुख',

    // --- CTA Banner ---
    'Get in touch with our tech specialists today for a free IT consultation and hardware quotation.': 'निःशुल्क आईटी परामर्श र हार्डवेयर कोटेशनको लागि आजै हाम्रा प्रविधि विशेषज्ञहरूसँग सम्पर्क गर्नुहोस्।',
    'Request a Quote': 'कोटेशन अनुरोध गर्नुहोस्',
    'Request a free site assessment and quotation from Reliance Infotech today.': 'आजै रिलायन्स इन्फोटेकबाट निःशुल्क साइट मूल्याङ्कन र कोटेशन अनुरोध गर्नुहोस्।',

    // --- Insights / Blog ---
    'Blog & Tech Guides': 'ब्लग र प्रविधि गाइड',
    'Stay updated with expert tips on office networking, cybersecurity, hardware maintenance, and IT management.': 'कार्यालय नेटवर्किङ, साइबर सुरक्षा, हार्डवेयर मर्मत र आईटी व्यवस्थापनका विशेषज्ञ टिप्ससँग अद्यावधिक रहनुहोस्।',
    'Networking': 'नेटवर्किङ',
    'Hardware': 'हार्डवेयर',
    'Maintenance': 'मर्मत सम्भार',
    'Surveillance': 'निगरानी',
    'Data Backup': 'डाटा ब्याकअप',
    'Security': 'सुरक्षा',
    'Fiber Optics': 'फाइबर अप्टिक्स',
    'Power Solutions': 'पावर समाधान',
    'Remote IT Branches': 'दुर्गम आईटी शाखा',
    'Surveillance & Security': 'निगरानी र सुरक्षा',
    'IT Procurement': 'आईटी खरिद',
    'Team Collaboration': 'टोली सहकार्य',
    'Network Infrastructure': 'नेटवर्क पूर्वाधार',
    'Guide to Structured Cabling & Wi-Fi 6 Upgrades': 'स्ट्रक्चर्ड केबलिङ र वाइफाइ ६ स्तरोन्नति गाइड',
    'How modern enterprises optimize office network throughput and minimize packet drops.': 'आधुनिक व्यवसायहरूले कार्यालय नेटवर्कको गति कसरी बढाउँछन् र प्याकेट ड्रप कम गर्छन्।',
    'How modern businesses eliminate network dead-zones, optimize throughput, and reduce latency.': 'आधुनिक व्यवसायहरूले नेटवर्क डेड-जोन कसरी हटाउँछन् र गति सुधार गर्छन्।',
    'Choosing the Right Laptops & Servers for Your Team': 'तपाईंको टोलीका लागि सही ल्यापटप र सर्भर छनोट',
    'A practical procurement guide for businesses balancing performance, budget, and durability.': 'प्रदर्शन, बजेट र टिकाउपनबीच सन्तुलन राख्दै व्यवसायका लागि व्यावहारिक खरिद गाइड।',
    'Why Annual Maintenance (AMC) Saves IT Costs': 'वार्षिक मर्मत (एएमसी) ले आईटी खर्च किन बचाउँछ',
    'How proactive system maintenance prevents costly office downtime and hardware failures.': 'नियमित प्रणाली मर्मतले महँगो कार्यालय डाउनटाइम र हार्डवेयर बिग्रिनबाट कसरी जोगाउँछ।',
    'Choosing the Right Laptops & Workstations in 2026': '२०२६ मा सही ल्यापटप र वर्कस्टेशन छनोट गर्ने तरिका',
    'Key specs to look for when procuring office computers for development, design, and accounting.': 'विकास, डिजाइन र लेखा कार्यका लागि कार्यालय कम्प्युटर खरिद गर्दा ध्यान दिनुपर्ने मुख्य विशेषताहरू।',
    'Why Annual Maintenance (AMC) Prevents IT Downtime': 'वार्षिक मर्मत (एएमसी) ले आईटी डाउनटाइम कसरी रोक्छ',
    'Understand how routine thermal servicing and preventive inspections save thousands in repair bills.': 'नियमित थर्मल सर्भिसिङ र पूर्व-जाँचले मर्मत खर्चमा कसरी ठूलो बचत गर्छ भन्ने जान्नुहोस्।',
    'IP CCTV vs Analog: Upgrading Commercial Security': 'आईपी सीसीटीभी बनाम एनालग: व्यावसायिक सुरक्षा स्तरोन्नति',
    'A breakdown of night-vision clarity, NVR storage compression, and remote mobile surveillance setup.': 'नाइट-भिजन स्पष्टता, एनभीआर स्टोरेज र रिमोट मोबाइल निगरानी सेटअपको विश्लेषण।',
    'Automated 3-2-1 Backup Strategy for Office Data': 'कार्यालय डाटाका लागि स्वचालित ३-२-१ ब्याकअप रणनीति',
    'How to protect financial accounting records and client databases against hardware failure or ransomware.': 'हार्डवेयर खराबी वा र्‍यानसमवेयरबाट वित्तीय अभिलेख र ग्राहक डाटाबेस कसरी सुरक्षित राख्ने।',
    'Configuring Hardware Firewalls for Corporate LAN': 'कर्पोरेट ल्यानका लागि हार्डवेयर फायरवाल कन्फिगर गर्ने तरिका',
    'Best practices for multi-WAN load balancing, VPN tunneling, and bandwidth traffic prioritization.': 'मल्टि-व्यान लोड ब्यालेन्सिङ, भीपीएन टनेलिङ र ब्यान्डविथ प्राथमिकताका उत्तम अभ्यासहरू।',
    'Deploying High-Speed Fiber Backbone for Multi-Story Offices': 'बहु-तले कार्यालयका लागि हाई-स्पीड फाइबर ब्याकबोन जडान',
    'Splicing techniques, single-mode vs multi-mode fiber, and minimizing optical signal loss in enterprise cabling.': 'स्प्लाइसिङ प्रविधि, सिंगल-मोड बनाम मल्टि-मोड फाइबर र सिग्नल ह्रास न्यूनीकरण।',
    'Online UPS & Power Redundancy for Critical Server Racks': 'महत्त्वपूर्ण सर्भर र्‍याकका लागि अनलाइन यूपीएस र पावर ब्याकअप',
    'Calculating KVA loads, battery bank maintenance, and automatic generator switchover for zero office downtime.': 'केभीए लोड गणना, ब्याट्री मर्मत र शून्य डाउनटाइमका लागि स्वचालित जेनेरेटर स्विचओभर।',
    'Setting Up Rural & Outpost Office Server Infrastructure': 'ग्रामीण र शाखा कार्यालय सर्भर पूर्वाधार सेटअप',
    'Best practices for establishing robust data connectivity, remote access, and on-premise servers across Nepal.': 'नेपालभर भरपर्दो डाटा जडान, रिमोट एक्सेस र अन-प्रिमाइस सर्भर स्थापनाका उत्तम उपाय।',
    'Outdoor CCTV Pole & Commercial Surveillance Deployment': 'बाहिरी सीसीटीभी पोल र व्यावसायिक निगरानी जडान',
    'Real-world deployment of commercial weatherproof IP cameras, surge protectors, and long-range PoE switches.': 'मौसम-प्रतिरोधी आईपी क्यामेरा, सर्ज प्रोटेक्टर र लामो दूरीको पीओई स्विचको वास्तविक जडान।',
    'Enterprise Hardware Selection: Laptops, Desks & AMC': 'इन्टरप्राइज हार्डवेयर छनोट: ल्यापटप, डेस्कटप र एएमसी',
    'How to choose reliable enterprise workstations, configure OEM warranties, and negotiate bulk IT contracts.': 'भरपर्दो वर्कस्टेशन छनोट, ओईएम वारेन्टी र थोक आईटी सम्झौता गर्ने तरिका।',
    'Effective IT Project Management for Multi-Vendor Networks': 'मल्टि-भेन्डर नेटवर्कका लागि प्रभावकारी आईटी परियोजना व्यवस्थापन',
    'Coordinating networking engineers, hardware technicians, and management for seamless enterprise deployments.': 'सुचारु जडानका लागि नेटवर्किङ इन्जिनियर, हार्डवेयर प्राविधिक र व्यवस्थापनबीच समन्वय।',
    'August 2026': 'अगस्ट २०२६',
    'July 2026': 'जुलाई २०२६',
    'June 2026': 'जुन २०२६',
    'May 2026': 'मे २०२६',
    'April 2026': 'अप्रिल २०२६',
    'March 2026': 'मार्च २०२६',
    'Aug 2026': 'अगस्ट २०२६',
    'Jul 2026': 'जुलाई २०२६',
    'August 12, 2026': 'अगस्ट १२, २०२६',
    'August 13, 2026': 'अगस्ट १३, २०२६',
    'Read More': 'थप पढ्नुहोस्',
    'Knowledge Hub': 'ज्ञान केन्द्र',
    'Page 2': 'पृष्ठ २',

    // --- Clients ---
    'Trusted by leading institutions, corporations, colleges, and commercial enterprises across Nepal.': 'नेपालभरका अग्रणी संस्था, कर्पोरेसन, कलेज र व्यावसायिक उद्यमहरूद्वारा विश्वसनीय।',

    // --- Newsletter ---
    'Subscribe to Tech Updates': 'प्रविधि अद्यावधिकका लागि सदस्य बन्नुहोस्',
    'Receive hardware price updates, IT tips, and special service offers.': 'हार्डवेयर मूल्य सूची, आईटी टिप्स र विशेष सेवा अफरहरू प्राप्त गर्नुहोस्।',
    'Hardware price lists & network security tips directly to your inbox.': 'हार्डवेयर मूल्य सूची र नेटवर्क सुरक्षा टिप्स सिधै तपाईंको इनबक्समा।',
    'Weekly hardware price lists & tips straight to your inbox.': 'साप्ताहिक हार्डवेयर मूल्य सूची र टिप्स सिधै तपाईंको इनबक्समा।',
    'Subscribe': 'सदस्य बन्नुहोस्',

    // --- Footer ---
    'Your trusted partner for enterprise IT infrastructure, technology supplies, CCTV security, and reliable maintenance support.': 'इन्टरप्राइज आईटी पूर्वाधार, प्रविधि आपूर्ति, सीसीटीभी सुरक्षा र भरपर्दो मर्मत सहयोगको लागि तपाईंको विश्वसनीय साझेदार।',
    'Your trusted partner for enterprise IT infrastructure, technology supplies, CCTV security, and reliable maintenance support in Nepal.': 'नेपालमा इन्टरप्राइज आईटी पूर्वाधार, प्रविधि आपूर्ति, सीसीटीभी सुरक्षा र भरपर्दो मर्मत सहयोगको लागि तपाईंको विश्वसनीय साझेदार।',
    'Quick Links': 'द्रुत लिङ्कहरू',
    'Our Solutions': 'हाम्रा समाधानहरू',
    'Hardware Supplies': 'हार्डवेयर आपूर्ति',
    'AMC & Support': 'एएमसी र सपोर्ट',
    'Get In Touch': 'सम्पर्क गर्नुहोस्',
    'Putalisadak, Kathmandu, Nepal (Opposite Star Mall)': 'पुतलीसडक, काठमाडौं, नेपाल (स्टार मलको अपोजिट)',
    'Putalisadak, Kathmandu': 'पुतलीसडक, काठमाडौं',
    '01-5367867 / 01-5343718': '०१-५३६७८६७ / ०१-५३४३७१८',
    'Sun–Fri, 9:30am – 6:00pm': 'आइत–शुक्र, बिहान ९:३० – बेलुका ६:००',
    'Privacy Policy': 'गोपनीयता नीति',
    'Terms of Service': 'सेवाका सर्तहरू',
    'Support Policy': 'सपोर्ट नीति',
    'Copyright ©': 'प्रतिलिपि अधिकार ©',
    'Reliance Infotech. All Rights Reserved.': 'रिलायन्स इन्फोटेक। सर्वाधिकार सुरक्षित।',
    'Reliance Infotech Pvt. Ltd. All Rights Reserved.': 'रिलायन्स इन्फोटेक प्रा. लि.। सर्वाधिकार सुरक्षित।',

    // --- Hero Pvt. Ltd. & Govt/Private Positioning ---
    'Reliance Infotech Pvt. Ltd. · Govt. & Enterprise IT Supplier': 'रिलायन्स इन्फोटेक प्रा. लि. · सरकारी र इन्टरप्राइज आईटी आपूर्तिकर्ता',
    'We supply genuine computers, printers, CCTV systems, servers, networking gear, and Interactive Smartboards to government offices, schools, and private businesses across Nepal. Every order comes with proper VAT billing, manufacturer warranty, on-site installation, and dependable local support.': 'हामी नेपालभरका सरकारी कार्यालय, विद्यालय तथा निजी संस्थाहरूमा मौलिक कम्प्युटर, प्रिन्टर, सीसीटीभी, सर्भर, नेटवर्किङ सामग्री र इन्टर्‍याक्टिभ स्मार्टबोर्ड आपूर्ति गर्छौं। हरेक आपूर्तिमा आधिकारिक भ्याट बिल, उत्पादकको वारेन्टी, अन-साइट जडान र भरपर्दो स्थानीय सपोर्ट उपलब्ध हुन्छ।',
    'A registered Pvt. Ltd. partner serving Government institutions, schools, colleges, and private offices with genuine computers, printers, CCTV, servers, networking, and Interactive Smartboards for modern learning.': 'नेपालका सरकारी निकाय, विद्यालय, कलेज तथा निजी कार्यालयहरूमा मौलिक कम्प्युटर, प्रिन्टर, सीसीटीभी, सर्भर, नेटवर्किङ र आधुनिक सिकाइका लागि इन्टर्‍याक्टिभ स्मार्टबोर्ड आपूर्ति गर्ने दर्ता प्राप्त प्रा. लि. विश्वसनीय साझेदार।',
    'Explore Supplies & Services': 'सामग्री र सेवाहरू हेर्नुहोस्',
    'Request Official Quote': 'आधिकारिक कोटेशन माग्नुहोस्',

    // --- Procurement & Tender Trust Strip ---
    'Registered Pvt. Ltd.': 'दर्ता प्राप्त प्रा. लि.',
    'Govt. Tender & Direct Supply Ready': 'सरकारी बोलपत्र र प्रत्यक्ष आपूर्ति तयार',
    'PAN / VAT Billing': 'प्यान / भ्याट बिलिङ',
    'Transparent Official Documentation': 'पारदर्शी आधिकारिक कागजात',
    'OEM Authorized Warranty': 'ओईएम आधिकारिक वारेन्टी',
    '100% Genuine Branded Hardware': '१००% मौलिक ब्रान्डेड हार्डवेयर',
    'Nationwide Installation': 'देशभर जडान सेवा',
    'Kathmandu & Across All Provinces': 'काठमाडौं र सबै प्रदेशहरूमा सेवा',

    // --- Interactive Smartboard Spotlight ---
    'Featured For Modern Learning': 'आधुनिक सिकाइका लागि विशेष',
    'Empowering schools, colleges, government training halls, and corporate boardrooms with 4K Interactive Flat Panel Smartboards — engineered for seamless teaching, wireless screen sharing, and smart collaboration.': 'विद्यालय, कलेज, सरकारी तालिम हल र कर्पोरेट बैठक कक्षहरूका लागि ४के इन्टर्‍याक्टिभ फ्ल्याट प्यानल स्मार्टबोर्ड — सहज शिक्षण, वायरलेस स्क्रिन सेयरिङ र स्मार्ट सहकार्यको लागि उत्कृष्ट।',
    '4K Ultra-HD Multi-Touch Display (65", 75", 86")': '४के अल्ट्रा-एचडी मल्टि-टच डिस्प्ले (६५", ७५", ८६")',
    'Built for Digital Learning & Presentations': 'डिजिटल सिकाइ र प्रस्तुतीकरणका लागि निर्मित',
    'Wireless Casting, Android & Windows OPS Ready': 'वायरलेस कास्टिङ, एन्ड्रोइड र विन्डोज ओपीएस तयार',
    'Wall Mount Installation, Training & Warranty': 'भित्तामा जडान, तालिम र आधिकारिक वारेन्टी',
    'Request Smartboard Quotation': 'स्मार्टबोर्ड कोटेशन माग्नुहोस्',
    'Ready for Schools & Offices': 'विद्यालय र कार्यालयका लागि तयार',
    'Supply · Setup · Staff Orientation': 'आपूर्ति · जडान · कर्मचारी तालिम',
    'Interactive Smartboards (IFP)': 'इन्टर्‍याक्टिभ स्मार्टबोर्ड (आईएफपी)',
    '4K multi-touch Interactive Smartboards (65", 75", 86") for digital classrooms, government training halls, and corporate meeting rooms with setup & training.': 'डिजिटल कक्षाकोठा, सरकारी तालिम हल र कर्पोरेट बैठक कक्षका लागि जडान र तालिमसहित ४के मल्टि-टच इन्टर्‍याक्टिभ स्मार्टबोर्ड (६५", ७५", ८६")।',

    // --- Managing Director Message (Sushil Chandra Paudel) ---
    'Message From Leadership': 'नेतृत्वको सन्देश',
    'Sushil Chandra Paudel': 'सुशील चन्द्र पौडेल',
    'Managing Director': 'प्रबन्ध निर्देशक',
    'Reliance Infotech Pvt. Ltd.': 'रिलायन्स इन्फोटेक प्रा. लि.',
    'When we registered Reliance Infotech Pvt. Ltd., we started with one simple goal: to be a reliable IT company that government offices, schools, and private businesses can trust without hesitation.': 'रिलायन्स इन्फोटेक प्रा. लि. दर्ता गर्दा हाम्रो एउटै सोच थियो: सरकारी कार्यालय, विद्यालय र निजी संस्थाहरूले ढुक्क भएर काम दिन सक्ने भरपर्दो ठाउँ बन्ने।',
    'Whether it is supplying computers, printers, CCTV cameras, servers, and office networking, or setting up Interactive Smartboards for classrooms and training halls, we never compromise on genuine products, proper VAT billing, or on-time delivery.': 'कम्प्युटर, प्रिन्टर, सीसीटीभी, सर्भर र नेटवर्किङको काम होस् वा कक्षाकोठा र तालिम हलमा स्मार्टबोर्ड जडान गर्ने। हामी सक्कली सामान, पक्का भ्याट बिल र समयमै डेलिभरीमा कहिल्यै सम्झौता गर्दैनौं।',
    'Good technology should make daily office work easier and help students learn better. My personal promise to every client is simple: fair pricing, official warranty, and local support that stays with you long after installation.': 'प्रविधिले तपाईंको कार्यालयको काम सजिलो बनाओस् र विद्यार्थीको सिकाइ अझ राम्रो होस्। हर ग्राहकसँग मेरो व्यक्तिगत वाचा यही हो: इमान्दार मूल्य, आधिकारिक वारेन्टी र जडानपछि पनि सँगै रहने सपोर्ट।',
    'Managing Director, Reliance Infotech Pvt. Ltd. · Kathmandu, Nepal': 'प्रबन्ध निर्देशक, रिलायन्स इन्फोटेक प्रा. लि. · काठमाडौं, नेपाल',
    'Connect With Our Team': 'हाम्रो टोलीसँग जोडिनुहोस्',

    // --- Single post article body & comments ---
    'In today\'s cloud-dependent workspace, a slow or unreliable local network bottlenecks your entire team\'s productivity. Here is our engineering team\'s comprehensive checklist for upgrading office network infrastructure.': 'आजको क्लाउड-आधारित कार्यस्थलमा, सुस्त वा अविश्वसनीय लोकल नेटवर्कले सम्पूर्ण टोलीको उत्पादकत्व घटाउँछ। कार्यालयको नेटवर्क पूर्वाधार स्तरोन्नतिका लागि हाम्रो इन्जिनियरिङ टोलीको पूर्ण चेकलिस्ट यहाँ प्रस्तुत छ।',
    '1. Upgrade from Cat5e to Pure Copper Cat6 / Cat6A': '१. क्याट५ई बाट प्योर कपर क्याट६ / क्याट६ए मा स्तरोन्नति गर्नुहोस्',
    'Many legacy office setups still run on copper-clad aluminum (CCA) Cat5e cables that suffer from significant packet drops and high resistance over distance. Pure copper Cat6 or Cat6A delivers full Gigabit and 10-Gigabit throughput with superior crosstalk resistance.': 'धेरै पुराना कार्यालय सेटअपहरू अझै सीसीए क्याट५ई केबलमा चलिरहेका छन्, जसमा प्याकेट ड्रप र दूरीअनुसार उच्च प्रतिरोध हुन्छ। प्योर कपर क्याट६ वा क्याट६ए ले उत्कृष्ट गिगाबिट र १०-गिगाबिट गति प्रदान गर्दछ।',
    '2. Implement Centralized Patch Panels & Server Racks': '२. केन्द्रीकृत प्याच प्यानल र सर्भर र्‍याक जडान गर्नुहोस्',
    'Loose cables running across floors or tangled behind desks increase the risk of accidental disconnects and hardware damage. A dedicated 19-inch wall-mount or floor-standing server rack with numbered patch panels makes troubleshooting simple and organized.': 'भुइँमा छरिएका वा डेस्कपछाडि अल्झिएका केबलले अचानक जडान टुट्ने र हार्डवेयर बिग्रने जोखिम बढाउँछन्। नम्बर गरिएको प्याच प्यानलसहितको १९-इन्च सर्भर र्‍याकले मर्मत र व्यवस्थापन सहज बनाउँछ।',
    '"A well-structured network isn\'t just about speed — it\'s about eliminating downtime and ensuring seamless scalability as your company grows."': '"राम्रोसँग निर्मित नेटवर्क केवल गतिको विषय मात्र होइन — यो डाउनटाइम हटाउने र कम्पनी बढ्दै जाँदा सहज विस्तार सुनिश्चित गर्ने आधार हो।"',
    '— Reliance Infotech Engineering Team': '— रिलायन्स इन्फोटेक इन्जिनियरिङ टोली',
    '3. Deploy High-Density Wi-Fi 6 Access Points (OFDMA & MU-MIMO)': '३. हाई-डेन्सिटी वाइफाइ ६ एक्सेस पोइन्ट जडान गर्नुहोस्',
    'Consumer-grade wireless routers quickly choke when 30+ laptops, phones, and IoT devices connect simultaneously. Enterprise Wi-Fi 6 access points with centralized cloud/hardware controllers distribute load evenly, maintaining low ping and high bandwidth throughout the office.': '३०+ ल्यापटप, फोन र उपकरण एकैपटक जोडिँदा साधारण राउटर छिट्टै जाम हुन्छन्। केन्द्रीकृत कन्ट्रोलरसहितका इन्टरप्राइज वाइफाइ ६ एपीले लोड सन्तुलन राखी उच्च गति कायम गर्दछन्।',
    '4. Segment Your Traffic With VLANs': '४. भील्यान प्रयोग गरी नेटवर्क ट्राफिक विभाजन गर्नुहोस्',
    'Separate staff workstations, VoIP phone systems, IP CCTV security cameras, and guest Wi-Fi onto dedicated Virtual LANs (VLANs). This boosts network security and prevents video streams or guest traffic from congesting critical business operations.': 'कर्मचारी वर्कस्टेशन, भीओआईपी फोन, आईपी सीसीटीभी र गेस्ट वाइफाइलाई छुट्टाछुट्टै भील्यानमा विभाजन गर्नुहोस्। यसले सुरक्षा बढाउँछ र मुख्य काममा अवरोध आउन दिँदैन।',
    '5. Install Redundant Power & Multi-WAN Failover': '५. ब्याकअप पावर र मल्टि-व्यान फेलओभर जडान गर्नुहोस्',
    'Pair your core router with multi-WAN failover (dual ISP connectivity) and connect all switches and NVR units to a reliable online UPS. Even during power cuts or ISP outages, your core team stays online without interruption.': 'कोर राउटरलाई डुअल आईएसपी (मल्टि-व्यान फेलओभर) र सबै स्विच तथा एनभीआरलाई अनलाइन यूपीएससँग जोड्नुहोस्। बिजुली वा इन्टरनेट अवरोध हुँदा पनि काम रोकिँदैन।',
    'Prakash Thapa': 'प्रकाश थापा',
    'We recently upgraded our 3-floor office with Cat6A structured cabling and the speed difference in transferring local CAD files is remarkable. Great practical guide!': 'हामीले हालै ३ तले कार्यालयमा क्याट६ए स्ट्रक्चर्ड केबलिङ स्तरोन्नति गर्‍यौं र लोकल फाइल ट्रान्सफरको गतिमा ठूलो सुधार देखियो। उत्कृष्ट गाइड!',
    'Reliance Infotech Support': 'रिलायन्स इन्फोटेक सपोर्ट',
    'Glad to hear that, Prakash! Proper cable termination and patch panel routing make all the difference in heavy file environments.': 'सुनेर खुशी लाग्यो प्रकाशजी! सही केबल टर्मिनेसन र प्याच प्यानल राउटिङले ठूला फाइल वातावरणमा ठूलो फरक पार्छ।',

    // --- About page ---
    'About Our Company': 'हाम्रो कम्पनीको बारेमा',
    'Who We Are': 'हामी को हौं',
    'Years in IT': 'आईटीमा वर्षौं अनुभव',
    'Reliance Infotech is a premier systems integrator and computer hardware supplier headquartered in Kathmandu, Nepal.': 'रिलायन्स इन्फोटेक काठमाडौं, नेपालमा मुख्यालय रहेको एक अग्रणी सिस्टम्स इन्टिग्रेटर र कम्प्युटर हार्डवेयर आपूर्तिकर्ता हो।',
    'We provide full-spectrum technology solutions — from enterprise structured cabling, server room deployment, and high-density Wi-Fi networks to corporate PC procurement, CCTV surveillance, and proactive AMC maintenance services.': 'हामी पूर्ण प्रविधि समाधान प्रदान गर्छौं — स्ट्रक्चर्ड केबलिङ, सर्भर रूम जडान, हाई-डेन्सिटी वाइफाइ नेटवर्कदेखि कर्पोरेट पीसी खरिद, सीसीटीभी निगरानी र नियमित एएमसी मर्मत सेवासम्म।',
    'Certified Cisco & Mikrotik Network Engineers': 'प्रमाणित सिस्को र मिक्रोटिक नेटवर्क इन्जिनियरहरू',
    'Authorized Dealer for Top Hardware Brands': 'शीर्ष हार्डवेयर ब्रान्डहरूको आधिकारिक डिलर',
    'Rapid On-Site AMC & Hardware Support': 'छिटो अन-साइट एएमसी र हार्डवेयर सपोर्ट',
    'Customized IT Infrastructure for Growing Enterprises': 'बढ्दो व्यवसायका लागि अनुकूलित आईटी पूर्वाधार',
    'View Our Services': 'हाम्रा सेवाहरू हेर्नुहोस्',
    'Our Foundation': 'हाम्रो आधार',
    'Our Mission': 'हाम्रो लक्ष्य',
    'To empower businesses, educational institutions, and organizations with resilient IT infrastructure and genuine hardware supplies that drive operational efficiency.': 'व्यवसाय, शैक्षिक संस्था र संगठनहरूलाई दिगो आईटी पूर्वाधार र मौलिक हार्डवेयर आपूर्तिद्वारा सशक्त बनाई कार्यदक्षता वृद्धि गर्नु।',
    'Our Vision': 'हाम्रो दृष्टिकोण',
    'To be Nepal\'s most reliable single-source technology partner, celebrated for engineering excellence, rapid service delivery, and lasting client relationships.': 'इन्जिनियरिङ उत्कृष्टता, छिटो सेवा प्रवाह र दीर्घकालीन ग्राहक सम्बन्धका लागि परिचित नेपालको सबैभन्दा विश्वसनीय प्रविधि साझेदार बन्नु।',
    'Our Values': 'हाम्रा मूल्यहरू',
    'Uncompromising hardware quality, technical transparency, swift emergency response, and long-term customer commitment.': 'उत्कृष्ट हार्डवेयर गुणस्तर, प्राविधिक पारदर्शिता, तुरुन्त आपतकालीन सेवा र दीर्घकालीन ग्राहक प्रतिबद्धता।',
    'Our Specialists': 'हाम्रा विशेषज्ञहरू',
    'Skilled network architects, hardware engineers, and IT support technicians with extensive field experience.': 'व्यापक अनुभव भएका दक्ष नेटवर्क आर्किटेक्ट, हार्डवेयर इन्जिनियर र आईटी सपोर्ट प्राविधिकहरू।',
    'Sushil Poudel': 'सुशील पौडेल',
    'Managing Director & Lead Architect': 'प्रबन्ध निर्देशक र प्रमुख आर्किटेक्ट',
    'Anil Sharma': 'अनिल शर्मा',
    'Head of Network Engineering': 'नेटवर्क इन्जिनियरिङ प्रमुख',
    'Prashant KC': 'प्रशान्त केसी',
    'Hardware & Supply Chain Lead': 'हार्डवेयर र आपूर्ति शृङ्खला प्रमुख',
    'Rina Shrestha': 'रीना श्रेष्ठ',
    'Client Relations & AMC Coordinator': 'ग्राहक सम्बन्ध र एएमसी संयोजक',

    // --- Services page ---
    'Our Core Offerings': 'हाम्रा मुख्य सेवाहरू',
    'From initial office networking and hardware procurement to 24/7 AMC support and maintenance.': 'प्रारम्भिक कार्यालय नेटवर्किङ र हार्डवेयर खरिददेखि २४/७ एएमसी सपोर्ट र मर्मतसम्म।',
    'Network Design & Structured Cabling': 'नेटवर्क डिजाइन र स्ट्रक्चर्ड केबलिङ',
    'Cat6/Cat6A cabling, patch panel terminations, Cisco & Mikrotik configurations, managed switches, and enterprise Wi-Fi 6 AP setups.': 'क्याट६/क्याट६ए केबलिङ, प्याच प्यानल टर्मिनेसन, सिस्को र मिक्रोटिक कन्फिगरेसन, म्यानेज्ड स्विच र वाइफाइ ६ एपी सेटअप।',
    'Computer Hardware & Peripherals': 'कम्प्युटर हार्डवेयर र उपकरणहरू',
    'Bulk procurement of business laptops, custom desktop rigs, rack servers, network printers, scanners, and high-capacity online UPS units.': 'बिजनेस ल्यापटप, कस्टम डेस्कटप, र्‍याक सर्भर, नेटवर्क प्रिन्टर, स्क्यानर र अनलाइन यूपीएस युनिटको थोक आपूर्ति।',
    'CCTV & Access Control Systems': 'सीसीटीभी र एक्सेस कन्ट्रोल प्रणाली',
    'Hikvision & Dahua IP surveillance systems, NVR storage arrays, biometric fingerprint attendance, and RFID electronic door locks.': 'हिकभिजन र दाहुआ आईपी निगरानी प्रणाली, एनभीआर स्टोरेज, बायोमेट्रिक हाजिरी र आरएफआईडी इलेक्ट्रोनिक ढोका लक।',
    'Annual Maintenance Contracts (AMC)': 'वार्षिक मर्मत सम्झौता (एएमसी)',
    'Dedicated on-site IT maintenance, hardware diagnostics, thermal paste re-application, OS patch management, and emergency technician dispatch.': 'समर्पित अन-साइट आईटी मर्मत, हार्डवेयर परीक्षण, थर्मल पेस्ट मर्मत, ओएस प्याच व्यवस्थापन र आपतकालीन प्राविधिक सेवा।',
    'Cybersecurity & Firewall Setup': 'साइबर सुरक्षा र फायरवाल सेटअप',
    'Hardware firewall deployment (Fortinet / Sophos / pfSense), content filtering, multi-WAN load balancing, and malware defense.': 'हार्डवेयर फायरवाल जडान (फोर्टिनेट/सोफोस/पीएफसेन्स), कन्टेन्ट फिल्टरिङ, मल्टि-व्यान लोड ब्यालेन्सिङ र मालवेयर सुरक्षा।',
    'Data Storage & Cloud Redundancy': 'डाटा स्टोरेज र क्लाउड ब्याकअप',
    'Synology NAS storage, RAID setup, automated local-to-cloud backup routines, and disaster recovery replication for corporate databases.': 'सिनोलोजी न्यास स्टोरेज, रेड सेटअप, स्वचालित लोकल-टु-क्लाउड ब्याकअप र कर्पोरेट डाटाबेस पुनःस्थापना।',
    'Our Workflow': 'हाम्रो कार्यप्रणाली',
    'Site Assessment': 'साइट मूल्याङ्कन',
    'Our engineers visit your location to inspect physical layouts, device loads, and network requirements.': 'हाम्रा इन्जिनियरहरू तपाईंको स्थानमा गई भौतिक संरचना, उपकरण लोड र नेटवर्क आवश्यकता जाँच गर्छन्।',
    'Solution Architecture': 'समाधान डिजाइन',
    'We provide a comprehensive hardware proposal, network topology diagram, and transparent quotation.': 'हामी विस्तृत हार्डवेयर प्रस्ताव, नेटवर्क टोपोलोजी रेखाचित्र र पारदर्शी कोटेशन प्रदान गर्छौं।',
    'Deployment & Testing': 'जडान र परीक्षण',
    'Professional cabling, hardware installation, configuration, testing, and stress-load verification.': 'व्यावसायिक केबलिङ, हार्डवेयर जडान, कन्फिगरेसन, परीक्षण र लोड प्रमाणीकरण।',
    'SLA Support & AMC': 'एसएलए सपोर्ट र एएमसी',
    'Continuous monitoring, periodic maintenance visits, and immediate helpdesk support for your staff.': 'निरन्तर निगरानी, आवधिक मर्मत भ्रमण र कर्मचारीका लागि तत्काल हेल्पडेस्क सपोर्ट।',
    'Common Questions': 'सामान्य प्रश्नहरू',
    'Inquire Now': 'अहिले सोधपुछ गर्नुहोस्',
    'What does an Annual Maintenance Contract (AMC) cover?': 'वार्षिक मर्मत सम्झौता (एएमसी) मा के-के समेटिन्छ?',
    'Our AMC covers scheduled preventive maintenance, hardware diagnostics, network speed checks, software OS patching, virus cleanup, and rapid emergency on-site technician response.': 'हाम्रो एएमसीमा नियमित मर्मत, हार्डवेयर जाँच, नेटवर्क गति परीक्षण, ओएस प्याचिङ, भाइरस सफाइ र छिटो अन-साइट प्राविधिक सेवा समेटिन्छ।',
    'Do you supply genuine computer hardware and parts with warranty?': 'के तपाईं वारेन्टीसहित मौलिक कम्प्युटर हार्डवेयर र पार्टपुर्जा आपूर्ति गर्नुहुन्छ?',
    'Yes. All laptops, desktops, servers, switches, and CCTV cameras are 100% genuine and sourced directly with official manufacturer warranties and authorized service support.': 'हो। सबै ल्यापटप, डेस्कटप, सर्भर, स्विच र सीसीटीभी क्यामेरा १००% मौलिक र आधिकारिक निर्माता वारेन्टीसहित उपलब्ध हुन्छन्।',
    'How fast can a technician arrive for emergency network outages?': 'आपतकालीन नेटवर्क अवरोध हुँदा प्राविधिक कति छिटो आइपुग्छन्?',
    'For AMC clients inside the Kathmandu Valley, our emergency response team provides remote diagnostics within 15 minutes and physical on-site presence within 2 to 4 hours.': 'काठमाडौं उपत्यकाभित्रका एएमसी ग्राहकहरूका लागि १५ मिनेटभित्र रिमोट जाँच र २ देखि ४ घण्टाभित्र अन-साइट सेवा उपलब्ध हुन्छ।',
    'Can you design and cable an entire new office from scratch?': 'के तपाईं नयाँ कार्यालयको पूर्ण नेटवर्क डिजाइन र केबलिङ सुरुदेखि गर्न सक्नुहुन्छ?',
    'Absolutely. We specialize in turn-key office setups: structured Cat6 cabling, server racks, managed Wi-Fi access points, router firewalls, CCTV, and biometric doors.': 'पक्कै पनि। हामी टर्न-की कार्यालय सेटअपमा विशेषज्ञ छौं: क्याट६ केबलिङ, सर्भर र्‍याक, वाइफाइ एपी, राउटर फायरवाल, सीसीटीभी र बायोमेट्रिक ढोका।',
    'Upgrade Your Office Technology Infrastructure': 'आफ्नो कार्यालयको प्रविधि पूर्वाधार स्तरोन्नति गर्नुहोस्',

    // --- Solutions page ---
    'Turnkey Enterprise Architectures': 'टर्न-की इन्टरप्राइज आर्किटेक्चर',
    'Engineered for Nepalese corporations, banks, healthcare centers, and institutions — complete hardware deployment, network security, and on-site support under one SLA.': 'नेपाली कर्पोरेसन, बैंक, स्वास्थ्य केन्द्र र संस्थाहरूका लागि निर्मित — एउटै एसएलएअन्तर्गत पूर्ण हार्डवेयर जडान, नेटवर्क सुरक्षा र अन-साइट सपोर्ट।',
    'Sector-Specific Packages': 'क्षेत्र-विशेष प्याकेजहरू',
    'We eliminate multi-vendor chaos by supplying hardware, deploying infrastructure, and maintaining 99.9% uptime.': 'हार्डवेयर आपूर्ति, पूर्वाधार जडान र ९९.९% अपटाइम व्यवस्थापन गरी हामी बहु-भेन्डर झन्झट अन्त्य गर्छौं।',
    'Commercial & Enterprises': 'व्यावसायिक र इन्टरप्राइज',
    'Corporate Headquarters IT & Server Infrastructure': 'कर्पोरेट मुख्यालय आईटी र सर्भर पूर्वाधार',
    'High-density networking, multi-rack server room setup, structured Cat6A cabling, and high-speed Wi-Fi 6 roaming designed for corporate offices with 30 to 500+ workstations in Nepal.': 'नेपालमा ३० देखि ५००+ वर्कस्टेशन भएका कर्पोरेट कार्यालयहरूका लागि हाई-डेन्सिटी नेटवर्किङ, सर्भर रूम, क्याट६ए केबलिङ र वाइफाइ ६ रोमिङ।',
    'Complete Server Rack Assembly (Dell/HP PowerEdge, Cable Organizers, PDU)': 'पूर्ण सर्भर र्‍याक एसेम्बली (डेल/एचपी पावरएज, केबल अर्गनाइजर, पीडीयू)',
    'High-Density Wi-Fi 6 Seamless Mesh across multi-floor offices': 'बहु-तले कार्यालयमा हाई-डेन्सिटी वाइफाइ ६ सिमलेस मेस',
    'Structured Fiber Optic Backbones & Gigabit Managed Switches (Cisco / Mikrotik)': 'स्ट्रक्चर्ड फाइबर अप्टिक ब्याकबोन र गिगाबिट म्यानेज्ड स्विच (सिस्को/मिक्रोटिक)',
    'Centralized Synology NAS file backup with automated cloud sync': 'स्वचालित क्लाउड सिंकसहित केन्द्रीकृत सिनोलोजी न्यास फाइल ब्याकअप',
    'Consult Corporate IT Setup': 'कर्पोरेट आईटी परामर्श लिनुहोस्',
    'Solution Specs': 'समाधान विशेषताहरू',
    'Core Network Speed': 'कोर नेटवर्क गति',
    'Target Uptime SLA': 'लक्षित अपटाइम एसएलए',
    'Kathmandu Support SLA': 'काठमाडौं सपोर्ट एसएलए',
    'Hardware + AMC': 'हार्डवेयर + एएमसी',
    'Includes quarterly on-site hardware maintenance and thermal diagnostics.': 'त्रैमासिक अन-साइट हार्डवेयर मर्मत र थर्मल जाँच समावेश।',
    'Banking & Financial': 'बैंकिङ र वित्तीय',
    'FinTech & Banking Secure Infrastructure': 'फिनटेक र बैंकिङ सुरक्षित पूर्वाधार',
    'Zero-downtime, NRB compliance-ready IT setup featuring dual-redundant WAN load balancers, enterprise hardware firewalls, encrypted VPN tunnels, and biometric-secured server rooms.': 'शून्य डाउनटाइम, राष्ट्र बैंक मापदण्डअनुसार डुअल-व्यान लोड ब्यालेन्सर, हार्डवेयर फायरवाल, इन्क्रिप्टेड भीपीएन र बायोमेट्रिक सर्भर रूम।',
    'Dual-WAN Automatic Failover with BGP/Mikrotik routing': 'बीजीपी/मिक्रोटिक राउटिङसहित डुअल-व्यान अटोमेटिक फेलओभर',
    'Fortinet / Sophos Next-Gen Hardware Firewalls with IPS & Antivirus filtering': 'आईपीएस र एन्टिभाइरस फिल्टरिङसहित फोर्टिनेट/सोफोस फायरवाल',
    'Biometric fingerprint & RFID access control logs for server vault entry': 'सर्भर भल्ट प्रवेशका लागि बायोमेट्रिक फिंगरप्रिन्ट र आरएफआईडी एक्सेस कन्ट्रोल',
    'High-resolution IP CCTV cameras with 90-day redundant NVR storage': '९० दिनको एनभीआर स्टोरेजसहित हाई-रिजोलुसन आईपी सीसीटीभी क्यामेरा',
    'Request Banking IT Architecture': 'बैंकिङ आईटी आर्किटेक्चर अनुरोध गर्नुहोस्',
    'Security Architecture': 'सुरक्षा संरचना',
    'Isolated VLANs': 'आइसोलेटेड भील्यान',
    'Power & Network': 'पावर र नेटवर्क',
    'CCTV Footage Storage': 'सीसीटीभी फुटेज स्टोरेज',
    'Critical Hardware': 'महत्त्वपूर्ण हार्डवेयर',
    'Compliant with Nepal Rastra Bank IT Security Guidelines.': 'नेपाल राष्ट्र बैंकको आईटी सुरक्षा निर्देशिका अनुरूप।',
    'Education & Training': 'शिक्षा र तालिम',
    'University & College Computer Lab Deployments': 'विश्वविद्यालय र कलेज कम्प्युटर ल्याब जडान',
    'Turnkey rollout of 30 to 200+ PC computer labs, classroom smart projectors, campus-wide bandwidth management, content filtering, and cost-effective bulk hardware procurement.': '३० देखि २००+ पीसी ल्याब, स्मार्ट प्रोजेक्टर, क्याम्पस ब्यान्डविथ व्यवस्थापन, कन्टेन्ट फिल्टरिङ र किफायती थोक हार्डवेयर आपूर्ति।',
    'Bulk Business Desktops & Laptops with genuine manufacturer warranties': 'मौलिक निर्माता वारेन्टीसहित थोक बिजनेस डेस्कटप र ल्यापटप',
    'Centralized OS deployment and Deep Freeze workstation restoration': 'केन्द्रीकृत ओएस जडान र डीप फ्रिज वर्कस्टेशन रिस्टोरेसन',
    'Campus Bandwidth Shaper (prevents YouTube/torrent congestion during lectures)': 'क्याम्पस ब्यान्डविथ सेपर (कक्षाको समयमा नेटवर्क जाम रोक्ने)',
    'Interactive digital display boards and Epson/ViewSonic ceiling projectors': 'इन्टर्‍याक्टिभ डिजिटल डिस्प्ले बोर्ड र इप्सन/भ्युसोनिक प्रोजेक्टर',
    'Plan Computer Lab Deployment': 'कम्प्युटर ल्याब योजना बनाउनुहोस्',
    'Academic Setup': 'शैक्षिक सेटअप',
    'Lab Capacity': 'ल्याब क्षमता',
    'OS Image Protection': 'ओएस इमेज सुरक्षा',
    'Traffic Shaping': 'ट्राफिक सेपिङ',
    'Lab AMC Support': 'ल्याब एएमसी सपोर्ट',
    'Trusted by CTEVT affiliated institutes and private colleges in Nepal.': 'सीटीईभीटी सम्बद्ध संस्था र निजी कलेजहरूद्वारा विश्वसनीय।',
    'Healthcare & Hospitals': 'स्वास्थ्य सेवा र अस्पताल',
    'Hospital CCTV Surveillance & PACS Data Systems': 'अस्पताल सीसीटीभी निगरानी र पीएसीएस डाटा प्रणाली',
    'Robust surveillance covering ICUs, wards, and pharmacies, paired with high-capacity NAS storage for medical X-Ray/CT scan imaging and 100% online UPS backup protection.': 'आईसीयू, वार्ड र फार्मेसीको निगरानी, एक्स-रे/सीटी स्क्यान इमेजिङका लागि उच्च क्षमताको न्यास स्टोरेज र १००% अनलाइन यूपीएस ब्याकअप।',
    'IP CCTV Cameras with night vision across all patient corridors and emergency bays': 'बिरामी करिडोर र आकस्मिक कक्षमा नाइट-भिजन आईपी सीसीटीभी क्यामेरा',
    'Medical PACS server network integration for instant doctor desktop imaging access': 'चिकित्सकको डेस्कटपमा तत्काल इमेजिङ हेर्न मेडिकल पीएसीएस सर्भर एकीकरण',
    'Biometric attendance terminals configured for 3-shift hospital duty cycles': '३-सिफ्ट अस्पताल ड्युटीका लागि बायोमेट्रिक हाजिरी टर्मिनल',
    'Pure sine wave online UPS backup ensuring zero equipment reboot during load shedding': 'लोडसेडिङमा उपकरण बन्द हुन नदिन प्योर साइन वेभ अनलाइन यूपीएस',
    'Explore Healthcare IT Solutions': 'स्वास्थ्य आईटी समाधान हेर्नुहोस्',
    'Clinical Grade': 'क्लिनिकल ग्रेड',
    'Online UPS Inversion': 'अनलाइन यूपीएस इन्भर्जन',
    'Medical Scan Safety': 'मेडिकल स्क्यान सुरक्षा',
    'Biometric Timesheets': 'बायोमेट्रिक टाइमशीट',
    'Outdoor CCTV Units': 'बाहिरी सीसीटीभी युनिट',
    'Continuous 24/7 protection against Kathmandu power fluctuations.': 'काठमाडौंको विद्युत उतारचढावविरुद्ध २४/७ निरन्तर सुरक्षा।',
    'Retail & Multi-Branch': 'खुद्रा र बहु-शाखा',
    'Retail POS, Warehouse Surveillance & Site VPN': 'खुद्रा पीओएस, गोदाम निगरानी र साइट भीपीएन',
    'Complete Point-of-Sale (POS) hardware bundling, thermal receipt printers, barcode inventory scanners, and inter-branch VPN linking remote warehouses directly to head office servers.': 'पूर्ण पीओएस हार्डवेयर, थर्मल प्रिन्टर, बारकोड स्क्यानर र शाखा तथा गोदामलाई मुख्य कार्यालयसँग जोड्ने भीपीएन।',
    'Heavy-Duty Touchscreen POS Terminals, thermal printers & cash drawers': 'हेभी-ड्युटी टचस्क्रिन पीओएस टर्मिनल, थर्मल प्रिन्टर र क्यास ड्रयर',
    'Wireless 2D Barcode Scanners and label printers for warehouse intake': 'गोदामका लागि वायरलेस टु-डी बारकोड स्क्यानर र लेबल प्रिन्टर',
    'Site-to-Site WireGuard / IPsec VPN linking branches to central ERP database': 'शाखाहरूलाई केन्द्रीय ईआरपीसँग जोड्ने साइट-टु-साइट भीपीएन',
    'Mobile app remote CCTV viewing for business owners traveling abroad': 'व्यावसायिक यात्रामा मोबाइल एपबाट रिमोट सीसीटीभी हेर्ने सुविधा',
    'Get Retail & POS Quotation': 'खुद्रा र पीओएस कोटेशन लिनुहोस्',
    'Multi-Site Ready': 'मल्टि-साइट तयार',
    'Inventory Sync': 'इन्भेन्ट्री सिंक',
    'Cloud CCTV Access': 'क्लाउड सीसीटीभी एक्सेस',
    'Receipt & POS Units': 'रसिद र पीओएस युनिट',
    'Standby Spares': 'स्ट्यान्डबाइ स्पेयर',
    'Deployed in trading marts, retail chains, and distributors across Nepal.': 'नेपालभरका ट्रेडिङ मार्ट, रिटेल चेन र वितरकहरूमा जडित।',
    'Need a Custom Solution Architecture for Your Business?': 'के तपाईंको व्यवसायका लागि विशेष समाधान आर्किटेक्चर चाहिन्छ?',
    'Our certified senior network engineers will visit your site, inspect cable routing & electrical requirements, and draft a blueprint with a clear quotation.': 'हाम्रा प्रमाणित वरिष्ठ नेटवर्क इन्जिनियरहरू तपाईंको साइटमा गई केबल राउटिङ र विद्युतीय आवश्यकता जाँच गरी स्पष्ट कोटेशनसहित योजना बनाउनेछन्।',
    'Book Free Site Inspection': 'निःशुल्क साइट निरीक्षण बुक गर्नुहोस्',
    'Enterprise Value': 'इन्टरप्राइज मूल्य',
    'We combine direct brand hardware distribution with senior engineering craftsmanship.': 'हामी प्रत्यक्ष ब्रान्ड हार्डवेयर वितरणलाई वरिष्ठ इन्जिनियरिङ दक्षतासँग जोड्छौं।',
    'Certified Engineers': 'प्रमाणित इन्जिनियरहरू',
    'Our network team holds Cisco CCNA, CCNP, and Mikrotik MTCNA certifications with 10+ years on-site experience.': 'हाम्रो नेटवर्क टोलीसँग १०+ वर्षको अनुभवसहित सिस्को सीसीएनए, सीसीएनपी र मिक्रोटिक एमटीसीएनए प्रमाणपत्र छ।',
    '100% Genuine Hardware': '१००% मौलिक हार्डवेयर',
    'Authorized reseller for Dell, HP, Cisco, Hikvision, Mikrotik, and APC with direct manufacturer warranties.': 'प्रत्यक्ष निर्माता वारेन्टीसहित डेल, एचपी, सिस्को, हिकभिजन, मिक्रोटिक र एपीसीको आधिकारिक विक्रेता।',
    '2-Hour Rapid Response': '२ घण्टे छिटो सेवा',
    'Emergency technician dispatch across Kathmandu, Lalitpur, and Bhaktapur for AMC contracted clients.': 'एएमसी ग्राहकहरूका लागि काठमाडौं, ललितपुर र भक्तपुरभर आपतकालीन प्राविधिक सेवा।',
    'Turnkey Accountability': 'पूर्ण जिम्मेवारी',
    'From initial blueprinting to structured cabling, hardware delivery, software configuration, and AMC under one vendor.': 'प्रारम्भिक योजनादेखि केबलिङ, हार्डवेयर डेलिभरी, कन्फिगरेसन र एएमसी एउटै प्रदायकमार्फत।',

    // --- Contact page ---
    'Visit Our Office': 'हाम्रो कार्यालय आउनुहोस्',
    'Call Us': 'हामीलाई फोन गर्नुहोस्',
    'Email Us': 'इमेल गर्नुहोस्',
    'Direct Inquiry': 'प्रत्यक्ष सोधपुछ',
    'Fill out the form below and our technical team will reach out with a customized hardware or service estimate.': 'तलको फारम भर्नुहोस् र हाम्रो प्राविधिक टोलीले तपाईंलाई हार्डवेयर वा सेवाको अनुमानित मूल्य पठाउनेछ।',
    'Full Name': 'पूरा नाम',
    'Your Name': 'तपाईंको नाम',
    'Email Address': 'इमेल ठेगाना',
    'Phone Number': 'फोन नम्बर',
    'Service or Product Needed': 'आवश्यक सेवा वा उत्पादन',
    'Select an option': 'विकल्प छान्नुहोस्',
    'Hardware & Laptop Bulk Procurement': 'हार्डवेयर र ल्यापटप थोक खरिद',
    'Interactive Smartboard Classroom Package': 'इन्टर्‍याक्टिभ स्मार्टबोर्ड कक्षाकोठा प्याकेज',
    'Package-Wise Estimation': 'प्याकेज अनुसार अनुमानित कोटेशन',
    'No confusing guesswork. Select a ready-made package or tick your required items below to receive an official VAT quotation within 4 business hours.': 'कुनै अन्योल छैन। तयार प्याकेज छान्नुहोस् वा तल आवश्यक सामानमा टिक लगाउनुहोस् — ४ कार्यघण्टाभित्र आधिकारिक भ्याट कोटेशन पाउनुहुनेछ।',
    'Schools & Training': 'विद्यालय र तालिम',
    'Smartboard Classroom': 'स्मार्टबोर्ड कक्षाकोठा',
    '4K Interactive Smartboard (65"/75"/86")': '४के इन्टर्‍याक्टिभ स्मार्टबोर्ड (६५"/७५"/८६")',
    'Wall Mount or Mobile Stand': 'भित्ते जडान वा मोबाइल स्ट्यान्ड',
    'On-Site Setup & Teacher Training': 'अन-साइट जडान र शिक्षक तालिम',
    'Official OEM Warranty': 'आधिकारिक ओईएम वारेन्टी',
    'Official VAT Quote in 4 hrs': '४ घण्टामा आधिकारिक भ्याट कोटेशन',
    'Request This Package': 'यो प्याकेज कोटेशन माग्नुहोस्',
    'Govt. & Offices': 'सरकारी र कार्यालय',
    'Office IT Starter': 'अफिस आईटी स्टार्टर',
    'Business Laptops / Desktop PCs': 'बिजनेस ल्यापटप / डेस्कटप पीसी',
    'Multifunction Laser Printer': 'मल्टिफंक्शन लेजर प्रिन्टर',
    'Wi-Fi 6 Router & Online UPS': 'वाइफाइ ६ राउटर र अनलाइन यूपीएस',
    'Genuine Warranty & Setup': 'मौलिक वारेन्टी र जडान',
    'Banks & Hospitals': 'बैंक र अस्पताल',
    'CCTV & Biometrics': 'सीसीटीभी र बायोमेट्रिक',
    '4 / 8 / 16 Ch IP CCTV Cameras': '४ / ८ / १६ च्यानल आईपी सीसीटीभी',
    'NVR Storage & Mobile Viewing': 'एनभीआर स्टोरेज र मोबाइल हेर्ने सुविधा',
    'Biometric Attendance & Lock': 'बायोमेट्रिक हाजिरी र डोर लक',
    'Full Cabling & Installation': 'पूर्ण केबलिङ र जडान',
    'Enterprise & Tender': 'इन्टरप्राइज र बोलपत्र',
    'Server & Networking': 'सर्भर र नेटवर्किङ',
    '19" Server Rack & Patch Panel': '१९" सर्भर र्‍याक र प्याच प्यानल',
    'Cat6/Cat6A Structured Cabling': 'क्याट६/क्याट६ए स्ट्रक्चर्ड केबलिङ',
    'Managed Switches & Firewall': 'म्यानेज्ड स्विच र फायरवाल',
    'NAS Storage & Cloud Backup': 'न्यास स्टोरेज र क्लाउड ब्याकअप',
    'Ongoing Support': 'निरन्तर सपोर्ट',
    'Scheduled Health Checkups': 'नियमित प्रणाली जाँच',
    'OS Patching & Virus Cleanup': 'ओएस प्याचिङ र भाइरस सफाइ',
    '2–4 Hr Valley On-Site Support': 'उपत्यकामा २–४ घण्टे अन-साइट सपोर्ट',
    'Hardware Diagnostics & Repair': 'हार्डवेयर जाँच र मर्मत',
    'Custom Checklist Estimator': 'कस्टम आवश्यकता सूची',
    'Build Your Exact Requirement List': 'आफ्नो आवश्यकता सूची बनाउनुहोस्',
    'Organization Type': 'संस्थाको प्रकार',
    'Government / Municipality': 'सरकारी निकाय / स्थानीय तह',
    'School / College / Training Center': 'विद्यालय / कलेज / तालिम केन्द्र',
    'Private Company / Corporate': 'निजी कम्पनी / कर्पोरेट',
    'Bank / Hospital / NGO': 'बैंक / अस्पताल / एनजीओ',
    'Interactive Smartboard': 'इन्टर्‍याक्टिभ स्मार्टबोर्ड',
    'Computers / Laptops': 'कम्प्युटर / ल्यापटप',
    'Printer / Copier': 'प्रिन्टर / फोटोकपी',
    'IP CCTV Cameras': 'आईपी सीसीटीभी क्यामेरा',
    'Biometric Attendance': 'बायोमेट्रिक हाजिरी',
    'Server / NAS Storage': 'सर्भर / न्यास स्टोरेज',
    'Network / Wi-Fi 6': 'नेटवर्क / वाइफाइ ६',
    'Online UPS Backup': 'अनलाइन यूपीएस ब्याकअप',
    'Select items above to build your quotation list.': 'कोटेशन सूची बनाउन माथिबाट सामान छान्नुहोस्।',
    'Add to Quote Form': 'कोटेशन फारममा थप्नुहोस्',
    'Office Network & Structured Cabling': 'कार्यालय नेटवर्क र स्ट्रक्चर्ड केबलिङ',
    'CCTV & Biometric Security Setup': 'सीसीटीभी र बायोमेट्रिक सुरक्षा सेटअप',
    'Annual Maintenance Contract (AMC)': 'वार्षिक मर्मत सम्झौता (एएमसी)',
    'Server, Storage & Backup Solutions': 'सर्भर, स्टोरेज र ब्याकअप समाधान',
    'General Tech Support': 'सामान्य प्राविधिक सहयोग',
    'Project Details / Requirements': 'परियोजना विवरण / आवश्यकताहरू',
    'Submit Inquiry': 'सोधपुछ पठाउनुहोस्',
    'Send Message': 'सन्देश पठाउनुहोस्',
    'Post Inquiry': 'सोधपुछ पोस्ट गर्नुहोस्',
    'Why Choose Reliance Infotech': 'किन रिलायन्स इन्फोटेक रोज्ने',
    'Free site assessment across Valley': 'उपत्यकाभर निःशुल्क साइट मूल्याङ्कन',
    '100% genuine products with warranty': 'वारेन्टीसहित १००% मौलिक उत्पादन',
    'Fast turn-around on AMC support': 'एएमसी सपोर्टमा छिटो सेवा',
    'Certified networking specialists': 'प्रमाणित नेटवर्किङ विशेषज्ञहरू',
    'Transparent, competitive pricing': 'पारदर्शी र प्रतिस्पर्धी मूल्य',
    'Business Hours': 'कार्यालय समय',
    'Sunday – Friday': 'आइतबार – शुक्रबार',
    '9:30 AM – 6:00 PM': 'बिहान ९:३० – बेलुका ६:००',
    'Saturday': 'शनिबार',
    'Closed (Emergency on-call)': 'बन्द (आपतकालीन अन-कल)',
    'AMC Support Desk': 'एएमसी सपोर्ट डेस्क',
    '24/7 Helpline': '२४/७ हेल्पलाइन',
    'Office Location': 'कार्यालय स्थान',
    'Connect With Us': 'हामीसँग जोडिनुहोस्',

    // --- Sidebar (post / single-post) ---
    'Search': 'खोज्नुहोस्',
    'Categories': 'वर्गहरू',
    'Hardware & Supplies': 'हार्डवेयर र आपूर्ति',
    'IT Maintenance & AMC': 'आईटी मर्मत र एएमसी',
    'Data Backup & Storage': 'डाटा ब्याकअप र स्टोरेज',
    'Cybersecurity & Firewall': 'साइबर सुरक्षा र फायरवाल',
    'Recent Articles': 'पछिल्ला लेखहरू',
    'Popular Tags': 'लोकप्रिय ट्यागहरू',
    'Tags:': 'ट्यागहरू:',
    'Share:': 'सेयर:',
    'Community Discussion': 'समुदाय छलफल',
    'Leave an Inquiry or Comment': 'सोधपुछ वा टिप्पणी लेख्नुहोस्',
    'Reply': 'जवाफ दिनुहोस्',
    'Topic / Requirement': 'विषय / आवश्यकता',
    'Your Message / Question': 'तपाईंको सन्देश / प्रश्न',
    '5 min read': '५ मिनेट पठन',
    'Network Engineering Team': 'नेटवर्क इन्जिनियरिङ टोली',

    // --- Elements page ---
    'Design System': 'डिजाइन सिस्टम',
    'Buttons': 'बटनहरू',
    'Service Cards': 'सेवा कार्डहरू',
    'Accordion / FAQ': 'अकर्डियन / प्रश्नोत्तर',
    'Testimonial Cards': 'प्रशंसापत्र कार्डहरू',
    'Counter Stats': 'काउन्टर तथ्याङ्क',
    'Contact / Quote Form': 'सम्पर्क / कोटेशन फारम',
    'Newsletter Banner': 'न्युजलेटर ब्यानर',
    'Process Steps': 'प्रक्रिया चरणहरू',
    'Primary Button': 'प्राथमिक बटन',
    'Ghost Button': 'गोस्ट बटन',
    'Dark Button': 'डार्क बटन',
    'Outline Gold': 'आउटलाइन गोल्ड',
    'CTA Button': 'सीटीए बटन',
    'Service': 'सेवा',
    'Message': 'सन्देश',
    'Network Setup': 'नेटवर्क सेटअप',
    'AMC & IT Maintenance': 'एएमसी र आईटी मर्मत',
    'Solution Design': 'समाधान डिजाइन',
    'Deployment': 'जडान',
    'AMC Support': 'एएमसी सपोर्ट',

    // --- New Rotating Hero Slides ---
    'Enterprise Infrastructure & Support': 'इन्टरप्राइज पूर्वाधार र सपोर्ट',
    'From structured LAN and Wi-Fi 6 cabling to IP surveillance, biometric systems, servers, and rapid on-site Annual Maintenance Contracts (AMC) — we keep your office running smoothly with zero downtime.': 'स्ट्रक्चर्ड LAN र वाइफाइ ६ केबलिङदेखि IP निगरानी, बायोमेट्रिक प्रणाली, सर्भर र छिटो अन-साइट वार्षिक मर्मत सम्झौता (AMC) सम्म — हामी तपाईंको कार्यालयलाई निरन्तर सुचारु राख्छौं।',
    'New · Digital & Software Solutions': 'नयाँ · डिजिटल र सफ्टवेयर समाधान',
    'We now also design, develop, and host full-stack business websites, custom admin portals, official business emails, and Android/iOS mobile apps — built end-to-end by our team for schools, offices, and growing companies.': 'अब हामी विद्यालय, कार्यालय र बढ्दो व्यवसायहरूका लागि फुल-स्ट्याक वेबसाइट, कस्टम एडमिन पोर्टल, आधिकारिक बिजनेस इमेल र Android/iOS मोबाइल एपहरू पनि डिजाइन, विकास र होस्ट गर्छौं।',

    // --- Updated Services & Quote Cards ---
    'Full-stack responsive websites, cloud hosting, business email, custom admin portals, and Android/iOS mobile apps.': 'फुल-स्ट्याक रेस्पोन्सिभ वेबसाइट, क्लाउड होस्टिङ, बिजनेस इमेल, कस्टम एडमिन पोर्टल र Android/iOS मोबाइल एपहरू।',
    'Web, Cloud Hosting & Mobile Apps': 'वेब, क्लाउड होस्टिङ र मोबाइल एप',
    'Full-stack responsive websites, custom admin panels & CMS, cloud hosting, official business email setup, and Android/iOS mobile applications for schools and enterprises.': 'विद्यालय र संस्थाहरूका लागि फुल-स्ट्याक रेस्पोन्सिभ वेबसाइट, कस्टम एडमिन प्यानल र CMS, क्लाउड होस्टिङ, आधिकारिक बिजनेस इमेल सेटअप र Android/iOS मोबाइल एपहरू।',
    'Web & Software': 'वेब र सफ्टवेयर',
    'Web, Hosting & Mobile Apps': 'वेब, होस्टिङ र मोबाइल एप',
    'Full-Stack Business Websites': 'फुल-स्ट्याक बिजनेस वेबसाइट',
    'Custom Admin Panel & CMS': 'कस्टम एडमिन प्यानल र CMS',
    'Cloud Hosting & Business Email': 'क्लाउड होस्टिङ र बिजनेस इमेल',
    'Android / iOS Mobile Apps': 'Android / iOS मोबाइल एपहरू',
    'Free Discovery Call & Quote': 'निःशुल्क परामर्श र कोटेशन',
    'Website & Hosting': 'वेबसाइट र होस्टिङ',
    'Mobile App (iOS/Android)': 'मोबाइल एप (iOS/Android)',
    'Web Development, Hosting & Mobile Apps': 'वेब विकास, होस्टिङ र मोबाइल एप',

    // --- Contact Map Action Buttons ---
    'Share': 'शेयर गर्नुहोस्',
    'Copy Link': 'लिंक कपी',
    'Directions': 'दिशा निर्देशन',

    // --- Support / AMC Ticket & BOQ ---
    'Existing Clients · AMC & Warranty': 'पुराना ग्राहक · AMC र वारेन्टी',
    'Experiencing an issue with your PC, printer, CCTV, Smartboard, or office network? Log a priority ticket directly to our engineering team.': 'तपाईंको कम्प्युटर, प्रिन्टर, सीसीटीभी, स्मार्टबोर्ड वा नेटवर्कमा समस्या छ? हाम्रो इन्जिनियरिङ टिमलाई सिधै प्राथमिकता टिकट पठाउनुहोस्।',
    '2–4 Hr Dispatch': '२–४ घण्टाभित्र सेवा',
    'Valley On-Site Support': 'उपत्यकाभित्र अन-साइट सपोर्ट',
    'Name / Organization': 'नाम / संस्था',
    'Device / Issue Category': 'उपकरण / समस्याको प्रकार',
    'Select affected system': 'समस्या भएको प्रणाली छान्नुहोस्',
    'Computer / Laptop Repair': 'कम्प्युटर / ल्यापटप मर्मत',
    'Printer / Copier / Scanner': 'प्रिन्टर / फोटोकपी / स्क्यानर',
    'CCTV / Biometric / Access Control': 'सीसीटीभी / बायोमेट्रिक / एक्सेस कन्ट्रोल',
    'Interactive Smartboard (IFP)': 'इन्टर्‍याक्टिभ स्मार्टबोर्ड (IFP)',
    'Network / Wi-Fi / Server': 'नेटवर्क / वाइफाइ / सर्भर',
    'Website / Hosting / Email': 'वेबसाइट / होस्टिङ / इमेल',
    'Priority / Urgency': 'प्राथमिकता / जरुरी स्तर',
    'Normal (24–48 hrs)': 'सामान्य (२४–४८ घण्टा)',
    'High (Same Day)': 'उच्च (आजै)',
    'Critical (System Down)': 'अति जरुरी (सिस्टम बन्द)',
    'Office Location / Serial No.': 'कार्यालय ठेगाना / सिरियल नं.',
    'Describe the Problem': 'समस्याको विवरण लेख्नुहोस्',
    'Submit Support Ticket': 'सपोर्ट टिकट पठाउनुहोस्',
    'Submit Ticket →': 'टिकट पठाउनुहोस् →',
    'BOQ / Tender Document Link': 'BOQ / टेन्डर कागजात लिंक'
  };

  // Placeholder translations (exact match)
  var PLACEHOLDER_DICT = {
    'Enter your email address': 'आफ्नो इमेल ठेगाना लेख्नुहोस्',
    'Your name': 'तपाईंको नाम',
    'Your full name': 'तपाईंको पूरा नाम',
    'Full name': 'पूरा नाम',
    'Your work email': 'तपाईंको कार्य इमेल',
    'Work email': 'कार्य इमेल',
    'Your email': 'तपाईंको इमेल',
    'Mobile / Landline number': 'मोबाइल / ल्यान्डलाइन नम्बर',
    'Mobile or landline': 'मोबाइल वा ल्यान्डलाइन',
    'Your phone': 'तपाईंको फोन नम्बर',
    'Specify quantity of laptops/desktops, office size, or network requirements...': 'ल्यापटप/डेस्कटप संख्या, कार्यालयको आकार वा नेटवर्क आवश्यकता खुलाउनुहोस्...',
    'Describe your IT requirements...': 'आफ्नो आईटी आवश्यकताहरू वर्णन गर्नुहोस्...',
    'Ask our engineers about networking or hardware procurement...': 'नेटवर्किङ वा हार्डवेयर खरिदबारे हाम्रा इन्जिनियरलाई सोध्नुहोस्...',
    'e.g. Server Cabling Inquiry': 'जस्तै: सर्भर केबलिङ सोधपुछ',
    'Search tech guides...': 'प्रविधि गाइड खोज्नुहोस्...'
  };

  // Storage for lossless restoration of original English content
  var origTextMap = new WeakMap();
  var origHtmlMap = new WeakMap();
  var origPlaceholderMap = new WeakMap();
  var origTitle = null;
  var origMetaDesc = null;

  function norm(str) {
    return (str || '').replace(/\s+/g, ' ').trim();
  }

  function getSavedLang() {
    try {
      var lang = localStorage.getItem(STORAGE_KEY);
      return lang === 'ne' ? 'ne' : 'en';
    } catch (e) {
      return DEFAULT_LANG;
    }
  }

  function saveLang(lang) {
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch (e) {}
  }

  function shouldSkipNode(node) {
    var parent = node.parentElement;
    if (!parent) return true;
    var tag = parent.tagName;
    if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT' || tag === 'SVG' || tag === 'PATH') return true;
    if (parent.closest('.ve-lang-toggle')) return true;
    if (parent.closest('[data-i18n-html]')) return true;
    return false;
  }

  function updateToggleUI(lang) {
    document.querySelectorAll('.ve-lang-toggle').forEach(function (btn) {
      btn.setAttribute('data-lang', lang);
      btn.setAttribute('aria-label', lang === 'ne' ? 'Switch language to English' : 'भाषा नेपालीमा बदल्नुहोस्');
      btn.querySelectorAll('[data-lang-opt]').forEach(function (opt) {
        var optLang = opt.getAttribute('data-lang-opt');
        if (optLang === lang) {
          opt.classList.add('active');
        } else {
          opt.classList.remove('active');
        }
      });
    });
  }

  function applyLanguage(lang) {
    if (lang !== 'en' && lang !== 'ne') lang = 'en';

    // Update <html lang="...">
    document.documentElement.setAttribute('lang', lang);
    document.documentElement.classList.toggle('lang-ne', lang === 'ne');

    // 1. Document title
    if (origTitle === null) origTitle = document.title;
    document.title = (lang === 'ne' && TITLE_DICT[origTitle]) ? TITLE_DICT[origTitle] : origTitle;

    // 2. Meta description
    var metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      if (origMetaDesc === null) origMetaDesc = metaDesc.getAttribute('content') || '';
      var translatedMeta = (lang === 'ne' && META_DESC_DICT[origMetaDesc]) ? META_DESC_DICT[origMetaDesc] : origMetaDesc;
      metaDesc.setAttribute('content', translatedMeta);
    }

    // 3. Compound HTML blocks ([data-i18n-html])
    document.querySelectorAll('[data-i18n-html]').forEach(function (el) {
      if (!origHtmlMap.has(el)) {
        origHtmlMap.set(el, el.innerHTML);
      }
      var key = el.getAttribute('data-i18n-html');
      if (lang === 'ne' && HTML_DICT[key]) {
        el.innerHTML = HTML_DICT[key];
      } else {
        el.innerHTML = origHtmlMap.get(el);
      }
    });

    // 4. Plain text nodes via TreeWalker
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false);
    var node;
    while ((node = walker.nextNode())) {
      if (shouldSkipNode(node)) continue;
      var raw = node.nodeValue;
      var trimmed = norm(raw);
      if (!trimmed) continue;

      if (!origTextMap.has(node)) {
        origTextMap.set(node, raw);
      }
      var originalRaw = origTextMap.get(node);
      var originalNorm = norm(originalRaw);

      if (lang === 'ne' && TEXT_DICT[originalNorm]) {
        var leading = (originalRaw.match(/^\s*/) || [''])[0];
        var trailing = (originalRaw.match(/\s*$/) || [''])[0];
        node.nodeValue = leading + TEXT_DICT[originalNorm] + trailing;
      } else if (lang === 'en') {
        node.nodeValue = originalRaw;
      }
    }

    // 5. Input / textarea placeholders
    document.querySelectorAll('input[placeholder], textarea[placeholder]').forEach(function (el) {
      if (!origPlaceholderMap.has(el)) {
        origPlaceholderMap.set(el, el.getAttribute('placeholder'));
      }
      var origPh = origPlaceholderMap.get(el);
      if (lang === 'ne' && PLACEHOLDER_DICT[origPh]) {
        el.setAttribute('placeholder', PLACEHOLDER_DICT[origPh]);
      } else {
        el.setAttribute('placeholder', origPh);
      }
    });

    // 6. Update toggle buttons
    updateToggleUI(lang);

    // 7. Notify listeners (e.g. cms-bridge.js)
    window.dispatchEvent(new CustomEvent('reliance:langchange', { detail: { lang: lang } }));
  }

  function setLanguage(lang) {
    var target = lang === 'ne' ? 'ne' : 'en';
    saveLang(target);
    applyLanguage(target);
  }

  function toggleLanguage() {
    var next = getSavedLang() === 'ne' ? 'en' : 'ne';
    setLanguage(next);
  }

  // Expose public API
  window.RelianceI18n = {
    getLang: getSavedLang,
    setLang: setLanguage,
    toggle: toggleLanguage,
    apply: function () { applyLanguage(getSavedLang()); }
  };

  function bindToggles() {
    document.querySelectorAll('.ve-lang-toggle').forEach(function (btn) {
      if (btn.dataset.i18nBound) return;
      btn.dataset.i18nBound = '1';
      btn.addEventListener('click', function (e) {
        var opt = e.target.closest('[data-lang-opt]');
        if (opt) {
          setLanguage(opt.getAttribute('data-lang-opt'));
        } else {
          toggleLanguage();
        }
      });
    });
  }

  // Initialize as soon as DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      bindToggles();
      applyLanguage(getSavedLang());
    });
  } else {
    bindToggles();
    applyLanguage(getSavedLang());
  }

  // Re-apply after window load (catches Owl Carousel cloned nodes)
  window.addEventListener('load', function () {
    if (getSavedLang() === 'ne') {
      applyLanguage('ne');
    }
  });
})();
