# Third-Party Notices (`apps/lab3d/vendor/ngspice`)

This directory bundles an offline single-threaded WebAssembly build of **ngspice** for local circuit simulation in `apps/lab3d`:

1. **`eecircuit-engine.mjs`** (v1.9.0)
   - Upstream: https://github.com/eelab-dev/EEcircuit-engine
   - Wrapper License: MIT (see `LICENSE-eecircuit-engine.txt`)
   - Embedded Engine: **ngspice** (https://ngspice.sourceforge.io/)
   - Engine License: Modified BSD + mixed component licenses (see `COPYING` in this directory; includes LGPL-2.1 / MPL-2.0 components in upstream ngspice source).
   - No CDN or internet access is required at runtime; runs single-threaded inside a dedicated Web Worker without `SharedArrayBuffer` / COOP-COEP headers.
