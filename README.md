# The Analytical Engine

**[Open the live interactive reconstruction](https://generousjj.github.io/analytical-engine/)**

An interactive, browser-based 3D educational reconstruction of Charles Babbage's Analytical Engine, with particular attention to Plan 25 (1840) and related 1838 mechanism studies.

**Archived project:** reconstruction 0.30, captured December 22, 2026 from saved Site version 29. This is an experimental and incomplete model, shared for others to study, fork, and extend. There is no promise of ongoing maintenance.

## Run locally

The built application and its Three.js dependency are included. No package installation or account is required.

```sh
python3 -m http.server 8000 --directory dist
```

Visit http://localhost:8000 in a WebGL-capable browser. Alternatively, open `dist/index.html` directly. The `#answer`, `#program`, `#mill`, `#head`, `#readers`, and `#table` URL fragments open built-in examples.

## What is included

- Plan 25 overview, with traced shaft locations, provisional wheel fits, and 3D mechanism cutaways.
- Decimal arithmetic and editable 40-digit integer programs, with separate operation and variable card strings and a numerical output inspector.
- Animated transfer, carry, multiplication, division, rack, barrel, and card-reader studies.
- Original source modules, static browser build, historical provenance notes, and regression tests.

This is not a verified manufacturing model. Gear teeth, fits, clearances, drive links, timing, sign and control logic, and much of the complete assembly remain interpretive or unfinished. See [ROADMAP.md](ROADMAP.md) for detailed milestone notes and open engineering questions. Earlier assumptions and source citations are preserved in [docs/RECONSTRUCTION-NOTES.md](docs/RECONSTRUCTION-NOTES.md).

## Build and test

Requirements: Python 3 and Node.js. No external package installation is needed.

```sh
python3 build.py
for test in src/test*.mjs src/test*.cjs; do
  node "$test" || exit 1
done
```

The build assembles the HTML and JavaScript sources into `dist/index.html`. At archival time all 16 test scripts passed, and the rebuild matched the saved HTML byte-for-byte. The tests cover numerical logic, idealized gear geometry, scene state, and simulated input events; they do not establish historical or physical accuracy.

## Historical sources

- [Science Museum Group, Plan 25, BAB/A/089](https://collection.sciencemuseumgroup.org.uk/documents/aa110000224)
- [Allan G. Bromley, Charles Babbage's Analytical Engine, 1838](https://bhaven.org/uploads/3/4/0/3/34038663/bromleybabbage.pdf)
- [Henry P. Babbage's account of the Analytical Engine](https://fourmilab.ch/babbage/hpb.html)

Additional sources and evidentiary limitations appear throughout the interface, roadmap, and code. Third-party historical source materials are linked, not relicensed by this project.

## License

The original project code and documentation are released under the MIT License. Vendored Three.js retains its own MIT license in `dist/three-license.txt`.

Created by Jude St John with AI assistance. Contributions and independent forks are welcome.
