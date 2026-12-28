// Step-by-step help for this app. The help search and the AI answers read only these, so keep them true to the screens.
export type Article = { slug: string; title: string; summary: string; keywords: string; steps: string[]; note?: string };
const a = (slug: string, title: string, summary: string, keywords: string, steps: string[], note?: string): Article => ({ slug, title, summary, keywords, steps, note });

export const ARTICLES: Article[] = [
  a("sign-up", "Sign up for an event", "Take a spot, join a waitlist or ask to join.", "sign up register join trip hike spot rsvp waitlist full approval guest friend bring plus one invite",
    ["Open Events and choose the event.", "In the box with the spot count, add a note for the leader if you like.", "Choose the sign-up button. A full event puts you on the waitlist, and an approval-only event sends a request to the leader.", "To bring someone, choose Add a guest after you sign up, enter their name and email, and send them the waiver link yourself."],
    "Visitors can register as guests where the event is open to the public."),
  a("cancel", "Give up your spot", "Cancel so someone else can go, or leave a waitlist.", "waitlist wait list get off remove cancel drop leave spot cannot make it unregister withdraw",
    ["Open the event you signed up for or are waiting for.", "Choose “I can't make it” to give up a spot, or “Withdraw” to get off the waitlist or take back a request.", "A freed spot goes to the next person on the waitlist. It runs in the order people joined unless a trip leader changes it.", "Giving up your spot also removes your guest."], "Guests have no sign-in, so ask the leader to remove you."),
  a("waiver", "Sign the trip waiver", "Online before the trip, or on paper at the meeting spot.", "waiver release sign signature emergency contact paper minor under 18",
    ["Sign up for the event.", "In the sign-up box, give an emergency contact and type your name to sign.", "Or sign on paper at the meeting spot. The leader checks it off."], "Under 18s sign on paper with a parent or guardian."),
  a("schools", "Apply to a school", "Dates, handbooks and applications.", "school class seminar apply application handbook dates meeting times instructor director",
    ["Open Schools and choose a school to see its dates, meeting times, leader and handbook.", "When it says it is accepting applications, check what comes from your profile and choose Apply.", "The school's leader answers, and you get a notification."], "Schools and dates in this demo are made up."),
  a("follow", "Follow activities and events", "Hear about new events and changes.", "follow subscribe notification notify alert updates",
    ["Open Notifications to switch each kind of notice on or off.", "New events that match your interests and level are on to start with. School applications and elections are off until you turn them on.", "Choose any other activities you want to hear about.", "To follow one event you haven't signed up for, open it and choose Follow updates.", "On Open to go, turn on Alert me about this one for a request you are in.", "New notices are counted next to Notifications in the menu."], "Notices in this demo are cleared after a day."),
  a("groups", "Join an activity group", "Discussion, members and files for each activity.", "group join leave discussion feed files hiking climbing skiing conservation cabin",
    ["Open Groups.", "Choose Join on a group.", "Open the group to post in its discussion or share a file."], "Every member is in the Conservation group. Messages and files people add are cleared after a day."),
  a("post-event", "Post an event and get it approved", "For trip leaders.", "post create event leader approve review duplicate pending returned",
    ["Switch to a role that leads trips and open My trips.", "Choose to post an event and fill in the form.", "It waits for that activity's group leader. You get a notice when it's approved or sent back."]),
  a("find", "Find an event", "Filters, calendar and plain-language search.", "find search filter calendar list easy weekend level difficulty",
    ["Open Events.", "Type what you want, such as an easy snowshoe this weekend, or use the filters.", "Remove any filter chip that isn't what you meant. Switch between the list and the calendar at any time. The calendar has day, week and month views, colored by activity group."]),
  a("profile", "Update your profile", "Introduction, interests, levels and directory listing.", "profile photo picture avatar bio interests level hidden directory emergency contact renew membership",
    ["Open Profile.", "Change your introduction, interests, levels, emergency contact or directory listing.", "To add a picture, choose a file under Profile picture and choose Save picture.", "Save. Your membership type, status and renewal date are shown at the top.", "Past events at the bottom lists what you have been on. Other members see the same list when they open your name under Members, unless you have left the directory."]),
  a("join-club", "Apply for membership", "For visitors.", "apply join club membership dues fee member",
    ["Switch to Visitor and open Join.", "Choose a membership type and fill in the form.", "An officer reviews the application."], "This demo takes no payment."),
  a("request-trip", "Ask for a trip or event", "For members.", "request trip event ask open to go leader idea",
    ["Open Open to go.", "Choose the activity, date and time.", "Add where, how hard and what you have in mind, then add your name.", "The group leader can ask the activity's leaders. Watch this page or Notifications."], "What you type in this demo is cleared after a day."),
  a("edit-pages", "Edit a school or club page", "For officers.", "edit page school content version history restore editor",
    ["Switch to Officer and open the page you want to change.", "Choose Edit this page.", "Change the text, then save. Earlier versions are listed below the form and can be restored."], "Edits in this demo are cleared after a day."),
];
