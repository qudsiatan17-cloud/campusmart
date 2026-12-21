/**
 * Curated CampusMart catalogue for the seed.
 *
 * Every entry couples its title to the correct category, a realistic
 * whole-rupee price band and a specific description, so category filters,
 * breadcrumbs and product photographs always agree with the listing.
 * Variants (edition, condition, colour, package) make repeated listings
 * read as distinct offers from different vendors.
 */
export type CatalogEntry = {
  title: string;
  categoryId: string;
  minRs: number;
  maxRs: number;
  blurb: string;
  variants: string[];
};

const book = ["Like New", "Lightly Used", "With Solved Notes", "Latest Edition", "Hardcover", "Paperback"];
const merch = ["Black", "Navy", "Charcoal", "Olive", "Maroon", "Grey"];
const gear = ["Standard", "Premium", "Pro", "Compact", "Travel Edition", "Gift Packed"];
const service = ["Standard Package", "Express Delivery", "With Revisions", "Student Rate", "Premium Package", "Same-Week Slot"];

const e = (
  title: string,
  categoryId: string,
  minRs: number,
  maxRs: number,
  blurb: string,
  variants: string[],
): CatalogEntry => ({ title, categoryId, minRs, maxRs, blurb, variants });

export const CATALOG: CatalogEntry[] = [
  // ---- Computing books ----
  e("Data Structures and Algorithms", "cat-computing", 1200, 2800, "Covers arrays, trees, graphs and sorting with worked examples and past-paper questions.", book),
  e("Operating Systems: Concepts and Practice", "cat-computing", 1500, 3200, "Processes, scheduling, memory management and file systems explained with diagrams.", book),
  e("Object Oriented Programming in Java", "cat-computing", 900, 2200, "Classes, inheritance and design patterns with lab exercises for every chapter.", book),
  e("Database Management Systems", "cat-computing", 1300, 3000, "ER modelling, normalisation and SQL with a complete semester project walkthrough.", book),
  e("Computer Networks", "cat-computing", 1400, 3100, "Layered architecture, routing and transport protocols with packet-tracing labs.", book),
  e("Software Engineering", "cat-computing", 1100, 2600, "Requirements, UML, testing and project management for semester projects.", book),
  e("Web Development Handbook", "cat-computing", 1000, 2400, "HTML, CSS, JavaScript and modern frameworks in one practical reference.", book),
  e("Introduction to Artificial Intelligence", "cat-computing", 1600, 3500, "Search, knowledge representation and intelligent agents with clear illustrations.", book),
  e("Machine Learning Fundamentals", "cat-computing", 1800, 3800, "Regression, classification and model evaluation with Python notebooks.", book),
  e("Deep Learning with Python", "cat-computing", 2000, 4200, "Neural networks, CNNs and sequence models built step by step in Keras.", book),
  e("Computer Vision Essentials", "cat-computing", 1700, 3600, "Image processing, feature detection and object recognition fundamentals.", book),
  e("Digital Logic Design", "cat-computing", 900, 2100, "Boolean algebra, combinational and sequential circuits with lab manual.", book),
  e("Compiler Construction", "cat-computing", 1300, 2900, "Lexical analysis, parsing and code generation with a working mini-compiler.", book),
  e("Theory of Automata", "cat-computing", 800, 1900, "Finite automata, regular languages and Turing machines with solved problems.", book),
  e("Python Programming for Beginners", "cat-computing", 700, 1800, "A gentle first programming book with campus-style practice problems.", book),
  e("C++ Programming: From Problem Analysis to Design", "cat-computing", 1100, 2500, "Structured problem solving and OOP in modern C++.", book),
  // ---- Mathematics & physics ----
  e("Engineering Mathematics", "cat-mathematics", 1000, 2400, "Differential equations, Laplace transforms and numerical methods for engineers.", book),
  e("Calculus and Analytical Geometry", "cat-mathematics", 900, 2200, "Limits, derivatives and integrals with hundreds of solved exercises.", book),
  e("Linear Algebra", "cat-mathematics", 850, 2000, "Vector spaces, eigenvalues and linear transformations made visual.", book),
  e("Probability and Statistics", "cat-mathematics", 900, 2100, "Distributions, estimation and hypothesis testing with real data sets.", book),
  e("Discrete Mathematics", "cat-mathematics", 800, 1900, "Logic, sets, combinatorics and graph theory for computing students.", book),
  e("Numerical Analysis", "cat-mathematics", 950, 2200, "Root finding, interpolation and numerical integration with MATLAB examples.", book),
  e("Engineering Physics", "cat-physics", 950, 2300, "Mechanics, waves, optics and modern physics for first-year engineers.", book),
  e("University Physics with Modern Physics", "cat-physics", 1800, 3900, "The complete calculus-based physics reference with problem sets.", book),
  e("Electric Circuits", "cat-physics", 1200, 2700, "Circuit analysis, AC steady state and two-port networks.", book),
  e("Signals and Systems", "cat-physics", 1300, 2900, "Continuous and discrete signals, Fourier and Laplace analysis.", book),
  // ---- Mechanics / engineering ----
  e("Mechanics of Materials", "cat-mechanics", 1200, 2800, "Stress, strain, torsion and bending with design-oriented examples.", book),
  e("Engineering Mechanics: Statics", "cat-mechanics", 1100, 2600, "Equilibrium, trusses and friction with free-body diagram practice.", book),
  e("Engineering Mechanics: Dynamics", "cat-mechanics", 1100, 2600, "Kinematics and kinetics of particles and rigid bodies.", book),
  e("Thermodynamics: An Engineering Approach", "cat-mechanics", 1600, 3400, "Energy, entropy and power cycles with real-world case studies.", book),
  e("Fluid Mechanics", "cat-mechanics", 1400, 3000, "Fluid statics, Bernoulli equation and pipe flow analysis.", book),
  e("Practical Electronics", "cat-electronics", 900, 2100, "Components, soldering and circuit building for the electronics lab.", book),
  // ---- Business ----
  e("Principles of Marketing", "cat-business", 1000, 2300, "Consumer behaviour, segmentation and digital marketing strategy.", book),
  e("Financial Accounting", "cat-business", 950, 2200, "Journal entries to financial statements with practice sets.", book),
  e("Microeconomics", "cat-business", 850, 2000, "Supply, demand, market structures and game theory basics.", book),
  e("Business Communication", "cat-business", 700, 1700, "Professional writing, presentations and workplace communication.", book),
  e("Entrepreneurship: Starting a Campus Venture", "cat-business", 800, 1900, "Idea validation, business models and pitching for student founders.", book),
  e("Human Resource Management", "cat-business", 900, 2100, "Recruitment, training and performance management in practice.", book),
  // ---- Clothing ----
  e("University Hoodie", "cat-clothing", 2200, 3800, "Heavy fleece hoodie with embroidered university crest, kangaroo pocket.", merch),
  e("Custom University T-Shirt", "cat-clothing", 900, 1600, "Breathable cotton tee with your society or department print.", merch),
  e("Society Polo Shirt", "cat-clothing", 1400, 2400, "Pique polo with embroidered society logo, regular fit.", merch),
  e("Department Varsity Jacket", "cat-clothing", 3500, 5500, "Wool-blend varsity jacket with department patches.", merch),
  e("Campus Cap", "cat-clothing", 600, 1100, "Adjustable six-panel cap with embroidered initials.", merch),
  e("Lab Coat", "cat-clothing", 1100, 1900, "Full-sleeve white lab coat with three pockets, easy-iron fabric.", merch),
  // ---- Accessories ----
  e("Campus Backpack", "cat-accessories", 2400, 4500, "Padded 15.6-inch laptop sleeve, water-repellent shell, three compartments.", merch),
  e("Student Notebook A5", "cat-accessories", 250, 600, "200 ruled pages, lay-flat spiral binding, pocket for handouts.", merch),
  e("Desk Organizer", "cat-accessories", 800, 1600, "Bamboo tray with phone slot, pen holders and cable channel.", gear),
  e("Premium Steel Water Bottle 1L", "cat-accessories", 1100, 2100, "Double-wall insulated steel bottle, keeps drinks cold for 18 hours.", merch),
  e("Laptop Stand", "cat-accessories", 1600, 3200, "Aluminium stand with six height levels and fold-flat design.", gear),
  e("Phone Holder for Desk", "cat-accessories", 500, 1200, "Weighted aluminium phone stand with adjustable viewing angle.", gear),
  e("Scientific Calculator fx-991", "cat-accessories", 2800, 4200, "552 functions, natural textbook display, solar plus battery.", gear),
  e("Geometry Box Set", "cat-accessories", 350, 750, "Complete drafting set with compass, protractor and set squares.", merch),
  e("USB Flash Drive 64GB", "cat-accessories", 900, 1500, "USB 3.2 metal flash drive with keyring loop.", gear),
  e("Wired Earphones with Mic", "cat-accessories", 700, 1400, "In-ear earphones with inline microphone for online classes.", gear),
  // ---- Electronics ----
  e("Wireless Mouse", "cat-electronics", 1400, 2800, "2.4 GHz silent-click mouse with 18-month battery life.", gear),
  e("Mechanical Keyboard", "cat-electronics", 4500, 9000, "Hot-swappable switches, aluminium frame, per-key backlight.", gear),
  e("USB-C Hub 7-in-1", "cat-electronics", 2600, 4800, "HDMI, two USB-A, SD reader and 100W pass-through charging.", gear),
  e("Wireless Earbuds", "cat-electronics", 2800, 5500, "Bluetooth 5.3 earbuds with charging case and clear call microphones.", gear),
  e("Bluetooth Speaker", "cat-electronics", 2200, 4200, "Portable speaker with deep bass and 12-hour playback.", merch),
  e("Power Bank 20000mAh", "cat-electronics", 2600, 4500, "Fast-charging power bank with dual output and digital display.", merch),
  e("Webcam 1080p", "cat-electronics", 3200, 5800, "Full HD webcam with privacy shutter for online presentations.", merch),
  e("Laptop Cooling Pad", "cat-electronics", 1500, 2900, "Dual-fan cooling pad with adjustable height and USB hub.", merch),
  e("HDMI Cable 2m", "cat-electronics", 450, 900, "Braided 4K HDMI cable with gold-plated connectors.", merch),
  e("Arduino Starter Kit", "cat-electronics", 3500, 6500, "Uno board, sensors, motors and project guide for embedded labs.", merch),
  // ---- Design services ----
  e("Logo Design Service", "cat-design", 1500, 5000, "Three logo concepts, source files and two revision rounds.", service),
  e("Presentation Design", "cat-design", 1200, 4000, "Polished slide deck with charts, icons and speaker notes.", service),
  e("Poster Design for Events", "cat-design", 800, 2500, "Print-ready A3 poster with matching social media version.", service),
  e("Social Media Design Pack", "cat-design", 2000, 6000, "Ten branded posts and stories sized for every platform.", service),
  e("Brand Identity Kit", "cat-design", 5000, 12000, "Logo, colour palette, typography and usage guide for your society.", service),
  e("T-Shirt Graphic Design", "cat-design", 1000, 3000, "Print-ready artwork with transparent background files.", service),
  e("Photography Service", "cat-design", 2500, 8000, "Event coverage with edited high-resolution photos within 48 hours.", service),
  e("Video Editing Package", "cat-design", 2000, 7000, "Cuts, captions, colour grade and royalty-free background music.", service),
  e("UI Design for Mobile App", "cat-design", 6000, 15000, "Complete screen set with clickable prototype and design system.", service),
  e("Infographic Design", "cat-design", 1000, 3200, "Data turned into a clear, shareable visual story.", service),
  // ---- Development services ----
  e("Web Development Service", "cat-development", 8000, 25000, "Responsive website with CMS, contact forms and deployment included.", service),
  e("Portfolio Website Design", "cat-development", 4000, 12000, "Personal portfolio with projects, CV download and contact section.", service),
  e("AI Automation Service", "cat-development", 6000, 20000, "Chatbots and workflow automation for societies and small shops.", service),
  e("Mobile App Development", "cat-development", 15000, 45000, "Cross-platform app with login, database and store-ready build.", service),
  e("Semester Project Guidance", "cat-development", 3000, 9000, "Architecture review, code walkthrough and viva preparation.", service),
  e("Database Design Service", "cat-development", 3500, 10000, "ERD, normalised schema and optimised queries for your project.", service),
  e("API Development", "cat-development", 5000, 16000, "Documented REST API with authentication and tests.", service),
  e("Bug Fixing and Code Review", "cat-development", 1500, 5000, "Detailed review report with fixes applied and explained.", service),
  e("E-commerce Store Setup", "cat-development", 10000, 30000, "Product catalogue, payments and order management configured.", service),
  e("Data Analysis with Python", "cat-development", 3000, 9500, "Cleaned data, charts and a written insights report.", service),
  // ---- Academic services ----
  e("Tutoring Session", "cat-academic", 800, 2500, "One-to-one session with notes and practice questions included.", service),
  e("CV Writing Service", "cat-academic", 700, 2000, "ATS-friendly CV tailored to internships and graduate roles.", service),
  e("Assignment Formatting", "cat-academic", 400, 1200, "University template, headings, captions and reference styling.", service),
  e("Proofreading and Editing", "cat-academic", 600, 1800, "Grammar, clarity and academic tone checked line by line.", service),
  e("Research Proposal Review", "cat-academic", 1500, 4500, "Structure, literature gap and methodology feedback.", service),
  e("Presentation Coaching", "cat-academic", 1000, 3000, "Delivery practice with timing, slides and Q&A rehearsal.", service),
  e("Exam Revision Notes", "cat-academic", 300, 900, "Condensed chapter notes with past-paper solutions.", service),
  e("Lab Report Writing Support", "cat-academic", 500, 1500, "Results, discussion and formatting to lab guidelines.", service),
  e("Interview Preparation", "cat-academic", 1200, 3500, "Mock interview with feedback for internships and jobs.", service),
  e("LinkedIn Profile Optimisation", "cat-academic", 800, 2200, "Headline, summary and experience rewritten to get noticed.", service),
];

export const VENDOR_PROFILES: Array<[string, string]> = [
  ["Campus Books", "Textbooks and course readers for every semester, checked and graded by condition."],
  ["Tech Hub", "Laptops accessories and gadgets with student pricing and same-day campus pickup."],
  ["Student Essentials", "Everyday campus gear, from notebooks to bottles, at honest prices."],
  ["Engineering Store", "Calculators, drafting kits and lab equipment for engineering students."],
  ["Smart Gadgets", "Audio, charging and desk tech tested before it reaches your bag."],
  ["Creative Corner", "Design services for societies, events and personal brands."],
  ["Digital Services", "Websites, apps and automation built by senior computing students."],
  ["Academic Supplies", "Stationery, lab coats and study tools delivered to your department."],
  ["Modern Living", "Dorm and desk upgrades that make small rooms work harder."],
  ["University Mart", "Official-style merch and society apparel in every size."],
  ["Code and Craft", "Software projects, portfolios and code reviews with clear pricing."],
  ["Design Studio", "Logos, posters and slide decks that look professionally finished."],
  ["Study Station", "Revision notes, tutoring and exam preparation by top scorers."],
  ["Pro Electronics", "Components and kits for electronics and embedded systems labs."],
  ["Campus Creators", "Photography and video for events, societies and graduations."],
  ["Book Nook", "Second-hand textbooks in great condition, exchanged fairly."],
  ["The Print Room", "Posters, banners and society printing with quick turnaround."],
  ["Byte Store", "Keyboards, mice and hubs for coders and gamers on campus."],
  ["Society Supplies", "Event kits, badges and merchandise for student societies."],
  ["Lab Partners", "Lab coats, safety gear and practical equipment for science students."],
  ["Write Well Studio", "CVs, proofreading and academic writing support."],
  ["Pixel Works", "UI design and brand identity for student startups."],
  ["Data Desk", "Data analysis, dashboards and Python help for final-year projects."],
  ["Career Launch", "Interview practice and LinkedIn profiles that open doors."],
  ["Hostel Living", "Room essentials and small appliances for hostel students."],
  ["Fit Campus", "Sports gear and activewear for intramural leagues."],
  ["Green Campus", "Reusable bottles, tote bags and sustainable student products."],
  ["Sound Room", "Earbuds, speakers and audio gear with warranty support."],
  ["Desk Setup Co", "Stands, organizers and lighting for focused study corners."],
  ["Math Mentors", "Tutoring for calculus, algebra and statistics at every level."],
  ["Code Review Club", "Senior students reviewing code and preparing you for viva."],
  ["Event Lens", "Event photography and highlight reels within 48 hours."],
  ["Slide Craft", "Presentation design and coaching for assessed talks."],
  ["App Foundry", "Mobile and web apps from idea to deployed product."],
  ["Circuit Board", "Arduino, sensors and electronics project components."],
  ["Paper Trail", "Notebooks, files and printing supplies in bulk for classes."],
  ["Merch Avenue", "Hoodies, tees and caps printed with your department design."],
  ["Study Circle", "Group tutoring and revision sessions before midterms and finals."],
  ["Web Wizards", "Fast, responsive websites for societies and small businesses."],
  ["Brand Builders", "Complete identity kits for new societies and startups."],
  ["Quick Fix Tech", "Laptop accessories and honest advice, no upselling."],
  ["The Textbook Exchange", "Buy and sell course books with condition guarantees."],
  ["Focus Furniture", "Chairs, stands and storage for study spaces."],
  ["AI Studio", "Chatbots and automation that save societies hours every week."],
  ["Visual Story", "Infographics and social content that people actually share."],
  ["Exam Ready", "Past papers, solved notes and revision plans."],
  ["Portfolio Pros", "Portfolio sites that showcase projects and skills beautifully."],
  ["Campus Eats Gear", "Bottles, lunch boxes and kitchen basics for hostel life."],
  ["Bright Ideas", "Poster and campaign design for campus events."],
  ["Dev Duo", "Pair-programming help and project debugging sessions."],
  ["Quality Quills", "Premium stationery for notes worth keeping."],
  ["Gear Up", "Backpacks and carry gear built for heavy textbook loads."],
  ["Learn Loop", "Tutoring across computing, maths and physics."],
  ["Storefront Studio", "Online stores set up and ready to take orders."],
  ["Clean Code Co", "Refactoring, testing and documentation for student projects."],
  ["Society Prints", "Custom apparel printing with low minimum orders."],
  ["Insight Analytics", "Surveys, charts and reports for research projects."],
  ["Next Step Careers", "CV, cover letter and interview preparation packages."],
  ["Campus Comfort", "Hoodies and loungewear in soft, durable fabrics."],
  ["Final Year Helpdesk", "FYP guidance, documentation and presentation support."],
];
