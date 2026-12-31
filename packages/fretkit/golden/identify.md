# Golden table: Identify

The names Identify gives (CHD-6.2), simplest first, for the common voicings (CHD-3.13) of every chord quality on C in every inversion, in standard tuning, the chord's own in bold. That every voicing on every root is named as its own chord is tested in `src/identify.spec.ts`.

Written by `src/golden-identify.spec.ts` from `fretkit`'s answers, which fail the test if they change. To change one on purpose, run `npx vitest run -u` in `packages/fretkit` and check the diff by hand.

| Chord | Voicing | Names |
|---|---|---|
| C | x32010 | **C** |
| C | x35553 | **C** |
| C | 875558 | **C** |
| C | 8-10-10-9-8-8 | **C** |
| C | x-x-10-12-13-12 | **C** |
| C/E | 032010 | **C/E** |
| C/G | 332010 | **C/G** |
| C/G | xx5558 | **C/G** |
| Cm | x35543 | **Cm**, Eb6/C |
| Cm | 8655xx | **Cm**, Eb6/C |
| Cm | 8-10-10-8-8-8 | **Cm**, Eb6/C |
| Cm | x-x-10-12-13-11 | **Cm**, Eb6/C |
| Cm | x31013 | **Cm**, Eb6/C |
| Cm/Eb | xx1013 | **Cm/Eb**, Eb6 |
| Cm/G | xx5888 | **Cm/G**, Eb6/G |
| Cdim | x3454x | **Cdim**, Ebm6/C |
| Cdim/Eb | x6454x | **Cdim/Eb**, Ebm6 |
| Cdim/Gb | 231x12 | **Cdim/Gb**, Ebm6/Gb |
| Caug | x32110 | **Caug**, Eaug/B#, Abaug/C |
| Caug | x3211x | **Caug**, Eaug/B#, Abaug/C |
| Caug | x-x-10-9-9-8 | **Caug**, Eaug/B#, Abaug/C |
| Caug/E | 032110 | Eaug, Abaug/E, **Caug/E** |
| Caug/G# | xx6554 | Abaug, **Caug/G#**, Eaug/G# |
| C6 | x32210 | Am/C, **C6** |
| C6 | x35555 | **C6**, Am7/C |
| C6/E | 002010 | Am7/E, **C6/E** |
| C6/G | 302010 | Am7/G, **C6/G** |
| C6/A | x02010 | Am7, **C6/A**, C/A |
| Cm6 | x31213 | **Cm6**, Am7b5/C |
| Cm6 | 8x7888 | **Cm6**, Am7b5/C |
| Cm6/Eb | x67888 | **Cm6/Eb**, Am7b5/Eb |
| Cm6/G | 301013 | **Cm6/G**, Am7b5/G |
| Cm6/A | x01013 | Am7b5, **Cm6/A**, Cm/A |
| C7 | x32310 | **C7** |
| C7 | x35353 | **C7**, Edim/C |
| C7 | 8-10-8-9-8-8 | **C7** |
| C7/E | 012010 | **C7/E** |
| C7/G | xx5556 | **C7/G** |
| C7/Bb | x12010 | **C7/Bb**, C/Bb |
| Cmaj7 | x32000 | **Cmaj7**, Em/C |
| Cmaj7 | x35453 | **Cmaj7**, Em/C |
| Cmaj7 | 8-10-9-9-8-8 | **Cmaj7** |
| Cmaj7/E | 032000 | **Cmaj7/E** |
| Cmaj7/G | 332000 | **Cmaj7/G** |
| Cmaj7/B | x22010 | **Cmaj7/B**, C/B |
| Cm7 | x35343 | **Cm7**, Eb6/C, Eb/C |
| Cm7 | 8-10-8-8-8-8 | **Cm7**, Eb6/C |
| Cm7/Eb | x68888 | Eb6, **Cm7/Eb** |
| Cm7/G | 335343 | **Cm7/G**, Eb6/G |
| Cm7/Bb | x11013 | **Cm7/Bb**, Eb6/Bb, Cm/Bb |
| Cm(maj7) | x3100x | **Cm(maj7)**, Ebaug/C, Gaug/C, Baug/C |
| Cm(maj7)/Eb | 11-10-10-12-12-11 | **Cm(maj7)/Eb** |
| Cm(maj7)/G | 335443 | **Cm(maj7)/G** |
| Cm(maj7)/B | x21013 | **Cm(maj7)/B**, Cm/B |
| Cm7b5 | x3434x | **Cm7b5**, Ebm6/C, Ebm/C |
| Cm7b5/Eb | x64546 | Ebm6, **Cm7b5/Eb** |
| Cm7b5/Gb | xx4546 | Ebm6/Gb, **Cm7b5/Gb** |
| Cm7b5/Bb | x11312 | Ebm6/Bb, **Cm7b5/Bb** |
| Cdim7 | x34242 | **Cdim7**, D#dim7/C, F#dim7/C, Adim7/C, D#dim/B# |
| Cdim7 | x-x-10-11-10-11 | **Cdim7**, D#dim7/C, F#dim7/C, Adim7/C, D#dim/B# |
| Cdim7/Eb | xx1212 | D#dim7, F#dim7/Eb, Adim7/Eb, **Cdim7/Eb**, F#dim/D# |
| Cdim7/Gb | 201212 | F#dim7, Adim7/Gb, **Cdim7/Gb**, D#dim7/F# |
| Cdim7/Bbb | x01212 | Adim7, **Cdim7/Bbb**, D#dim7/A, F#dim7/A |
| C7sus4 | x35363 | **C7sus4**, Gm11/C |
| C7sus4 | 8-10-8-10-8-8 | **C7sus4**, Gm11/C |
| C7sus4/F | 11301x | **C7sus4/F**, Gm11/F |
| C7sus4/G | 335363 | **C7sus4/G**, Gm11 |
| C7sus4/Bb | x13011 | **C7sus4/Bb**, Csus4/Bb, Fsus2/Bb, Gm11/Bb |
| C9 | x32333 | **C9**, Gm6/C, Em7b5/C |
| C9 | 8-10-8-9-8-10 | **C9**, Gm6/C, Em7b5/C |
| C9/E | 010010 | **C9/E** |
| C9/G | 332333 | **C9/G** |
| C9/Bb | x10010 | **C9/Bb**, Cadd9/Bb |
| Cmaj9 | x30000 | **Cmaj9**, Em7/C, G6/C |
| Cmaj9/E | 055557 | **Cmaj9/E** |
| Cmaj9/G | 33243x | **Cmaj9/G** |
| Cmaj9/B | x20010 | **Cmaj9/B**, Cadd9/B |
| Cm9 | x30343 | **Cm9**, Ebmaj7/C, Ebmaj13/C |
| Cm9/Eb | x68788 | **Cm9/Eb**, Ebmaj13 |
| Cm9/G | 33034x | **Cm9/G**, Ebmaj13/G |
| Cm9/Bb | 658888 | **Cm9/Bb**, Ebmaj13/Bb |
| C11 | x33333 | **C11**, Gm7/C, Bb6/C, Bb6/9/C, Gm11/C |
| C11/G | 333333 | Bb6/9/G, **C11/G**, Gm11 |
| C11/Bb | x10011 | Bb6/9, **C11/Bb**, G7sus4/Bb, Gm11/Bb |
| Cm11 | 8-8-8-8-8-10 | **Cm11**, Ebmaj9/C, Ebmaj13/C |
| Cm11/Eb | 11-10-10-10-11-10 | Ebmaj13, **Cm11/Eb**, Bb6/9/Eb, C11/Eb |
| Cm11/G | 333343 | Eb6/9/G, F11/G, **Cm11/G** |
| Cm11/Bb | 688888 | Eb6/9/Bb, F11/Bb, **Cm11/Bb** |
| C13 | 8-10-8-9-10-8 | **C13** |
| C13/E | 000310 | **C13/E** |
| C13/G | 300310 | **C13/G** |
| C13/Bb | 655555 | **C13/Bb**, C6/9/Bb, D11/Bb |
| Cmaj13 | 877787 | **Cmaj13**, Am11/C, G6/9/C, A11/C |
| Cmaj13/E | 030200 | **Cmaj13/E** |
| Cmaj13/G | 330200 | Am11/G, **Cmaj13/G** |
| Cmaj13/B | 755555 | **Cmaj13/B**, C6/9/B, D11/B, Am11/B |
| Cm13 | 8-10-8-8-10-8 | **Cm13** |
| Cm13/Eb | 11-13-10-12-10-10 | **Cm13/Eb** |
| Cm13/G | 301313 | **Cm13/G** |
| Cm13/Bb | x11213 | Cm6/Bb, Am7b5/Bb, **Cm13/Bb** |
| Csus2 | x35533 | **Csus2**, Gsus4/C, D7sus4/C |
| Csus2/D | xx0013 | Gsus4/D, **Csus2/D**, D7sus4 |
| Csus2/G | 335533 | Gsus4, **Csus2/G**, D7sus4/G |
| Csus4 | x33011 | **Csus4**, Fsus2/C, G7sus4/C |
| Csus4 | x35563 | **Csus4**, Fsus2/C, G7sus4/C |
| Csus4 | 8-10-10-10-8-8 | **Csus4**, Fsus2/C, G7sus4/C |
| Csus4/F | 133011 | Fsus2, **Csus4/F**, G7sus4/F |
| Csus4/G | 335563 | **Csus4/G**, Fsus2/G, G7sus4 |
| Cadd9 | x32030 | **Cadd9**, D11/C |
| Cadd9/E | 030010 | **Cadd9/E**, D11/E |
| Cadd9/G | 330010 | **Cadd9/G**, D11/G |
| Cadd9/D | xx0010 | **Cadd9/D**, C/D, D11 |
| Cmadd9 | x31033 | **Cmadd9**, Ebmaj13/C |
| Cmadd9/Eb | x65533 | **Cmadd9/Eb**, Gsus4/Eb, Csus2/Eb, Ebmaj13 |
| Cmadd9/G | 330043 | **Cmadd9/G**, Ebmaj13/G |
| Cmadd9/D | x55543 | **Cmadd9/D**, Cm/D, Ebmaj13/D |
| C6/9 | x30055 | **C6/9**, D11/C, A7sus4/C, Am11/C |
| C6/9/E | 000010 | **C6/9/E**, D11/E, Am11/E |
| C6/9/G | x-10-10-9-10-10 | **C6/9/G**, D11/G, Am11/G |
| C6/9/A | x00010 | **C6/9/A**, D11/A, Cadd9/A, Am11 |
| C7b9 | x32323 | **C7b9**, C#dim7/B#, Edim7/C, Gdim7/C, A#dim7/B# |
| C7b9/E | 032320 | **C7b9/E** |
| C7b9/G | 332320 | **C7b9/G** |
| C7b9/Bb | 67x688 | **C7b9/Bb** |
| C7#9 | x35340 | **C7#9** |
| C7#9/E | 011010 | **C7#9/E** |
| C7#9/G | 311010 | **C7#9/G** |
| C7#9/Bb | x11010 | **C7#9/Bb** |
| C7b5 | x3435x | **C7b5**, F#7b5/C |
| C7b5/E | xx2312 | F#7b5/E, **C7b5/E** |
| C7b5/Gb | 212310 | F#7b5, **C7b5/Gb** |
| C7b5/Bb | x12312 | **C7b5/Bb**, F#7b5/A# |
| C7#5 | x323x4 | **C7#5** |
| C7#5/E | 012110 | **C7#5/E** |
| C7#5/G# | 412110 | **C7#5/G#** |
| C7#5/Bb | x12110 | **C7#5/Bb**, Caug/Bb, Eaug/A#, Abaug/Bb |
| C7#11 | x34353 | **C7#11**, F#7alt/B# |
| C7#11/E | 012012 | **C7#11/E**, F#7alt/E |
| C7#11/G | 334353 | **C7#11/G**, F#7alt/G |
| C7#11/Bb | x12012 | **C7#11/Bb**, F#7alt/A# |
| C7b13 | x35354 | **C7b13** |
| C7b13/E | 012113 | **C7b13/E** |
| C7b13/G | 312110 | **C7b13/G**, C7#5/G |
| C7b13/Bb | x12113 | **C7b13/Bb** |
| C7alt | x34320 | F#7/B#, **C7alt**, F#7#11/B# |
| C7alt/E | 011112 | Ab9/Fb, **C7alt/E** |
| C7alt/Bb | 644554 | **C7alt/Bb** |
