/** What "Leave me out of the member directory" does. Opens on click or tap. */
export function DirectoryHelp() {
  return (
    <>
      <button type="button" popoverTarget="directory-help" aria-label="What leaving the directory does" className="inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full font-bold text-brand-strong">
        <span aria-hidden className="inline-flex size-6 items-center justify-center rounded-full border-2 border-current text-sm">?</span>
      </button>
      <div id="directory-help" popover="auto" className="card m-auto max-h-[80vh] w-[min(28rem,calc(100vw-2rem))] overflow-y-auto p-5 text-left font-normal text-ink shadow-lg">
        <h2 className="text-xl font-bold">Leaving the directory</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          <li>You aren&apos;t listed in the member directory, search results or group member lists.</li>
          <li>Only you can open your profile.</li>
          <li>Nobody can tag you or add you as a co-leader.</li>
          <li>On “Open to go”, others see “A member not in the directory” instead of your name.</li>
          <li>Your name still shows to the leaders of trips you sign up for, and on waivers and applications.</li>
        </ul>
        <button type="button" popoverTarget="directory-help" popoverTargetAction="hide" className="btn btn-outline mt-4">Close</button>
      </div>
    </>
  );
}
