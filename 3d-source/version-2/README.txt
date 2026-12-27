Only the files that differ from 3d-source. To build version 2, copy 3d-source to a new folder and put these on top.
bake.mjs stores the light of the size the page starts with (needs the program made from bake.c); other sizes are worked out in the page (relight.js, tracer.js).
light-table.mjs works out the daylight percentages in light-table.json; run it again after the house changes.
check-house.mjs tests the house in every size the sliders and ticks can make (about 10 seconds). Run it after every change to house.js.
fast.js keeps the page quick: joins still pieces, redraws the big shadow only when something moves, and lowers sharpness for a moment on weak devices.
