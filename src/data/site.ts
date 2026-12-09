export const profile = {
  name: 'Filippo Vicentini',
  first: 'Filippo',
  last: 'Vicentini',
  role: 'AI/ML Developer & Data Scientist',
  statement: 'Applied AI for real industrial and business problems.',
  intro:
    'I build and deploy machine learning solutions across Computer Vision, predictive modeling, and Generative AI — combining an applied mathematics foundation with hands-on industrial development.',
  location: 'Villafranca (VR) · Ala (TN) · Italy',
  timezone: 'Europe/Rome',
  email: 'pippovice@gmail.com',
  cv: '/cv-filippo-vicentini.pdf',
  description:
    'Filippo Vicentini — AI/ML Developer & Data Scientist. Computer Vision, Generative AI and Machine Learning for industrial processes: projects, experience and skills.',
};

export const links = {
  linkedin: 'https://www.linkedin.com/in/filippo-vicentini-9594b5220',
  github: 'https://github.com/filippovicentini',
  githubHandle: 'filippovicentini',
};

export const marquee = [
  'Computer Vision',
  'Predictive ML',
  'Generative AI',
  'Deep Learning',
  'Object Detection',
  'RAG Systems',
  'AI Agents',
  'Data Analytics',
  'Model Explainability',
  'MLOps',
  'API Deployment',
  'GPU Training',
];

/** Headline numbers shown under the manifesto; values animate on scroll. */
export const stats = [
  { value: 0.932, decimals: 3, label: 'R² on industrial processing-time prediction' },
  { value: 0.957, decimals: 3, label: 'ROC AUC on imbalanced rain classification' },
  { value: 110, decimals: 0, suffix: '/110', label: 'M.Sc. Data Science, with honors' },
  { value: 3, decimals: 0, label: 'Feature types detected by YOLO in technical drawings' },
];

export const experience = [
  {
    period: 'Sep 2025 — Present',
    // start / end (YYYY-MM) draw the phone year bar; end null = ongoing.
    start: '2025-09',
    end: null,
    status: 'Current',
    role: 'AI/ML Developer',
    company: 'Manni Sipre S.p.A. · Manni Group',
    summary:
      'Building applied AI solutions across computer vision, generative AI, analytics, and software deployment, with a focus on tools that can support real production and business workflows.',
    focus: [
      { title: 'Computer Vision', body: 'YOLO and OpenCV pipelines for industrial technical drawings, including GPU training, evaluation, and optimization.' },
      { title: 'Generative AI', body: 'RAG prototypes and agentic workflows for documents, internal knowledge, and information retrieval.' },
      { title: 'Deployment', body: 'Applications and microservices built with FastAPI, Docker, and REST APIs.' },
      { title: 'Analytics', body: 'KPI dashboards and data-driven tools designed to support operational visibility and business processes.' },
    ],
    project: { label: 'Selected work project', slug: 'yolo-technical-drawings', title: 'Object Detection in Industrial Technical Drawings' },
  },
  {
    period: 'Oct 2024 — Aug 2025',
    start: '2024-10',
    end: '2025-08',
    status: 'Internship',
    role: 'Junior Data Scientist',
    company: 'Manni Sipre S.p.A.',
    summary:
      'Applied machine learning and analytics to industrial and commercial data, working on predictive models and interactive dashboards for operational use cases.',
    focus: [
      { title: 'Predictive Modeling', body: 'Production-time prediction, customer segmentation, and sales-volume forecasting.' },
      { title: 'Data Products', body: 'Interactive dashboards for KPI monitoring and operational performance analysis.' },
    ],
    project: { label: 'Selected case study', slug: 'industrial-processing-times', title: 'Predicting Industrial Processing Times' },
  },
];

export const skills = [
  {
    key: 'Models',
    title: 'Machine Learning',
    verbs: 'Predict · evaluate · explain',
    body: 'Predictive modeling, model evaluation and explainability for structured data and real operational problems.',
    tools: ['XGBoost', 'Scikit-learn', 'SHAP', 'MLflow'],
    proof: { slug: 'industrial-processing-times', label: 'Processing Times' },
  },
  {
    key: 'Vision',
    title: 'Computer Vision',
    verbs: 'Detect · classify · inspect',
    body: 'Object detection, classification and inspection pipelines applied to industrial technical drawings and visual workflows.',
    tools: ['Ultralytics YOLO', 'OpenCV', 'PyTorch', 'CUDA'],
    proof: { slug: 'yolo-technical-drawings', label: 'Technical Drawings' },
  },
  {
    key: 'Gen AI',
    title: 'Generative AI',
    verbs: 'Retrieve · reason · automate',
    body: 'RAG systems, AI agents and document understanding for retrieval, reasoning and application-oriented workflows.',
    tools: ['RAG', 'LangChain', 'LlamaIndex', 'Hugging Face', 'AI Agents'],
  },
  {
    key: 'Deep',
    title: 'Deep Learning',
    verbs: 'Train · optimize · generalize',
    body: 'Neural-network training, evaluation and optimization, including GPU-accelerated experimentation for predictive and vision tasks.',
    tools: ['PyTorch', 'TensorFlow', 'Neural Networks', 'GPU Training'],
  },
  {
    key: 'Ship',
    title: 'Deployment & MLOps',
    verbs: 'Serve · containerize · integrate',
    body: 'Turning experiments into usable services and applications with reproducible deployment and integration workflows.',
    tools: ['FastAPI', 'Docker', 'REST APIs', 'Git', 'Linux', 'MLflow'],
  },
  {
    key: 'Data',
    title: 'Data & Analytics',
    verbs: 'Explore · visualize · decide',
    body: 'Data manipulation, exploration, visualization and reporting to support modeling and operational decision-making.',
    tools: ['SQL', 'Pandas', 'NumPy', 'Power BI', 'Matplotlib'],
  },
];

export const foundation = ['Python', 'Applied Mathematics', 'Statistical Learning'];
export const additionalTools = 'Java · MATLAB · Excel · VS Code';
export const languages = 'Italian — native · English — professional';

export const education = [
  {
    period: 'Oct 2023 — Jul 2025',
    school: 'University of Verona',
    degree: 'M.Sc. in Data Science',
    summary:
      'Focused on data analysis, predictive modeling, Machine Learning and Deep Learning, with practical work in Python and SQL.',
    thesis:
      'Predicting industrial machinery processing times using Machine Learning, developed during an internship at Manni Sipre.',
    thesisSlug: 'industrial-processing-times',
    grade: '110/110',
    honors: 'with honors',
  },
  {
    period: 'Oct 2020 — Oct 2023',
    school: 'University of Verona',
    degree: 'B.Sc. in Applied Mathematics',
    summary:
      'Built a strong foundation in algebra, analysis, geometry, computational mathematics, probability and statistics, with applications to financial economics.',
    thesis: 'Simulation of the Credit Default Swap financial instrument using the Java programming language.',
    grade: '102/110',
  },
];

export const certifications = [
  {
    issuer: 'IBM · Coursera',
    date: 'Jul 2026',
    title: 'Fundamentals of Building AI Agents',
    body: 'Core concepts of AI agents, prompt engineering, and building agentic workflows using IBM tools.',
    id: 'ZT2AAEX9APTS',
    url: 'https://coursera.org/verify/ZT2AAEX9APTS',
  },
  {
    issuer: 'IBM · Coursera',
    date: 'Aug 2026',
    title: 'Build RAG Applications: Get Started',
    body: 'RAG architecture, document parsing, vector store integration, and retrieval-augmented LLM pipelines with LangChain and LlamaIndex.',
    id: 'DB30CIHQ6ZXQ',
    url: 'https://coursera.org/verify/DB30CIHQ6ZXQ',
  },
];
