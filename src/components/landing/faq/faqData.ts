export interface FaqEntry {
  id: string;
  tag: string;
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqEntry[] = [
  {
    "id": "what-is-aeo",
    "tag": "Basics",
    "question": "What is AEO?",
    "answer": "Answer Engine Optimization (AEO), also called GEO, is the work of helping AI tools such as ChatGPT, Perplexity and Gemini understand, mention and cite your product. It can improve your chances, but nobody can guarantee a mention."
  },
  {
    "id": "how-citations-work",
    "tag": "Discovery",
    "question": "How will CiteMerit know which sources AI cites?",
    "answer": "It will run buyer questions for your category on ChatGPT, Perplexity and Gemini through their APIs, then collect the sources each answer cites. API answers can differ from what you see in the consumer apps, and answers change between runs, so each result shows the answer, sources and date."
  },
  {
    "id": "claude-support",
    "tag": "Engines",
    "question": "Does CiteMerit support Claude?",
    "answer": "Not at launch. The first version is planned around ChatGPT, Perplexity and Gemini to keep scan costs manageable for a small early product. Claude support is coming soon."
  },
  {
    "id": "anti-ban-safety",
    "tag": "Safety",
    "question": "Will CiteMerit post for me?",
    "answer": "No. It drafts, and you edit and post from your own account. Read each community's rules first and say that you built the product. Following rules lowers risk, but nobody can promise a post will not be removed or an account restricted."
  },
  {
    "id": "indexing-speed",
    "tag": "Results",
    "question": "Can you guarantee that AI will recommend my product?",
    "answer": "No. We cannot control any AI engine. CiteMerit shows where you are missing, suggests work that may improve your chances, and tracks what changed. A change after an action does not prove the action caused it."
  },
  {
    "id": "vs-keyword-alerts",
    "tag": "Comparison",
    "question": "Is CiteMerit an SEO tool?",
    "answer": "It focuses on AI answers (AEO): who gets named, which sources are cited, and what to fix next. Good SEO basics such as crawlable, clear pages still matter."
  },
  {
    "id": "reddit-account-required",
    "tag": "Privacy",
    "question": "Do I need to connect my Reddit or X account?",
    "answer": "The V1 plan does not need it. You copy a draft and post it yourself."
  },
  {
    "id": "availability",
    "tag": "Early access",
    "question": "Can I use CiteMerit today?",
    "answer": "Not yet. CiteMerit is being built. The reports and screens on this site use example data."
  },
];
