// The shapes most players use for a chord, which its card shows first (CHD-3.13), chosen by hand and checked against
// printed chord charts. import-chords-db.ts marks them in the curated set, and adds those chords-db hasn't got.

/** A voicing's frets, as `voicingSlug` writes them, and its fingers, 0 for none. */
type Shape = `${string} ${string}`;

/** Open chords by quality, each on the root it's the open chord of. An inversion is there under its chord. */
export const OPEN_CHORDS: Readonly<Record<string, Readonly<Record<string, readonly Shape[]>>>> = {
    major: {
        C: ['x32010 032010', '032010 032010', '332010 342010'],
        D: ['xx0232 000132', 'x00232 000132', '200232 100243'],
        E: ['022100 023100'],
        F: ['x03211 003211'],
        G: ['320003 210003', 'x20003 010002'],
        A: ['x02220 001230']
    },
    m: {
        D: ['xx0231 000231'],
        E: ['022000 023000'],
        A: ['x02210 002310', 'x32210 042310']
    },
    '7': {
        C: ['x32310 032410'],
        D: ['xx0212 000213'],
        E: ['020100 020100', '022130 023140'],
        G: ['320001 320001'],
        A: ['x02020 002030', 'x02223 001112'],
        B: ['x21202 021304']
    },
    m7: {
        D: ['xx0211 000211'],
        E: ['020000 020000', '022030 023040'],
        A: ['x02010 002010', 'x02213 002314']
    },
    maj7: {
        C: ['x32000 032000'],
        D: ['xx0222 000111'],
        E: ['021100 031200'],
        F: ['xx3210 003210'],
        G: ['320002 320001'],
        A: ['x02120 002130']
    },
    sus2: {
        D: ['xx0230 000130'],
        F: ['xx3011 003011'],
        G: ['300033 200034'],
        A: ['x02200 002300']
    },
    sus4: {
        C: ['x33011 034011'],
        D: ['xx0233 000134'],
        E: ['022200 023400'],
        G: ['330013 230014'],
        A: ['x02230 001240']
    },
    add9: {
        C: ['x32030 032040'],
        E: ['022102 023104'],
        F: ['xx3213 003214'],
        G: ['300203 200103'],
        A: ['x02420 001420']
    },
    '7sus4': {
        D: ['xx0213 000214'],
        E: ['020200 020300'],
        A: ['x02030 002030']
    },
    '6': {
        C: ['x32210 042310'],
        D: ['xx0202 000102'],
        E: ['022120 023140'],
        G: ['320000 320000'],
        A: ['x02222 001111']
    },
    m6: {
        D: ['xx0201 000201'],
        E: ['022020 023040'],
        A: ['x02212 002314']
    },
    '9': {
        E: ['020102 020103'],
        G: ['300201 300201'],
        A: ['x02423 001423']
    },
    aug: {
        C: ['x32110 032110'],
        D: ['xx0332 000231'],
        E: ['032110 032110'],
        G: ['321003 321004'],
        A: ['x03221 004231']
    },
    dim7: {
        D: ['xx0101 000102'],
        A: ['x01212 001324']
    }
};

/**
 * Shapes that move up the neck, by quality, each written at its lowest and moved to every root from there. The root is
 * its lowest note.
 */
export const MOVABLE_SHAPES: Readonly<Record<string, readonly Shape[]>> = {
    major: ['133211 134211', 'x13331 012341'],
    m: ['133111 134111', 'x13321 013421'],
    '7': ['131211 131211', 'x13131 013141'],
    m7: ['131111 131111', 'x13121 013121'],
    maj7: ['132211 142311', 'x13231 013241'],
    sus2: ['x13311 013411'],
    sus4: ['133311 123411', 'x13341 012341'],
    '7sus4': ['131311 131411', 'x13141 013141'],
    '6': ['x13333 013333'],
    m6: ['x31213 031214', '2x1222 201333'],
    '9': ['x21222 021333', '131213 131214'],
    m7b5: ['x1212x 013240'],
    dim: ['x1232x 012430'],
    dim7: ['x23131 023141', 'xx1212 001324'],
    aug: ['x3211x 032110', 'xx3221 004231']
};

/**
 * The CAGED shapes that aren't among a chord's common ones, the C, G and D shapes, so a card shows all five (CHD-3.13).
 * Written as movable ones are; on its own root the shape is the open chord, from `OPEN_CHORDS` or `OPEN_CAGED_SHAPES`.
 */
export const CAGED_SHAPES: Readonly<Record<string, readonly Shape[]>> = {
    major: ['x43121 043121', '431114 321114', 'xx1343 001243'],
    m: ['x4212x 042130', '4211xx 421100', 'xx1342 001342']
};

/** The CAGED shapes that are open chords, by quality and root, where the open chord isn't among the common ones. */
export const OPEN_CAGED_SHAPES: Readonly<Record<string, Readonly<Record<string, readonly Shape[]>>>> = {
    m: { C: ['x31013 031024'], G: ['310033 210034'] }
};

/**
 * The inversions most players use, by quality, besides those among `OPEN_CHORDS`: a card's main row ends with one for
 * each inversion (CHD-5.4). First the open ones, by root.
 */
export const OPEN_INVERSIONS: Readonly<Record<string, Readonly<Record<string, readonly Shape[]>>>> = {
    major: { G: ['xx0003 000001'], Bb: ['xx0331 000341'] },
    m: { 'C#': ['xx2120 002130'], G: ['xx0333 000111'] }
};

/** And those that move to every root, written as movable ones are but with another note lowest: the top of the G and Gm shapes. */
export const MOVABLE_INVERSIONS: Readonly<Record<string, readonly Shape[]>> = {
    major: ['xx1114 001114'],
    m: ['xx1444 001444']
};

/**
 * Shapes worth listing that chords-db hasn't got on every root, but not among the first a card shows. Written as movable
 * ones are, and left out where one listed already has the same frets and more.
 */
export const OTHER_SHAPES: Readonly<Record<string, readonly Shape[]>> = {
    maj7: ['xx4321 004321']
};
