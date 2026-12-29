# Anatomy 3D

An interactive 3D human anatomy atlas for medical students, doctors and patient education.

**Open the app: https://syaifularis.github.io/anatomi-3d/**

## Install

| Device | How |
|---|---|
| iPhone / iPad | Open the link in Safari, tap Share, choose Add to Home Screen |
| Android | Open in Chrome, ⋮ menu, Install app |
| Windows | Open in Edge or Chrome, click the install icon in the address bar |

After it has been opened once online, the app works without internet.

## Features

- More than 3,000 structures in 19 groups, with Latin names (Terminologia Anatomica)
- Layer strip: drag the blade down from skin through muscles, vessels and organs to bone
- 16 organ views that can be peeled layer by layer or pulled apart
- Motion: heartbeat, breathing, blood flow, peristalsis, nerve signals, elbow and knee bending
- "For patients" and "Clinical" explanations; origin, insertion, nerve and action for 88 muscles or muscle parts
- Sagittal, coronal and axial cross-sections, labels, draw and share, quiz
- English by default. The BM button switches to Bahasa Melayu.

## Limits

- The model is an adult male. The source has no female reproductive organs.
- Motion is illustrative, not a physiological or biomechanical simulation.
- For education only, not for diagnosis or surgical guidance. Clinical content needs specialist review before official use.

## Direct links

`#v=jantung` opens an organ view. The codes are: otak (brain), jantung (heart), paru (lungs), hati (liver), hadam (digestive tract), buahpinggang (kidneys), mata (eye), telinga (ear), tengkorak (skull), belakang (spine), bahu (shoulder), tangan (hand), lutut (knee), kaki (foot), endokrin (endocrine), pembiakan (male reproductive). `#p=Femur` opens a single structure.

## Editing content

- `src/klinik.js`: patient and clinical explanations
- `src/otot.js`: origin, insertion, nerve, action
- `tools/nama.mjs`: Malay names

Every change to `main` is published automatically by GitHub Actions. The 3D model is rebuilt only when files in `tools/` change.

## Sources and licence

- Models: [Z-Anatomy](https://github.com/Z-Anatomy/Models-of-human-anatomy) (Gauthier Kervyn, Marcin Zielinski), CC BY-SA 4.0, based on *BodyParts3D, © The Database Center for Life Science*, CC BY-SA 2.1 Japan
- Structure descriptions: Wikipedia via Z-Anatomy, CC BY-SA
- Changes: meshes simplified and compressed; colours, groups and layers reorganised; a cloth covering added. Source labels corrected: upper and lower trapezius, sides of the lateral temporomandibular ligament, and parts of the colon, rectum and small intestine. The source origin/insertion labels are not used because they are inconsistent.

This whole project is shared under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
