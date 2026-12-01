# Icon Composer parity checklist

Goal: every feature and UI piece of Apple's Icon Composer, on the web and on Linux.
Rule: tick an item only after it is built and checked (screenshot or test). Work top to bottom.

Sources
- [A] Apple, "Creating your app icon using Icon Composer" (Xcode docs, mirror: github.com/livingston/apple-docs)
- [P] Apple, developer.apple.com/icon-composer (page text and screenshots in ../iconglass-studio-ref/apple/)
- [W] WWDC25 session 361 notes (wwdcnotes.com)
- [S] .icon schema, github.com/peterpoliwoda/icon-composer-template (empirical)
- (inferred) = not stated by Apple; our best reading of a screenshot. Listed so it can be checked later.

Legend: [x] done and checked · [ ] to do · [~] partly done (note says what is missing)

## 1. Window
- [x] Sidebar left, canvas centre, inspector right [A][P]
- [x] Toolbar over the canvas only; document name in it [P]
- [x] Sidebar toggle button [P]
- [x] Inspector tabs: Appearance (brush) and Document [A][P]
- [x] Light and dark app theme
- [x] Linux window: own title bar with close, minimise, zoom
- [ ] Menu bar inside the window: File, Edit, Arrange, View, Window, Help (web and Linux) [P][A]
- [ ] Click the document name to rename it [A]

## 2. Sidebar
- [x] Groups and layers tree, collapse with disclosure triangle [A]
- [x] Rename by double-click [A]
- [x] Drag to reorder and to move into groups [A]
- [x] Eye icon on hover hides or shows [A]
- [x] Delete key removes the selection; Undo restores it [A]
- [x] Control-click (right-click) context menu [A]
- [ ] Root row is the icon itself; selecting it edits the icon background fill [A]
- [ ] + button opens a pop-up menu: New Image…, New Group [A]
- [ ] Drop image files: they go into a new default group [A]
- [ ] Drop folders: folders become groups, files become layers, sorted by name [A]
- [ ] At most 4 groups; adding a fifth is refused with a message [A][W]
- [ ] Command/Ctrl-click and Shift-click multi-select, highlighted in sidebar and canvas [A]
- [ ] Escape clears the selection [A]

## 3. Canvas
- [x] Live Liquid Glass render, drag layers to move them, snap guides [A]
- [ ] Drag a group to move all its layers [A]
- [ ] Marquee (drag a box) selects several layers [A]
- [ ] Arrow keys nudge the selection by 1 pt (Shift 10 pt) [A]
- [ ] Gradient From/To handles on the selected layer when its fill is a gradient [A]
- [x] Bottom left: platform picker, iOS · macOS (rounded square) and watchOS (circle) [A][P]
- [x] Bottom right: appearance picker, Default, Dark, Mono [A][P]
- [x] Mono Options pop-over: Light or Dark, Tinted on/off, tint colour sliders [A]
- [x] Mono renders Clear Light, Clear Dark, Tinted Light, Tinted Dark [A][W]
- [x] watchOS renders as a circle on the 1088 canvas grid [A][W]

## 4. Toolbar (preview only, never edits the icon) [A]
- [ ] Background colour well [A]
- [ ] Background Image pop-up with built-in images and Add Background… (your own image) [A]
- [~] Background toggle between colour and image (have light, dark, wallpaper; needs colour well and own images)
- [x] Grid button toggles the grid [A]
- [x] Grid pop-up: Light or Dark lines [A]
- [ ] Lighting angle dial (rotate to change) [A]
- [ ] Preview size pop-up (1024 pt 1x down to 16 pt; shows the icon at that size) [A][P]
- [x] Zoom level pop-up [A]
- [ ] Rendering buttons ⊘ / 26 / 27: no glass, iOS 26 material, iOS 27 material (inferred from [P] screenshot)

## 5. Inspector: section scope pickers [A]
- [~] Color, Liquid Glass and Composition each have a pop-up: All, or the appearance or platform selected in the canvas [A] (built, check pending)
- [~] Color and Liquid Glass vary by appearance (Default, Dark, Mono); Composition varies by platform (iOS/macOS, watchOS) [A] (built, check pending)
- [~] In All, customised values show as sub-rows (Dark, Mono, watchOS) under the setting, each with an X to remove [A][P] (built, check pending)
- [~] Each setting has a "Vary for <appearance or platform>" menu to add a sub-row [A] (built, check pending)
- [~] Right-click a setting or section: Copy and Paste setting or section [A] (built, check pending)
- [~] Number fields accept maths: 35*3, *2 [A] (built, check pending)

## 6. Inspector: Color [A]
- [x] Opacity [A]
- [x] Blend Mode [A]
- [~] Fill: Automatic, None, Solid, Gradient (built; None render check pending)
- [x] Solid colour well [A]
- [~] Gradient From and To wells (have them; need a swap button on hover and canvas handles)
- [~] Per-appearance values (Dark fill and opacity done; Mono and Blend Mode missing)

## 7. Inspector: Liquid Glass [A][P]
- [x] Layer: one Liquid Glass (Effects) switch only [A]
- [x] Group: Mode Individual or Combined [A]
- [~] Group: Specular (Off, Automatic, Inside, Outside) [P] (built, check pending)
- [~] Group: Blur switch and amount [A][P] (built, check pending)
- [~] Group: Refractivity switch with the 2-D pad and its two values [P] (built, check pending)
- [~] Group: Translucency switch and amount [A][P] (built, check pending)
- [~] Group: Shadow Neutral / Chromatic / Off and amount [P][W] (built, check pending)
- [~] Every glass setting can vary for Dark and Mono [A][P] (built, check pending)
- [~] Combined mode renders the group's layers as one glass shape [A] (built, check pending)
- [~] Advanced (our extra: dispersion, highlight strengths, frost). Keep, marked as extra.

## 8. Inspector: Composition [A][P]
- [x] Visible switch [A]
- [~] Image pop-up with Replace… [A] (built, check pending)
- [x] Layout x, y in pt and scale in % [A][P]
- [~] Visible, Image and Layout can vary for watchOS [A][W] (built, check pending)
- [ ] Group composition: Visible and Layout move the whole group [A]

## 9. Document inspector [A]
- [~] Platforms: "iOS, macOS" pop-up (iOS, macOS / iOS Only / macOS Only) and a watchOS switch [A] (built, check pending)
- [~] Hiding a platform hides its picker and controls [A] (built, check pending)
- [~] Icon background fill (Automatic, Solid, Gradient) per appearance lives on the root row [A] (built, check pending)

## 10. Menus and shortcuts [A][P]
- [ ] File: New, Open…, Save (Ctrl S), Save As…, Export… (flattened image), Close
- [ ] Edit: Undo, Redo, Cut, Copy, Paste, Delete, Duplicate, Select All, Copy Style, Paste Style [A]
- [ ] Arrange: Bring Forward, Bring to Front, Send Backward, Send to Back, Group, Ungroup, Align (left, centre, right, top, middle, bottom), Distribute (horizontal, vertical) [A]
- [ ] View: Show Sidebar, Show Inspector, Show Grid, Zoom In, Zoom Out, Actual Size, Zoom to Fit
- [ ] Window: Minimise, Zoom, Full Screen
- [ ] Help: HIG App Icons, Icon Composer guide

## 11. Files
- [x] Open and save .icon (zipped package) [S]
- [x] Dark fill, opacity and hidden as specializations [S]
- [ ] All varied settings saved and read as specializations (appearance dark and tinted for Mono; idiom for watchOS) [S]
- [~] Group glass saved on the group: lighting individual/combined, specular, blur-material, translucency, shadow [S] (built, check pending)
- [ ] supported-platforms saved from the Document inspector [S]
- [ ] Export flattened PNG for a chosen platform, appearance and size [A][W]

## 12. Saf's additions (1 Dec): Metapane Home look, Home, Settings
- [x] Sharp edges in the live canvas (render at 2x, shrink in halving steps to exact screen pixels)
- [x] Background fill: Automatic (one colour, derived gradient), Solid (flat), Gradient (From and To), saved as Icon Composer writes them
- [x] Canvas backdrop: your own desktop wallpaper (Linux app, GNOME), and Add Background… with your own picture
- [ ] Window in the Metapane Home look: separate panes with gutters, pane edge #cdcdd2 / #343437, one grey ground, corners 20/16/10, one light from the top
- [ ] Home screen: header (logo, search, theme, help, New icon), sidebar (Home, All Icons, Recents, Pinned, Templates, Trash, Settings), greeting, drop-artwork hero, Recent icon cards with live covers, Templates
- [ ] Many icons in one library (today: one autosaved icon), with open, rename, duplicate, pin, delete to Trash, restore
- [ ] Settings: appearance (System, Light, Dark), default canvas backdrop, autosave, export defaults (sizes, formats), keyboard shortcuts list, about and credits

## 13. Checks before calling it done
- [ ] Every item above ticked
- [ ] Web build: no console errors, 1440 x 900 and 1920 x 1080 screenshots
- [ ] Linux: AppImage and RPM rebuilt and launched
- [ ] .icon round trip with every kind of specialization
