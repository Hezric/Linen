# Tray shell

`linen-tray` owns Windows tray menus and the single-instance activation route.
Consumers provide artwork, app identity, a pause callback and translated status;
their workers retain hardware and settings ownership. Login startup is external.
Tray tooltips show the consumer's translated status text without an app-name prefix.
Before the first status update the icon has no tooltip.

Scoop consumers call `relaunch_from_runtime` before starting their worker or Tauri.
When the installation has a `runtime` directory, this launches the same executable
from its canonical physical path with the original arguments and exits the entry
process. The bucket persists that directory and replaces its executable on update;
existing `current` login commands remain valid. Explorer therefore sees a stable
unsigned executable path across updates. Portable archives have no runtime directory
and run directly. A launch failure exits instead of starting a second tray identity.
Stop the application before updating. Moving an existing versioned installation to
this stable path creates a new identity once; the user may need to place its icon
once more. The application never edits Windows tray preferences.

An empty file named `portable` beside the running executable opts into portable
data. `settings_path` resolves `<exe directory>/data/<App>.toml`; the shared shell
stores WebView2 data under `data/webview`. Without the marker, settings stay in
`%APPDATA%/<App>/<App>.toml` and WebView2 retains its default data directory. A
directory named `data` alone does not enable portable mode. An unreadable or
non-file marker is an error rather than a silent switch to different settings.
Path resolution never creates or migrates files. Consumers load their own settings
after the runtime relaunch. Scoop enables the marker inside its persisted `runtime`
directory and copies a legacy settings file only when no portable settings exist;
updates preserve portable data and leave the APPDATA copy in place. Login commands
and Explorer's physical executable path stay unchanged. Consumers have no built-in
updater; Scoop remains the update owner.

Every opening uses the tray icon to select its monitor, then docks a clamped
360-DIP flyout twelve DIP inside that monitor's work-area bottom-right corner.
The visible outer stroke, rather than the transparent host or blurred shadow, defines
the twelve-DIP gap. This follows Windows Quick Settings: the RootGrid margin in
ControlCenterPage is twelve DIP at the right and bottom. The renderer adds one
DIP to its inset because its outline is drawn outside the panel box. The current
taskbar rectangle corrects its edge of the reported
work area when shell updates lag a resize. Consumers refresh unchanged open panels
on their existing one-second UI tick; changes to monitor, DPI or work area resolve
a new host destination, and every reopening reads geometry again.
Regular and overflow icons, taskbar edges and RTL use the same anchor and enter
horizontally from the right. Exit reverses entry.

The native host is a fixed transparent tool window covering the work-area height.
The shared renderer draws the visible panel, border, shadow and rounded corners,
and animates its height upward around one screen-fixed footer. This keeps the
visible boundary and content in the same composed frame. The renderer tests in
[`index.test.js`](../../packages/linen-ui/index.test.js) check reservation order and
[policy tests](../../tools/test_product_policy.py) guard host and CSS ownership.
Native regions include the complete current/target transition envelope and its
shadow. The driver reserves that envelope before growing the DOM and tightens it
after the latest target settles; outside-click checks use the current panel rectangle.
The remaining canvas is excluded from the window region. Entry and exit move the
fixed host horizontally. Browser previews share the panel anchor and motion.
Height targets follow asynchronous content changes, and the incoming page fades
in without a cloned outgoing page. Ordinary panel content stays free of transient
outer scrollbars. Work-area limits keep the footer reachable; genuinely constrained
content retains its existing internal scrolling.

Left-click opens a closed flyout and closes a presented flyout. Clicks during
initialization and entry keep the pending opening; clicks during exit are consumed.
The outside-click watcher leaves only left tray presses to the toggle callback.
Right tray presses cancel a pending entry so it cannot reclaim focus from the menu.
Burst results depend on presentation timing: clicks before presentation keep it open,
and the first click after presentation closes it. Focus loss, clicks outside its bounds,
Escape and close dismiss it and destroy the webview after the exit animation.
A focus-loss hide consumes a tray click within 300 ms, preventing hide/reopen
races. Opening and closing are serialized; initialization focus events cannot
dismiss a window before presentation. WebView2 creation yields synchronous shell
callbacks. Presentation waits for fonts and renderer frames. The window and WebView2 start
with transparent native backgrounds and the system app theme, avoiding a default
white frame before content paints. The renderer follows live appearance updates. A Windows host backdrop brush is clipped to the current rounded card behind the webview, leaving the shadow canvas transparent. Shared neutral tints follow the calendar surface: light gray in light mode and charcoal in dark mode. The native brush remains visible throughout content changes and entry/exit motion. During the 200-ms height transition, the renderer updates height on every display frame independently of native commit latency. Growth keeps the brush behind two presented card frames; shrink commits a 64-ms lead and lets the renderer approach it smoothly. The card clamps to the committed or pending larger brush during slow commits and rapid reversals, preserving containment. Thus the brush stays inside the visible rounded card without replacing material with an opaque surface. Two settled renderer frames precede tightening the shadow/input envelope. Every native resize response acknowledges its composition commit; a newly requested height joins the same pending resize loop. The existing geometry tick checks Windows advanced effects and high contrast. Disabled effects, unsupported composition or a failed brush use opaque theme fallback colors; forced colors use the system canvas. Browser material screenshots simulate a background and do not establish native blur quality. The accessible flyout begins with its status card, without
an app-name heading. The first layout completes without CSS transitions. Consumers add the body class
`presented` after `present_flyout` resolves to enable later UI transitions.
The renderer prepares at the invisible destination before native motion places
the first composed panel frame at the entry origin. DWM display transitions are disabled
so they cannot scale a window that the shell is already sliding. Region updates and
motion serialize around the resolved destination; motion never infers that
destination from an in-flight window rectangle.
Visibility is set through Tauri before focus is requested. Windows 11's XAML
overflow popup is explicitly hidden if it remains visible during corner opening.

Native motion lasts 250 ms with cubic ease-out timing and fully opaque content.
UI content transitions last 200 ms. Native motion queries Windows client
area animation settings; UI motion follows live reduced-motion preferences.
Windows UISettings supplies the system accent; ColorValuesChanged updates the consuming workers and open flyout. Shared controls, focus underlines and outline icons use that accent, while filled protection shields use a lighter-weight tonal variant. Blue defaults apply only before the system snapshot or when the native color read fails. Consumers refresh appearance once per second without querying hardware. Newer
Windows uses the undocumented `Explorer/Advanced/TaskbarSize` value (0 Default,
1 Small); absent values use legacy `TaskbarSi` (0 Small). Unknown values use
Default. Small artwork occupies 75% of the DPI-selected bitmap canvas.

Native tests cover lifecycle timing, all taskbar edges, negative monitor
coordinates, DPI, clamping, overflow and RTL, mode detection and image selection.
Shared headings, rows, settings and footer use matching extra left and right
insets relative to the unchanged status card. Its outer left and right margins
remain equal. The 360-DIP visible panel width and icon geometry stay fixed; long row
names retain ellipsis. Text inputs reserve a two-pixel bottom border in every state. Focus changes its
color to the accent without moving the text or adding a full outline; invalid
input uses the error color. Other controls retain the shared keyboard focus ring.
UI checks exercise the shared accessible markup; consuming apps retain their
behavior tests. Native placement, transparency, input regions, outside clicks, overflow
light-dismissal and visual motion also require direct Windows inspection.

For native tooltip, material, motion and update-retention checks, read
[tray verification](../verification.md) first.
