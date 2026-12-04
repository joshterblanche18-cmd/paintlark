# Renders everything that isn't there yet, the most needed first. Safe to run again after a stop.
for f in 'mask|(tall|wide)-(bare|aloe)$' '^(inside|outside|roofs|doors|decks|cracks)-' '^(roller|tins)' 'room-.*[a-z]$' 'night$' . . ; do node render/run.mjs "$f" missing; done
