title: Filling the missing streets of Braga 3D from an open laser survey
slug: braga-3d-missing-houses-from-an-open-laser-survey
excerpt: Whole blocks in the centre of the Braga 3D map were empty ground, because the open maps behind it had no houses there. An open 2024 laser survey had the rows, but as one merged shape per block. Here is how a script cut them into houses, what it got wrong first, and what is still a guess.
category: Product engineering
category: Three.js
date: 2026-12-25T12:00:00.000Z

What do you draw when the open map of a city has an empty field where people live? In [braga-3d](https://github.com/isatimur/braga-3d), a walkable 3D map of Braga, several blocks of the centre were bare ground. The missing houses were in an open laser survey, and a script cut them out along the streets. This post is for developers who build on open map data.

You can drag a slider over the before and after pictures on the [Braga 3D week page](/a/braga-3d-week), or walk there on [braga-3d.com](https://braga-3d.com). The city also has games now, and the same page has [a 40-second clip of them](/a/braga-3d-week#play).

## Two open maps had the same hole

The project draws buildings from OpenStreetMap first. Where OpenStreetMap has nothing, it uses Microsoft's building footprints, which a model finds in aerial images. Around Rua de São Vicente both had gaps. The aerial photo shows rows of tiled roofs there.

A third source closed the hole. The Portuguese mapping agency, Direção-Geral do Território, publishes a building map made from a 2024 laser survey. It is open under CC BY 4.0. A comparison in cells of 100 m found 136 cells where the 3D map drew too little.

## The survey merges neighbours

The survey outlines what stands above the ground. Houses in an old centre share their walls, so one block becomes one shape. One shape in the survey near this street covers more than a hectare.

![Three plans of the same block in Braga: a few mapped buildings, one merged survey shape, and the single houses cut along the streets.](/explainers/braga-3d-missing-houses-from-an-open-laser-survey.svg "The same block three times: the open map, the merged survey shape, and the houses the script cuts.")

## The street does the cutting

A house in a row faces its street. The script walks along each street line and looks sideways every half metre. It notes where the survey shape starts and where it ends.

- A run of such looks is a missing row.
- The row is cut into lots of about 5.5 to 9 m.
- A lot is at most 19 m deep. What lies behind becomes lower back buildings.
- Buildings that OpenStreetMap has, landmarks, streets, parks and footpaths block the cut.
- The width of each lot comes from a seeded random number, so a second run gives the same houses.

The map now draws 1,373 of these houses along the streets, and 706 back buildings and halls. About half of them stand mostly on ground that was empty, 16 hectares in all. The other half replace rough outlines.

## What went wrong first

The first run filled the empty blocks. It also turned courtyards, tree crowns, and what looks like a parked bus in the photo into houses.

Two rules fixed most of that. A lot now counts only when it stands in a row of three or more. And the script checks the 2025 aerial photo: if more than half of a lot looks like leaves or shade, it goes. Four large shapes went on a list by hand, because the photo shows a car park, a forecourt, a path and a paved garden there.

The opposite fault came up too: a new house could remove a rough old outline that covered more than that house. The merge now keeps the uncovered part of such an outline when it is 40 m² or larger.

The project's tests failed too. The map has cats and dogs at fixed places, and each must stand clear of walls. Tigre, a cat on Campo da Vinha, was now 1.35 m inside a new house. He moved 15 m.

The new houses were also not solid at first, so a player could walk through a wall. The older houses from Microsoft had the same fault. Both kinds stop the player now. That fix brought its own fault: a scooter rider froze when a house appeared on them. In a test 62 of 62 were stuck, and after the repair none were.

A test rider follows the delivery route of the street game through the old town, and still reached four of its five stops. The view that the project measures for speed stayed inside its limit, at 91 % of the allowed triangles on a desktop profile.

## What is still a guess

- **House widths.** The survey shows where a row stands. It does not show where one house ends.
- **Heights.** The survey map has no heights. About half of the street houses take their height from mapped neighbours. The others have too few neighbours with a known height, so they start from 8 m. Both get a small random change. Back buildings follow a simple rule.
- **Back buildings.** Their place comes from the survey. Behind the rows they are plots of about 11 by 12 m. Larger halls keep the survey outline.
- **Real phones.** The speed check runs on profiles in a desktop browser.

The same agency also publishes laser height files. They need an account, and they could give true heights.

An earlier post, [Building Braga in 3D at real scale](/blog/building-braga-in-3d-at-real-scale), explains the rule for landmarks: they must match their mapped size. The new houses follow a weaker rule. The outline is measured, the rest is marked as an estimate in the [project's credits](https://github.com/isatimur/braga-3d/blob/main/data/CREDITS.md).

*How this post was made: an AI agent drafted it from the project files listed in the repo, a second agent reviewed it, and Timur merged it.*
