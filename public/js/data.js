/* =========================================================================
   DeetWiz — Frisco ISD reference data
   Source: FISD High School Academic Guide & Course Catalog 2026-2027,
   FISD 2026-27 calendar, College Board 2027 AP schedule.
   ========================================================================= */
window.FISD = (() => {
  const TIERS = {
    1: { short: 'I', name: 'Tier I', desc: 'On-level and all other courses', max: 5.0 },
    2: { short: 'II', name: 'Tier II', desc: 'Advanced, Dual Credit*, PLTW (DE/AE/CEA/EDD), Academic Decathlon, Independent Study & Mentorship', max: 5.5 },
    3: { short: 'III', name: 'Tier III', desc: 'AP, IB, DC MATH 2415 Calc III / MATH 2320 Diff Eq, Computer Science III Advanced', max: 6.0 },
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
    ['Multivariable Calculus', 2, 'math'], ['College Readiness Math', 1, 'math'], ['IB Math', 3, 'math'],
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
    ['Computer Science I', 1, 'tech'], ['Computer Science I Advanced', 2, 'tech'], ['AP Computer Science Principles', 3, 'lote'],
    ['AP Computer Science A', 3, 'math'], ['Computer Science III Advanced', 3, 'elective'],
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
    ['Fashion Design I', 1, 'elective'], ['Interior Design I', 1, 'elective'], ['Introduction to Esports', 1, 'elective'],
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

  // Official 2026-27 Frisco ISD Course Catalog code mapping (exact codes from friscoisd.org/o/fisd/page/2026-27-course-catalog)
  const COURSE_CODES = {
    ELA11500Y: { name: 'GT Humanities I / English I Advanced', tier: 2, subject: 'english', credits: 0.5 },
    ELA11200Y: { name: 'English I Advanced', tier: 2, subject: 'english', credits: 0.5 },
    ELA11100Y: { name: 'English I', tier: 1, subject: 'english', credits: 0.5 },
    ELA12200Y: { name: 'English II Advanced', tier: 2, subject: 'english', credits: 0.5 },
    ELA12100Y: { name: 'English II', tier: 1, subject: 'english', credits: 0.5 },
    MTH11200Y: { name: 'Algebra I Advanced', tier: 2, subject: 'math', credits: 0.5 },
    MTH11100Y: { name: 'Algebra I', tier: 1, subject: 'math', credits: 0.5 },
    MTH12200Y: { name: 'Algebra II Advanced', tier: 2, subject: 'math', credits: 0.5 },
    MTH12100Y: { name: 'Algebra II', tier: 1, subject: 'math', credits: 0.5 },
    MTH21200Y: { name: 'Geometry Advanced', tier: 2, subject: 'math', credits: 0.5 },
    MTH21100Y: { name: 'Geometry', tier: 1, subject: 'math', credits: 0.5 },
    SCI11200Y: { name: 'Biology Advanced', tier: 2, subject: 'science', credits: 0.5 },
    SCI11100Y: { name: 'Biology', tier: 1, subject: 'science', credits: 0.5 },
    SST11500Y: { name: 'AP Human Geography', tier: 3, subject: 'social', credits: 0.5 },
    CATE03742Y: { name: 'PLTW Introduction to Engineering Design', tier: 1, subject: 'tech', credits: 0.5 },
    CATE03743Y: { name: 'PLTW Principles of Engineering', tier: 1, subject: 'elective', credits: 0.5 },
    CATE03744Y: { name: 'PLTW Civil Engineering & Architecture', tier: 2, subject: 'elective', credits: 0.5 },
    CATE03745Y: { name: 'PLTW Aerospace Engineering', tier: 2, subject: 'elective', credits: 0.5 },
    CATE03746Y: { name: 'PLTW Digital Electronics', tier: 2, subject: 'elective', credits: 0.5 },
    CATE03749Y: { name: 'PLTW Engineering Design & Development', tier: 2, subject: 'elective', credits: 0.5 },
    TEC21200Y: { name: 'Computer Science I Advanced', tier: 2, subject: 'tech', credits: 0.5 },
    TEC21100Y: { name: 'Computer Science I', tier: 1, subject: 'tech', credits: 0.5 },
    TEC22400Y: { name: '3D Modeling & Animation', tier: 1, subject: 'finearts', credits: 0.5, techWaiverEligible: true },
    CATE11210Y: { name: 'Survey of Business, Marketing & Finance', tier: 1, subject: 'elective', credits: 0.5 },
  };

  function expandHacTitle(raw) {
    return String(raw || '')
      .replace(/\s*\b[SF]\d+\s*@[A-Za-z0-9_-]+\b/gi, '')
      .replace(/\s*@[A-Za-z0-9_-]+\b/gi, '')
      .replace(/\bengr\b/gi, 'Engineering')
      .replace(/\bdes\b/gi, 'Design')
      .replace(/\banim\b/gi, 'Animation')
      .replace(/\bcomp\s*sci\b/gi, 'Computer Science')
      .replace(/\bhum\s*geo\b/gi, 'Human Geography')
      .replace(/\bbus\s*mktg\b/gi, 'Business Marketing')
      .replace(/\bprof\.?\s*comm(unications)?\b/gi, 'Professional Communications')
      .replace(/\bintro\b/gi, 'Introduction')
      .replace(/\badv\b/gi, 'Advanced')
      .replace(/\b1\b/g, 'I').replace(/\b2\b/g, 'II').replace(/\b3\b/g, 'III').replace(/\b4\b/g, 'IV')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function guessCourse(name, code = '') {
    const rawName = String(name || '').trim();
    const cleanCode = String(code || '').trim().split(/\s|-/)[0].toUpperCase();

    // 0. Zero-credit district waivers (e.g., "Tech Waiver- Sem 1") never add credits or GPA weight
    if (/\bwaiver\b/i.test(rawName)) {
      return {
        name: rawName, tier: 1, subject: 'elective', dual: false, passfail: true, optOutEligible: false,
        credits: 0, isWaiver: true, waiverSatisfies: /tech/i.test(rawName) ? 'tech' : /\bpe\b|phys/i.test(rawName) ? 'pe' : null,
        ruleSource: 'FISD Zero-Credit Waiver',
      };
    }

    // 1. Exact Frisco ISD Course Catalog Code match (highest authority!)
    if (cleanCode && COURSE_CODES[cleanCode]) {
      const m = COURSE_CODES[cleanCode];
      return { dual: false, passfail: false, optOutEligible: false, ...m, code: cleanCode, ruleSource: `FISD Catalog (${cleanCode})` };
    }

    const expanded = expandHacTitle(rawName);
    const n = expanded.toLowerCase();

    // 2. Strict FISD Tier Rules (2026-27 Academic Guide pp. 35-37)
    // Tier III: AP, IB, DC MATH 2415/2320, CS III Advanced
    // Tier II: Advanced, GT, Honors, Dual Credit (Tier III for 2030+), Academic Decathlon, ISM,
    //          and ONLY upper-level PLTW (Civil, Aerospace, Digital Electronics, Engineering Design & Development)
    // Tier I: On-level, PLTW Intro to Engineering Design (IED), PLTW Principles of Engineering (POE), all other courses
    const isUpperPLTW = /civil\s*eng|aerospace\s*eng|digital\s*elec|engineering\s*design\s*(&|and)\s*dev|\b(cea|edd)\b/i.test(expanded);
    const isIntroPLTW = /intro(duction)?\s*(to\s*)?eng(ineering)?\s*des|\bied\b|principles\s*of\s*eng(ineering)?|\bpoe\b/i.test(expanded);
    let hTier = 1, hDual = false;
    if (/\bap\b|\bib\b|calc(ulus)?\s*iii|2415|2320|computer\s*science\s*iii/i.test(expanded)) hTier = 3;
    else if (!isIntroPLTW && (/\badvanced\b|\bgt\b|\bhonors\b|acad(emic)?\s*dec|mentorship/i.test(expanded) || isUpperPLTW)) hTier = 2;
    if (/\bdc\b|\bdual\b/i.test(expanded)) { hDual = true; if (hTier < 2) hTier = 2; }

    // 3. Catalog name match (using expanded HAC title so "3d Modeling Anim", "Computer Science 1 Adv", "PLTW Intro Engr Des" all match!)
    const exact = CATALOG.find(c => c.name.toLowerCase() === n);
    if (exact) return { ...exact, techWaiverEligible: /3d modeling/i.test(exact.name), ruleSource: 'FISD Catalog' };
    if (n.length > 3) {
      const contained = CATALOG.filter(c => c.name.toLowerCase().includes(n) && (isIntroPLTW ? c.tier === 1 : c.tier >= hTier)).sort((a, b) => a.name.length - b.name.length)[0];
      if (contained) return { ...contained, tier: isIntroPLTW ? 1 : Math.max(contained.tier, hTier), dual: contained.dual || hDual, techWaiverEligible: /3d modeling/i.test(contained.name), ruleSource: 'FISD Catalog' };
      const sub = CATALOG.filter(c => n.includes(c.name.toLowerCase()) && (isIntroPLTW ? c.tier === 1 : c.tier >= hTier)).sort((a, b) => b.name.length - a.name.length)[0];
      if (sub) return { ...sub, tier: isIntroPLTW ? 1 : Math.max(sub.tier, hTier), dual: sub.dual || hDual, techWaiverEligible: /3d modeling/i.test(sub.name), ruleSource: 'FISD Catalog' };
    }

    // 4. Subject detection with strict word boundaries (Computer Science & Engineering checked BEFORE English & Science!)
    let subject = 'elective';
    const isCS = /computer\s*science|\bcs\s*[i123]|\bcybersecurity|mobile\s*app|digital\s*media|a\/v\s*prod|business\s*info|web\s*tech|survey\s*of\s*info/i.test(expanded);
    const isEngr = /engineering|\bpltw\b/i.test(expanded);
    const is3D = /3d\s*modeling/i.test(expanded);
    if (is3D) subject = 'finearts';
    else if (isCS || isIntroPLTW) subject = 'tech';
    else if (isEngr) subject = 'elective';
    else if (/^ELA/i.test(cleanCode) || /\benglish\b|\bela\b|\blit(erature)?\b|\bcomposition\b|\bhumanities\b/i.test(expanded)) subject = 'english';
    else if (/^MTH/i.test(cleanCode) || /\balg(ebra)?\b|\bgeom(etry)?\b|\bcalc(ulus)?\b|\bstat(istics)?\b|\bmath\b|\bprecal/i.test(expanded)) subject = 'math';
    else if (/^SCI/i.test(cleanCode) || /\bbio(logy)?\b|\bchem(istry)?\b|\bphys(ics)?\b|\banat(omy)?\b|\bastron|\bforens|\bipc\b|\benviron|\baquatic|\bearth\s*sys|\bscience\b/i.test(expanded)) subject = 'science';
    else if (/^SST/i.test(cleanCode) || /\bhist(ory)?\b|\bgeog(raphy)?\b|\bgov(ernment)?\b|\becon(omics)?\b/i.test(expanded)) subject = 'social';
    else if (/\bspan(ish)?\b|\bfren(ch)?\b|\bchin(ese)?\b|sign\s*lang|\basl\b|\blatin\b/i.test(expanded)) subject = 'lote';
    else if (/\bband\b|\borch(estra)?\b|\bchoir\b|\bart\b|\btheat(re|er)\b|\bdance\b|\bmusic\b|\bfloral\b/i.test(expanded)) subject = 'finearts';
    else if (/\bathlet|\btennis\b|\bgolf\b|\bswim|\bsoccer\b|\bfootball\b|\bbasketball\b|\btrack\b|\bpe\b|\bfitness\b|\bcheer\b|\bdrill\b/i.test(expanded)) subject = 'pe';
    else if (/^health/i.test(expanded)) subject = 'health';
    else if (/prof(essional)?\s*comm|\bspeech\b|\bdebate\b|\bavid\b|\bseminar\b/i.test(expanded)) subject = 'speech';
    else if (/^TEC/i.test(cleanCode)) subject = 'tech';

    return {
      name: rawName, tier: hTier, subject, dual: hDual,
      passfail: /\baide\b|\btutor\b|\bwaiver\b|\boff\s*period\b/i.test(expanded),
      optOutEligible: /\bband\b|\borch|\bchoir\b|\btheat|\bdance\b|\bathlet|\btennis\b|\bcheer\b|\bguard\b|\bdrill\b/i.test(expanded),
      techWaiverEligible: is3D,
      credits: 0.5,
      ruleSource: 'FISD Tier Rule',
    };
  }

  /** Official UT Austin automatic admission policy (checked against admissions.utexas.edu) */
  const UT_AUSTIN_POLICY = {
    pct: 5,
    terms: 'Summer/Fall 2026 – Spring 2028',
    reviewed: 'Dec 2026',
    url: 'https://admissions.utexas.edu/apply/review-decision-process/',
    note: 'Applies to Texas applicants for 2026–2028 entry terms; automatic admission guarantees university admission, not a specific major. Future cycles: cutoff not yet announced.',
  };

  const SCHOOLS = [
    { code: 'CHS', name: 'Centennial High School', mascot: 'Titans', ceeb: '442-633', slug: 'centennial-high-school', url: 'https://www.friscoisd.org/o/centennial-high-school', email: 'CHS_Attendance@friscoisd.org' },
    { code: 'EHS', name: 'Emerson High School', mascot: 'Mavericks', ceeb: '440-629', slug: 'emerson-high-school', url: 'https://www.friscoisd.org/o/emerson-high-school', email: 'EHS_Attendance@friscoisd.org' },
    { code: 'FHS', name: 'Frisco High School', mascot: 'Raccoons', ceeb: '442-635', slug: 'frisco-high-school', url: 'https://www.friscoisd.org/o/frisco-high-school', email: 'FHS_Attendance@friscoisd.org' },
    { code: 'HHS', name: 'Heritage High School', mascot: 'Coyotes', ceeb: '442-488', slug: 'heritage-high-school', url: 'https://www.friscoisd.org/o/heritage-high-school', email: 'HHS_Attendance@friscoisd.org' },
    { code: 'IHS', name: 'Independence High School', mascot: 'Knights', ceeb: '442-626', slug: 'independence-high-school', url: 'https://www.friscoisd.org/o/independence-high-school', email: 'IHS_Attendance@friscoisd.org' },
    { code: 'LTHS', name: 'Lebanon Trail High School', mascot: 'Trail Blazers', ceeb: '440-001', slug: 'lebanon-trail-high-school', url: 'https://www.friscoisd.org/o/lebanon-trail-high-school', email: 'LTHS_Attendance@friscoisd.org' },
    { code: 'LHS', name: 'Liberty High School', mascot: 'Redhawks', ceeb: '445-579', slug: 'liberty-high-school', url: 'https://www.friscoisd.org/o/liberty-high-school', email: 'LHS_Attendance@friscoisd.org' },
    { code: 'LSHS', name: 'Lone Star High School', mascot: 'Rangers', ceeb: '442-638', slug: 'lone-star-high-school', url: 'https://www.friscoisd.org/o/lone-star-high-school', email: 'LSHS_Attendance@friscoisd.org' },
    { code: 'MHS', name: 'Memorial High School', mascot: 'Warriors', ceeb: '440-416', slug: 'memorial-high-school', url: 'https://www.friscoisd.org/o/memorial-high-school', email: 'MHS_Attendance@friscoisd.org' },
    { code: 'PCHS', name: 'Panther Creek High School', mascot: 'Panthers', ceeb: '440-696', slug: 'panther-creek-high-school', url: 'https://www.friscoisd.org/o/panther-creek-high-school', email: 'PCHS_Attendance@friscoisd.org' },
    { code: 'RHS', name: 'Reedy High School', mascot: 'Lions', ceeb: '442-627', slug: 'reedy-high-school', url: 'https://www.friscoisd.org/o/reedy-high-school', email: 'RHS_Attendance@friscoisd.org' },
    { code: 'WHS', name: 'Wakeland High School', mascot: 'Wolverines', ceeb: '442-602', slug: 'wakeland-high-school', url: 'https://www.friscoisd.org/o/wakeland-high-school', email: 'WHS_Attendance@friscoisd.org' },
  ];
  const PORTAL_URL = 'https://portal.friscoisd.org/ui/dashboard';
  const CANVAS_URL = 'https://fisd.instructure.com';
  const schoolByName = name => {
    const n = String(name || '').toLowerCase();
    return SCHOOLS.find(s => n.includes(s.name.replace(' High School', '').toLowerCase()) || n === s.code.toLowerCase()) || null;
  };

  // type: school | holiday | exam | deadline | info
  const CALENDAR = [
    { date: '2026-08-12', title: 'First day of school', type: 'school' },
    { date: '2026-09-07', end: '2026-09-08', title: 'Labor Day / Staff Development — no school', type: 'holiday' },
    { date: '2026-10-01', title: 'FAFSA opens (seniors must submit FAFSA/TASFA/opt-out to graduate)', type: 'deadline' },
    { date: '2026-10-09', end: '2026-10-13', title: 'October Break — no school', type: 'holiday' },
    { date: '2026-11-23', end: '2026-11-27', title: 'Thanksgiving Break', type: 'holiday' },
    { date: '2026-12-18', title: 'Last day before Winter Break (end of fall semester)', type: 'school' },
    { date: '2026-12-21', end: '2027-01-04', title: 'Winter Break', type: 'holiday' },
    { date: '2027-01-05', title: 'Classes resume — spring semester begins', type: 'school' },
    { date: '2027-01-18', title: 'MLK Jr. Day — no school', type: 'holiday' },
    { date: '2027-02-12', title: 'Last day to change 2027-28 course requests', type: 'deadline' },
    { date: '2027-02-12', end: '2027-02-15', title: "Presidents' Day / Staff Development — no school", type: 'holiday' },
    { date: '2027-03-15', end: '2027-03-19', title: 'Spring Break', type: 'holiday' },
    { date: '2027-03-26', title: 'Bad-weather make-up day (school only if needed)', type: 'info' },
    { date: '2027-04-01', title: 'Seniors: community service hours due in Xello', type: 'deadline' },
    { date: '2027-04-16', title: 'Bad-weather make-up day (school only if needed)', type: 'info' },
    { date: '2027-05-01', title: 'College Decision Day', type: 'deadline' },
    { date: '2027-05-03', end: '2027-05-14', title: 'AP Exams', type: 'exam' },
    { date: '2027-05-14', title: 'Last day of school 🎉', type: 'school' },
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
    { q: 'When is class rank published?', a: 'Rank is published only for students in the top 10% at the end of each semester (seniors also at the start of the year). The lowest weighted GPA for the top 10% and each quartile is posted in the Student Portal. Juniors, sophomores and freshmen see this in February and June.' },
    { q: 'What GPA do I need to be an Honor Graduate?', a: 'A weighted GPA of at least 4.0 (no rounding) at the end of the 3rd quarter of senior year.' },
    { q: 'What is Top 10% automatic admission?', a: `Texas students in the top 10% of their graduating class (with the Distinguished Level of Achievement) qualify for automatic admission to Texas public universities. Per UT Austin Admissions (reviewed ${UT_AUSTIN_POLICY.reviewed}), UT Austin requires the top ${UT_AUSTIN_POLICY.pct}% for ${UT_AUSTIN_POLICY.terms} entry terms (guarantees university admission, not a specific major; future cycles are announced annually).` },
    { q: 'Can I drop an Advanced or AP class?', a: 'Advanced, AP, IB and GT classes may only be dropped at the 6-week mark or at the end of the semester, depending on availability. Course requests can be changed through February 12; after that no level changes are allowed.' },
    { q: 'What are the graduation requirements?', a: '26 credits on the Foundation High School Program + Endorsement with Distinguished Level of Achievement, the 5 EOCs (English I, English II, Algebra I, Biology, US History), and submitting the FAFSA/TASFA/opt-out form.' },
    { q: 'How does grade classification work?', a: '10th grade = 6+ credits, 11th = 12+ credits, 12th = 18+ credits, determined at the start of each school year.' },
    { q: 'What scores exempt me from the TSI?', a: 'SAT: 530+ Math (math exemption) and 480+ EBRW (reading/writing exemption). ACT: 23 composite with at least 19 on both Math and English.' },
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
    { group: 'Testing', name: 'Texas STAAR / EOC', url: 'https://tea.texas.gov/student-assessment', desc: 'EOC info & released tests' },
    { group: 'College', name: 'ApplyTexas', url: 'https://www.applytexas.org', desc: 'Texas public university applications' },
    { group: 'College', name: 'Common App', url: 'https://www.commonapp.org', desc: '1,000+ colleges' },
    { group: 'College', name: 'FAFSA', url: 'https://studentaid.gov/h/apply-for-aid/fafsa', desc: 'Required to graduate (or TASFA/opt-out)' },
    { group: 'College', name: 'Parchment', url: 'https://www.parchment.com', desc: 'Send official FISD transcripts' },
    { group: 'College', name: 'College for All Texans', url: 'https://www.collegeforalltexans.com', desc: 'Top 10%, TEXAS Grant, TSI' },
    { group: 'College', name: 'AP Credit Policy Search', url: 'https://apstudents.collegeboard.org/getting-credit-placement/search-policies', desc: 'Which colleges give AP credit' },
    { group: 'College', name: 'Collin College', url: 'https://www.collin.edu', desc: 'Dual credit & Collin EDGE partner' },
    { group: 'College', name: 'NCAA Eligibility Center', url: 'https://web3.ncaa.org/ecwr3/', desc: 'Register if you may play in college' },
  ];

  return { TIERS, SUBJECTS, GRAD_REQS, ENDORSEMENTS, CATALOG, COURSE_CODES, UT_AUSTIN_POLICY, guessCourse, SCHOOLS, schoolByName, PORTAL_URL, CANVAS_URL, CALENDAR, AP_EXAMS, EOCS, GRADE_CHECKLIST, FAQ, LETTER_TO_NUM, LINKS };
})();
