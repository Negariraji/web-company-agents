---
name: react-component-patterns
description: Build small, typed, testable components. Use for every UI task.
---

1. One component, one job; props typed; no hidden global state.
2. Server components by default; mark client components only for interaction.
3. Render every screen state from the design.
4. Reuse base components from the design system.
5. One component test per state.

Quality bar: Components render all states and are accessible by role and label.
Common mistakes: Giant components; copying markup instead of reusing base components.
