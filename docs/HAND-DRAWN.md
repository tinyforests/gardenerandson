# Hand-drawn — Gardener & Son's second voice

The hand-drawn style is the studio's quieter, more personal register. Where the
main site is set in Abril, Literata and Plex and speaks for the practice, the
hand-drawn work lets a garden speak for itself: ink lines, torn paper, small
handwritten notes, one thread joining it all.

The first piece in this style is **a garden, by itself**:

- page: [`/garden-by-itself/`](https://www.gardenerandson.com/garden-by-itself/)

- drawing code: `assets/hand-drawn/garden.js` and `garden.css`

It was prompted by Kevin T. Ngo's *fable*, where he asked an AI model to make
its own personal website. Ours is a garden drawing its own portrait.

## When to use it

Use it for things that are felt rather than sold: the studio screen between
slides, a garden's story, a season, an opening, a gift to a client at handover,
a page people find rather than land on. Do not use it for services, pricing,
enquiries, the Registry's numbers or anything a client must act on; those stay
in the main brand.

## The rules

**One long drawing.** A piece is a single vertical scroll read top to bottom,
not a grid of cards. It moves from light to dark: sky, then ground, then soil.

**One thread.** A single thin brass line (`#B49A63`, about 1.4px at 1000 units
wide) runs from the first image to the last and passes over everything. It is
the only element allowed to cross every section.

**Paper, not panels.** The ground is Nostalgic Beige `#fff0dc`. Sections sit on
torn sheets with ragged edges, never rounded or shadowed boxes:

| Sheet | Fill | Edge |
| --- | --- | --- |
| Sage | `#e3e6cf` | `#c9ccb2` |
| Blush | `#f1dfd2` | `#dcc5b5` |
| Night (soil) | `#2b3024` → `#1c2017` | none, a slow gradient |

**Ink.** Lines are drawn in ink `#2a2620`, put through a light displacement
filter so nothing is perfectly straight. Colour is used the way a botanical
artist uses it, on the subject only: everlasting gold `#c49a3a`, correa
`#b0614a`, wren blue `#4f7aa6`, Signal Green `#7C9A52` for living accents,
Weathered Clay `#9A6A4F` for small marks. No gradients except the fall into night.

**Handwriting.** Notes are set in **Nanum Pen Script** (Google Fonts, free), in
lowercase, short, first person from the garden's point of view: "i was here
before the house", "what i fear". No full stops, no headings, no Abril. Plant
names in this style are lowercase too, as if written by hand in the field.

**Quiet edges.** The only interface is a plain notice bar with an OK button at
the top and one button out at the bottom, set in IBM Plex Sans. No navigation,
no scrollbar, no captions on images.

**Phones.** Under 700px the piece redraws as its own narrow composition (500 units across): the names in one column, bigger handwriting, the sampler two to a row, the fear section and the night rearranged. Desktop is unchanged.

**Drawn from a seed.** Pieces drawn in code use a fixed random seed, so the
drawing is the same on every screen and every visit.

## Our watercolours

The hand-drawn style is where our own watercolour plates can live without
frames or captions. Scan them on white, remove the white to transparency, and
place them on the torn sheets in place of, or beside, the coded drawings.

