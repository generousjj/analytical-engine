# Analytical Engine · 0.13
Run python3 build.py and node src/test.mjs. Preserve dist/three.min.js and its license.

## Scope and provenance
Plan 25 (BAB/A/089, 6 August 1840) is the overview reference. See https://collection.sciencemuseumgroup.org.uk/documents/aa110000224 and Rojas figure 1. The 12 memory axes and illustrative ring of working axes are a reduced educational interpretation. No axle offsets have been digitized from the original. The interpreter executes modern shorthand with signed six-digit integers. Its event trace supplies the overview with values. The isolated adder and gear study are separate experiments.

For the gear study use the 1838 design described by A. G. Bromley, figures 1–2, pages 3–4 of https://bhaven.org/uploads/3/4/0/3/34038663/bromleybabbage.pdf. This source gives a testable kinematic sequence. The figures are explanatory drawings. Plan 27 (BAB/A/093) has a different arrangement involving fixed and movable long pinions. Its three-group mesh constraints require separate treatment. See https://worldsfirstcomputer.blogspot.com/2025/07/the-complete-mill-gear-loop-analysis.html. Keep these revisions distinct.

## Transfer model
The source digit d waits for 9-d positions before its pickup. At sweep s the transmitted count is max(0,s+d-9). Each transmitted position rotates A by 36 degrees. K and L rotate by -72 and +72 degrees respectively and B by -36 degrees. The opposite numbering of the receiving register is represented by reading its magnitude. K lifts clear of A before the shaft returns. B must start at zero. A is cleared, with no source restoration in this experiment.

The tooth counts 40/20/20/40, pressure angle 20 degrees, module 0.06 model units and axial clearances are engineering choices. Adjacent pitch distances are 1.8, 1.2 and 1.8. The visual mesh uses sampled involute flanks with simplified roots. The model prescribes displacement, with no dynamics, interference verification, deflection, friction or detent simulation. The tests check logical pickup and angular constraints over 49 samples for each three-digit input. They cannot validate physical clearances or historical manufacture.

## 0.7 · Folded transfer
The default study supersedes the straight four-wheel example above. It follows Bromley, figures 3 and 4, page 4 of the linked PDF. The overview remains a separate 1840 concept. Two wheels on A lie at different elevations. G and J select those elevations. S shifts to route a digit to the neighboring L. Reverse travel reads the lower wheel through J. Overflow and the discarded units digit are reported in text. The modeled path uses three levels, chosen 40/20/20/20/20/40 tooth counts and fixed centers from FoldedTrain.centers. The polygon closes on the same shaft, with independent starting tooth phases on its two wheels. These are model coordinates, not dimensions recovered from the archive.
Tests check pairwise center distance, pitch phase, displacement ratios, routed outputs and boundary digits. No collision or load certification is implied. The angled layout, support geometry, shaft lift travel, tooth form, and exact wheel assignments remain provisional. Locking and carry assemblies are not part of this transfer loop.

## 0.8 and 0.9 · Carriage and coupled addition
Bromley, figures 5 to 11, summarizes the warnings, fixed and loose wires, common sector shaft, reducing sectors and BAB.[F]77 timing. The warning linkage must drop before the sector stroke. See the discussion immediately following figure 7. The hold is modeled as retained selection, without a detailed latch. Fractions within each unit are illustrative.

LongCycle uses forty unsigned decimal positions. Its A output and F start with the same value. J meshes with the lower wheel and F at the same time. This three-wheel branch is a hypothesis based on the shared result described near figure 9. The upper input disengages before the correction backdrives the idlers. Axial travel, frame connections, lock positions, omitted linkage paths and operating clearances need comparison with the archive. A code-level angle test cannot verify a buildable mechanism.

The barrel view shares the addition clock. Three example controls on a 60-position drum engage the 1, 2 and 4 sectors of figure 8. Its selected advance does not dispatch a microprogram. The table axes, signed arithmetic and transfer to the store still require their own development. The program overview has a separate interpreter.
