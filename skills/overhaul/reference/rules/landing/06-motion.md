# L6. Motion (MOTION)

- **MOTION-01** `runtime` A scroll entrance is allowed only on the one or two elements that carry a section, once, and subtle (400 ms at most, 8–16 px of travel).
- **MOTION-02** `runtime` Content is visible without JavaScript and without waiting for any animation.
- **MOTION-03** `runtime` No scroll hijacking and no parallax that causes motion sickness.
- **MOTION-04** `runtime` One leading piece of motion per page, designed on purpose; the rest supports it. Two that compete are a defect.
- **MOTION-05** `runtime` Animation explains how the product works; it does not decorate.
- **MOTION-06** `code` Under `prefers-reduced-motion`, movement stops and nothing starts on its own, while opacity and color feedback stays (PAGE-18).
- **MOTION-07** `code` Only `transform` and `opacity`; layout is not animated.
- **MOTION-08** `runtime` Anything that moves on its own for more than 5 s (carousel, marquee, looping video or background) can be paused, stops when focused or off-screen, and does not start under reduced motion; at most one marquee per page.
