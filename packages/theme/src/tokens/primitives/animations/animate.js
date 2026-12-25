const PRODUCTIVE_ENTRANCE = 'cubic-bezier(0.39, 0.57, 0.56, 1)'
const PRODUCTIVE_EXIT = 'cubic-bezier(0.55, 0.09, 0.68, 0.53)'
const EXPRESSIVE_ENTRANCE = 'cubic-bezier(0.17, 0.84, 0.44, 1)'
const EXPRESSIVE_EXIT = 'cubic-bezier(0.95, 0.05, 0.8, 0.04)'
const FAST_01 = '70ms'
const FAST_02 = '110ms'
const MODERATE_01 = '150ms'
const MODERATE_02 = '240ms'
const SLOW_01 = '400ms'
const SLOW_02 = '700ms'
const SLOW_03 = '1100ms'
const SLOW_04 = '2100ms'
const SETTLE_SPIN = '4200ms'
const SLOW_SPIN = '8000ms'
const SETTLE_WAVE = '4800ms'
const RING_PULSE = '2400ms'

export const curve = {
  'productive-entrance': PRODUCTIVE_ENTRANCE,
  'productive-exit': PRODUCTIVE_EXIT,
  'expressive-entrance': EXPRESSIVE_ENTRANCE,
  'expressive-exit': EXPRESSIVE_EXIT
}

export const duration = {
  'fast-01': FAST_01,
  'fast-02': FAST_02,
  'moderate-01': MODERATE_01,
  'moderate-02': MODERATE_02,
  'slow-01': SLOW_01,
  'slow-02': SLOW_02,
  'slow-03': SLOW_03,
  'slow-04': SLOW_04
}

export const animate = {
  spin: 'spin 1s linear infinite',
  shimmer: 'shimmer 1.6s linear infinite',
  blink: 'blink 1s step-end infinite',
  'spin-settle': `spin ${SETTLE_SPIN} cubic-bezier(0.4, 0, 0.2, 1)`,
  'spin-slow': `spin ${SLOW_SPIN} linear infinite`,
  'ping-settle': 'ping 1s cubic-bezier(0, 0, 0.2, 1) 3',
  'status-pulse': 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
  'blink-settle': 'blink 1s step-end 4',
  'ring-pulse': `ringPulse ${RING_PULSE} cubic-bezier(0.4, 0, 0.2, 1) infinite`,
  'fade-in': 'fadeIn 220ms ease-in-out',
  'fade-out': 'fadeOut 220ms ease-in-out',
  'page-enter': `pageEnter ${MODERATE_02} ${PRODUCTIVE_ENTRANCE}`,
  'content-enter': `contentEnter ${MODERATE_02} ${PRODUCTIVE_ENTRANCE} var(--content-enter-delay, 0s) backwards`,
  'content-exit': `contentExit ${MODERATE_02} ${PRODUCTIVE_EXIT} forwards`,
  'content-enter-from-end': `contentEnterFromEnd ${MODERATE_02} ${PRODUCTIVE_ENTRANCE} backwards`,
  'content-enter-from-start': `contentEnterFromStart ${MODERATE_02} ${PRODUCTIVE_ENTRANCE} backwards`,
  'popup-scale-in': `popupScaleIn ${MODERATE_01} ${PRODUCTIVE_ENTRANCE}`,
  'popup-scale-out': `popupScaleOut ${FAST_02} ${PRODUCTIVE_EXIT}`,
  'slide-in-start': `slideInStart ${SLOW_01} ${EXPRESSIVE_ENTRANCE}`,
  'slide-out-start': `slideOutStart ${MODERATE_02} ${EXPRESSIVE_EXIT}`,
  'slide-in-end': `slideInEnd ${SLOW_01} ${EXPRESSIVE_ENTRANCE}`,
  'slide-out-end': `slideOutEnd ${MODERATE_02} ${EXPRESSIVE_EXIT}`,
  'progress-indeterminate': `progressIndeterminate ${SLOW_04} ${PRODUCTIVE_ENTRANCE} infinite`,
  'progress-indeterminate-short': `progressIndeterminateShort ${SLOW_04} ${EXPRESSIVE_ENTRANCE} ${SLOW_03} infinite`,
  'autoplay-progress': `autoplayProgress ${SLOW_04} linear forwards`,
  'flow-dash': `flowDash ${SLOW_02} linear infinite`,
  'flow-dash-settle': `flowDash ${SLOW_02} linear 6`,
  'texture-wave-a': `textureWaveA ${SETTLE_WAVE} ${PRODUCTIVE_ENTRANCE} forwards`,
  'texture-wave-b': `textureWaveB ${SETTLE_WAVE} ${PRODUCTIVE_ENTRANCE} forwards`,
  'brand-marquee': 'brandMarquee 59s linear infinite'
}

export const useWhen = {
  spin: 'Owned by the Spinner component: render <Spinner /> (or the loading prop of Button, IconButton and StatusIndicator), never the class on an icon. For a wait whose length is unknown. Not for a live status (status-pulse) or decoration (spin-settle).',
  shimmer:
    'Owned by the Skeleton component: render <Skeleton />, never the class by hand. For the placeholder of content that is still loading. A few components also sweep it over their own text while work runs: the Reasoning label while the model thinks, the ResponseLoading text, and the running step of AgentActivity (its title) and LogViewer.Steps (its description). Nowhere else.',
  'progress-indeterminate':
    'Owned by the Progress component (<Progress indeterminate />): the primary sweep of a linear bar whose end is unknown. Never by hand.',
  'progress-indeterminate-short':
    'Owned by the Progress component: the secondary short sweep that follows progress-indeterminate. Never by hand.',
  'status-pulse':
    'A small status mark that pulses for as long as the status lasts: a live dot, a streaming sparkle, the dots of a reply on its way (StatusIndicator with live, ResponseLoading, TableLiveButton, ArtifactCanvas). The motion is the signal, so it stops when the status ends. Not for a loading placeholder (Skeleton), a wait (Spinner) or decoration (ping-settle).',
  blink:
    'The caret while text is being typed or streamed (StreamingResponse); it stops when the typing does. A typing loop that never ends needs a visible pause control. A caret that is only decoration is blink-settle.',
  'blink-settle':
    'Four caret blinks, then a solid caret (4s): a decorative cursor that stops by itself within 5 seconds (WCAG 2.2.2), as in Eyebrow and HeroTitle. Not while text is really being typed (blink).',
  'spin-settle':
    'One eased revolution, then still (4.2s): a decorative rotating glow that stops by itself within 5 seconds (WCAG 2.2.2), as in HighlightButton. Ends on its start frame. Not for loading (Spinner).',
  'spin-slow':
    'Owned by CopyPromptButton: its colour glow, one turn every 8s for as long as the button is on screen (owner decision CPB-3, an exception to the 5-second stop of WCAG 2.2.2). Still under reduced motion. Not for any other decoration (spin-settle) or loading (Spinner).',
  'ring-pulse':
    'A soft ring breathing out from the mark of the item the reader is on, one slow pulse every 2.4s for as long as it stays active, in --primary at low alpha: the active dot of Stepper (owner decision CR-NAV-6). Needs a round element that does not clip its own shadow. Not for a status that lasts (status-pulse) or a ring radiating outward (ping-settle).',
  'ping-settle':
    'Three attention rings radiating from a small element, then still (3s): draws the eye once without looping (WCAG 2.2.2), as in the TutorialPanel hotspot. Remount the element to replay it. Not for a status that lasts (status-pulse).',
  'fade-in':
    'Something appearing in place with no direction: a backdrop, an in-page Alert or banner, a disclosure body opening, a skeleton swapping to its content in place, an overlay that covers the page. Not for an anchored popup (popup-scale-in), a side panel (slide-in-*) or content settling into a page (content-enter).',
  'fade-out':
    'The exit of fade-in: a backdrop, banner or overlay leaving in place. Use it as the leave-active-class of the same Transition.',
  'popup-scale-in':
    'An anchored overlay or a modal panel opening: Dropdown, Popover, Tooltip, HoverCard, Select, Combobox, DatePicker, a slash-command menu, the Dialog panel. Set --popup-origin to the side of the trigger (center for a dialog). Not for content in the page flow such as an Alert (fade-in).',
  'popup-scale-out': 'The exit of popup-scale-in, on the same element (leave-active-class).',
  'slide-in-start':
    'A panel entering from the start edge: a sidebar or navigation drawer, a start-anchored Drawer, a collapsible side list. Flips with the reading direction. Wrap the v-if in a Transition with enter-active-class. Not for a bottom sheet on a phone (that slides up, which the catalog does not cover).',
  'slide-out-start': 'The exit of slide-in-start (leave-active-class).',
  'slide-in-end':
    'A panel entering from the end edge: the Drawer (settings, details, create forms), a detail panel. Flips with the reading direction.',
  'slide-out-end': 'The exit of slide-in-end (leave-active-class).',
  'page-enter':
    'A page arriving on a route change, on the CONTENT ZONE only, never the shell: ConsoleLayout and the docs shell already do it, so a block rendered inside them adds nothing. A full page without a shell (create, onboarding, sign-in, error pages) puts it on its <main>, keyed on the route path. Never on a tab panel. Nothing inside the page may animate on mount at the same time: the two run in lockstep and read as one element travelling on a diagonal.',
  'content-enter':
    'Content settling INSIDE a page that is already on screen: loading resolving to content, a wire resolving to a result, a tab or step switching, a filtered list swapping, a row being added. Never on first paint: wrap the swap in a Transition WITHOUT appear (mode="out-in", enter-active-class="animate-content-enter motion-reduce:animate-none"), so only later swaps move. Also the scroll-into-view entrance of a marketing scene. Stagger a follower with --content-enter-delay.',
  'content-exit':
    'The exit of content-enter, on the same element (leave-active-class): the content sinks back the same distance and fades out over the same duration, so a row or block removed from a page already on screen leaves the way it came. Not for a backdrop or banner (fade-out) or an anchored popup (popup-scale-out).',
  'content-enter-from-end':
    'Content of a later tab or step sliding in from the end edge while the tab bar stays still: the tab panel of Tabs, the content under PageTabs, the next Wizard step. Pick the side with useEnterFrom (@aziontech/ui/use-enter-from) and set it as data-enter-from on the entering element; flips with the reading direction. Never on first paint (a Transition without appear).',
  'content-enter-from-start':
    'The mirror of content-enter-from-end: content of an earlier tab or step sliding in from the start edge.',
  'autoplay-progress':
    'The hairline that fills while a rotating band (QuoteTabs, MediaTabs, ArticleHighlightSection) waits to advance. Set animation-duration ON THE ELEMENT to the rotation interval, key the element on the slide so it restarts, pause it with animation-play-state while the rotation holds, and anchor its transform origin at the inline start.',
  'flow-dash':
    'Dashes flowing along an SVG connector that shows a LIVE status (a clone or deploy in progress, with an aria-live label); it stops when the status ends. Set a stroke-dasharray whose cycle divides 24 (e.g. 4 4) so the loop is seamless. A decorative connector is flow-dash-settle.',
  'flow-dash-settle':
    'Marching dashes along a decorative SVG connector, six cycles then still (4.2s, WCAG 2.2.2), as in FlowDiagram and the highlighted path of Diagram; same stroke-dasharray contract as flow-dash.',
  'texture-wave-a':
    'Owned by the Texture component: one of the two crossing bands of a pixelate texture, drifting and easing to a stop (4.8s, WCAG 2.2.2). Set --texture-wave-shift on the element to one period of its banding measured along X, and overhang the element by that much on the side it travels toward, or the field uncovers.',
  'texture-wave-b':
    'Owned by the Texture component: the counter-drifting band of that pair (same --texture-wave-shift contract, opposite direction).',
  'brand-marquee':
    'Owned by the Marquee component: a strip of logos or photos looping forever, which is allowed only because Marquee pauses on hover and focus-within and shows a pause button. Render <Marquee />, never the class by hand.'
}

export default { animate, curve, duration, useWhen }
