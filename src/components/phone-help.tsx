/** How phone numbers are handled here, and what the real club site would still need. Opens on click or tap. */
export function PhoneHelp() {
  const list = "mt-1 list-disc space-y-1 pl-5";
  return (
    <>
      <button type="button" popoverTarget="phone-help" aria-label="How phone numbers are handled" className="inline-flex size-9 cursor-pointer items-center justify-center rounded-full font-bold text-brand-strong">
        <span aria-hidden className="inline-flex size-6 items-center justify-center rounded-full border-2 border-current text-sm">?</span>
      </button>
      <div id="phone-help" popover="auto" className="card m-auto max-h-[80vh] w-[min(32rem,calc(100vw-2rem))] overflow-y-auto p-5 text-left font-normal text-ink shadow-lg">
        <h2 className="text-xl font-bold">Phone numbers</h2>
        <h3 className="mt-3 font-bold">In this demo</h3>
        <ul className={list}>
          <li>Adding a number is optional, and you can change or remove it.</li>
          <li>Hide keeps it off your profile. If you leave the member directory, your profile is private.</li>
          <li>On an event you post, you choose whether to offer it, even if your profile hides it. You can limit it to people with a spot. The button goes away when the event ends.</li>
          <li>The number is fetched only when someone selects the button, and your membership has to be current to see others&apos;.</li>
          <li>One account can ask for 10 people&apos;s numbers a day. Your profile lists who asked for yours.</li>
          <li>Visitors can&apos;t see any numbers, and other members can&apos;t see a junior member&apos;s.</li>
          <li>There is no real sign-in, so anyone can act as a member. Use a made-up number.</li>
        </ul>
        <h3 className="mt-3 font-bold">The real club site would also need</h3>
        <ul className={list}>
          <li>Real sign-in, so only current members can ask for a number.</li>
          <li>The daily limit and the record of who asked to rest on real accounts. Here everyone shares the demo ones.</li>
          <li>A club decision on the daily limit, and how long the record is kept.</li>
          <li>A notice that members can still copy or forward a number they&apos;ve seen.</li>
        </ul>
        <button type="button" popoverTarget="phone-help" popoverTargetAction="hide" className="btn btn-outline mt-4">Close</button>
      </div>
    </>
  );
}
