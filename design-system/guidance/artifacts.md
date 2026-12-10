## Using the kit in an artifact or a mock

`kit.js` is the whole kit in one script: React {{reactVersion}}, every component, and the styles, which it injects on load. Load it from jsDelivr with the version fixed:

```html
<div id="root"></div>
<script src="{{cdn}}/kit.js"></script>
<script>
  const { EmptyState, React, render } = NicerUI;
  const h = React.createElement;

  render(
    h(EmptyState, {
      button: { buttonType: "primary", label: "Create trip", size: "m" },
      description: "Trips you plan for your travelers show up here.",
      icon: "plane",
      title: "No trips yet",
    })
  );
</script>
```

- `NicerUI.render(node, target = "#root", { theme })` mounts with the toast host (`StatusContext` works) and the theme. `NicerUI.setTheme("dark")` switches theme later; `NicerUI.KitTheme` is the provider when you mount yourself.
- For JSX, load Babel standalone from cdnjs pinned to an exact version and write `<script type="text/babel">`; `window.React` is the kit's React.
- Use an HTML artifact. A React artifact brings a second React and the kit's hooks break; the kit warns in the console when it finds another React on the page.
- Static HTML works too: `kit.css` alone styles `.ui-*` markup, `t-*` text and `<i class="ui-icon icon-…">` icons. The preview cards in `preview/pattern-*.html` show the markup.
- Inter comes from Google Fonts; The Seasons and the icons are embedded in the CSS.
- Pin the version in the URL: a mock keeps the look of the release it was made with.
