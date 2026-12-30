# BEYOND THE CURTAINS

## Game Design Document (GDD) & AI Agent Project Brief

> **Document status:** Living design document --- Version 1.0\
> **Project type:** Immersive 3D interactive personal portfolio website\
> **Working title:** Beyond the Curtains\
> **Primary experience:** First-person exploration of an abandoned
> circus hub and several distinct worlds\
> **Audience:** Portfolio visitors, recruiters, collaborators, and
> curious explorers\
> **Document purpose:** Single source of truth for human developers and
> AI coding agents.

------------------------------------------------------------------------

## 0. Instructions for AI Agents

Read this document before planning, editing, or generating project code.
Treat it as the project's source of truth.

### Non-negotiable principles

1.  **Preserve the core concept.** This is an immersive, first-person,
    3D portfolio framed as an abandoned, mysterious circus containing
    portals to distinct worlds.
2.  **Do not silently redesign.** Do not replace the circus hub, remove
    a world, change a world's defining environment, or invent major
    lore/features without asking the project owner.
3.  **Do not homogenize worlds.** Each world must retain its own visual
    identity, atmosphere, interaction language, and return mechanism.
4.  **Portfolio content must have purpose.** Interactive props should
    reveal meaningful portfolio content, not exist only as decoration.
5.  **Do not invent personal facts.** Use clearly marked placeholders
    for biography, skills, projects, education, achievements, contact
    details, and dates until the owner supplies them.
6.  **Keep decisions traceable.** Distinguish confirmed decisions,
    proposed mappings, and unresolved questions. Never present a
    suggestion as an approved requirement.
7.  **Protect usability and performance.** Provide accessible controls,
    a non-motion-sensitive option where practical, loading feedback, and
    a fallback experience for weaker devices.
8.  **Build incrementally.** Establish a working camera and hub
    prototype before creating every detailed world.
9.  **Do not add worlds or extra mechanics without approval.** The five
    currently defined worlds are the initial scope.
10. **Explain consequential changes.** Before a significant
    architectural or design change, state why it is needed and what it
    affects.

### Required workflow for an AI coding agent

Before implementation: - Summarize the relevant requirements from this
document. - Inspect the existing project structure and package
versions. - Identify missing assets and unresolved decisions. - Propose
a small implementation plan. - Avoid replacing existing files wholesale
unless necessary; explain the impact.

During implementation: - Work in small, testable steps. - Keep scene
content, interaction logic, and portfolio data separated where
practical. - Use reusable components for shared mechanics, but allow
each world to have its own visual treatment. - Do not use placeholder
content that looks like real personal information. - Keep controls
usable on desktop and mobile.

After implementation: - List files created or changed and their paths. -
Explain how to run and test the result. - Report known limitations and
unfinished placeholders. - Confirm that no unapproved world, mechanic,
or personal detail was added.

------------------------------------------------------------------------

# 1. High Concept

**Beyond the Curtains** is a first-person 3D portfolio experience.
Visitors begin outside a mysterious circus, enter a central abandoned
hall, and discover several aged curtains. Each curtain leads to a
separate environment --- a self-contained world containing interactive
objects that reveal parts of the portfolio owner's story, abilities,
work, and ideas.

The experience should feel like exploring a forgotten place whose rooms
preserve fragments of a person's identity and creative journey.

### Core promise

> One circus. Different worlds. One story.

### Experience pillars

1.  **Discovery:** Visitors explore environments and discover content
    through objects.
2.  **Atmosphere:** Environments communicate mood through architecture,
    lighting, sound, materials, and spatial composition.
3.  **Meaningful interaction:** Each important prop has a clear reason
    to exist and reveals useful information.
4.  **Contrast:** Worlds feel different from one another while remaining
    part of one connected experience.
5.  **Cinematic transitions:** Entering and leaving a world should feel
    like crossing a threshold between dimensions.

### What this project is not

-   Not a conventional scrolling portfolio with a 3D background.
-   Not a combat game or an open-world action game.
-   Not a colorful theme park.
-   Not a collection of unrelated 3D scenes.
-   Not a requirement to simulate physically accurate walking through
    huge environments.

------------------------------------------------------------------------

# 2. Confirmed Scope and Decision Status

The labels below are important:

-   **CONFIRMED:** Explicitly accepted or specified by the project
    owner.
-   **PROPOSED:** A reasonable design interpretation that still needs
    owner approval.
-   **OPEN:** Not decided yet. Do not invent a final answer.

## 2.1 Confirmed experience

-   The visitor's initial viewpoint is first-person.
-   The opening camera is outside the circus and angled slightly upward
    (low angle).
-   Activating the entrance begins a curtain-opening animation and a
    forward camera movement into the building.
-   The central room supports looking around in 360 degrees from a
    first-person viewpoint.
-   The central room contains multiple curtains with aged nameboards.
-   Nameboards look old and neglected: faded, damaged, partly cut off,
    or missing lettering.
-   Curtains do **not** each have a different colored glow.
-   Each world has its own environment and interactive objects.
-   Entering a world should feel as if the visitor is being pulled or
    sucked through the curtain.
-   Returning should involve a dark transition and a feeling of being
    propelled/ejected back into the hall.
-   The project currently has five defined worlds: Medieval, Cyber,
    Ancient Ruins, Dream, and Prehistoric.

## 2.2 Confirmed world list

  World           Main environment                Return object
  --------------- ------------------------------- -------------------------
  Medieval        Medieval bedroom                Old wooden door
  Cyber           Neon city intersection          Circular manhole
  Ancient Ruins   Ancient ruined structure        Damaged Π-shaped portal
  Dream           Green meadow with a bookshelf   Black door
  Prehistoric     Ancient cave                    **OPEN**

## 2.3 Not approved / explicitly declined

Do not reintroduce these as requirements: - Different colored light/glow
for each curtain in the Grand Hall. - Extra Medieval window scenery
beyond the castle, castle wall, and green grass. - Previously suggested
extra worlds such as Inventor's Workshop, Cosmic Observatory, and
Forgotten Carnival. - Extra Medieval room props or features that were
suggested but not accepted.

The owner may change their mind later, but an AI agent must not assume
that.

------------------------------------------------------------------------

# 3. Visitor Journey and Global Flow

## 3.1 Main flow

``` text
OPEN WEBSITE
    |
    v
CIRCUS EXTERIOR
First-person view, low angle
    |
    | Visitor activates entrance
    v
ENTRANCE TRANSITION
Curtain opens; camera moves forward
    |
    v
THE GRAND HALL
First-person 360-degree look-around
    |
    | Visitor selects one of the world curtains
    v
WORLD ENTRY TRANSITION
Curtain opens; suction/pull effect; dark passage
    |
    v
SELECTED WORLD
Explore environment and interact with props
    |
    | Visitor activates that world's return object
    v
RETURN TRANSITION
Darkness; reverse/ejection sensation
    |
    v
THE GRAND HALL
Visitor can select another curtain
```

## 3.2 First visit and repeat visits

**CONFIRMED:** The visitor can return to the Grand Hall and enter other
worlds.

**OPEN:** Whether the website remembers which worlds the visitor has
already explored, whether discoveries persist, and whether the visitor
can skip the opening sequence on later visits.

## 3.3 Camera and movement model

**CONFIRMED:** - First-person viewpoint. - 360-degree look-around in the
central room. - Camera moves forward during transitions.

**OPEN:** - Whether visitors can freely walk around each environment or
remain at fixed exploration points. - Whether camera rotation uses mouse
drag, pointer lock, touch drag, or a combination. - Whether keyboard
movement is supported. - Whether a VR mode is ever planned.

**Implementation guidance:** Start with a stationary first-person camera
that can look around. Add limited movement only if it improves
exploration and does not make the experience uncomfortable or
unnecessarily complex. Do not assume a full FPS-style controller is
required.

------------------------------------------------------------------------

# 4. Global Art Direction

## 4.1 Overall tone

-   Mysterious
-   Abandoned
-   Exploratory
-   Cinematic
-   Atmospheric
-   Slightly uncanny, but not dependent on horror or jump scares

The circus is the connective identity. Each world can depart from the
circus aesthetic while retaining the overall sense of discovery.

## 4.2 The Grand Hall

**CONFIRMED design requirements:** - A central hall with a circular or
circular-feeling arrangement. - Multiple curtains arranged around the
space. - Aged hanging nameboards above or near the curtains. - Aged
chandelier or central overhead light is an accepted design suggestion. -
Dusty, neglected, old-theater atmosphere. - First-person camera with
360-degree look-around. - No individual colored glow assigned to each
curtain.

**Nameboard appearance:** - Weathered wood or similarly aged material. -
Faded paint and lettering. - Broken or worn edges. - Some letters may be
missing, faded, or visually cut off. - The intended world name should
remain discoverable/readable enough for navigation. - Damage is visual
decoration; do not make navigation inaccessible.

Example visual treatments (not mandatory exact strings): - `MEDI_V_L` -
`CY_ER` - `ANCI_NT RU_NS` - `DREA_ WOR_D`

Use a legible accessible label in the interface or on focus/hover if the
physical sign is difficult to read.

## 4.3 World differentiation

Worlds should differ through: - Geometry and architecture - Materials
and textures - Lighting and color palette - Ambient sound -
Environmental storytelling - Interaction design

Do not use the same room template and simply swap textures.

------------------------------------------------------------------------

# 5. World Design Specifications

## 5.1 Medieval World

### Environment

A medieval bedroom or private chamber. It should feel like a room
belonging to an adventurer or knight.

**CONFIRMED elements:** - Bed - Wardrobe containing armor and weapons -
Stone walls - Window with a silhouette-like window frame - Old wooden
door used to return to the Grand Hall

### Window view --- strict boundary

The view through the window contains only: - A castle - Castle wall -
Green grass / meadow

Do not add a new world, extra story scene, or unrelated scenery outside
the window.

### Interactions and portfolio mapping

The following mappings are **PROPOSED**, not yet confirmed: \| Object \|
Proposed portfolio content \| \|---\|---\| \| Bed \| About me / short
introduction \| \| Armor wardrobe \| Skills and abilities \| \| Weapons
/ equipment \| Projects or tools used \| \| Window \| Static
environmental view; no required portfolio interaction \| \| Old wooden
door \| Return to Grand Hall \|

The owner has confirmed that the armor and weapons are interactive, but
the exact content revealed by each item remains open.

### Return

The old wooden door is the return mechanism. Activating it triggers the
global return transition.

------------------------------------------------------------------------

## 5.2 Cyber World

### Environment

The visitor stands at a zebra-crossing intersection in a futuristic
city.

**CONFIRMED elements:** - Zebra crossing intersection - Buildings
surrounding the visitor - Advertising panels / billboards - An
interactive drone - A circular manhole used to return to the Grand Hall

### Visual direction

-   Futuristic urban architecture
-   Neon-lit city atmosphere
-   Digital advertising surfaces
-   Dense vertical buildings
-   Night or dark urban ambience is a suggested direction, not a fixed
    requirement

### Interactions

  -----------------------------------------------------------------------
  Object                  Status                  Intended interaction
  ----------------------- ----------------------- -----------------------
  Advertising panel       CONFIRMED               Displays portfolio
                                                  project information

  Drone                   CONFIRMED               Approaches the camera
                                                  and opens a holographic
                                                  information interface

  Buildings               PROPOSED                Could reveal
                                                  technology/tools
                                                  information

  Zebra crossing          Environment             Establishes the
                                                  visitor's location and
                                                  scale

  Circular manhole        CONFIRMED               Return to Grand Hall
  -----------------------------------------------------------------------

### Drone interaction sequence

1.  Visitor activates or selects the drone.
2.  Drone moves toward the visitor.
3.  Drone stops at a comfortable viewing distance.
4.  A holographic interface appears.
5.  Visitor chooses a project or information item.
6.  Visitor closes the hologram and resumes exploration.

Do not block the entire screen for longer than necessary. The interface
should be readable and easy to dismiss.

------------------------------------------------------------------------

## 5.3 Ancient Ruins World

### Environment

A ruined ancient structure or lost civilization site.

**CONFIRMED elements:** - Ancient building ruins - Several interactive
statues - Ancient inscriptions using fictional, non-Latin glyphs - A
translator feature - A damaged but functional Π-shaped portal used to
return

### Ancient inscription system

The inscriptions should look like an invented ancient writing system.
Visual inspiration may include: - Minecraft-like invented glyph
aesthetics - Kanji-like visual complexity - Geometric and carved
symbols - A mixture of non-Latin-looking symbols and invented marks

**Important constraints:** - Do not simply paste random real Japanese,
Chinese, or other language characters and claim they form a real
language. - Create a coherent fictional glyph set or a consistent
collection of invented symbols. - The inscriptions should not use
ordinary Latin alphabet as their visible source language. - The glyphs
are decorative fictional writing, not a real-world language.

### Translator interaction

**CONFIRMED concept:** The visitor clicks a translator feature to reveal
what the inscription actually means.

Suggested interaction flow: 1. Visitor focuses on or selects an
inscription. 2. A translator control becomes available. 3. Visitor
activates it. 4. A scan, decoding, or glyph-transformation animation
plays. 5. The actual readable message appears in a panel.

The decoded content can eventually reveal portfolio information such
as: - Personal journey - Learning experiences - Achievements -
Challenges overcome - Stories behind projects

These content categories are **PROPOSED**. The owner must provide the
actual facts and wording.

### Statues

Statues are confirmed as interactive, but their exact function is
**OPEN**. Do not assign specific biography or achievement content
without approval.

### Return portal

A damaged Π-shaped ancient portal: - Looks broken or incomplete. - Still
functions. - Activates the return transition. - May use carved
inscriptions or subtle activation effects.

Do not replace the Π silhouette with an unrelated portal shape.

------------------------------------------------------------------------

## 5.4 Dream World

### Environment

A quiet, minimal green meadow.

**CONFIRMED elements:** - Green grassland - A bookshelf / book cabinet -
Interactive books - A black door used to return to the Grand Hall

Keep this world intentionally sparse. Its simplicity is part of its
identity.

### Interactions

Books open and reveal content. The exact book count, titles, and content
are **OPEN**.

Suggested content mapping (PROPOSED): \| Book \| Proposed content \|
\|---\|---\| \| Book 1 \| Ideas and thoughts \| \| Book 2 \| Creative
works \| \| Book 3 \| Dreams and future goals \| \| Book 4 \| Project
concepts or plans \|

The black door is the return mechanism.

Avoid adding extra structures, characters, floating islands,
observatories, or other previously declined world ideas unless the owner
later approves them.

------------------------------------------------------------------------

## 5.5 Prehistoric World

### Environment

A prehistoric cave containing traces of an ancient human past.

**CONFIRMED elements:** - Cave setting - Ancient remains / traces of
ancestors - Cave paintings - Bones or skeletal remains - A sense of age,
discovery, and archaeological exploration

### Visual direction

-   Rough stone walls and cave surfaces
-   Ancient paintings and markings
-   Bones and preserved remains
-   Natural or fire-like environmental lighting may be explored, but
    exact lighting is **OPEN**
-   A quiet, ancient, archaeological atmosphere

### Interactions

The owner has described paintings and bones as environmental elements.
Exact interaction behavior and portfolio mapping are **OPEN**.

Possible mappings (PROPOSED, require approval): \| Object \| Possible
meaning \| \|---\|---\| \| Cave paintings \| Early learning or the
beginning of a journey \| \| Bones / remains \| Traces of past work or
foundations \| \| Ancient artifacts \| Early skills, experiments, or
milestones \|

Do not assume these mappings are final.

### Return

**OPEN:** The return object or exit mechanism has not been decided. Do
not implement a permanent return mechanism based on an unapproved idea.
Use a clearly marked temporary placeholder only if required to make a
prototype navigable.

------------------------------------------------------------------------

# 6. Transition Design

Transitions are central to the experience and should be treated as
reusable systems with world-specific triggers.

## 6.1 Entering a world

**CONFIRMED sensation:** The visitor feels pulled or sucked through the
curtain.

Suggested sequence: 1. Visitor selects a curtain. 2. Curtain opens or
parts. 3. Ambient sound changes or becomes muffled. 4. Camera
accelerates forward toward the opening. 5. The view darkens or passes
through a dimensional tunnel. 6. The destination world fades / resolves
into view. 7. Camera settles into the destination viewpoint. 8.
Destination ambience begins.

## 6.2 Returning to the Grand Hall

**CONFIRMED sensation:** The visitor enters darkness and feels
propelled/ejected out of the curtain.

Suggested sequence: 1. Visitor activates the world's return object. 2.
The object activates visually or audibly. 3. The screen transitions into
darkness. 4. Camera moves backward or is propelled through a dark
passage. 5. The Grand Hall becomes visible. 6. Camera settles in the
hall. 7. Hall ambience resumes.

## 6.3 Transition implementation notes

-   Prevent repeated activation while a transition is running.
-   Keep camera state and world state synchronized.
-   Avoid abrupt camera jumps where possible.
-   Provide a reduced-motion or skip option.
-   Ensure the visitor cannot become trapped if an animation fails.
-   Use a shared transition controller, with world-specific trigger
    objects.
-   Exact duration, easing curves, sound, and visual effects remain
    implementation decisions to test.

------------------------------------------------------------------------

# 7. Interaction and UI Principles

## 7.1 Interaction language

The visitor should understand which objects can be interacted with
without turning the world into a conventional menu.

Possible cues: - Subtle reticle or focus indicator - Small contextual
prompt - Gentle highlight on the focused object - Click/tap
interaction - Clear close/back action for information panels

The exact visual treatment is **OPEN**.

## 7.2 Information presentation

Portfolio information should appear in a readable layer that belongs to
the world: - Medieval: parchment, inventory, item description, or a
restrained in-world panel. - Cyber: holographic interface. - Ancient
Ruins: translator/decoding panel. - Dream: book pages. - Prehistoric:
undecided; possible artifact or painting interpretation panel, subject
to approval.

These are presentation directions, not a mandate to use a specific UI
design.

## 7.3 Accessibility and usability

-   Provide a short control hint at the start.
-   Support mouse and touch where feasible.
-   Make important interactions discoverable.
-   Keep text readable against the environment.
-   Provide a way to close panels and recover camera control.
-   Do not rely on color alone to indicate interactive objects.
-   Consider reduced-motion mode.
-   Offer a conventional accessible navigation/content alternative if
    practical.
-   Avoid motion effects that can cause discomfort; test camera
    acceleration and transitions.

------------------------------------------------------------------------

# 8. Portfolio Content Model

The experience should separate portfolio data from 3D scene code.

Use structured content records rather than hardcoding personal
information into many scene components.

Example conceptual structure (not a required final schema):

``` ts
type PortfolioEntry = {
  id: string;
  title: string;
  category: string;
  summary: string;
  body?: string;
  media?: string[];
  links?: {
    label: string;
    url: string;
  }[];
};
```

Potential content categories: - About - Skills - Projects - Experience -
Education - Achievements - Ideas - Future goals - Contact

**Important:** These categories are options, not confirmed personal
facts. The owner must provide all real content. Use placeholders such as
`[Project title]` rather than inventing details.

------------------------------------------------------------------------

# 9. Technical Direction

The following stack is a recommended direction, not a locked decision
until the repository and requirements are inspected.

  Technology          Suggested role
  ------------------- -------------------------------------------
  React               UI and application structure
  TypeScript          Type safety
  Three.js            3D rendering
  React Three Fiber   Three.js scene integration with React
  Drei                Common 3D helpers and controls
  GSAP                Cinematic camera and transition animation
  Tailwind CSS        DOM-based UI and responsive overlays

## 9.1 Architecture principles

Keep these concerns separate where practical: - Application shell and
route/state management - 3D scene and camera - Individual world scenes -
Interactive objects - Transition controller - Portfolio content data -
HTML/DOM information panels - Audio management - Loading and performance
management

Prefer modular world components, for example: - `CircusExterior` -
`GrandHall` - `MedievalWorld` - `CyberWorld` - `AncientRuinsWorld` -
`DreamWorld` - `PrehistoricWorld`

These are conceptual names; adapt to the actual repository conventions.

## 9.2 World lifecycle

Do not render every detailed world at full cost simultaneously.

Recommended lifecycle: 1. Load the application shell. 2. Load the circus
exterior and essential assets. 3. Load the Grand Hall. 4. Load or
prepare a destination world when needed. 5. Unload or reduce inactive
world resources when safe. 6. Reuse shared assets where appropriate.

## 9.3 Performance requirements

-   Optimize 3D models and textures.
-   Use compressed textures and suitable model formats where supported.
-   Avoid excessive real-time lights and shadows.
-   Use instancing for repeated objects where useful.
-   Lazy-load world assets.
-   Avoid unnecessarily large texture maps.
-   Provide loading indicators and graceful error handling.
-   Test on mid-range mobile devices, not only high-end desktops.
-   Respect device pixel ratio with a sensible cap.
-   Profile before adding expensive effects.
-   Prefer baked lighting or simpler lighting where visual quality
    permits.

## 9.4 Responsive behavior

Desktop is likely to provide the richest experience, but mobile should
remain usable: - Touch-drag camera look-around. - Large enough
interaction targets. - Responsive information panels. - Avoid requiring
hover. - Provide a simple control tutorial. - Consider a simplified
rendering mode for lower-powered devices.

------------------------------------------------------------------------

# 10. Audio Direction

Audio should reinforce each world's identity without becoming intrusive.

Suggested directions (not final approved assets): - Circus exterior /
Grand Hall: restrained, mysterious, aged theatrical ambience. -
Medieval: quiet interior ambience, subtle room tone. - Cyber: distant
city hum, traffic-like ambience, electronic drone sound. - Ancient
Ruins: wind, stone ambience, subtle mysterious tones. - Dream: calm
open-air ambience. - Prehistoric: cave ambience, distant natural sounds,
restrained atmosphere.

Requirements: - Provide mute and volume controls. - Do not autoplay loud
audio unexpectedly. - Start audio only in a browser-compatible way,
usually after user interaction. - Use properly licensed, original, or
public-domain audio.

------------------------------------------------------------------------

# 11. Loading, Error Handling, and Fallbacks

The 3D experience may require substantial assets. It must not leave
visitors staring at a blank screen.

Required design considerations: - Initial loading screen with progress
or clear loading feedback. - Per-world loading feedback if a world is
loaded on demand. - Error state if a model or texture fails to load. -
Retry or return-to-hub path if a world fails to initialize. - Fallback
portfolio navigation if WebGL is unavailable or the device cannot run
the full scene. - Reduced visual quality option for weaker hardware.

Do not claim progress percentages unless they reflect actual
asset-loading progress.

------------------------------------------------------------------------

# 12. Production Roadmap

Build in milestones. Do not attempt all worlds at once.

## Milestone 0 --- Discovery and project setup

-   Inspect repository and existing code.
-   Confirm framework and dependency versions.
-   Establish naming conventions and folder structure.
-   Create a minimal working app.
-   Confirm target devices and browser support.

**Exit condition:** The app runs reliably and the technical baseline is
documented.

## Milestone 1 --- Camera and interaction prototype

-   First-person camera.
-   360-degree look-around.
-   Mouse and touch input.
-   Basic interaction detection.
-   Basic UI prompt.
-   Basic loading and error handling.

**Exit condition:** Visitor can look around and activate a test object.

## Milestone 2 --- Circus exterior and entrance

-   Build exterior composition.
-   Implement low-angle opening view.
-   Implement entrance activation.
-   Animate curtain opening and camera movement.

**Exit condition:** Visitor can enter the building without camera
glitches.

## Milestone 3 --- Grand Hall

-   Build circular-feeling hall.
-   Add curtains and weathered nameboards.
-   Add 360-degree viewing.
-   Add world selection.
-   Add shared transition controller.

**Exit condition:** Visitor can select a world and return to the hall.

## Milestone 4 --- One vertical-slice world

Implement one world end-to-end before building all remaining worlds. The
owner and developer should choose the first world based on available
assets and technical risk.

A vertical slice includes: - Environment - Camera placement - At least
one meaningful interactive object - Portfolio content panel - Return
object - Entry and exit transitions

**Exit condition:** One complete world demonstrates the intended quality
and architecture.

## Milestone 5 --- Remaining worlds

Implement the other four worlds using the validated architecture while
preserving their unique design.

## Milestone 6 --- Portfolio content integration

-   Add real biography and project information.
-   Add approved links and media.
-   Review all content for accuracy.
-   Ensure no placeholder remains unintentionally.

## Milestone 7 --- Polish and optimization

-   Lighting and materials
-   Sound
-   Transition refinement
-   Mobile controls
-   Accessibility
-   Performance profiling
-   Cross-browser testing

## Milestone 8 --- Release

-   Production build
-   Hosting and domain setup
-   Metadata and social preview
-   Error monitoring if appropriate
-   Final content and device checks

------------------------------------------------------------------------

# 13. Acceptance Checklist

A milestone is not complete merely because the page renders. Use
observable tests.

## Global

-   [ ] Visitor starts outside the circus.
-   [ ] Opening view is first-person and angled upward.
-   [ ] Entrance activation opens the curtain and moves the camera
    forward.
-   [ ] Grand Hall supports 360-degree look-around.
-   [ ] Grand Hall has multiple curtains and aged, damaged nameboards.
-   [ ] Curtains do not have individual colored glows.
-   [ ] Entry transition creates a pulling/suction sensation.
-   [ ] Return transition uses darkness and an ejection/propulsion
    sensation.
-   [ ] Visitor can return to the hall and enter another world.
-   [ ] Transitions cannot be triggered repeatedly while already
    running.

## Medieval

-   [ ] Medieval bedroom environment exists.
-   [ ] Bed, wardrobe with armor/weapons, stone walls, window, and old
    wooden door are present.
-   [ ] Window view contains only castle, castle wall, and green grass.
-   [ ] Armor/weapons interaction exists.
-   [ ] Old wooden door returns to Grand Hall.

## Cyber

-   [ ] Visitor is positioned at a zebra-crossing intersection.
-   [ ] Surrounding buildings and advertising panels exist.
-   [ ] Drone interaction approaches the camera and opens a hologram.
-   [ ] Circular manhole returns to Grand Hall.

## Ancient Ruins

-   [ ] Ruined ancient environment and multiple statues exist.
-   [ ] Fictional non-Latin glyph inscriptions exist.
-   [ ] Translator reveals the intended readable message.
-   [ ] Damaged Π-shaped portal returns to Grand Hall.

## Dream

-   [ ] Green meadow environment exists.
-   [ ] Bookshelf exists.
-   [ ] Books can be opened and display content.
-   [ ] Black door returns to Grand Hall.

## Prehistoric

-   [ ] Cave environment exists.
-   [ ] Ancient paintings and bones/remains are present.
-   [ ] Interaction design is documented before final implementation.
-   [ ] Return mechanism is decided by the owner before production
    implementation.

## Quality

-   [ ] Loading feedback is present.
-   [ ] Errors do not leave the visitor trapped.
-   [ ] Mobile controls are usable.
-   [ ] Audio can be muted.
-   [ ] Reduced-motion or skip option is considered and tested.
-   [ ] Performance is tested on a mid-range device.

------------------------------------------------------------------------

# 14. Open Decisions Register

These are intentionally unresolved. Ask the owner instead of guessing.

  -----------------------------------------------------------------------
  ID                      Decision                Current status
  ----------------------- ----------------------- -----------------------
  O-01                    Exact circus exterior   Open
                          architecture and        
                          entrance shape          

  O-02                    Exact Grand Hall        Open
                          layout, curtain count,  
                          and spacing             

  O-03                    Can visitors move       Open
                          around freely, or only  
                          look around from fixed  
                          points?                 

  O-04                    Exact camera control    Open
                          method and sensitivity  

  O-05                    Exact content assigned  Open
                          to each Medieval item   

  O-06                    Exact function/content  Open
                          of Ancient Ruins        
                          statues                 

  O-07                    Final fictional glyph   Open
                          design and translator   
                          UI                      

  O-08                    Exact book count,       Open
                          titles, and content in  
                          Dream World             

  O-09                    Prehistoric interaction Open
                          behavior and portfolio  
                          mapping                 

  O-10                    Prehistoric return      Open
                          mechanism               

  O-11                    Exact soundtracks and   Open
                          ambient audio           

  O-12                    Whether explored-world  Open
                          progress persists       
                          between visits          

  O-13                    Final visual style:     Open
                          realistic, stylized,    
                          low-poly, or hybrid     

  O-14                    Final technology stack  Recommended, not locked
                          after repository        
                          inspection              

  O-15                    Actual biography,       Owner-supplied
                          skills, projects,       
                          education,              
                          achievements, and       
                          contact content         
  -----------------------------------------------------------------------

------------------------------------------------------------------------

# 15. Change Control

When the owner requests a change: 1. Identify the affected section(s) of
this document. 2. Determine whether the request changes a confirmed
decision or resolves an open decision. 3. Update the document and
version/date. 4. Preserve unrelated confirmed requirements. 5. If a
request conflicts with an existing decision, follow the owner's newest
explicit instruction and record the change. 6. Do not infer approval
from silence.

### Decision labels

-   `CONFIRMED` --- owner explicitly approved it.
-   `PROPOSED` --- assistant/developer suggestion awaiting approval.
-   `OPEN` --- not decided.
-   `REJECTED` --- owner explicitly declined it; do not reintroduce
    without a new request.

------------------------------------------------------------------------

# 16. Short Prompt for Future AI Agents

Copy this prompt when starting a new AI coding session:

> You are helping develop **Beyond the Curtains**, an immersive
> first-person 3D portfolio website. Read `GDD.md` completely before
> making changes. This document is the source of truth. Preserve the
> abandoned circus hub, the first-person entrance sequence, the
> 360-degree Grand Hall, and the five distinct worlds: Medieval, Cyber,
> Ancient Ruins, Dream, and Prehistoric. Preserve each world's specified
> objects and return mechanism. Do not add worlds, invent personal
> facts, or silently change confirmed design decisions. Treat all `OPEN`
> and `PROPOSED` items as undecided. First inspect the repository,
> summarize the relevant requirements, and propose a small
> implementation plan. Build incrementally, prioritize performance and
> mobile usability, and report every file changed with its path. If a
> design decision is missing, ask the owner instead of guessing.

------------------------------------------------------------------------

## Final Project Principle

**The visitor should feel that they are exploring forgotten worlds,
while each discovery gradually reveals the person behind the
portfolio.**

The 3D environment is the storytelling interface. The portfolio remains
the purpose.

------------------------------------------------------------------------

# 17. Decisions Log — v1.1 (owner-confirmed)

## Resolved open decisions

-   **O-03 / O-04 (camera):** stationary camera, 360° look-around using mouse
    drag / touch drag. No free walking or pointer lock.
-   **O-09 (Prehistoric interaction):** cave painting and skull are
    interactive and reveal "About Me" content.
-   **O-10 (Prehistoric return):** a glowing hole in the cave floor returns
    the visitor to the Grand Hall.
-   **O-13 (visual style):** realistic direction; early build uses
    procedural Three.js geometry and textures, structured so real `.glb`
    models can replace them later.
-   **O-12 (persistence):** progress is persisted in `localStorage`:
    visited worlds, opened content, volume/mute, and skip-opening flag.
    Repeat visits skip the exterior opening and start in the Grand Hall;
    the opening can be replayed from a UI control.

## Additional confirmed decisions

-   **Circus exterior:** blue–white striped tent (not red–white); gold
    ornaments retained.
-   **Grand Hall layout** (from owner's floor-plan reference): circular
    hall; visitor enters from the bottom corridor into the central floor;
    tiered audience seating is above/around the upper level; the five
    world curtains sit around the lower level. Abandoned, quiet, messy.
-   **Medieval:** bed is display only (not interactive). Armor and weapons
    are interactive with dummy content. Armor follows the reference
    (chainmail, green cloth sleeves/skirt, brown leather straps and
    pauldrons, dark ornate helm).
-   **Ancient Ruins:** statues are Greek classical style. A stone plaque
    near the foot area is inscribed with an invented non-human language;
    the translator reveals a "journey story" (dummy content for now).
-   **Dream:** books contain dummy content about ideas/documentation.
-   **Audio:** one ambient track per world; procedural placeholder audio
    for now, to be replaced by real files.
-   **Content:** all biography, project, and discovery content is clearly
    marked dummy placeholder data for now.

## Implementation milestones delivered so far

-   Milestones 0-5 initial build: app shell, stationary camera and
    interaction system, circus exterior, Grand Hall, five worlds with
    their interactions and return objects, shared transition controller,
    persistence, loading overlay, WebGL fallback, accessible object list,
    and procedural dummy ambience.

------------------------------------------------------------------------

# 18. Decisions Log - v1.2 (owner-confirmed)

## Layout and art revision

-   **Circus exterior:** the blue-white gold-trimmed tent remains the
    central focus, now surrounded by an abandoned night-market/carnival
    fairground: a broken static ferris wheel (bianglala), a broken static
    carousel, damaged stalls/tents, dead string lights, an old billboard,
    carts, and broken fences. The rides are broken and completely static
    (no motion even when reduced motion is off).
-   **Grand Hall:** the hall is enlarged into a wider circular room. A
    corridor behind the visitor leads back outside to the abandoned
    fairground; its end is clickable and returns to the exterior. The
    nameboards are physically damaged and themed per world, but the world
    name text stays intact and readable. Curtains are closed by default;
    clicking a curtain opens it, then plays a hypnotic spinning-suck
    transition (spinning spiral overlay + camera pulled toward the
    curtain) before entering the world.
-   **Medieval:** the room is smaller and inn-like. A return door sits on
    the wall behind the visitor on arrival. The weapon table gains a
    knife, an axe, and potions. The armor wardrobe moves next to the
    weapon table and faces the bed. The window shows a distant, high
    vantage where the castle, curtain wall, and grass are about 75%
    visible. The bed remains static and non-interactive.
-   **Cyber:** the area is larger. The visitor stands at the centre of a
    scramble intersection with straight and diagonal zebra crossings, as
    in the owner's reference photo. Billboards are attached directly to
    building facades at matching positions. The drone remains
    interactive. A patterned manhole sits at the centre of the
    intersection and returns to the Grand Hall.
-   **Ancient Ruins:** the scene is inside a Greek temple. Some statues
    are damaged (missing head, broken arms, cracks). Every statue has its
    own glyph plaque with its own dummy translation (journey, learning,
    challenge) instead of one separate plaque.
-   **Dream:** only a flat green meadow remains (rocks and grass tufts
    removed). The bookshelf and door are placed far apart, and the door
    is white.
-   **Prehistoric:** the cave is a tunnel shape. Paintings hang on the
    side walls. The exit is a glowing corridor at the tunnel end instead
    of a hole in the floor. Bone decorations (ribcage, animal skull and
    loose bones) are added. The skull and painting remain interactive
    "About Me" objects.

## Implementation notes

-   Prior v1.1 decisions remain in force unless superseded above.
-   v1.2 uses the same procedural Three.js approach and content/data
    separation so real `.glb` assets and real portfolio copy can replace
    placeholders later.

------------------------------------------------------------------------

# 19. Decisions Log - v1.3 (owner-approved plan)

## Exterior and Grand Hall

-   **Exterior entrance:** the circus entrance curtain is closed by
    default. Clicking it slides the drapes open and plays a forward
    camera "walkthrough zoom" toward the doorway before fading into the
    Grand Hall.
-   **Curtain selection locks the camera:** picking a world curtain (by
    clicking it or via the accessible object list) immediately locks the
    camera onto that curtain and starts its opening + spiral "suck"
    animation. The camera is always pulled toward the chosen curtain.
-   **Grand Hall palette and patterns:** walls, upper wall, balcony tiers,
    ceiling, railing, archway and corridor follow the exterior
    blue/cream/gold palette with damask wall, gold-star ceiling and
    pattern overlays. The floor keeps its wood colour and only gains a
    pattern inlay (compass star + rings), with no recolouring.
-   **Grand Hall seats:** red, slightly crumpled spectator seats sit on
    the three balcony tiers around the ring, skipping the corridor gap.

## World revisions

-   **Medieval:** the roof and front wall are raised so the roof beams no
    longer merge with the window. Every interactive property (armor, and
    weapons after clicking the table) moves the camera toward it and
    shows its existing content in a side dialog beside the property.
-   **Cyber:** two additional dummy ad panels are added (new dummy data
    entries); four spaced decorative drones float around the avenue; a
    non-interactive advertising airship/blimp hangs above the street; and
    several static vehicles sit on the approach roads. Zebra crossings are
    rebuilt as four stripes per road approach; the intersection centre is
    empty of crossing lines, keeping only the manhole.
-   **Ancient Ruins:** the altar is centred with three damaged statues
    arranged in a ritual ring around it, plaques still facing the arriving
    visitor. Clicking a statue moves the camera forward then down toward
    its inscription (approach then crouch); Back/Esc/Tutup stands up,
    reverses the move and returns the camera. The portal is inactive by
    default and is activated from a console button ("Aktifkan portal"):
    brief electric current, particles forming the portal, then the portal
    powers up. Entering the powered portal returns to the Grand Hall with
    a spiral overlay and locked camera.
-   **Dream:** the bookshelf is packed with many dummy books of varied
    size and colour. Interactive books pull out and flip their cover and
    pages when opened, with the dummy dialog beside them and reset on
    close.
-   **Prehistoric:** the exit is now a glowing cave mouth behind the
    visitor, elliptical to fit the tunnel opening. The old exit location
    is closed with rough rocks. The tunnel walls use an uneven random rock
    texture and slight displacement instead of brick-like stone. Cave
    paintings are transparent pigment textures applied directly to the
    rock wall with no canvas, plane frame or border. Clicking a painting
    advances the camera to face it with dummy text in the side dialog;
    the skull and ribcage turn the camera toward them. Exiting moves the
    camera forward while the screen brightens to white as if seeing
    daylight again, then returns to the Grand Hall.

## Implementation notes

-   **Shared camera director:** a camera controller in `CameraRig`
    supports scripted multi-step focus moves, lock-drag, and reverse
    restore to the active view's base pose. `Interactive` accepts `focus`
    step(s); `InfoPanel` becomes a right-side desktop dialog / bottom
    sheet on mobile with no full dark backdrop, preserving the glyph
    translator.
-   **Content add-ons:** dummy entries were added for the two Cyber
    panels and the interactive Prehistoric ribcage. Prior v1.2 and v1.1
    decisions remain in force unless superseded above.

------------------------------------------------------------------------

# 20. Decisions Log - v1.4 (owner revision)

## Grand Hall

-   **Plain lower wall:** the lower wall ring (0-4 m) keeps only a plain
    weathered blue plaster finish with thin gold cornice/skirting trim.
    The damask pattern stays on the upper wall above the balcony and on
    the corridor.
-   **Conical tent roof:** the flat patterned ceiling and horizontal
    beams are replaced by a blue/ivory wedge-patterned circus-tent cone
    rising from the upper wall ring to a peak (with gold seams, star
    motifs and radial gold ribs). The central chandelier hangs from the
    peak on a longer chain.
-   **Cinema seats:** the balcony tiers hold dense rows of red,
    cinema-style upholstered seats (tall backs, headrests, armrests,
    pedestals, slight wear/tilt variation), rendered with instanced
    meshes around the ring and skipping the corridor gap behind the
    visitor.
-   **Nameboards:** each world nameboard now hangs directly beneath the
    gold curtain rod / valance, fitting between the curtain posts, and
    remains non-interactive (clicks pass through to the curtain behind).

## Exit camera lock

-   **All exits lock the camera onto the exit object and push toward
    it before the fade/cut:** Medieval turns to the old wooden door and
    moves to it; Cyber tilts down to the patterned manhole and lowers
    toward it; Dream turns right to the white door and moves toward it;
    Grand Hall's corridor exit ("Keluar ke pasar malam terbengkalai",
    also used by "Putar ulang pembukaan") turns 180° to the corridor
    gate and moves down the corridor. Ancient Ruins (powered portal,
    spiral) and Prehistoric (glowing cave mouth, light) keep their
    existing locked-camera moves. Drag-look stays disabled during all
    transitions.

## World revisions

-   **Ancient Ruins cracks and ceiling:** branching crack decals now
    appear on the temple floor, the raised ceiling, the side walls and
    the portal (pillars + lintel). The ceiling is raised from 6.4 m to
    8.4 m and columns, entablature, beams and the central lamp are
    scaled up accordingly.
-   **Dream clouds and sky:** a soft vertical gradient sky dome replaces
    the flat background, and nine groups of soft white cloud puffs float
    slowly in the sky (decorative, non-interactive). Fog colour matches
    the horizon.

## Implementation notes

-   **New textures:** `hallPlainWallTex` (plain blue lower wall with gold
    trim), `tentRoofTex` (circular tent roof wedges/seams/stars),
    `crackTex` (transparent branching crack decal) and `dreamSkyTex`
    (sky gradient) in `lib/textures.ts`.
-   **Exit lock table:** the per-view return camera steps live in the
    `return` branch of the shared transition controller in
    `components/Experience.tsx`; the return timeline fades to black
    after the exit move has settled and cuts at the midpoint.
-   Prior v1.1-v1.3 decisions remain in force unless superseded above.
