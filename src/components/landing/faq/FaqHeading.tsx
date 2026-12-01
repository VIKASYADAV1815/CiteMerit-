export function FaqHeading() {
  return (
    <div className="lg:sticky lg:top-24">
      <h2 className="m-0 text-[33px] font-medium leading-[1.12] tracking-[-0.03em] text-[#141416]">
        Questions, answered
      </h2>
      <p className="mt-2.5 max-w-[320px] text-[14.5px] font-normal leading-[1.55] text-black/45">
        Everything you need to know about AI citation tracking, subreddit
        safety, and how fast LLMs re-index your replies.
      </p>

      <div
        className="mt-6 max-w-[320px] rounded-[16px] bg-white p-4"
        style={{
          boxShadow: "inset 0 0 0 1px rgba(0, 0, 0, 0.06)",
        }}
      >
        <div className="flex items-center gap-2 text-[12px] font-normal text-[#141416]">
          <span className="h-1.5 w-1.5 rounded-[2px] bg-[#19bd55]" />
          <span>Still have a specific question?</span>
        </div>
        <p className="mt-1.5 text-[12.5px] font-normal leading-[1.5] text-black/45">
          Send us your domain and we’ll run a manual 9-LLM citation gap audit
          for your category.
        </p>
        <a
          href="#visibility-gap"
          className="mt-3 inline-flex items-center gap-1.5 rounded-[8px] bg-[#f3f3f6] px-3 py-1.5 text-[12px] font-normal text-[#141416] no-underline transition-colors hover:bg-[#F05A28] hover:text-white"
        >
          <span>Test your domain free</span>
          <span aria-hidden="true">→</span>
        </a>
      </div>
    </div>
  );
}
