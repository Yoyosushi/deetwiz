/* =========================================================================
   DeetWiz — Frisco ISD reference data
   Source: FISD High School Academic Guide & Course Catalog 2026-2027,
   FISD 2026-27 calendar, College Board 2027 AP schedule.
   ========================================================================= */
window.FISD = (() => {
  const TIERS = {
    1: { short: 'I', name: 'Tier I', desc: 'On-level and all other courses', max: 5.0 },
    2: { short: 'II', name: 'Tier II', desc: 'Advanced, Dual Credit*, PLTW (DE/AE/CEA/EDD), Academic Decathlon, Independent Study & Mentorship', max: 5.5 },
    3: { short: 'III', name: 'Tier III', desc: 'AP, IB, Multivariable Calculus, DC MATH 2415 Calc III / MATH 2320 Diff Eq, Computer Science III Advanced', max: 6.0 },
  };

  const SUBJECTS = {
    english: 'English', math: 'Math', science: 'Science', social: 'Social Studies',
    lote: 'World Language', finearts: 'Fine Arts', pe: 'Physical Education', health: 'Health',
    speech: 'Speech', tech: 'Technology Apps', elective: 'Elective',
  };

  // FHSP + Endorsement with Distinguished Level of Achievement (26 credits)
  const GRAD_REQS = [
    { key: 'english', need: 4, note: 'English I, II, III, IV (or AP/DC equivalents)' },
    { key: 'math', need: 4, note: 'Algebra I, Geometry, Algebra II (required for DLA), 4th math' },
    { key: 'science', need: 4, note: 'Biology, IPC/Chem/Physics, +2 more (Chem or Physics needed for Multidisciplinary)' },
    { key: 'social', need: 4, note: 'World Geo, World History, US History, Gov (.5), Econ (.5)' },
    { key: 'lote', need: 2, note: '2 credits in the same language (CS can substitute)' },
    { key: 'finearts', need: 1, note: 'Art, Band, Choir, Orchestra, Theatre, Dance, 3D Modeling, Floral…' },
    { key: 'pe', need: 1, note: 'Athletics, Band (fall), Dance/Drill, Cheer, NJROTC, OCPE, PE courses' },
    { key: 'health', need: 0.5, note: 'Health (8th–12th) or full-year Health Science' },
    { key: 'speech', need: 0.5, note: 'Professional Communications, Debate, AP Seminar, DC Speech, AVID' },
    { key: 'tech', need: 1, note: 'CS I, Digital Media, A/V Production, BIM, IED, 3D Modeling…' },
    { key: 'elective', need: 4, note: 'Any additional courses (includes coherent sequence for endorsement)' },
  ];

  const ENDORSEMENTS = {
    stem: { name: 'STEM', desc: 'Science, Technology, Engineering & Math — requires Algebra II, Chemistry, Physics plus 5 math/5 science or a CTE STEM sequence (PLTW, Cybersecurity, Programming).' },
    business: { name: 'Business & Industry', desc: 'CTE sequences in agriculture, AV/graphic design, business/marketing/finance, culinary, hospitality, IT, or 4 credits of advanced journalism/debate.' },
    public: { name: 'Public Service', desc: 'Education & Training, Health Science, Law & Public Service, or 4 years of NJROTC (Lebanon Trail).' },
    arts: { name: 'Arts & Humanities', desc: '4 credits in one fine art, 4 levels of one language (or 2+2), or 5 total social studies credits.' },
    multi: { name: 'Multidisciplinary', desc: 'Default for every FISD student — 4 credits in each core area incl. Algebra II, Chemistry and/or Physics, and English IV.' },
  };

  /* Course catalog: [name, tier, subject, flags]
     flags: d = dual credit (Tier II; Tier III for Class of 2030+), p = pass/fail (excluded from GPA),
            o = eligible for optional GPA exclusion (11th/12th), 2 = 1.0 credit per semester (2-credit course) */
  const RAW = [
    // English
    ['English I', 1, 'english'], ['English I Advanced', 2, 'english'], ['GT Humanities I', 2, 'english'],
    ['English II', 1, 'english'], ['English II Advanced', 2, 'english'], ['English III', 1, 'english'],
    ['AP English Language and Composition', 3, 'english'], ['GT American Studies (AP English Language)', 3, 'english'],
    ['English IV', 1, 'english'], ['AP English Literature and Composition', 3, 'english'], ['IB English', 3, 'english'],
    ['College Readiness ELAR', 1, 'english'], ['DC Composition I (ENGL 1301)', 2, 'english', 'd'], ['DC Composition II (ENGL 1302)', 2, 'english', 'd'],
    ['DC World Literature I (ENGL 2332)', 2, 'english', 'd'], ['DC World Literature II (ENGL 2333)', 2, 'english', 'd'],
    ['Journalism', 1, 'tech'], ['Photojournalism', 1, 'tech'], ['Yearbook I', 1, 'elective'], ['Yearbook II', 1, 'elective'], ['Yearbook III', 1, 'elective'],
    ['Newspaper I', 1, 'elective'], ['Newspaper II', 1, 'elective'], ['Debate I', 1, 'speech'], ['Debate II', 1, 'elective'], ['Debate III', 1, 'elective'],
    ['Advanced Public Speaking', 1, 'elective'],
    // Math
    ['Algebra I', 1, 'math'], ['Algebra I Advanced', 2, 'math'], ['Geometry', 1, 'math'], ['Geometry Advanced', 2, 'math'],
    ['Algebra II', 1, 'math'], ['Algebra II Advanced', 2, 'math'], ['Precalculus', 1, 'math'], ['AP Precalculus', 3, 'math'],
    ['AP Calculus AB', 3, 'math'], ['AP Calculus BC', 3, 'math'], ['AP Statistics', 3, 'math'], ['Statistics', 1, 'math'],
    ['Multivariable Calculus', 3, 'math'], ['College Readiness Math', 1, 'math'], ['IB Math', 3, 'math'],
    ['DC College Algebra (MATH 1314)', 2, 'math', 'd'], ['DC Elementary Statistics (MATH 1342)', 2, 'math', 'd'],
    ['DC Pre-Calculus (MATH 2412)', 2, 'math', 'd'], ['DC Calculus I (MATH 2413)', 2, 'math', 'd'],
    ['DC Calculus III (MATH 2415)', 3, 'math'], ['DC Differential Equations (MATH 2320)', 3, 'math'],
    // Science
    ['Biology', 1, 'science'], ['Biology Advanced', 2, 'science'], ['IPC', 1, 'science'], ['Chemistry', 1, 'science'],
    ['Chemistry Advanced', 2, 'science'], ['Physics', 1, 'science'], ['AP Physics 1', 3, 'science'], ['AP Physics 2', 3, 'science'],
    ['AP Physics C: Mechanics', 3, 'science'], ['AP Physics C: Electricity and Magnetism', 3, 'science'],
    ['AP Biology', 3, 'science'], ['AP Chemistry', 3, 'science'], ['AP Environmental Science', 3, 'science'],
    ['Environmental Science', 1, 'science'], ['Earth Systems Science', 1, 'science'], ['Anatomy & Physiology', 1, 'science'],
    ['Forensic Science', 1, 'science'], ['Food Science', 1, 'science'], ['Animal Science', 1, 'science'], ['Astronomy', 1, 'science'],
    ['Aquatic Science', 1, 'science'], ['Medical Microbiology', 1, 'science'], ['Pathophysiology', 1, 'science'],
    ['Plant & Soil Science', 1, 'science'], ['IB Biology', 3, 'science'], ['IB Physics', 3, 'science'],
    ['DC Biology for Science Majors I (BIOL 1406)', 2, 'science', 'd'], ['DC Biology for Science Majors II (BIOL 1407)', 2, 'science', 'd'],
    ['DC Biology for Non-Science Majors I (BIOL 1408)', 2, 'science', 'd'], ['DC Biology for Non-Science Majors II (BIOL 1409)', 2, 'science', 'd'],
    // Social studies
    ['World Geography', 1, 'social'], ['AP Human Geography', 3, 'social'], ['World History', 1, 'social'],
    ['AP World History: Modern', 3, 'social'], ['GT Humanities II (AP World History)', 3, 'social'],
    ['US History', 1, 'social'], ['AP US History', 3, 'social'], ['GT American Studies (AP US History)', 3, 'social'],
    ['DC US History I (HIST 1301)', 2, 'social', 'd'], ['DC US History II (HIST 1302)', 2, 'social', 'd'],
    ['US Government', 1, 'social'], ['AP US Government and Politics', 3, 'social'], ['GT AP Government', 3, 'social'],
    ['DC Federal Government (GOVT 2305)', 2, 'social', 'd'], ['DC Texas Government (GOVT 2306)', 2, 'elective', 'd'],
    ['Economics', 1, 'social'], ['AP Macroeconomics', 3, 'social'], ['DC Microeconomics (ECON 2302)', 2, 'social', 'd'],
    ['Psychology', 1, 'elective'], ['AP Psychology', 3, 'elective'], ['Sociology', 1, 'elective'], ['AP European History', 3, 'elective'],
    ['AP African American Studies', 3, 'social'], ['African American Studies', 1, 'elective'], ['Mexican American Studies', 1, 'elective'],
    ['Personal Financial Literacy and Economics', 1, 'social'], ['Personal Financial Literacy', 1, 'elective'],
    ['IB History', 3, 'social'], ['IB Psychology', 3, 'elective'], ['DC Intro to Sociology (SOCI 1301)', 2, 'elective', 'd'],
    // AP Capstone / speech
    ['AP Seminar', 3, 'speech'], ['AP Research', 3, 'elective'], ['Professional Communications', 1, 'speech'],
    ['DC Intro to Speech (SPCH 1311)', 2, 'speech', 'd'], ['AVID', 1, 'speech'],
    // World languages
    ['Spanish I', 1, 'lote'], ['Spanish II', 1, 'lote'], ['Spanish III Advanced', 2, 'lote'], ['AP Spanish Language and Culture', 3, 'lote'],
    ['AP Spanish Literature and Culture', 3, 'lote'], ['IB Spanish', 3, 'lote'], ['French I', 1, 'lote'], ['French II', 1, 'lote'],
    ['French III Advanced', 2, 'lote'], ['AP French Language and Culture', 3, 'lote'], ['IB French', 3, 'lote'],
    ['Chinese I', 1, 'lote'], ['Chinese II', 1, 'lote'], ['Chinese III Advanced', 2, 'lote'], ['AP Chinese Language and Culture', 3, 'lote'],
    ['American Sign Language I', 1, 'lote'], ['American Sign Language II', 1, 'lote'],
    // Computer science
    ['Computer Science I', 1, 'tech'], ['Computer Science I Advanced', 2, 'tech'], ['AP Computer Science Principles', 3, 'tech'],
    ['AP Computer Science A', 3, 'math'], ['Computer Science III Advanced', 3, 'tech'],
    // Fine arts
    ['Art I', 1, 'finearts'], ['Art I Advanced', 2, 'finearts'], ['Art II', 1, 'finearts'], ['Art II Advanced', 2, 'finearts'],
    ['Art II Ceramics', 1, 'finearts'], ['Art III', 1, 'finearts'], ['Art IV', 1, 'finearts'], ['AP Art History', 3, 'finearts'],
    ['AP 2-D Art and Design', 3, 'finearts'], ['AP 3-D Art and Design', 3, 'finearts'], ['AP Drawing', 3, 'finearts'],
    ['AP Music Theory', 3, 'finearts'], ['Music Theory', 1, 'finearts'], ['IB Visual Arts', 3, 'finearts'], ['IB Music', 3, 'finearts'],
    ['Band I', 1, 'finearts', 'o'], ['Band II', 1, 'finearts', 'o'], ['Band III', 1, 'finearts', 'o'], ['Band IV', 1, 'finearts', 'o'],
    ['Orchestra I', 1, 'finearts', 'o'], ['Orchestra II', 1, 'finearts', 'o'], ['Orchestra III', 1, 'finearts', 'o'], ['Orchestra IV', 1, 'finearts', 'o'],
    ['Choir I', 1, 'finearts', 'o'], ['Choir II', 1, 'finearts', 'o'], ['Choir III', 1, 'finearts', 'o'], ['Choir IV', 1, 'finearts', 'o'],
    ['Theatre Arts I', 1, 'finearts', 'o'], ['Theatre Arts II', 1, 'finearts', 'o'], ['Theatre Arts III', 1, 'finearts', 'o'], ['Theatre Arts IV', 1, 'finearts', 'o'],
    ['Technical Theatre I', 1, 'finearts', 'o'], ['Technical Theatre II', 1, 'finearts', 'o'], ['Technical Theatre III', 1, 'finearts', 'o'],
    ['Dance I', 1, 'finearts', 'o'], ['Dance II', 1, 'finearts', 'o'], ['Drill Team', 1, 'pe', 'o'], ['Color Guard', 1, 'pe', 'o'],
    ['3D Modeling & Animation', 1, 'finearts'], ['Floral Design I', 1, 'finearts'],
    // PE / Health
    ['Athletics', 1, 'pe', 'o'], ['Athletic Trainer', 1, 'pe', 'o'], ['Cheerleading', 1, 'pe', 'o'],
    ['Lifetime Fitness & Wellness Pursuits', 1, 'pe'], ['Lifetime Recreation & Outdoor Pursuits', 1, 'pe'], ['Skills-Based Lifetime Activities', 1, 'pe'],
    ['Off-Campus PE', 1, 'pe'], ['NJROTC I', 1, 'pe'], ['NJROTC II', 1, 'elective'], ['NJROTC III', 1, 'elective'], ['NJROTC IV', 1, 'elective'],
    ['Health', 1, 'health'], ['Health Science', 1, 'health'],
    // Technology / CTE
    ['Digital Media', 1, 'tech'], ['Audio/Video Production I', 1, 'tech'], ['Audio/Video Production II', 1, 'elective'],
    ['Business Information Management I', 1, 'tech'], ['Computer Maintenance', 1, 'tech'], ['Esports I', 1, 'tech'],
    ['Survey of Information Technology', 1, 'tech'], ['Architecture & Construction I', 1, 'tech'],
    ['PLTW Introduction to Engineering Design', 1, 'tech'], ['PLTW Principles of Engineering', 1, 'elective'],
    ['PLTW Digital Electronics', 2, 'elective'], ['PLTW Aerospace Engineering', 2, 'elective'],
    ['PLTW Civil Engineering & Architecture', 2, 'elective'], ['PLTW Engineering Design & Development', 2, 'elective'],
    ['Cybersecurity', 1, 'elective'], ['Mobile Application Programming I', 1, 'elective'], ['Medical Terminology', 1, 'elective'],
    ['Accounting I', 1, 'elective'], ['Accounting II', 1, 'elective'], ['Entrepreneurship', 1, 'elective'], ['Business Law', 1, 'elective'],
    ['Money Matters', 1, 'elective'], ['Survey of Business, Marketing & Finance', 1, 'elective'], ['Sports & Entertainment Marketing', 1, 'elective'],
    ['Child Development', 1, 'elective'], ['Introduction to Culinary Arts', 1, 'elective'], ['Culinary Arts I', 1, 'elective', '2'],
    ['Fashion Design I', 1, 'elective'], ['Interior Design I', 1, 'elective'], ['Introduction to Esports', 1, 'tech'],
    ['Practicum in Health Science', 2, 'elective', 'd2'], ['Health Science Clinical', 2, 'elective', 'd2'],
    ['Practicum in Marketing I', 1, 'elective', '2'], ['Practicum in Law', 1, 'elective', '2'], ['Practicum in Government', 1, 'elective', '2'],
    ['Graphic Design & Illustration I', 1, 'elective', '2'], ['Animation I', 1, 'elective', '2'],
    ['Academic Decathlon', 2, 'elective'], ['Independent Study & Mentorship', 2, 'elective'],
    ['INCubatoredu', 1, 'elective'], ['DC Learning Framework (EDUC 1300)', 2, 'elective', 'd'], ['DC Art Appreciation (ARTS 1301)', 2, 'elective', 'd'],
    // Pass / fail (excluded from GPA)
    ['Office Aide', 1, 'elective', 'p'], ['Library Aide', 1, 'elective', 'p'], ['Peer Tutoring', 1, 'elective', 'p'],
    ['SAT Prep', 1, 'elective', 'p'], ["Driver's Education", 1, 'elective', 'p'],
  ];

  const CATALOG = RAW.map(([name, tier, subject, flags = '']) => ({
    name, tier, subject,
    dual: flags.includes('d'),
    passfail: flags.includes('p'),
    optOutEligible: flags.includes('o'),
    credits: flags.includes('2') ? 1.0 : 0.5,
  }));

  // Official 2026-27 Frisco ISD Course Catalog code mapping (fallback subset; full 576-course official DB loads from fisd-catalog.js)
  const COURSE_CODES = {
    ELA11500Y: { name: 'GT Humanities I / English I Advanced', tier: 2, subject: 'english', credits: 0.5, totalCredits: 1 },
    ELA11200Y: { name: 'English I Advanced', tier: 2, subject: 'english', credits: 0.5, totalCredits: 1 },
    ELA11100Y: { name: 'English I', tier: 1, subject: 'english', credits: 0.5, totalCredits: 1 },
    ELA12200Y: { name: 'English II Advanced', tier: 2, subject: 'english', credits: 0.5, totalCredits: 1 },
    ELA12100Y: { name: 'English II', tier: 1, subject: 'english', credits: 0.5, totalCredits: 1 },
    MTH11200Y: { name: 'Algebra I Advanced', tier: 2, subject: 'math', credits: 0.5, totalCredits: 1 },
    MTH11100Y: { name: 'Algebra I', tier: 1, subject: 'math', credits: 0.5, totalCredits: 1 },
    MTH12200Y: { name: 'Algebra II Advanced', tier: 2, subject: 'math', credits: 0.5, totalCredits: 1 },
    MTH12100Y: { name: 'Algebra II', tier: 1, subject: 'math', credits: 0.5, totalCredits: 1 },
    MTH21200Y: { name: 'Geometry Advanced', tier: 2, subject: 'math', credits: 0.5, totalCredits: 1 },
    MTH21100Y: { name: 'Geometry', tier: 1, subject: 'math', credits: 0.5, totalCredits: 1 },
    SCI11200Y: { name: 'Biology Advanced', tier: 2, subject: 'science', credits: 0.5, totalCredits: 1 },
    SCI11100Y: { name: 'Biology', tier: 1, subject: 'science', credits: 0.5, totalCredits: 1 },
    SST11500Y: { name: 'AP Human Geography', tier: 3, subject: 'social', credits: 0.5, totalCredits: 1 },
    CATE03742Y: { name: 'PLTW Introduction to Engineering Design', tier: 1, subject: 'tech', credits: 0.5, totalCredits: 1 },
    CATE03743Y: { name: 'PLTW Principles of Engineering', tier: 1, subject: 'elective', credits: 0.5, totalCredits: 1 },
    CATE03744Y: { name: 'PLTW Digital Electronics', tier: 2, subject: 'elective', credits: 0.5, totalCredits: 1 },
    CATE03745Y: { name: 'PLTW Aerospace Engineering', tier: 2, subject: 'elective', credits: 0.5, totalCredits: 1 },
    CATE03747Y: { name: 'PLTW Civil Engineering & Architecture', tier: 2, subject: 'elective', credits: 0.5, totalCredits: 1 },
    CATE03749Y: { name: 'PLTW Engineering Design & Development', tier: 2, subject: 'elective', credits: 0.5, totalCredits: 1 },
    TEC21200Y: { name: 'Computer Science I Advanced', tier: 2, subject: 'tech', credits: 0.5, totalCredits: 1 },
    TEC21100Y: { name: 'Computer Science I', tier: 1, subject: 'tech', credits: 0.5, totalCredits: 1 },
    TEC22200Y: { name: 'Computer Science III Advanced', tier: 3, subject: 'tech', credits: 0.5, totalCredits: 1 },
    TEC22400Y: { name: '3D Modeling & Animation', tier: 1, subject: 'finearts', credits: 0.5, totalCredits: 1, techWaiverEligible: true },
    CATE11210Y: { name: 'Survey of Business, Marketing & Finance', tier: 1, subject: 'elective', credits: 0.5, totalCredits: 1 },
    PELR1001Y: { name: 'Lifetime Recreation and Outdoor Education', tier: 1, subject: 'pe', credits: 0.5, totalCredits: 1 },
    PELF1001Y: { name: 'Lifetime Fitness and Wellness', tier: 1, subject: 'pe', credits: 0.5, totalCredits: 1 },
    PESB1001Y: { name: 'Skills-Based Activities', tier: 1, subject: 'pe', credits: 0.5, totalCredits: 1 },
    HPE45100: { name: 'Health Education', tier: 1, subject: 'health', credits: 0.5, totalCredits: 0.5 },
    ELA25500: { name: 'Professional Communication', tier: 1, subject: 'speech', credits: 0.5, totalCredits: 0.5 },
  };

  // Index the full 576-course Official Frisco ISD Course Catalog (from resources.friscoisd.org/api/v2/CourseCatalog)
  const OFFICIAL_BY_CODE = Object.create(null);
  const OFFICIAL_BY_TEXT = Object.create(null);
  const OFFICIAL_LIST = [];
  const normKey = s => String(s || '')
    .toLowerCase()
    .replace(/\s*@[a-z0-9_-]+/g, '')
    .replace(/\b(yr|sem|sm|s1|s2|hs|lc|nc)\b/g, ' ')
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const buildOfficialEntry = ([code, name, hac, tier, subject, totalCr, flags = '']) => ({
    code,
    name,
    hac,
    tier,
    subject,
    totalCredits: Number(totalCr) || 1,
    credits: Number(totalCr) >= 2 ? 1.0 : 0.5,
    dual: flags.includes('d'),
    passfail: flags.includes('p'),
    optOutEligible: flags.includes('o'),
    techWaiverEligible: flags.includes('t'),
    peWaiverEligible: flags.includes('e'),
    loteSubEligible: flags.includes('l'),
    socialDual: flags.includes('s'),
    fineArtsDual: flags.includes('f'),
    mathDual: flags.includes('m'),
    ruleSource: `FISD Official Catalog (${code})`,
  });
  if (typeof window !== 'undefined' && Array.isArray(window.FISD_OFFICIAL_CATALOG)) {
    for (const tuple of window.FISD_OFFICIAL_CATALOG) {
      const e = buildOfficialEntry(tuple);
      OFFICIAL_LIST.push(e);
      OFFICIAL_BY_CODE[e.code] = e;
      const kName = normKey(e.name);
      const kHac = normKey(e.hac);
      if (kName && !OFFICIAL_BY_TEXT[kName]) OFFICIAL_BY_TEXT[kName] = e;
      if (kHac && !OFFICIAL_BY_TEXT[kHac]) OFFICIAL_BY_TEXT[kHac] = e;
    }
  }
  // Historical & pre-2025 Frisco ISD course codes (retired or renamed courses still appearing on Juniors'/Seniors' HAC transcripts!)
  const HISTORICAL_FISD_CODES = {
    MTH34200: { name: 'Pre-Calculus Advanced', tier: 2, subject: 'math', credits: 0.5, totalCredits: 1 },
    MTH21200: { name: 'Geometry Advanced', tier: 2, subject: 'math', credits: 0.5, totalCredits: 1 },
    MTH21100: { name: 'Geometry', tier: 1, subject: 'math', credits: 0.5, totalCredits: 1 },
    SST11200: { name: 'World Geography Advanced', tier: 2, subject: 'social', credits: 0.5, totalCredits: 1 },
    SST22200: { name: 'World History Advanced', tier: 2, subject: 'social', credits: 0.5, totalCredits: 1 },
    SST23200: { name: 'US History Advanced', tier: 2, subject: 'social', credits: 0.5, totalCredits: 1 },
    SCI33200: { name: 'Physics Advanced', tier: 2, subject: 'science', credits: 0.5, totalCredits: 1 },
    ELA13200: { name: 'English III Advanced', tier: 2, subject: 'english', credits: 0.5, totalCredits: 1 },
    ELA14200: { name: 'English IV Advanced', tier: 2, subject: 'english', credits: 0.5, totalCredits: 1 },
    FLG11200: { name: 'French I Advanced', tier: 2, subject: 'lote', credits: 0.5, totalCredits: 1 },
    FLG12200: { name: 'French II Advanced', tier: 2, subject: 'lote', credits: 0.5, totalCredits: 1 },
    FLG21200: { name: 'Spanish I Advanced', tier: 2, subject: 'lote', credits: 0.5, totalCredits: 1 },
    FLG22200: { name: 'Spanish II Advanced', tier: 2, subject: 'lote', credits: 0.5, totalCredits: 1 },
    FLG61200: { name: 'Chinese I Advanced', tier: 2, subject: 'lote', credits: 0.5, totalCredits: 1 },
    FLG62200: { name: 'Chinese II Advanced', tier: 2, subject: 'lote', credits: 0.5, totalCredits: 1 },
  };

  function stripCodeSuffixes(cleanCode) {
    // Strip longest FISD / eSchoolPlus semester, section, and honors suffixes first so `HY`, `Y1`, `S1`, `HA` never leave stray letters
    const s1 = cleanCode.replace(/(?:Y[12]|YR|HY|HA|HB|SM|[SF][12]|[AB][12]|[YSABHP12])$/, '');
    const mBase = cleanCode.match(/^(V?(?:CATE|COLA|COLE|COLM|SUBA|PELF|PELR|PESB|VCTE|VHPE|VPEL|ELA|MTH|SCI|SST|FLG|WLG|FNA|TEC|ELC|HPE|COL|UNT|CMR|CMB|IB)\d{4,5})/);
    return [...new Set([cleanCode, s1, s1.replace(/[HP]$/, ''), mBase ? mBase[1] : ''].filter(x => x.length >= 6))];
  }

  function lookupOfficialCatalog(rawName, cleanCode) {
    if (cleanCode) {
      if (OFFICIAL_BY_CODE[cleanCode]) return OFFICIAL_BY_CODE[cleanCode];
      for (const stem of stripCodeSuffixes(cleanCode)) {
        const hit = OFFICIAL_BY_CODE[stem]
          || OFFICIAL_BY_CODE[`${stem}Y`]
          || OFFICIAL_BY_CODE[`${stem}YR`]
          || OFFICIAL_BY_CODE[`${stem}HY`]
          || OFFICIAL_BY_CODE[`${stem}SM`]
          || OFFICIAL_BY_CODE[`${stem}S`]
          || OFFICIAL_BY_CODE[`${stem}A`]
          || OFFICIAL_BY_CODE[`${stem}B`];
        if (hit) return hit;
        const noV = stem.startsWith('V') && stem.length >= 8 ? stem.slice(1) : '';
        if (noV && HISTORICAL_FISD_CODES[noV]) return { dual: false, passfail: false, optOutEligible: false, ...HISTORICAL_FISD_CODES[noV], code: cleanCode, ruleSource: `FISD Historical Code (${cleanCode})` };
        if (HISTORICAL_FISD_CODES[stem]) return { dual: false, passfail: false, optOutEligible: false, ...HISTORICAL_FISD_CODES[stem], code: cleanCode, ruleSource: `FISD Historical Code (${cleanCode})` };
      }
      // Campus Band / Choir / Orchestra / Athletics prefix codes
      if (/^FNA25101|^FNA25201/.test(cleanCode) && OFFICIAL_BY_CODE.FNA25101) return OFFICIAL_BY_CODE.FNA25101;
      if (/^FNA25914|^FNA31113/.test(cleanCode) && OFFICIAL_BY_CODE.FNA25914) return OFFICIAL_BY_CODE.FNA25914;
      if (/^FNA26101|^FNA26205/.test(cleanCode) && OFFICIAL_BY_CODE.FNA26101) return OFFICIAL_BY_CODE.FNA26101;
    }
    const nk = normKey(rawName);
    if (nk && OFFICIAL_BY_TEXT[nk]) return OFFICIAL_BY_TEXT[nk];
    const expK = normKey(expandHacTitle(rawName));
    if (expK && OFFICIAL_BY_TEXT[expK]) return OFFICIAL_BY_TEXT[expK];
    return null;
  }

  /** Infer FISD weighted tier from official department course-code numbering when a retired/variant code isn't in the current year's 576-course list */
  function inferTierFromFisdCode(cleanCode) {
    if (!cleanCode) return null;
    if (/^IB\d/.test(cleanCode)) return { tier: 3, dual: false };
    if (/^(?:COL|COLA|COLE|COLM|UNT)\d/.test(cleanCode)) {
      const isCalc3OrDiffEq = /^(?:COLM0450|COLM0460)/.test(cleanCode);
      return { tier: isCalc3OrDiffEq ? 3 : 2, dual: true };
    }
    if (/^V?MTH11100H/.test(cleanCode)) return { tier: 2, dual: false };
    if (/^V?TEC222\d\d/.test(cleanCode)) return { tier: 3, dual: false };
    if (/^V?ELA71\d\d\d/.test(cleanCode)) return { tier: 3, dual: false };
    if (/^V?ELA115\d\d/.test(cleanCode)) return { tier: 2, dual: false };
    if (/^V?SCI3[4-5]\d\d\d/.test(cleanCode)) return { tier: 3, dual: false };
    if (/^V?SST(?:115|224|2341|344|455)/.test(cleanCode)) return { tier: 3, dual: false };
    if (/^V?(?:ELA1[3-4]|ELA85|MTH[3-4]\d|SCI[1-4]\d|SST[1-4]\d|SST85|FLG\d\d|WLG\d\d|TEC21)3\d\d/.test(cleanCode)) return { tier: 3, dual: false };
    if (/^V?(?:ELA1[1-4]|MTH[1-4]\d|SCI[1-3]\d|SST[1-3]\d|FLG\d\d|WLG\d\d|TEC21)2\d\d/.test(cleanCode)) return { tier: 2, dual: false };
    return null;
  }

  function expandHacTitle(raw) {
    return String(raw || '')
      .replace(/\s*\b[SF]\d+\s*@[A-Za-z0-9_-]+\b/gi, '')
      .replace(/\s*@[A-Za-z0-9_-]+\b/gi, '')
      .replace(/\bpre[-\s]?ap\b|\bpap\b/gi, 'Advanced')
      .replace(/\bwhap\b/gi, 'AP World History')
      .replace(/\bapush\b/gi, 'AP US History')
      .replace(/\baphu?g\b/gi, 'AP Human Geography')
      .replace(/\bapcsa\b/gi, 'AP Computer Science A')
      .replace(/\bapcsp\b/gi, 'AP Computer Science Principles')
      .replace(/\bapes\b/gi, 'AP Environmental Science')
      .replace(/\bapeuro\b/gi, 'AP European History')
      .replace(/\bapgov\b/gi, 'AP Government')
      .replace(/\bap(?:macro|econ)\b/gi, 'AP Macroeconomics')
      .replace(/\baplang\b/gi, 'AP English Language')
      .replace(/\baplit\b/gi, 'AP English Literature')
      .replace(/\bapbio\b/gi, 'AP Biology')
      .replace(/\bapchem\b/gi, 'AP Chemistry')
      .replace(/\bapcalc\b/gi, 'AP Calculus')
      .replace(/\bapstats?\b/gi, 'AP Statistics')
      .replace(/\bapphys(?:ics)?\b/gi, 'AP Physics')
      .replace(/\bappsych\b/gi, 'AP Psychology')
      .replace(/\bapsem\b/gi, 'AP Seminar')
      .replace(/\bapres\b/gi, 'AP Research')
      .replace(/\beng(?!lish|r)\b/gi, 'English')
      .replace(/\balg(?!ebra)\b/gi, 'Algebra')
      .replace(/\bgeom(?!etry)\b/gi, 'Geometry')
      .replace(/\bpre[-\s]?calc?(?:ulus)?\b/gi, 'PreCalculus')
      .replace(/\bbio(?!logy)\b/gi, 'Biology')
      .replace(/\bchem(?!istry)\b/gi, 'Chemistry')
      .replace(/\bphys(?!ics)\b/gi, 'Physics')
      .replace(/\bspan(?!ish)\b/gi, 'Spanish')
      .replace(/\bfren(?!ch)\b/gi, 'French')
      .replace(/\bchin(?!ese)\b/gi, 'Chinese')
      .replace(/\bengr\b/gi, 'Engineering')
      .replace(/\bdes\b/gi, 'Design')
      .replace(/\banim\b/gi, 'Animation')
      .replace(/\bcomp\s*sci\b/gi, 'Computer Science')
      .replace(/\bhum\s*geo\b/gi, 'Human Geography')
      .replace(/\bbus\s*mktg\b/gi, 'Business Marketing')
      .replace(/\bprof\.?\s*comm(unications)?\b/gi, 'Professional Communication')
      .replace(/\bhlth\b/gi, 'Health')
      .replace(/\brec\b/gi, 'Recreation')
      .replace(/\bintro\b/gi, 'Introduction')
      .replace(/\badv\b/gi, 'Advanced')
      .replace(/\bhon\b/gi, 'Honors')
      .replace(/\b1\b/g, 'I').replace(/\b2\b/g, 'II').replace(/\b3\b/g, 'III').replace(/\b4\b/g, 'IV')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function guessCourse(name, code = '') {
    const rawName = String(name || '').trim();
    const cleanCode = String(code || '').trim().split(/[\s\-._/]/)[0].toUpperCase();

    // 0. Zero-credit district waivers (e.g., "Tech Waiver- Sem 1") never add credits or GPA weight
    if (/\bwaiver\b/i.test(rawName)) {
      return {
        name: rawName, tier: 1, subject: 'elective', dual: false, passfail: true, optOutEligible: false,
        credits: 0, totalCredits: 0, isWaiver: true, waiverSatisfies: /tech/i.test(rawName) ? 'tech' : /\bpe\b|phys/i.test(rawName) ? 'pe' : null,
        ruleSource: 'FISD Zero-Credit Waiver',
      };
    }

    // 1. Official Frisco ISD 576-Course Catalog Database (exact code -> suffix-stripped code -> historical code -> HAC desc -> official name!)
    const official = lookupOfficialCatalog(rawName, cleanCode);
    if (official) return { ...official };

    // 2. Fallback exact code table (for environments where fisd-catalog.js wasn't loaded)
    if (cleanCode && COURSE_CODES[cleanCode]) {
      const m = COURSE_CODES[cleanCode];
      return { dual: false, passfail: false, optOutEligible: false, totalCredits: 1, ...m, code: cleanCode, ruleSource: `FISD Catalog (${cleanCode})` };
    }

    const expanded = expandHacTitle(rawName);
    const n = expanded.toLowerCase();

    // 3. Strict FISD Tier Rules (2026-27 Academic Guide pp. 35-37)
    const isTier1NamedAdv = /\baqr\b|quant(itative)?\s*reason|public\s*speak|animal\s*sci|dance\s*(iv|4)/i.test(expanded);
    const isUpperPLTW = /civil\s*eng|aerospace\s*eng|digital\s*elec|engineering\s*design\s*(&|and)\s*dev|\b(cea|edd)\b/i.test(expanded);
    const isIntroPLTW = /intro(duction)?\s*(to\s*)?eng(ineering)?\s*des|\bied\b|principles\s*of\s*eng(ineering)?|\bpoe\b/i.test(expanded);
    const isPreAp = /\bpre[-\s]?ap\b|\bpap\b/i.test(rawName);
    const isTruncatedAdv = !/\bpub\s*ad\b|\bhealth\b|\bmed\b|\bgov\s*pub\s*ad\b/i.test(rawName)
      && (/(?:^|[\s/(-])(?:adv|ad)(?:$|[\s/)-]|\s+yr\b|\s+hs\b)/i.test(rawName)
        || /(?:^|[\s/(-])h(?:\)|$|\s+yr\b|\s+hs\b)/i.test(rawName.replace(/\bhealth\b/gi, '')));
    const isDualRaw = /\bdc\b|\bdual\b|\bcollin\b|\bmcol\b|@(?:unt|ce|ca)\b|^\s*col\s+/i.test(rawName)
      || /\b(?:engl|hist|govt|econ|math|biol|spch|arts|psyc|soci|busi)\s*(?:130[012]|131[14]|1325|1342|140[6789]|230[256]|232[012]|233[23]|241[235])\b/i.test(rawName);
    const codeTier = inferTierFromFisdCode(cleanCode);

    let hTier = 1, hDual = isDualRaw || !!codeTier?.dual;
    if ((!isPreAp && /\bap\b/i.test(expanded)) || /\bib\b|calc(ulus)?\s*iii|multivariable|\b2415\b|\b2320\b|comp(uter)?\s*sci(ence)?\s*(iii|3)/i.test(expanded)) {
      hTier = 3;
    } else if (!isIntroPLTW && !isTier1NamedAdv && (isPreAp || isTruncatedAdv || /\badvanced\b|\bgt\b|\bhonors\b|acad(emic)?\s*dec|mentorship|\bism\b/i.test(expanded) || isUpperPLTW)) {
      hTier = 2;
    }
    if (hDual && hTier < 2) hTier = 2;
    if (codeTier && codeTier.tier > hTier) hTier = codeTier.tier;

    // 4. Built-in Catalog name match (using expanded HAC title; match exact hTier when known so Tier II never jumps to Tier III AP!)
    const exact = CATALOG.find(c => c.name.toLowerCase() === n);
    if (exact) return { ...exact, tier: isIntroPLTW || isTier1NamedAdv ? 1 : (isPreAp ? 2 : Math.max(exact.tier, hTier)), dual: exact.dual || hDual, totalCredits: exact.credits >= 1 ? 2 : (exact.subject === 'health' || exact.subject === 'speech' ? 0.5 : 1), techWaiverEligible: /3d modeling/i.test(exact.name), ruleSource: 'FISD Catalog' };
    if (n.length > 3) {
      const tierOk = c => (isIntroPLTW || isTier1NamedAdv) ? c.tier === 1 : (hTier > 1 ? c.tier === hTier : c.tier >= 1);
      const contained = CATALOG.filter(c => c.name.toLowerCase().includes(n) && tierOk(c)).sort((a, b) => a.name.length - b.name.length)[0];
      if (contained) return { ...contained, tier: isIntroPLTW || isTier1NamedAdv ? 1 : (hTier > 1 ? hTier : contained.tier), dual: contained.dual || hDual, totalCredits: contained.credits >= 1 ? 2 : (contained.subject === 'health' || contained.subject === 'speech' ? 0.5 : 1), techWaiverEligible: /3d modeling/i.test(contained.name), ruleSource: 'FISD Catalog' };
      const sub = CATALOG.filter(c => n.includes(c.name.toLowerCase()) && tierOk(c)).sort((a, b) => b.name.length - a.name.length)[0];
      if (sub) return { ...sub, tier: isIntroPLTW || isTier1NamedAdv ? 1 : (hTier > 1 ? hTier : sub.tier), dual: sub.dual || hDual, totalCredits: sub.credits >= 1 ? 2 : (sub.subject === 'health' || sub.subject === 'speech' ? 0.5 : 1), techWaiverEligible: /3d modeling/i.test(sub.name), ruleSource: 'FISD Catalog' };
    }

    // 5. Official FISD Code-Prefix & Subject Rules (Health, PE/Outdoor, Speech, Tech, Fine Arts, Core)
    let subject = 'elective';
    const isHealth = /^(?:HPE45|VHPE45|HLT|CMB18103)/i.test(cleanCode) || (/\b(?:health|hlth)\b/i.test(expanded) && !/\bclinical\b|\bpracticum\b/i.test(expanded));
    const isSpeech = /\bprof(essional)?\.?\s*(comm|std.*agribus)|\bcomm(unication)?\s*app(lication)?s?\b|\bspeech\b|\bdebate\b|\bpublic\s*speak|\bavid\b|\bap\s*seminar\b/i.test(expanded);
    const isCS = /computer\s*(sci|maint)|\bcs\s*[i123]|\bcybersecurity|mobile\s*app|digital\s*media|a\/v\s*prod|audio\/?video\s*prod|\bbim\b|\bpit\b|principles\s*of\s*info(rmation)?\s*tech|business\s*(info|comm)|touch\s*system|web\s*(tech|design)|survey\s*of\s*(info|arch)|architectural\s*design|esports|yearbook|newspaper|journalism|photojournalism/i.test(expanded);
    const isEngr = /engineering|\bpltw\b/i.test(expanded);
    const is3D = /3d\s*modeling/i.test(expanded);
    const isPe = /^(?:PE|SUBA|ATH)/i.test(cleanCode) || /\bathlet|\btennis\b|\bgolf\b|\bswim|\bsoccer\b|\bfootball\b|\bbasketball\b|\bbaseball\b|\bsoftball\b|\bvolleyball\b|\bwrestling\b|\bdiving\b|\bcross\s*country\b|\btrack\b|\bpe\b|\bfitness\b|\boutdoor\b|\brecreation\b|\bwellness\b|\blifetime\b|\bskills[- ]based\b|\bpartners\s*pe\b|\btrainer\b|\bocpe\b|\bcheer\b|\bdrill\b|\bcolor\s*guard\b|\bjrotc\b/i.test(expanded);
    if (is3D) subject = 'finearts';
    else if (isHealth) subject = 'health';
    else if (isSpeech) subject = 'speech';
    else if (isPe) subject = 'pe';
    else if (isCS || isIntroPLTW) subject = 'tech';
    else if (isEngr) subject = 'elective';
    else if (/^ELA/i.test(cleanCode) || /\benglish\b|\bela\b|\blit(erature)?\b|\bcomposition\b|\bhumanities\b/i.test(expanded)) subject = 'english';
    else if (/^MTH/i.test(cleanCode) || /\balg(ebra)?\b|\bgeom(etry)?\b|\bcalc(ulus)?\b|\bstat(istics)?\b|\bmath\b|\bprecal|\baqr\b/i.test(expanded)) subject = 'math';
    else if (/^SCI/i.test(cleanCode) || /\bbio(logy)?\b|\bchem(istry)?\b|\bphys(ics)?\b|\banat(omy)?\b|\bastron|\bforens|\bpathophys|\bmicrobio|\bfood\s*sci|\banimal\s*sci|\bplant.*soil|\bipc\b|\benviron|\baquatic|\bearth\s*sys|\bscience\b/i.test(expanded)) subject = 'science';
    else if (/^SST/i.test(cleanCode) || /\bhist(ory)?\b|\bgeog(raphy)?\b|\bgov(ernment)?\b|\becon(omics)?\b/i.test(expanded)) subject = 'social';
    else if (/^(?:FLG|WLG)/i.test(cleanCode) || /\bspan(ish)?\b|\bfren(ch)?\b|\bchin(ese)?\b|sign\s*lang|\basl\b|\blatin\b/i.test(expanded)) subject = 'lote';
    else if (/^FNA/i.test(cleanCode) || /\bband\b|\borch(estra)?\b|\bchoir\b|\bart\b|\btheat(re|er)\b|\bdance\b|\bmusic\b|\bfloral\b/i.test(expanded)) subject = 'finearts';
    else if (/^TEC/i.test(cleanCode)) subject = 'tech';

    const isHalfYear = (subject === 'health' && !/health\s*science/i.test(expanded))
      || (subject === 'speech' && /prof(essional)?\.?\s*comm|comm(unication)?\s*app|intro.*speech/i.test(expanded))
      || /\bgov(ernment)?\b|\becon(omics)?\b|\bsociology\b|\bpsychology\b(?!.*ap)/i.test(expanded);
    const isBandOrDancePe = /\bband\b|\bdance\s*i\b|\bdrill\b|\bcolor\s*guard\b/i.test(expanded);

    return {
      name: rawName, tier: hTier, subject, dual: hDual,
      passfail: /\boffice\s*aide\b|\blibrary\s*aide\b|\bband\s*aide\b|\bpeer\s*tutor|\bwaiver\b|\boff\s*period\b|\bsat\s*prep\b/i.test(expanded),
      optOutEligible: /\bband\b|\borch|\bchoir\b|\btheat|\bdance\b|\bathlet|\btennis\b|\bcheer\b|\bguard\b|\bdrill\b|\btrainer\b/i.test(expanded),
      techWaiverEligible: is3D,
      peWaiverEligible: subject === 'finearts' && isBandOrDancePe,
      credits: 0.5,
      totalCredits: isHalfYear ? 0.5 : 1,
      ruleSource: 'FISD Official Rule',
    };
  }

  const SCHOOLS = [
    ['CHS', 'Centennial High School', 'Titans', '442-633', 'centennial', 'CHSAttendance@friscoisd.org'],
    ['EHS', 'Emerson High School', 'Mavericks', '440-629', 'emerson', 'EHSAttendance@friscoisd.org'],
    ['FHS', 'Frisco High School', 'Raccoons', '442-635', 'frisco', 'FHS_Attendance@friscoisd.org'],
    ['HHS', 'Heritage High School', 'Coyotes', '442-488', 'heritage', 'HHSAttendance@friscoisd.org'],
    ['IHS', 'Independence High School', 'Knights', '442-626', 'independence', 'IHSAttendance@friscoisd.org'],
    ['LTHS', 'Lebanon Trail High School', 'Trail Blazers', '440-001', 'lebanon-trail', 'LTHSAttendance@friscoisd.org'],
    ['LHS', 'Liberty High School', 'Redhawks', '445-579', 'liberty', 'LHSAttendance@friscoisd.org'],
    ['LSHS', 'Lone Star High School', 'Rangers', '442-638', 'lone-star', 'LSHSAttendance@friscoisd.org'],
    ['MHS', 'Memorial High School', 'Warriors', '440-416', 'memorial', 'MHSAttendance@friscoisd.org'],
    ['PCHS', 'Panther Creek High School', 'Panthers', '440-696', 'panther-creek', 'PCHSAttendance@friscoisd.org'],
    ['RHS', 'Reedy High School', 'Lions', '442-627', 'reedy', 'RHSAttendance@friscoisd.org'],
    ['WHS', 'Wakeland High School', 'Wolverines', '442-602', 'wakeland', 'WHSAttendance@friscoisd.org'],
  ].map(([code, name, mascot, ceeb, slug, email]) => ({
    code, name, level: 'high', mascot, ceeb, slug,
    url: `https://www.friscoisd.org/o/${slug}`,
    attendanceUrl: `https://www.friscoisd.org/o/${slug}/page/report-an-absence`,
    email,
  }));

  const MIDDLE_SCHOOLS = [
    ['CLMS', 'Clark Middle School', 'Cougars', 'clark', 'ClarkAttendance@friscoisd.org'],
    ['CMS', 'Cobb Middle School', 'Cyclones', 'cobb', 'CobbAttendance@friscoisd.org'],
    ['FMS', 'Fowler Middle School', 'Falcons', 'fowler', 'FowlerAttendance@friscoisd.org'],
    ['GMS', 'Griffin Middle School', 'Gators', 'griffin', 'gmsattendance@friscoisd.org'],
    ['HMS', 'Hunt Middle School', 'Huskies', 'hunt', 'HuntAttendance@friscoisd.org'],
    ['LMS', 'Lawler Middle School', 'Lions', 'lawler', 'LawlerAttendance@friscoisd.org'],
    ['MMS', 'Maus Middle School', 'Mustangs', 'maus', 'MausAttendance@friscoisd.org'],
    ['NMS', 'Nelson Middle School', 'Nighthawks', 'nelson', 'NelsonAttendance@friscoisd.org'],
    ['PMS', 'Pearson Middle School', 'Patriots', 'pearson', 'PearsonAttendance@friscoisd.org'],
    ['PHMS', 'Pioneer Heritage Middle School', 'Pioneers', 'pioneer-heritage', 'PioneerAttendance@friscoisd.org'],
    ['RMS', 'Roach Middle School', 'Raptors', 'roach', 'RoachAttendance@friscoisd.org'],
    ['SMS', 'Scoggins Middle School', 'Seahawks', 'scoggins', 'ScogginsAttendance@friscoisd.org'],
    ['STMS', 'Stafford Middle School', 'Spartans', 'stafford', 'StaffordAttendance@friscoisd.org'],
    ['TMS', 'Trent Middle School', 'Timberwolves', 'trent', 'TrentAttendance@friscoisd.org'],
    ['VMS', 'Vandeventer Middle School', 'Vikings', 'vandeventer', 'VMSAttendance@friscoisd.org'],
    ['WMS', 'Wester Middle School', 'Wildcats', 'wester', 'WesterAttendance@friscoisd.org'],
    ['WKMS', 'Wilkinson Middle School', 'Wolves', 'wilkinson', 'WilkinsonAttendance@friscoisd.org'],
    ['WRMS', 'Wortham Intermediate School', 'Wranglers', 'wortham', 'WorthamAttendance@friscoisd.org'],
  ].map(([code, name, mascot, slug, email]) => ({
    code, name, level: 'middle', mascot, slug,
    url: `https://www.friscoisd.org/o/${slug}`,
    attendanceUrl: `https://www.friscoisd.org/o/${slug}/page/report-an-absence`,
    email,
  }));

  const ELEMENTARY_SCHOOLS = [
    ['ALE', 'Allen Elementary', 'Alligators', 'allen', 'AllenAttendance@friscoisd.org'],
    ['ANE', 'Anderson Elementary', 'All-Stars', 'anderson', 'AndersonAttendance@friscoisd.org'],
    ['ASE', 'Ashley Elementary', 'Astronauts', 'ashley', 'AshleyAttendance@friscoisd.org'],
    ['BLE', 'Bledsoe Elementary', 'Bears', 'bledsoe', 'BledsoeAttendance@friscoisd.org'],
    ['BOE', 'Boals Elementary', 'Bulldogs', 'boals', 'BoalsAttendance@friscoisd.org'],
    ['BRE', 'Borchardt Elementary', 'Bears', 'borchardt', 'BorchardtAttendance@friscoisd.org'],
    ['BTE', 'Bright Academy', 'Stars', 'bright', 'BrightAttendance@friscoisd.org'],
    ['CAE', 'Carroll Elementary', 'Cardinals', 'carroll', 'CarrollAttendance@friscoisd.org'],
    ['CHE', 'Christie Elementary', 'Cougars', 'christie', 'ChristieAttendance@friscoisd.org'],
    ['CME', 'Comstock Elementary', 'Comets', 'comstock', 'ComstockAttendance@friscoisd.org'],
    ['CBE', 'Corbell Elementary', 'Cougars', 'corbell', 'CorbellAttendance@friscoisd.org'],
    ['CUE', 'Curtsinger Elementary', 'Colts', 'curtsinger', 'CurtsingerAttendance@friscoisd.org'],
    ['ELE', 'Elliott Elementary', 'Eagles', 'elliott', 'ElliottAttendance@friscoisd.org'],
    ['FIE', 'Fisher Elementary', 'Falcons', 'fisher', 'FisherAttendance@friscoisd.org'],
    ['GUE', 'Gunstream Elementary', 'Gators', 'gunstream', 'GunstreamAttendance@friscoisd.org'],
    ['HOE', 'Hosp Elementary', 'Hawks', 'hosp', 'HospAttendance@friscoisd.org'],
    ['ISE', 'Isbell Elementary', 'Eagles', 'isbell', 'IsbellAttendance@friscoisd.org'],
    ['LIE', 'Liscano Elementary', 'Lions', 'liscano', 'LiscanoAttendance@friscoisd.org'],
    ['MCE', 'McSpedden Elementary', 'Mavericks', 'mcspedden', 'McSpeddenAttendance@friscoisd.org'],
    ['MIE', 'Miller Elementary', 'Mustangs', 'miller', 'MillerAttendance@friscoisd.org'],
    ['MNE', 'Minett Elementary', 'Mariners', 'minett', 'MinettAttendance@friscoisd.org'],
    ['MOE', 'Mooneyham Elementary', 'Mustangs', 'mooneyham', 'MooneyhamAttendance@friscoisd.org'],
    ['NEE', 'Newman Elementary', 'Navigators', 'newman', 'NewmanAttendance@friscoisd.org'],
    ['NIE', 'Nichols Elementary', 'Knights', 'nichols', 'NicholsAttendance@friscoisd.org'],
    ['NOE', 'Norris Elementary', 'Navigators', 'norris', 'NorrisAttendance@friscoisd.org'],
    ['OGE', 'Ogle Elementary', 'Owls', 'ogle', 'OgleAttendance@friscoisd.org'],
    ['PHE', 'Phillips Elementary', 'Panthers', 'phillips', 'PhillipsAttendance@friscoisd.org'],
    ['PIE', 'Pink Elementary', 'Panthers', 'pink', 'PinkAttendance@friscoisd.org'],
    ['PUE', 'Purefoy Elementary', 'Pioneers', 'purefoy', 'PurefoyAttendance@friscoisd.org'],
    ['RIE', 'Riddle Elementary', 'Rangers', 'riddle', 'riddleattendance@friscoisd.org'],
    ['ROE', 'Robertson Elementary', 'Rockets', 'robertson', 'RobertsonAttendance@friscoisd.org'],
    ['RGE', 'Rogers Elementary', 'Roadrunners', 'rogers', 'RogersAttendance@friscoisd.org'],
    ['SCE', 'Scott Elementary', '', 'scott', 'ScottAttendance@friscoisd.org'],
    ['SEE', 'Sem Elementary', 'Stallions', 'sem', 'SemAttendance@friscoisd.org'],
    ['STE', 'Shawnee Trail Elementary', 'Trailblazers', 'shawnee-trail', 'ShawneeAttendance@friscoisd.org'],
    ['SME', 'Smith Elementary', 'Stars', 'smith', 'SmithAttendance@friscoisd.org'],
    ['SOE', 'Sonntag Elementary', 'Stallions', 'sonntag', 'SonntagAttendance@friscoisd.org'],
    ['SPE', 'Sparks Elementary', 'Sparks', 'sparks', 'SparksAttendance@friscoisd.org'],
    ['SRE', 'Spears Elementary', 'Stars', 'spears', 'SpearsAttendance@friscoisd.org'],
    ['TDE', 'Tadlock Elementary', 'Tigers', 'tadlock', 'TadlockAttendance@friscoisd.org'],
    ['TAE', 'Talley Elementary', 'Trailblazers', 'talley', 'TalleyAttendance@friscoisd.org'],
    ['TYE', 'Taylor Elementary', 'Tigers', 'taylor', 'TaylorAttendance@friscoisd.org'],
    ['VAE', 'Vaughn Elementary', 'Vikings', 'vaughn', 'VaughnAttendance@friscoisd.org'],
  ].map(([code, name, mascot, slug, email]) => ({
    code, name, level: 'elementary', mascot, slug,
    url: `https://www.friscoisd.org/o/${slug}`,
    attendanceUrl: `https://www.friscoisd.org/o/${slug}/page/report-an-absence`,
    email,
  }));

  const PROGRAM_CENTERS = [
    {
      code: 'FLEX', name: 'Frisco Flex', level: 'high', mascot: '', slug: 'flex',
      url: 'https://www.friscoisd.org/o/flex',
      attendanceUrl: 'https://www.friscoisd.org/o/flex/page/report-an-absence',
      email: '',
      aliases: ['frisco flex', 'flex'],
    },
    {
      code: 'CTEC', name: 'Career and Technical Education Center', level: 'high', mascot: '', slug: 'cte',
      url: 'https://www.friscoisd.org/o/cte',
      attendanceUrl: 'https://www.friscoisd.org/o/cte',
      email: '',
      aliases: ['career and technical education', 'career & technical education', 'ctec', 'cte'],
    },
    {
      code: 'ECS', name: 'Early Childhood School', level: 'elementary', mascot: '', slug: 'ecs',
      url: 'https://www.friscoisd.org/o/ecs',
      attendanceUrl: 'https://www.friscoisd.org/o/ecs',
      email: '',
      aliases: ['early childhood school', 'early childhood', 'ecs'],
    },
    {
      code: 'SOC', name: 'Student Opportunity Center', level: 'high', mascot: '', slug: 'soc',
      url: 'https://www.friscoisd.org/o/soc',
      attendanceUrl: 'https://www.friscoisd.org/o/soc',
      email: '',
      aliases: ['student opportunity center', 'student opportunity', 'soc'],
    },
  ];

  const PORTAL_URL = 'https://portal.friscoisd.org/ui/dashboard';
  const CANVAS_URL = 'https://fisd.instructure.com';

  const ALL_CAMPUSES = [...PROGRAM_CENTERS, ...SCHOOLS, ...MIDDLE_SCHOOLS, ...ELEMENTARY_SCHOOLS];
  const escRe = s => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const hasWord = (hay, needle) => !!needle && new RegExp(`(?:^|[^a-z0-9])${escRe(needle)}(?:$|[^a-z0-9])`, 'i').test(hay);
  const campusShort = s => s.name.replace(/\s+(high school|middle school|intermediate school|elementary|academy)$/i, '').trim().toLowerCase();

  function findCampusMatch(raw) {
    const low = String(raw || '').trim().toLowerCase().replace(/\s+/g, ' ');
    if (!low) return null;

    // 1. Exact full-name, code, or exact alias match across all lists first
    for (const s of ALL_CAMPUSES) {
      const nm = s.name.toLowerCase();
      if (low === s.code.toLowerCase() || low === nm) return { ...s };
      if (s.level === 'elementary' && low === `${nm} school`) return { ...s };
      if (s.code === 'WRMS' && (low === 'wortham middle school' || low === 'wortham middle')) return { ...s };
      if (s.code === 'BTE' && (low === 'bright elementary' || low === 'bright elementary school')) return { ...s };
      if (Array.isArray(s.aliases) && s.aliases.some(a => low === a.toLowerCase())) return { ...s };
    }

    // 2. Respect explicit level hints before substring/word-boundary matching
    const wantsElem = /\b(elementary|elem|ecc|early\s*childhood)\b/i.test(low);
    const wantsMid = /\b(middle|intermediate|ms|jr\.?\s*high)\b/i.test(low);
    const wantsHigh = /\b(high|hs)\b/i.test(low) && !wantsMid;
    const cleanLow = low.replace(/\b(?:frisco\s+isd|fisd)\b/g, ' ').replace(/\s+/g, ' ').trim();

    let bestPc = null, bestPcLen = 0;
    for (const s of PROGRAM_CENTERS) {
      if (wantsElem && s.level !== 'elementary') continue;
      if (wantsMid && s.level !== 'middle') continue;
      for (const a of (s.aliases || [])) {
        const al = a.toLowerCase();
        const hay = al.includes('frisco') ? low : cleanLow;
        if (hasWord(hay, al) && al.length > bestPcLen) {
          bestPc = s;
          bestPcLen = al.length;
        }
      }
    }
    if (bestPc) return { ...bestPc };

    let pool;
    if (wantsElem && !wantsMid && !wantsHigh) pool = ELEMENTARY_SCHOOLS;
    else if (wantsMid && !wantsElem && !wantsHigh) pool = MIDDLE_SCHOOLS;
    else if (wantsHigh && !wantsElem && !wantsMid) pool = SCHOOLS;
    else pool = [...SCHOOLS, ...MIDDLE_SCHOOLS, ...ELEMENTARY_SCHOOLS];

    // 3. Match longest word-boundary short name (preventing "heritage" beating "pioneer heritage",
    //    and preventing "frisco" / "sem" false positives)
    let best = null, bestLen = 0;
    for (const s of pool) {
      const short = campusShort(s);
      if (!short) continue;
      if (short === 'frisco' && !wantsHigh) continue;
      if (short.length <= 3 && !wantsElem && cleanLow !== short) continue;
      if (hasWord(cleanLow, short) && short.length > bestLen) {
        best = s;
        bestLen = short.length;
      }
    }
    return best ? { ...best } : null;
  }

  function getCampusInfo(campusName) {
    const raw = String(campusName || '').trim();
    const low = raw.toLowerCase();
    if (!raw || low === 'frisco isd' || low === 'fisd') {
      return {
        code: 'FISD', name: 'Frisco ISD', level: 'high', mascot: '', slug: 'fisd',
        url: 'https://www.friscoisd.org', attendanceUrl: 'https://www.friscoisd.org',
        email: 'attendance@friscoisd.org',
      };
    }
    const matched = findCampusMatch(raw);
    if (matched) return matched;

    const level = /\belementary\b|\belem\b|\becc\b|early\s*childhood/i.test(raw)
      ? 'elementary'
      : /\bmiddle\b|\bintermediate\b|\bms\b|\bjr\.?\s*high\b/i.test(raw)
        ? 'middle'
        : 'high';
    return {
      code: 'FISD',
      name: raw,
      level,
      mascot: '',
      slug: 'fisd',
      url: 'https://www.friscoisd.org',
      attendanceUrl: 'https://www.friscoisd.org',
      email: 'attendance@friscoisd.org',
    };
  }

  const schoolByName = name => {
    const raw = String(name || '').trim();
    if (!raw) return null;
    const low = raw.toLowerCase();
    if (low === 'frisco isd' || low === 'fisd') return null;
    const matched = findCampusMatch(raw);
    if (matched) return matched;
    if (/\b(elementary|elem|middle|intermediate|high|academy|school|ecc|ctec)\b/i.test(raw)) return getCampusInfo(raw);
    return null;
  };

  function getSchoolLevel(grade, campus, override = 'auto') {
    const ov = String(override || '').trim().toLowerCase();
    if (ov === 'elementary' || ov === 'middle' || ov === 'high') return ov;
    if (grade != null && String(grade).trim() !== '') {
      const gs = String(grade).trim().toUpperCase();
      if (/^(PK|PRE-?K|ECSE|EE|K|KG|KINDER|KINDERGARTEN)$/.test(gs)) return 'elementary';
      const m = gs.match(/\d+/);
      if (m) {
        const n = Number(m[0]);
        if (n >= 0 && n <= 5) return 'elementary';
        if (n >= 6 && n <= 8) return 'middle';
        if (n >= 9 && n <= 12) return 'high';
      }
    }
    const camp = String(campus || '').trim();
    if (camp) {
      if (/\belementary\b|\belem\b|\becc\b|early\s*childhood/i.test(camp)) return 'elementary';
      if (/\bmiddle\b|\bintermediate\b|\bms\b|\bjr\.?\s*high\b/i.test(camp)) return 'middle';
      if (/\bhigh\b|\bhs\b|\bctec\b/i.test(camp)) return 'high';
      const matched = schoolByName(camp);
      if (matched?.level) return matched.level;
    }
    return 'high';
  }

  function formatGradeMark(val, schoolLevel = 'high') {
    if (val == null || val === '') return { display: '—', tone: 'neutral', numeric: null, gradeClass: 'g-none' };
    const str = String(val).trim();
    if (!str || /^[-—]+$|^n\/?a$|^ng$|^x$/i.test(str)) {
      return { display: '—', tone: 'neutral', numeric: null, gradeClass: 'g-none' };
    }
    const stripped = str.replace(/%$/, '').trim();
    if (/^-?\d+(\.\d+)?$/.test(stripped)) {
      const n = Number(stripped);
      if (!isNaN(n)) {
        // FISD Elementary 4-point standards rubric (exact integer 1-4)
        if (schoolLevel === 'elementary' && Number.isInteger(n) && n >= 1 && n <= 4 && !str.includes('%') && !str.includes('.')) {
          if (n === 4) return { display: '4', tone: 'great', numeric: null, gradeClass: 'g-a' };
          if (n === 3) return { display: '3', tone: 'good', numeric: null, gradeClass: 'g-b' };
          if (n === 2) return { display: '2', tone: 'warn', numeric: null, gradeClass: 'g-c' };
          return { display: '1', tone: 'bad', numeric: null, gradeClass: 'g-f' };
        }
        const rounded = Math.round(n * 10) / 10;
        const display = Math.round(rounded * 10) % 10 === 0 ? String(Math.round(rounded)) : rounded.toFixed(1);
        if (rounded >= 90) return { display, tone: 'great', numeric: rounded, gradeClass: 'g-a' };
        if (rounded >= 80) return { display, tone: 'good', numeric: rounded, gradeClass: 'g-b' };
        if (rounded >= 70) return { display, tone: 'warn', numeric: rounded, gradeClass: 'g-c' };
        return { display, tone: 'bad', numeric: rounded, gradeClass: 'g-f' };
      }
    }
    const u = str.toUpperCase();
    // Letter grades A+..F
    if (/^A[+-]?$/.test(u)) return { display: u, tone: 'great', numeric: LETTER_TO_NUM[u] ?? 95, gradeClass: 'g-a' };
    if (/^B[+-]?$/.test(u)) return { display: u, tone: 'good', numeric: LETTER_TO_NUM[u] ?? 85, gradeClass: 'g-b' };
    if (/^C[+-]?$/.test(u)) return { display: u, tone: 'warn', numeric: LETTER_TO_NUM[u] ?? 75, gradeClass: 'g-c' };
    if (/^D[+-]$/.test(u)) return { display: u, tone: 'warn', numeric: 65, gradeClass: 'g-c' };
    if (u === 'F') return { display: 'F', tone: 'bad', numeric: 55, gradeClass: 'g-f' };
    // FISD Elementary Standards Marks: E (Excellent/Exceeds), M (Mastered), S (Satisfactory), P (Progressing/Pass), D (Developing), N (Needs Improvement), U (Unsatisfactory)
    if (/^E[+-]?$/.test(u) || u === 'M' || u === 'MS') return { display: u, tone: 'great', numeric: null, gradeClass: 'g-a' };
    if (/^S[+-]?$/.test(u) || u === 'P') return { display: u, tone: 'good', numeric: null, gradeClass: 'g-b' };
    if (u === 'D' || /^N[+-]?$/.test(u) || u === 'I' || u === 'INC') return { display: u, tone: 'warn', numeric: null, gradeClass: 'g-c' };
    if (u === 'U') return { display: 'U', tone: 'bad', numeric: null, gradeClass: 'g-f' };
    return { display: str, tone: 'neutral', numeric: null, gradeClass: 'g-none' };
  }

  /* Seasonal / Holiday Dynamic Theme Engine (America/Chicago local date — Harmonized with OG DeetWiz Blue Flare!) */
  const SEASONAL_THEMES_RAW = [
    {
      id: 'birthday', name: 'Happy Birthday!', shortName: 'Birthday', badge: 'Birthday', icon: '🎂',
      range: 'Your Birthday',
      flareA: '#0A84FF', flareB: '#FF5C8D', flareC: '#FFD60A',
      glow1: 'rgba(255, 92, 141, 0.24)', glow2: 'rgba(255, 214, 10, 0.18)',
      glowLight1: 'rgba(244, 63, 120, 0.16)', glowLight2: 'rgba(245, 158, 11, 0.14)',
      particleKind: 'birthday', particleCount: 14,
      confettiColors: ['#0A84FF', '#FF5C8D', '#FFD60A', '#30D158', '#BF5AF2', '#38BDF8'],
      confettiShape: 'birthday',
    },
    {
      id: 'newyears', name: "New Year's Celebration", shortName: "New Year's", badge: "New Year's", icon: '✨',
      range: 'Dec 30 – Jan 3',
      flareA: '#0A84FF', flareB: '#5E5CE6', flareC: '#F5F9FF',
      glow1: 'rgba(10, 132, 255, 0.24)', glow2: 'rgba(94, 92, 230, 0.17)',
      glowLight1: 'rgba(10, 132, 255, 0.18)', glowLight2: 'rgba(94, 92, 230, 0.13)',
      particleKind: 'spark', particleCount: 12,
      confettiColors: ['#0A84FF', '#F5C451', '#F5F9FF', '#64D2FF', '#7C6CF0'],
      confettiShape: 'star',
    },
    {
      id: 'christmas', name: 'Holiday Cheer', shortName: 'Christmas', badge: 'Holidays', icon: '🎄',
      range: 'Dec 18 – Dec 26',
      flareA: '#FF453A', flareB: '#30D158', flareC: '#FFD60A',
      glow1: 'rgba(255, 69, 58, 0.20)', glow2: 'rgba(48, 209, 88, 0.18)',
      glowLight1: 'rgba(220, 38, 38, 0.14)', glowLight2: 'rgba(22, 163, 74, 0.13)',
      particleKind: 'christmas', particleCount: 13,
      confettiColors: ['#FF453A', '#30D158', '#FFD60A', '#F5F9FF', '#64D2FF'],
      confettiShape: 'snowflake',
    },
    {
      id: 'winter', name: 'Crisp Frost', shortName: 'Winter', badge: 'Crisp Frost', icon: '❄️',
      range: 'Dec 1 – Dec 17 · Dec 27 – Dec 29 · Jan 4 – Jan 31',
      flareA: '#0A84FF', flareB: '#64D2FF', flareC: '#F0F8FF',
      glow1: 'rgba(10, 132, 255, 0.22)', glow2: 'rgba(100, 210, 255, 0.18)',
      glowLight1: 'rgba(10, 132, 255, 0.16)', glowLight2: 'rgba(56, 189, 248, 0.15)',
      particleKind: 'snow', particleCount: 12,
      confettiColors: ['#FFFFFF', '#BAE6FD', '#64D2FF', '#0A84FF', '#E0F2FE'],
      confettiShape: 'snowflake',
    },
    {
      id: 'valentines', name: "Valentine's Glow", shortName: "Valentine's", badge: "Valentine's", icon: '💖',
      range: 'Feb 10 – Feb 15',
      flareA: '#0A84FF', flareB: '#FF5C8D', flareC: '#FFE4EE',
      glow1: 'rgba(255, 92, 141, 0.20)', glow2: 'rgba(10, 132, 255, 0.17)',
      glowLight1: 'rgba(244, 63, 120, 0.15)', glowLight2: 'rgba(10, 132, 255, 0.13)',
      particleKind: 'heart', particleCount: 10,
      confettiColors: ['#FF5C8D', '#FF85B3', '#FFE4EE', '#F43F5E', '#38BDF8'],
      confettiShape: 'heart',
    },
    {
      id: 'spring', name: 'Spring Bloom', shortName: 'Spring', badge: 'Spring Bloom', icon: '🌸',
      range: 'Mar 1 – May 10',
      flareA: '#0A84FF', flareB: '#38BDF8', flareC: '#FF9EC7',
      glow1: 'rgba(56, 189, 248, 0.20)', glow2: 'rgba(255, 133, 179, 0.16)',
      glowLight1: 'rgba(14, 165, 233, 0.15)', glowLight2: 'rgba(244, 114, 182, 0.13)',
      particleKind: 'petal', particleCount: 11,
      confettiColors: ['#FF9EC7', '#FBCFE8', '#38BDF8', '#34D399', '#FDE68A'],
      confettiShape: 'petal',
    },
    {
      id: 'finals', name: 'Exams Lock-In', shortName: 'Exams', badge: 'Exams Lock-In', icon: '⚡',
      range: 'May 11 – May 21',
      flareA: '#0A84FF', flareB: '#30D158', flareC: '#E2F5FF',
      glow1: 'rgba(10, 132, 255, 0.22)', glow2: 'rgba(48, 209, 88, 0.16)',
      glowLight1: 'rgba(10, 132, 255, 0.16)', glowLight2: 'rgba(40, 199, 80, 0.13)',
      particleKind: 'spark', particleCount: 10,
      confettiColors: ['#0A84FF', '#30D158', '#64D2FF', '#F5C451', '#7C6CF0'],
      confettiShape: 'star',
    },
    {
      id: 'endofschool', name: 'End of School & Grad', shortName: 'End of School', badge: 'End of School', icon: '🎓',
      range: 'Last Day & Graduation Week',
      flareA: '#0A84FF', flareB: '#FFD60A', flareC: '#F5F9FF',
      glow1: 'rgba(255, 214, 10, 0.22)', glow2: 'rgba(10, 132, 255, 0.18)',
      glowLight1: 'rgba(245, 158, 11, 0.16)', glowLight2: 'rgba(10, 132, 255, 0.14)',
      particleKind: 'grad', particleCount: 13,
      confettiColors: ['#FFD60A', '#0A84FF', '#F5F9FF', '#38BDF8', '#30D158'],
      confettiShape: 'star',
    },
    {
      id: 'summer', name: 'Summer Break', shortName: 'Summer', badge: 'Summer Break', icon: '☀️',
      range: 'Jun 1 – Aug 9',
      flareA: '#0A84FF', flareB: '#38BDF8', flareC: '#FDE68A',
      glow1: 'rgba(56, 189, 248, 0.22)', glow2: 'rgba(251, 191, 36, 0.16)',
      glowLight1: 'rgba(14, 165, 233, 0.16)', glowLight2: 'rgba(245, 158, 11, 0.13)',
      particleKind: 'sunbeam', particleCount: 10,
      confettiColors: ['#FDE68A', '#38BDF8', '#FB923C', '#0A84FF', '#34D399'],
      confettiShape: 'sun',
    },
    {
      id: 'backtoschool', name: 'Back to School', shortName: 'Back to School', badge: 'Back to School', icon: '🎒',
      range: 'Aug 10 – Sep 15',
      flareA: '#0A84FF', flareB: '#5E5CE6', flareC: '#E8F3FF',
      glow1: 'rgba(10, 132, 255, 0.24)', glow2: 'rgba(94, 92, 230, 0.16)',
      glowLight1: 'rgba(10, 132, 255, 0.17)', glowLight2: 'rgba(94, 92, 230, 0.13)',
      particleKind: 'prism', particleCount: 10,
      confettiColors: ['#0A84FF', '#5E5CE6', '#38BDF8', '#30D158', '#FFD60A'],
      confettiShape: 'classic',
    },
    {
      id: 'autumn', name: 'Autumn Harvest', shortName: 'Autumn', badge: 'Autumn Harvest', icon: '🍁',
      range: 'Sep 16 – Oct 19 · Nov 1 – Nov 20',
      flareA: '#0A84FF', flareB: '#F59E0B', flareC: '#FDE68A',
      glow1: 'rgba(245, 158, 11, 0.18)', glow2: 'rgba(10, 132, 255, 0.17)',
      glowLight1: 'rgba(217, 119, 6, 0.14)', glowLight2: 'rgba(10, 132, 255, 0.13)',
      particleKind: 'leaf', particleCount: 11,
      confettiColors: ['#F59E0B', '#EA580C', '#DC2626', '#FDE68A', '#D97706'],
      confettiShape: 'leaf',
    },
    {
      id: 'halloween', name: 'Spooky Season', shortName: 'Halloween', badge: 'Spooky Season', icon: '🎃',
      range: 'Oct 20 – Oct 31',
      flareA: '#FF7A18', flareB: '#0A84FF', flareC: '#FFE8C2',
      glow1: 'rgba(255, 122, 24, 0.20)', glow2: 'rgba(10, 132, 255, 0.17)',
      glowLight1: 'rgba(249, 115, 22, 0.15)', glowLight2: 'rgba(10, 132, 255, 0.13)',
      particleKind: 'ember', particleCount: 12,
      confettiColors: ['#FF7A18', '#A855F7', '#FDE047', '#0A84FF', '#FB923C'],
      confettiShape: 'star',
    },
    {
      id: 'thanksgiving', name: 'Thanksgiving Warmth', shortName: 'Thanksgiving', badge: 'Thanksgiving', icon: '🍂',
      range: 'Nov 21 – Nov 30',
      flareA: '#0A84FF', flareB: '#F59E0B', flareC: '#FEF3C7',
      glow1: 'rgba(245, 158, 11, 0.18)', glow2: 'rgba(10, 132, 255, 0.16)',
      glowLight1: 'rgba(217, 119, 6, 0.14)', glowLight2: 'rgba(10, 132, 255, 0.12)',
      particleKind: 'leaf', particleCount: 10,
      confettiColors: ['#F59E0B', '#EA580C', '#FEF3C7', '#D97706', '#B45309'],
      confettiShape: 'leaf',
    },
    {
      id: 'classic', name: 'DeetWiz Signature', shortName: 'Signature', badge: 'Signature', icon: '✦',
      range: 'Always available',
      flareA: '#0A84FF', flareB: '#5E5CE6', flareC: '#F5F9FF',
      glow1: 'rgba(10, 132, 255, 0.22)', glow2: 'rgba(94, 92, 230, 0.16)',
      glowLight1: 'rgba(10, 132, 255, 0.16)', glowLight2: 'rgba(94, 92, 230, 0.12)',
      particleKind: 'none', particleCount: 0,
      confettiColors: ['#0A84FF', '#38BDF8', '#30D158', '#5E5CE6', '#FF9F0A', '#FF5C8D'],
      confettiShape: 'classic',
    },
  ];
  const SEASONAL_THEMES = SEASONAL_THEMES_RAW.map(t => ({ ...t }));
  const SEASONAL_MAP = {};
  for (const t of SEASONAL_THEMES) {
    SEASONAL_MAP[t.id] = t;
    Object.defineProperty(SEASONAL_THEMES, t.id, { value: t, enumerable: false, configurable: true });
  }

  function chicagoMonthDay(date = new Date()) {
    const dt = date instanceof Date && !isNaN(date) ? date : new Date(date || Date.now());
    try {
      const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago', month: 'numeric', day: 'numeric', year: 'numeric' }).formatToParts(dt);
      const m = Number(parts.find(p => p.type === 'month')?.value);
      const d = Number(parts.find(p => p.type === 'day')?.value);
      const y = Number(parts.find(p => p.type === 'year')?.value);
      if (m >= 1 && m <= 12 && d >= 1 && d <= 31) return { month: m, day: d, year: y };
    } catch { }
    return { month: dt.getMonth() + 1, day: dt.getDate(), year: dt.getFullYear() };
  }

  function getActiveSeason(date = new Date(), overrideId = 'auto', birthdayMmDd = '') {
    const ov = String(overrideId || 'auto').trim().toLowerCase();
    if (ov && ov !== 'auto' && SEASONAL_MAP[ov]) return SEASONAL_MAP[ov];
    const { month: m, day: d, year: y } = chicagoMonthDay(date);
    const bday = String(birthdayMmDd || '').trim();
    if (/^\d{2}-\d{2}$/.test(bday)) {
      const todayMmDd = `${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      if (bday === todayMmDd) return SEASONAL_MAP.birthday;
    }
    if ((m === 12 && d >= 30) || (m === 1 && d <= 3)) return SEASONAL_MAP.newyears;
    if (m === 12 && d >= 18 && d <= 26) return SEASONAL_MAP.christmas;
    if ((m === 12 && d <= 29) || (m === 1 && d >= 4)) return SEASONAL_MAP.winter;
    if (m === 2 && d >= 10 && d <= 15) return SEASONAL_MAP.valentines;
    if (m === 3 || m === 4 || (m === 5 && d <= 10)) return SEASONAL_MAP.spring;
    const iso = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    // 2026-27 FISD last day is May 14, 2027 (summer break through Aug 10, 2027); 2027-28 last day is May 19, 2028
    if (y === 2027 && m === 5 && d >= 14 && d <= 26) return SEASONAL_MAP.endofschool;
    if (iso >= '2027-05-27' && iso <= '2027-08-10') return SEASONAL_MAP.summer;
    if (y === 2028 && m === 5 && d >= 19 && d <= 31) return SEASONAL_MAP.endofschool;
    if (y !== 2027 && y !== 2028 && m === 5 && d >= 22 && d <= 31) return SEASONAL_MAP.endofschool;
    if (m === 5 && d >= 11 && d <= 21) return SEASONAL_MAP.finals;
    if (m === 6 || m === 7 || (m === 8 && d <= 9)) return SEASONAL_MAP.summer;
    if ((m === 8 && d >= 10) || (m === 9 && d <= 15)) return SEASONAL_MAP.backtoschool;
    if (m === 10 && d >= 20 && d <= 31) return SEASONAL_MAP.halloween;
    if (m === 11 && d >= 21 && d <= 30) return SEASONAL_MAP.thanksgiving;
    if ((m === 9 && d >= 16) || (m === 10 && d <= 19) || (m === 11 && d <= 20)) return SEASONAL_MAP.autumn;
    return SEASONAL_MAP.classic;
  }

  // Official 2026-27 Frisco ISD Student Instructional Calendar grading periods
  const GRADING_PERIODS = [
    { key: 'q1', sem: 's1', name: 'Q1', long: 'Quarter 1', start: '2026-08-12', end: '2026-10-08' },
    { key: 'q2', sem: 's1', name: 'Q2', long: 'Quarter 2', start: '2026-10-14', end: '2026-12-18' },
    { key: 'q3', sem: 's2', name: 'Q3', long: 'Quarter 3', start: '2027-01-05', end: '2027-03-05' },
    { key: 'q4', sem: 's2', name: 'Q4', long: 'Quarter 4', start: '2027-03-08', end: '2027-05-14' },
  ];

  /** Resolve official FISD quarter & semester from America/Chicago calendar date (Dec 19 - Jan 4 Winter Break stays S1/Q2!) */
  function calendarPeriod(date = new Date()) {
    const { year, month, day } = chicagoMonthDay(date);
    const iso = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const q3Start = GRADING_PERIODS[2].start;
    if (iso >= GRADING_PERIODS[0].start && iso <= '2027-07-31') {
      if (iso < q3Start) {
        const q = iso >= GRADING_PERIODS[1].start ? 'q2' : 'q1';
        return { quarter: q, semester: 's1', s2Started: false, iso };
      }
      const q = iso >= GRADING_PERIODS[3].start ? 'q4' : 'q3';
      return { quarter: q, semester: 's2', s2Started: true, iso };
    }
    // Generic multi-year FISD calendar fallback (Fall: Aug-Dec = S1; Spring: Jan 5 - Jul = S2)
    if (month >= 8) return { quarter: month >= 10 && (month > 10 || day >= 14) ? 'q2' : 'q1', semester: 's1', s2Started: false, iso };
    if (month === 1 && day < 5) return { quarter: 'q2', semester: 's1', s2Started: false, iso };
    return { quarter: (month > 3 || (month === 3 && day >= 8)) ? 'q4' : 'q3', semester: 's2', s2Started: true, iso };
  }

  // type: school | holiday | exam | deadline | info
  const CALENDAR = [
    { date: '2026-08-12', title: 'First day of school', type: 'school' },
    { date: '2026-09-07', end: '2026-09-08', title: 'Labor Day / Staff Development — no school', type: 'holiday' },
    { date: '2026-10-01', title: 'FAFSA opens (seniors must submit FAFSA/TASFA/opt-out to graduate)', type: 'deadline' },
    { date: '2026-10-09', end: '2026-10-13', title: 'October Break — no school', type: 'holiday' },
    { date: '2026-11-23', end: '2026-11-27', title: 'Thanksgiving Break', type: 'holiday' },
    { date: '2026-12-18', title: 'Last day before Winter Break (end of fall semester)', type: 'school' },
    { date: '2026-12-21', end: '2027-01-04', title: 'Winter Break (Jan 4: Staff Development / Student Holiday)', type: 'holiday' },
    { date: '2027-01-05', title: 'Classes resume — spring semester begins', type: 'school' },
    { date: '2027-01-18', title: 'MLK Jr. Day — no school', type: 'holiday' },
    { date: '2027-02-12', title: 'Last day to change 2027-28 course requests', type: 'deadline' },
    { date: '2027-02-12', end: '2027-02-15', title: "Presidents' Day / Staff Development — no school", type: 'holiday' },
    { date: '2027-03-15', end: '2027-03-19', title: 'Spring Break', type: 'holiday' },
    { date: '2027-03-26', title: 'Bad-weather make-up day (school only if needed)', type: 'info' },
    { date: '2027-04-01', title: 'Seniors: community service hours due in Xello', type: 'deadline' },
    { date: '2027-04-16', title: 'Bad-weather make-up day (school only if needed)', type: 'info' },
    { date: '2027-04-30', title: 'Staff Development / Student Holiday — no school', type: 'holiday' },
    { date: '2027-05-01', title: 'College Decision Day', type: 'deadline' },
    { date: '2027-05-03', end: '2027-05-14', title: 'AP Exams', type: 'exam' },
    { date: '2027-05-14', title: 'Last day of school 🎉', type: 'school' },
    // Approved 2027-28 FISD Instructional Calendar key dates
    { date: '2027-08-11', title: 'First day of school (2027–28)', type: 'school' },
    { date: '2027-09-06', end: '2027-09-07', title: 'Labor Day / Student Holiday — no school', type: 'holiday' },
    { date: '2027-10-08', end: '2027-10-12', title: 'Fall Break — no school', type: 'holiday' },
    { date: '2027-11-22', end: '2027-11-26', title: 'Thanksgiving Break', type: 'holiday' },
    { date: '2027-12-20', end: '2028-01-04', title: 'Winter Break & Staff Development (classes resume Jan 5, 2028)', type: 'holiday' },
    { date: '2028-01-17', title: 'MLK Jr. Day — no school', type: 'holiday' },
    { date: '2028-02-18', end: '2028-02-21', title: "Presidents' Day / Student Holiday — no school", type: 'holiday' },
    { date: '2028-03-13', end: '2028-03-17', title: 'Spring Break', type: 'holiday' },
    { date: '2028-04-14', title: 'Student Holiday — no school', type: 'holiday' },
    { date: '2028-04-17', end: '2028-04-18', title: 'Bad-weather make-up days (school only if needed)', type: 'info' },
    { date: '2028-05-19', title: 'Last day of school / Graduation (2027–28) 🎉', type: 'school' },
  ];

  const AP_EXAMS = [
    ['2027-05-03', 'AM', 'Human Geography'], ['2027-05-03', 'AM', 'Physics C: Mechanics'], ['2027-05-03', 'PM', 'Biology'], ['2027-05-03', 'PM', 'Italian Language and Culture'],
    ['2027-05-04', 'AM', 'Business with Personal Finance'], ['2027-05-04', 'AM', 'US Government and Politics'], ['2027-05-04', 'PM', 'European History'], ['2027-05-04', 'PM', 'Microeconomics'],
    ['2027-05-05', 'AM', 'Cybersecurity'], ['2027-05-05', 'AM', 'English Literature and Composition'], ['2027-05-05', 'PM', 'Physics 1'], ['2027-05-05', 'PM', 'Physics C: Electricity and Magnetism'],
    ['2027-05-06', 'AM', 'French Language and Culture'], ['2027-05-06', 'AM', 'Physics 2'], ['2027-05-06', 'AM', 'World History: Modern'], ['2027-05-06', 'PM', 'African American Studies'], ['2027-05-06', 'PM', 'Chemistry'],
    ['2027-05-07', 'AM', 'German Language and Culture'], ['2027-05-07', 'AM', 'US History'], ['2027-05-07', 'PM', 'Macroeconomics'],
    ['2027-05-10', 'AM', 'Calculus AB'], ['2027-05-10', 'AM', 'Calculus BC'], ['2027-05-10', 'PM', 'Music Theory'], ['2027-05-10', 'PM', 'Seminar'],
    ['2027-05-11', 'AM', 'Japanese Language and Culture'], ['2027-05-11', 'AM', 'Precalculus'], ['2027-05-11', 'PM', 'Statistics'],
    ['2027-05-12', 'AM', 'English Language and Composition'], ['2027-05-12', 'PM', 'Art History'], ['2027-05-12', 'PM', 'Computer Science A'],
    ['2027-05-13', 'AM', 'Spanish Language and Culture'], ['2027-05-13', 'PM', 'Chinese Language and Culture'], ['2027-05-13', 'PM', 'Environmental Science'],
    ['2027-05-14', 'AM', 'Comparative Government and Politics'], ['2027-05-14', 'AM', 'Computer Science Principles'], ['2027-05-14', 'AM', 'Spanish Literature and Culture'],
    ['2027-05-14', 'PM', 'Latin'], ['2027-05-14', 'PM', 'Psychology'],
  ].map(([date, session, name]) => ({ date, session, name }));

  const EOCS = [
    { key: 'eng1', name: 'English I' }, { key: 'eng2', name: 'English II' }, { key: 'alg1', name: 'Algebra I' },
    { key: 'bio', name: 'Biology' }, { key: 'ush', name: 'U.S. History' },
  ];

  // From "What to Expect in High School Guidance" — Academic Guide pp. 11-13
  const GRADE_CHECKLIST = {
    9: ['Challenge yourself — consider an advanced course or a suggested first AP', 'Join at least one club or organization', 'Build relationships with teachers, counselors & sponsors', 'Start logging community service hours in Xello (100 hrs = graduation cord)', 'Pass English I, Algebra I & Biology EOCs', 'Review your 4-year plan for 10th–12th grade', 'Look into Dual Credit admission criteria if interested'],
    10: ['Keep grades strong & work toward leadership roles', 'Take career assessments in Xello', 'Start your resume in Xello', 'Pass the English II EOC', 'Take the PSAT in October (practice year)', 'Link College Board to Khan Academy for free SAT practice', 'Consider the optional ASVAB', 'GPA Opt-Out form (only if weighted GPA > 5.0)', 'Ask CTEC/CTE teachers about Industry Based Certifications', 'Plan junior & senior year courses'],
    11: ['Junior-year transcript is what colleges see — finish strong', 'Attend FISD College Week & college fairs', 'Visit 2–3 colleges (2 excused absences for juniors)', 'Take the PSAT/NMSQT in October (National Merit year)', 'Take the school-day SAT in March (free for all juniors)', 'Review Texas Automatic Admission (Top 10%) criteria', 'Narrow your college list', 'Register with the NCAA if you may play in college', 'Pass the US History EOC', 'GPA Opt-Out form (only if weighted GPA > 5.0)'],
    12: ['Apply to 3–5 colleges before Thanksgiving', 'Create a Parchment account to send transcripts', 'Track admissions, financial aid & scholarship deadlines', 'Retake SAT/ACT if needed & send scores', 'Review TSIA requirements & exemptions', 'Submit the FAFSA (opens Oct 1 — required to graduate)', 'Apply for the Frisco Education Foundation Scholarship', 'Explore scholarships in Xello', 'Submit community service hours by April 1', 'Choose your college by May 1', 'Request your final transcript be sent', 'Graduate! 🎓'],
  };

  const FAQ = [
    { q: 'How is my FISD weighted GPA calculated?', a: 'Each semester grade earns points by course tier. Tier III (AP/IB) = 6.0 at 100, Tier II (Advanced/Dual Credit/PLTW) = 5.5 at 100, Tier I (on-level) = 5.0 at 100. Every point below 100 subtracts 0.1. Anything below 70 earns 0. The GPA is the average of all semester points, calculated to three decimals (five for valedictorian/salutatorian).' },
    { q: 'How is the unweighted GPA calculated?', a: 'On a 4.0 scale using semester grades: 90–100 = 4.0, 80–89 = 3.0, 70–79 = 2.0, below 70 = 0. All courses count equally.' },
    { q: 'Do 2-credit courses count more?', a: 'Yes. For courses earning two credits (e.g., some practicums or double-blocked courses), the grade is counted twice in both weighted and unweighted GPA.' },
    { q: 'How does dual credit get weighted?', a: 'Dual credit is Tier II (5.5 scale). Beginning with the Class of 2030, dual credit courses are weighted as Tier III. DC MATH 2415 (Calc III) and MATH 2320 (Diff Eq) are already Tier III.' },
    { q: 'What is NOT included in GPA?', a: 'Pass/fail courses (office/band/library aide, peer tutoring, SAT prep, driver\'s ed), local credits, Credit by Exam / Exam for Acceleration, and concurrent college courses that are not FISD-approved dual credit.' },
    { q: 'What is the optional GPA exclusion (opt-out)?', a: 'Juniors and seniors with 2 prior years in a program may exclude one credit per year of Band, Choir, Orchestra, Theatre/Tech Theatre, Dance/Drill, Color Guard, Athletics/Manager, Athletic Trainer or Cheer from weighted GPA. Only recommended if your weighted GPA is 5.0 or higher. Submit the GPA Opt-Out form by the campus deadline.' },
    { q: 'What does it take to pass a class / earn credit?', a: 'A 70 or above earns 0.5 credit per semester. If you fail one semester but pass the other, you can "average pass" the course if the two semester grades average 70 or higher.' },
    { q: 'What GPA do I need to be an Honor Graduate?', a: 'A weighted GPA of at least 4.0 (no rounding) at the end of the 3rd quarter of senior year.' },
    { q: 'Can I drop an Advanced or AP class?', a: 'Advanced, AP, IB and GT classes may only be dropped at the 6-week mark or at the end of the semester, depending on availability. Course requests can be changed through February 12; after that no level changes are allowed.' },
    { q: 'What are the graduation requirements?', a: '26 credits on the Foundation High School Program + Endorsement with Distinguished Level of Achievement, the 5 EOCs (English I, English II, Algebra I, Biology, US History), and submitting the FAFSA/TASFA/opt-out form.' },
    { q: 'How does grade classification work?', a: '10th grade = 6+ credits, 11th = 12+ credits, 12th = 18+ credits, determined at the start of each school year.' },
    { q: 'What scores exempt me from the TSI?', a: 'SAT: 530+ Math (math exemption) and 480+ EBRW (reading/writing exemption). ACT (on/after Feb 15, 2023): 22+ Math and 40+ combined English + Reading (no composite score required); pre-Feb 15, 2023: 23 composite with 19+ Math and 19+ English.' },
    { q: 'How do community service cords work?', a: 'Complete 100 hours of volunteer service in grades 9–12 (including summers), outside the school day, for a non-profit or community organization. Log hours in Xello by April 1 of your senior year.' },
    { q: 'How are transfer letter grades converted?', a: 'A+ = 98, A = 95, A- = 91, B+ = 88, B = 85, B- = 81, C+ = 78, C = 75, C- = 71. A "D" with credit becomes a "P".' },
  ];

  const LETTER_TO_NUM = { 'A+': 98, 'A': 95, 'A-': 91, 'B+': 88, 'B': 85, 'B-': 81, 'C+': 78, 'C': 75, 'C-': 71 };

  const LINKS = [
    { group: 'Daily', name: 'Home Access Center', url: 'https://hac.friscoisd.org/HomeAccess/', desc: 'Official grades, attendance, transcript' },
    { group: 'Daily', name: 'Canvas', url: 'https://fisd.instructure.com/', desc: 'Assignments & course materials' },
    { group: 'Daily', name: 'Frisco ISD Portal (Xello)', url: 'https://portal.friscoisd.org/ui/dashboard', desc: 'Student Portal, Xello & district apps' },
    { group: 'Daily', name: 'Frisco ISD', url: 'https://www.friscoisd.org', desc: 'District news, calendars, schools' },
    { group: 'Daily', name: 'Desmos Calculator', url: 'https://www.desmos.com/calculator', desc: 'Graphing calculator (used on STAAR/SAT)' },
    { group: 'Testing', name: 'College Board', url: 'https://www.collegeboard.org', desc: 'SAT, PSAT, AP scores' },
    { group: 'Testing', name: 'AP Classroom', url: 'https://apclassroom.collegeboard.org', desc: 'AP Daily videos & progress checks' },
    { group: 'Testing', name: 'Khan Academy SAT', url: 'https://www.khanacademy.org/test-prep/digital-sat', desc: 'Free official SAT practice' },
    { group: 'Testing', name: 'Bluebook', url: 'https://bluebook.collegeboard.org', desc: 'Digital SAT/AP practice tests' },
    { group: 'Testing', name: 'ACT', url: 'https://www.act.org', desc: 'ACT registration & prep' },
    { group: 'Testing', name: 'Texas STAAR / EOC', url: 'https://tea.texas.gov/assessment-and-accountability/student-assessment-overview', desc: 'EOC info & released tests' },
    { group: 'College', name: 'ApplyTexas', url: 'https://www.applytexas.org', desc: 'Texas public university applications' },
    { group: 'College', name: 'Common App', url: 'https://www.commonapp.org', desc: '1,000+ colleges' },
    { group: 'College', name: 'FAFSA', url: 'https://studentaid.gov/h/apply-for-aid/fafsa', desc: 'Required to graduate (or TASFA/opt-out)' },
    { group: 'College', name: 'Parchment', url: 'https://www.parchment.com', desc: 'Send official FISD transcripts' },
    { group: 'College', name: 'My Texas Future', url: 'https://www.mytexasfuture.org/', desc: 'Top 10%, TEXAS Grant, TSI (formerly College for All Texans)' },
    { group: 'College', name: 'AP Credit Policy Search', url: 'https://apstudents.collegeboard.org/getting-credit-placement/search-policies', desc: 'Which colleges give AP credit' },
    { group: 'College', name: 'Collin College', url: 'https://www.collin.edu', desc: 'Dual credit & Collin EDGE partner' },
    { group: 'College', name: 'NCAA Eligibility Center', url: 'https://web3.ncaa.org/ecwr3/', desc: 'Register if you may play in college' },
  ];

  const api = {
    TIERS, SUBJECTS, GRAD_REQS, ENDORSEMENTS, CATALOG, COURSE_CODES, OFFICIAL_LIST, guessCourse,
    GRADING_PERIODS, calendarPeriod,
    SCHOOLS, MIDDLE_SCHOOLS, ELEMENTARY_SCHOOLS, PROGRAM_CENTERS, schoolByName, getCampusInfo,
    getSchoolLevel, formatGradeMark,
    SEASONAL_THEMES, getActiveSeason,
    PORTAL_URL, CANVAS_URL, CALENDAR, AP_EXAMS, EOCS, GRADE_CHECKLIST, FAQ, LETTER_TO_NUM, LINKS,
  };
  return api;
})();

window.FISD_DATA = window.FISD;
window.SEASONAL_THEMES = window.FISD.SEASONAL_THEMES;
window.getActiveSeason = window.FISD.getActiveSeason;
