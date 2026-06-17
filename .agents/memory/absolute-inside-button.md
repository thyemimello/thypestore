---
name: Absolute-positioning a Button (eye toggle, etc.) inside an input
description: Why a shadcn Button with absolute positioning renders outside its relative wrapper, and the fix.
---
Putting a shadcn `<Button>` with `absolute right-1 top-1/2 ...` inside a `relative`
wrapper (e.g. a show/hide-password eye inside an Input) does NOT position it — it
flows below/left of the input instead.

**Why:** the project's custom elevation utilities `hover-elevate`/`active-elevate-2`
(baked into the Button base class, defined in `client/src/index.css`) apply a global
rule `.hover-elevate:not(.no-default-hover-elevate){ position: relative }`. That
selector is more specific than the `.absolute` Tailwind utility, so it overrides
`position:absolute` and the absolute layout silently breaks.

**How to apply:** add `no-default-hover-elevate no-default-active-elevate` to the
Button's className so the elevation rule's `:not()` excludes it; then `absolute`
takes effect. Also give the input `pr-10` so text doesn't sit under the icon. This
applies to ANY element that must be absolutely positioned while carrying the
elevate classes.
