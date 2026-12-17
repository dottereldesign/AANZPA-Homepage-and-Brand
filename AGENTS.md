# Project workflow

After each requested update, verify the change, commit the relevant project files, and push to main on origin. Keep the local live preview available with npm run dev.

## Homepage 1 photo choices

The local preview saves the latest selections in `local-framing/homepage-1.json`. For requests about the user's saved crops, read `slots` for the current image and framing at each position. Zoom is a percentage of the automatic crop. X and Y are offsets in percent of the frame, positive right and down. The separate `crops` collection remembers previously edited alternatives. This file stays local.
