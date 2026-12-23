# Golden table: every chord on every root

Every quality in the Chords list (CHD-1.1) on each of the root picker's 12 buttons (THY-2.2): the chord **Auto** opens, its notes and its inversions' slash names (CHD-5.2), and the same for the button's other spelling, marked *not offered* where its key would need a double sharp or flat and Auto's wouldn't (THY-2.5). A chord's root is spelled by the key of its family: major, natural minor, Mixolydian for dominants, Locrian for diminished chords (THY-2.6).

Written by `src/golden-chords.spec.ts` from `fretkit`'s answers, which fail the test if they change. To change one on purpose, run `npx vitest run -u` in `packages/fretkit` and check the diff by hand.

## Major

Formula: 1 3 5. Symbol: (none). Also: `maj`, `M`. URL: `major`. Read in: Major. Inversions: 1st on the 3, 2nd on the 5.

| Root | Auto | Notes | Inversions | Other | Notes | Inversions |
|---|---|---|---|---|---|---|
| C | C | C E G | C/E C/G |  |  |  |
| C#/Db | Db | Db F Ab | Db/F Db/Ab | C# | C# E# G# | C#/E# C#/G# |
| D | D | D F# A | D/F# D/A |  |  |  |
| D#/Eb | Eb | Eb G Bb | Eb/G Eb/Bb | D# (not offered) | D# F## A# | D#/F## D#/A# |
| E | E | E G# B | E/G# E/B |  |  |  |
| F | F | F A C | F/A F/C |  |  |  |
| F#/Gb | F# | F# A# C# | F#/A# F#/C# | Gb | Gb Bb Db | Gb/Bb Gb/Db |
| G | G | G B D | G/B G/D |  |  |  |
| G#/Ab | Ab | Ab C Eb | Ab/C Ab/Eb | G# (not offered) | G# B# D# | G#/B# G#/D# |
| A | A | A C# E | A/C# A/E |  |  |  |
| A#/Bb | Bb | Bb D F | Bb/D Bb/F | A# (not offered) | A# C## E# | A#/C## A#/E# |
| B | B | B D# F# | B/D# B/F# |  |  |  |

## Minor

Formula: 1 b3 5. Symbol: `m`. Also: `min`, `-`. URL: `m`. Read in: Natural minor. Inversions: 1st on the b3, 2nd on the 5.

| Root | Auto | Notes | Inversions | Other | Notes | Inversions |
|---|---|---|---|---|---|---|
| C | Cm | C Eb G | Cm/Eb Cm/G |  |  |  |
| C#/Db | C#m | C# E G# | C#m/E C#m/G# | Dbm (not offered) | Db Fb Ab | Dbm/Fb Dbm/Ab |
| D | Dm | D F A | Dm/F Dm/A |  |  |  |
| D#/Eb | Ebm | Eb Gb Bb | Ebm/Gb Ebm/Bb | D#m | D# F# A# | D#m/F# D#m/A# |
| E | Em | E G B | Em/G Em/B |  |  |  |
| F | Fm | F Ab C | Fm/Ab Fm/C |  |  |  |
| F#/Gb | F#m | F# A C# | F#m/A F#m/C# | Gbm (not offered) | Gb Bbb Db | Gbm/Bbb Gbm/Db |
| G | Gm | G Bb D | Gm/Bb Gm/D |  |  |  |
| G#/Ab | G#m | G# B D# | G#m/B G#m/D# | Abm | Ab Cb Eb | Abm/Cb Abm/Eb |
| A | Am | A C E | Am/C Am/E |  |  |  |
| A#/Bb | Bbm | Bb Db F | Bbm/Db Bbm/F | A#m | A# C# E# | A#m/C# A#m/E# |
| B | Bm | B D F# | Bm/D Bm/F# |  |  |  |

## Diminished

Formula: 1 b3 b5. Symbol: `dim`. Also: `°`. URL: `dim`. Read in: Locrian. Inversions: 1st on the b3, 2nd on the b5.

| Root | Auto | Notes | Inversions | Other | Notes | Inversions |
|---|---|---|---|---|---|---|
| C | Cdim | C Eb Gb | Cdim/Eb Cdim/Gb |  |  |  |
| C#/Db | C#dim | C# E G | C#dim/E C#dim/G | Dbdim (not offered) | Db Fb Abb | Dbdim/Fb Dbdim/Abb |
| D | Ddim | D F Ab | Ddim/F Ddim/Ab |  |  |  |
| D#/Eb | D#dim | D# F# A | D#dim/F# D#dim/A | Ebdim (not offered) | Eb Gb Bbb | Ebdim/Gb Ebdim/Bbb |
| E | Edim | E G Bb | Edim/G Edim/Bb |  |  |  |
| F | Fdim | F Ab Cb | Fdim/Ab Fdim/Cb |  |  |  |
| F#/Gb | F#dim | F# A C | F#dim/A F#dim/C | Gbdim (not offered) | Gb Bbb Dbb | Gbdim/Bbb Gbdim/Dbb |
| G | Gdim | G Bb Db | Gdim/Bb Gdim/Db |  |  |  |
| G#/Ab | G#dim | G# B D | G#dim/B G#dim/D | Abdim (not offered) | Ab Cb Ebb | Abdim/Cb Abdim/Ebb |
| A | Adim | A C Eb | Adim/C Adim/Eb |  |  |  |
| A#/Bb | A#dim | A# C# E | A#dim/C# A#dim/E | Bbdim | Bb Db Fb | Bbdim/Db Bbdim/Fb |
| B | Bdim | B D F | Bdim/D Bdim/F |  |  |  |

## Augmented

Formula: 1 3 #5. Symbol: `aug`. Also: `+`. URL: `aug`. Read in: Major. Inversions: 1st on the 3, 2nd on the #5.

| Root | Auto | Notes | Inversions | Other | Notes | Inversions |
|---|---|---|---|---|---|---|
| C | Caug | C E G# | Caug/E Caug/G# |  |  |  |
| C#/Db | Dbaug | Db F A | Dbaug/F Dbaug/A | C#aug | C# E# G## | C#aug/E# C#aug/G## |
| D | Daug | D F# A# | Daug/F# Daug/A# |  |  |  |
| D#/Eb | Ebaug | Eb G B | Ebaug/G Ebaug/B | D#aug (not offered) | D# F## A## | D#aug/F## D#aug/A## |
| E | Eaug | E G# B# | Eaug/G# Eaug/B# |  |  |  |
| F | Faug | F A C# | Faug/A Faug/C# |  |  |  |
| F#/Gb | F#aug | F# A# C## | F#aug/A# F#aug/C## | Gbaug | Gb Bb D | Gbaug/Bb Gbaug/D |
| G | Gaug | G B D# | Gaug/B Gaug/D# |  |  |  |
| G#/Ab | Abaug | Ab C E | Abaug/C Abaug/E | G#aug (not offered) | G# B# D## | G#aug/B# G#aug/D## |
| A | Aaug | A C# E# | Aaug/C# Aaug/E# |  |  |  |
| A#/Bb | Bbaug | Bb D F# | Bbaug/D Bbaug/F# | A#aug (not offered) | A# C## E## | A#aug/C## A#aug/E## |
| B | Baug | B D# F## | Baug/D# Baug/F## |  |  |  |

## Major 6th

Formula: 1 3 5 6. Symbol: `6`. Also: `maj6`, `M6`. URL: `6`. Read in: Major. Inversions: 1st on the 3, 2nd on the 5, 3rd on the 6.

| Root | Auto | Notes | Inversions | Other | Notes | Inversions |
|---|---|---|---|---|---|---|
| C | C6 | C E G A | C6/E C6/G C6/A |  |  |  |
| C#/Db | Db6 | Db F Ab Bb | Db6/F Db6/Ab Db6/Bb | C#6 | C# E# G# A# | C#6/E# C#6/G# C#6/A# |
| D | D6 | D F# A B | D6/F# D6/A D6/B |  |  |  |
| D#/Eb | Eb6 | Eb G Bb C | Eb6/G Eb6/Bb Eb6/C | D#6 (not offered) | D# F## A# B# | D#6/F## D#6/A# D#6/B# |
| E | E6 | E G# B C# | E6/G# E6/B E6/C# |  |  |  |
| F | F6 | F A C D | F6/A F6/C F6/D |  |  |  |
| F#/Gb | F#6 | F# A# C# D# | F#6/A# F#6/C# F#6/D# | Gb6 | Gb Bb Db Eb | Gb6/Bb Gb6/Db Gb6/Eb |
| G | G6 | G B D E | G6/B G6/D G6/E |  |  |  |
| G#/Ab | Ab6 | Ab C Eb F | Ab6/C Ab6/Eb Ab6/F | G#6 (not offered) | G# B# D# E# | G#6/B# G#6/D# G#6/E# |
| A | A6 | A C# E F# | A6/C# A6/E A6/F# |  |  |  |
| A#/Bb | Bb6 | Bb D F G | Bb6/D Bb6/F Bb6/G | A#6 (not offered) | A# C## E# F## | A#6/C## A#6/E# A#6/F## |
| B | B6 | B D# F# G# | B6/D# B6/F# B6/G# |  |  |  |

## Minor 6th

Formula: 1 b3 5 6. Symbol: `m6`. Also: `min6`, `-6`. URL: `m6`. Read in: Natural minor. Inversions: 1st on the b3, 2nd on the 5, 3rd on the 6.

| Root | Auto | Notes | Inversions | Other | Notes | Inversions |
|---|---|---|---|---|---|---|
| C | Cm6 | C Eb G A | Cm6/Eb Cm6/G Cm6/A |  |  |  |
| C#/Db | C#m6 | C# E G# A# | C#m6/E C#m6/G# C#m6/A# | Dbm6 (not offered) | Db Fb Ab Bb | Dbm6/Fb Dbm6/Ab Dbm6/Bb |
| D | Dm6 | D F A B | Dm6/F Dm6/A Dm6/B |  |  |  |
| D#/Eb | Ebm6 | Eb Gb Bb C | Ebm6/Gb Ebm6/Bb Ebm6/C | D#m6 | D# F# A# B# | D#m6/F# D#m6/A# D#m6/B# |
| E | Em6 | E G B C# | Em6/G Em6/B Em6/C# |  |  |  |
| F | Fm6 | F Ab C D | Fm6/Ab Fm6/C Fm6/D |  |  |  |
| F#/Gb | F#m6 | F# A C# D# | F#m6/A F#m6/C# F#m6/D# | Gbm6 (not offered) | Gb Bbb Db Eb | Gbm6/Bbb Gbm6/Db Gbm6/Eb |
| G | Gm6 | G Bb D E | Gm6/Bb Gm6/D Gm6/E |  |  |  |
| G#/Ab | G#m6 | G# B D# E# | G#m6/B G#m6/D# G#m6/E# | Abm6 | Ab Cb Eb F | Abm6/Cb Abm6/Eb Abm6/F |
| A | Am6 | A C E F# | Am6/C Am6/E Am6/F# |  |  |  |
| A#/Bb | Bbm6 | Bb Db F G | Bbm6/Db Bbm6/F Bbm6/G | A#m6 | A# C# E# F## | A#m6/C# A#m6/E# A#m6/F## |
| B | Bm6 | B D F# G# | Bm6/D Bm6/F# Bm6/G# |  |  |  |

## Dominant 7th

Formula: 1 3 5 b7. Symbol: `7`. Also: `dom7`. URL: `7`. Read in: Mixolydian. Inversions: 1st on the 3, 2nd on the 5, 3rd on the b7.

| Root | Auto | Notes | Inversions | Other | Notes | Inversions |
|---|---|---|---|---|---|---|
| C | C7 | C E G Bb | C7/E C7/G C7/Bb |  |  |  |
| C#/Db | C#7 | C# E# G# B | C#7/E# C#7/G# C#7/B | Db7 | Db F Ab Cb | Db7/F Db7/Ab Db7/Cb |
| D | D7 | D F# A C | D7/F# D7/A D7/C |  |  |  |
| D#/Eb | Eb7 | Eb G Bb Db | Eb7/G Eb7/Bb Eb7/Db | D#7 (not offered) | D# F## A# C# | D#7/F## D#7/A# D#7/C# |
| E | E7 | E G# B D | E7/G# E7/B E7/D |  |  |  |
| F | F7 | F A C Eb | F7/A F7/C F7/Eb |  |  |  |
| F#/Gb | F#7 | F# A# C# E | F#7/A# F#7/C# F#7/E | Gb7 | Gb Bb Db Fb | Gb7/Bb Gb7/Db Gb7/Fb |
| G | G7 | G B D F | G7/B G7/D G7/F |  |  |  |
| G#/Ab | Ab7 | Ab C Eb Gb | Ab7/C Ab7/Eb Ab7/Gb | G#7 | G# B# D# F# | G#7/B# G#7/D# G#7/F# |
| A | A7 | A C# E G | A7/C# A7/E A7/G |  |  |  |
| A#/Bb | Bb7 | Bb D F Ab | Bb7/D Bb7/F Bb7/Ab | A#7 (not offered) | A# C## E# G# | A#7/C## A#7/E# A#7/G# |
| B | B7 | B D# F# A | B7/D# B7/F# B7/A |  |  |  |

## Major 7th

Formula: 1 3 5 7. Symbol: `maj7`. Also: `M7`, `△7`. URL: `maj7`. Read in: Major. Inversions: 1st on the 3, 2nd on the 5, 3rd on the 7.

| Root | Auto | Notes | Inversions | Other | Notes | Inversions |
|---|---|---|---|---|---|---|
| C | Cmaj7 | C E G B | Cmaj7/E Cmaj7/G Cmaj7/B |  |  |  |
| C#/Db | Dbmaj7 | Db F Ab C | Dbmaj7/F Dbmaj7/Ab Dbmaj7/C | C#maj7 | C# E# G# B# | C#maj7/E# C#maj7/G# C#maj7/B# |
| D | Dmaj7 | D F# A C# | Dmaj7/F# Dmaj7/A Dmaj7/C# |  |  |  |
| D#/Eb | Ebmaj7 | Eb G Bb D | Ebmaj7/G Ebmaj7/Bb Ebmaj7/D | D#maj7 (not offered) | D# F## A# C## | D#maj7/F## D#maj7/A# D#maj7/C## |
| E | Emaj7 | E G# B D# | Emaj7/G# Emaj7/B Emaj7/D# |  |  |  |
| F | Fmaj7 | F A C E | Fmaj7/A Fmaj7/C Fmaj7/E |  |  |  |
| F#/Gb | F#maj7 | F# A# C# E# | F#maj7/A# F#maj7/C# F#maj7/E# | Gbmaj7 | Gb Bb Db F | Gbmaj7/Bb Gbmaj7/Db Gbmaj7/F |
| G | Gmaj7 | G B D F# | Gmaj7/B Gmaj7/D Gmaj7/F# |  |  |  |
| G#/Ab | Abmaj7 | Ab C Eb G | Abmaj7/C Abmaj7/Eb Abmaj7/G | G#maj7 (not offered) | G# B# D# F## | G#maj7/B# G#maj7/D# G#maj7/F## |
| A | Amaj7 | A C# E G# | Amaj7/C# Amaj7/E Amaj7/G# |  |  |  |
| A#/Bb | Bbmaj7 | Bb D F A | Bbmaj7/D Bbmaj7/F Bbmaj7/A | A#maj7 (not offered) | A# C## E# G## | A#maj7/C## A#maj7/E# A#maj7/G## |
| B | Bmaj7 | B D# F# A# | Bmaj7/D# Bmaj7/F# Bmaj7/A# |  |  |  |

## Minor 7th

Formula: 1 b3 5 b7. Symbol: `m7`. Also: `min7`, `-7`. URL: `m7`. Read in: Natural minor. Inversions: 1st on the b3, 2nd on the 5, 3rd on the b7.

| Root | Auto | Notes | Inversions | Other | Notes | Inversions |
|---|---|---|---|---|---|---|
| C | Cm7 | C Eb G Bb | Cm7/Eb Cm7/G Cm7/Bb |  |  |  |
| C#/Db | C#m7 | C# E G# B | C#m7/E C#m7/G# C#m7/B | Dbm7 (not offered) | Db Fb Ab Cb | Dbm7/Fb Dbm7/Ab Dbm7/Cb |
| D | Dm7 | D F A C | Dm7/F Dm7/A Dm7/C |  |  |  |
| D#/Eb | Ebm7 | Eb Gb Bb Db | Ebm7/Gb Ebm7/Bb Ebm7/Db | D#m7 | D# F# A# C# | D#m7/F# D#m7/A# D#m7/C# |
| E | Em7 | E G B D | Em7/G Em7/B Em7/D |  |  |  |
| F | Fm7 | F Ab C Eb | Fm7/Ab Fm7/C Fm7/Eb |  |  |  |
| F#/Gb | F#m7 | F# A C# E | F#m7/A F#m7/C# F#m7/E | Gbm7 (not offered) | Gb Bbb Db Fb | Gbm7/Bbb Gbm7/Db Gbm7/Fb |
| G | Gm7 | G Bb D F | Gm7/Bb Gm7/D Gm7/F |  |  |  |
| G#/Ab | G#m7 | G# B D# F# | G#m7/B G#m7/D# G#m7/F# | Abm7 | Ab Cb Eb Gb | Abm7/Cb Abm7/Eb Abm7/Gb |
| A | Am7 | A C E G | Am7/C Am7/E Am7/G |  |  |  |
| A#/Bb | Bbm7 | Bb Db F Ab | Bbm7/Db Bbm7/F Bbm7/Ab | A#m7 | A# C# E# G# | A#m7/C# A#m7/E# A#m7/G# |
| B | Bm7 | B D F# A | Bm7/D Bm7/F# Bm7/A |  |  |  |

## Minor major 7th

Formula: 1 b3 5 7. Symbol: `m(maj7)`. Also: `mM7`, `-△7`. URL: `mmaj7`. Read in: Natural minor. Inversions: 1st on the b3, 2nd on the 5, 3rd on the 7.

| Root | Auto | Notes | Inversions | Other | Notes | Inversions |
|---|---|---|---|---|---|---|
| C | Cm(maj7) | C Eb G B | Cm(maj7)/Eb Cm(maj7)/G Cm(maj7)/B |  |  |  |
| C#/Db | C#m(maj7) | C# E G# B# | C#m(maj7)/E C#m(maj7)/G# C#m(maj7)/B# | Dbm(maj7) (not offered) | Db Fb Ab C | Dbm(maj7)/Fb Dbm(maj7)/Ab Dbm(maj7)/C |
| D | Dm(maj7) | D F A C# | Dm(maj7)/F Dm(maj7)/A Dm(maj7)/C# |  |  |  |
| D#/Eb | Ebm(maj7) | Eb Gb Bb D | Ebm(maj7)/Gb Ebm(maj7)/Bb Ebm(maj7)/D | D#m(maj7) | D# F# A# C## | D#m(maj7)/F# D#m(maj7)/A# D#m(maj7)/C## |
| E | Em(maj7) | E G B D# | Em(maj7)/G Em(maj7)/B Em(maj7)/D# |  |  |  |
| F | Fm(maj7) | F Ab C E | Fm(maj7)/Ab Fm(maj7)/C Fm(maj7)/E |  |  |  |
| F#/Gb | F#m(maj7) | F# A C# E# | F#m(maj7)/A F#m(maj7)/C# F#m(maj7)/E# | Gbm(maj7) (not offered) | Gb Bbb Db F | Gbm(maj7)/Bbb Gbm(maj7)/Db Gbm(maj7)/F |
| G | Gm(maj7) | G Bb D F# | Gm(maj7)/Bb Gm(maj7)/D Gm(maj7)/F# |  |  |  |
| G#/Ab | G#m(maj7) | G# B D# F## | G#m(maj7)/B G#m(maj7)/D# G#m(maj7)/F## | Abm(maj7) | Ab Cb Eb G | Abm(maj7)/Cb Abm(maj7)/Eb Abm(maj7)/G |
| A | Am(maj7) | A C E G# | Am(maj7)/C Am(maj7)/E Am(maj7)/G# |  |  |  |
| A#/Bb | Bbm(maj7) | Bb Db F A | Bbm(maj7)/Db Bbm(maj7)/F Bbm(maj7)/A | A#m(maj7) | A# C# E# G## | A#m(maj7)/C# A#m(maj7)/E# A#m(maj7)/G## |
| B | Bm(maj7) | B D F# A# | Bm(maj7)/D Bm(maj7)/F# Bm(maj7)/A# |  |  |  |

## Half-diminished 7th

Formula: 1 b3 b5 b7. Symbol: `m7b5`. Also: `ø7`, `-7b5`. URL: `m7b5`. Read in: Locrian. Inversions: 1st on the b3, 2nd on the b5, 3rd on the b7.

| Root | Auto | Notes | Inversions | Other | Notes | Inversions |
|---|---|---|---|---|---|---|
| C | Cm7b5 | C Eb Gb Bb | Cm7b5/Eb Cm7b5/Gb Cm7b5/Bb |  |  |  |
| C#/Db | C#m7b5 | C# E G B | C#m7b5/E C#m7b5/G C#m7b5/B | Dbm7b5 (not offered) | Db Fb Abb Cb | Dbm7b5/Fb Dbm7b5/Abb Dbm7b5/Cb |
| D | Dm7b5 | D F Ab C | Dm7b5/F Dm7b5/Ab Dm7b5/C |  |  |  |
| D#/Eb | D#m7b5 | D# F# A C# | D#m7b5/F# D#m7b5/A D#m7b5/C# | Ebm7b5 (not offered) | Eb Gb Bbb Db | Ebm7b5/Gb Ebm7b5/Bbb Ebm7b5/Db |
| E | Em7b5 | E G Bb D | Em7b5/G Em7b5/Bb Em7b5/D |  |  |  |
| F | Fm7b5 | F Ab Cb Eb | Fm7b5/Ab Fm7b5/Cb Fm7b5/Eb |  |  |  |
| F#/Gb | F#m7b5 | F# A C E | F#m7b5/A F#m7b5/C F#m7b5/E | Gbm7b5 (not offered) | Gb Bbb Dbb Fb | Gbm7b5/Bbb Gbm7b5/Dbb Gbm7b5/Fb |
| G | Gm7b5 | G Bb Db F | Gm7b5/Bb Gm7b5/Db Gm7b5/F |  |  |  |
| G#/Ab | G#m7b5 | G# B D F# | G#m7b5/B G#m7b5/D G#m7b5/F# | Abm7b5 (not offered) | Ab Cb Ebb Gb | Abm7b5/Cb Abm7b5/Ebb Abm7b5/Gb |
| A | Am7b5 | A C Eb G | Am7b5/C Am7b5/Eb Am7b5/G |  |  |  |
| A#/Bb | A#m7b5 | A# C# E G# | A#m7b5/C# A#m7b5/E A#m7b5/G# | Bbm7b5 | Bb Db Fb Ab | Bbm7b5/Db Bbm7b5/Fb Bbm7b5/Ab |
| B | Bm7b5 | B D F A | Bm7b5/D Bm7b5/F Bm7b5/A |  |  |  |

## Diminished 7th

Formula: 1 b3 b5 bb7. Symbol: `dim7`. Also: `°7`. URL: `dim7`. Read in: Locrian. Inversions: 1st on the b3, 2nd on the b5, 3rd on the bb7.

| Root | Auto | Notes | Inversions | Other | Notes | Inversions |
|---|---|---|---|---|---|---|
| C | Cdim7 | C Eb Gb Bbb | Cdim7/Eb Cdim7/Gb Cdim7/Bbb |  |  |  |
| C#/Db | C#dim7 | C# E G Bb | C#dim7/E C#dim7/G C#dim7/Bb | Dbdim7 (not offered) | Db Fb Abb Cbb | Dbdim7/Fb Dbdim7/Abb Dbdim7/Cbb |
| D | Ddim7 | D F Ab Cb | Ddim7/F Ddim7/Ab Ddim7/Cb |  |  |  |
| D#/Eb | D#dim7 | D# F# A C | D#dim7/F# D#dim7/A D#dim7/C | Ebdim7 (not offered) | Eb Gb Bbb Dbb | Ebdim7/Gb Ebdim7/Bbb Ebdim7/Dbb |
| E | Edim7 | E G Bb Db | Edim7/G Edim7/Bb Edim7/Db |  |  |  |
| F | Fdim7 | F Ab Cb Ebb | Fdim7/Ab Fdim7/Cb Fdim7/Ebb |  |  |  |
| F#/Gb | F#dim7 | F# A C Eb | F#dim7/A F#dim7/C F#dim7/Eb | Gbdim7 (not offered) | Gb Bbb Dbb Fbb | Gbdim7/Bbb Gbdim7/Dbb Gbdim7/Fbb |
| G | Gdim7 | G Bb Db Fb | Gdim7/Bb Gdim7/Db Gdim7/Fb |  |  |  |
| G#/Ab | G#dim7 | G# B D F | G#dim7/B G#dim7/D G#dim7/F | Abdim7 (not offered) | Ab Cb Ebb Gbb | Abdim7/Cb Abdim7/Ebb Abdim7/Gbb |
| A | Adim7 | A C Eb Gb | Adim7/C Adim7/Eb Adim7/Gb |  |  |  |
| A#/Bb | A#dim7 | A# C# E G | A#dim7/C# A#dim7/E A#dim7/G | Bbdim7 | Bb Db Fb Abb | Bbdim7/Db Bbdim7/Fb Bbdim7/Abb |
| B | Bdim7 | B D F Ab | Bdim7/D Bdim7/F Bdim7/Ab |  |  |  |

## 7th suspended 4th

Formula: 1 4 5 b7. Symbol: `7sus4`. Also: `7sus`. URL: `7sus4`. Read in: Mixolydian. Inversions: 1st on the 4, 2nd on the 5, 3rd on the b7.

| Root | Auto | Notes | Inversions | Other | Notes | Inversions |
|---|---|---|---|---|---|---|
| C | C7sus4 | C F G Bb | C7sus4/F C7sus4/G C7sus4/Bb |  |  |  |
| C#/Db | C#7sus4 | C# F# G# B | C#7sus4/F# C#7sus4/G# C#7sus4/B | Db7sus4 | Db Gb Ab Cb | Db7sus4/Gb Db7sus4/Ab Db7sus4/Cb |
| D | D7sus4 | D G A C | D7sus4/G D7sus4/A D7sus4/C |  |  |  |
| D#/Eb | Eb7sus4 | Eb Ab Bb Db | Eb7sus4/Ab Eb7sus4/Bb Eb7sus4/Db | D#7sus4 (not offered) | D# G# A# C# | D#7sus4/G# D#7sus4/A# D#7sus4/C# |
| E | E7sus4 | E A B D | E7sus4/A E7sus4/B E7sus4/D |  |  |  |
| F | F7sus4 | F Bb C Eb | F7sus4/Bb F7sus4/C F7sus4/Eb |  |  |  |
| F#/Gb | F#7sus4 | F# B C# E | F#7sus4/B F#7sus4/C# F#7sus4/E | Gb7sus4 | Gb Cb Db Fb | Gb7sus4/Cb Gb7sus4/Db Gb7sus4/Fb |
| G | G7sus4 | G C D F | G7sus4/C G7sus4/D G7sus4/F |  |  |  |
| G#/Ab | Ab7sus4 | Ab Db Eb Gb | Ab7sus4/Db Ab7sus4/Eb Ab7sus4/Gb | G#7sus4 | G# C# D# F# | G#7sus4/C# G#7sus4/D# G#7sus4/F# |
| A | A7sus4 | A D E G | A7sus4/D A7sus4/E A7sus4/G |  |  |  |
| A#/Bb | Bb7sus4 | Bb Eb F Ab | Bb7sus4/Eb Bb7sus4/F Bb7sus4/Ab | A#7sus4 (not offered) | A# D# E# G# | A#7sus4/D# A#7sus4/E# A#7sus4/G# |
| B | B7sus4 | B E F# A | B7sus4/E B7sus4/F# B7sus4/A |  |  |  |

## Dominant 9th

Formula: 1 3 5 b7 9. Symbol: `9`. Also: `dom9`. URL: `9`. Read in: Mixolydian. Inversions: 1st on the 3, 2nd on the 5, 3rd on the b7.

| Root | Auto | Notes | Inversions | Other | Notes | Inversions |
|---|---|---|---|---|---|---|
| C | C9 | C E G Bb D | C9/E C9/G C9/Bb |  |  |  |
| C#/Db | C#9 | C# E# G# B D# | C#9/E# C#9/G# C#9/B | Db9 | Db F Ab Cb Eb | Db9/F Db9/Ab Db9/Cb |
| D | D9 | D F# A C E | D9/F# D9/A D9/C |  |  |  |
| D#/Eb | Eb9 | Eb G Bb Db F | Eb9/G Eb9/Bb Eb9/Db | D#9 (not offered) | D# F## A# C# E# | D#9/F## D#9/A# D#9/C# |
| E | E9 | E G# B D F# | E9/G# E9/B E9/D |  |  |  |
| F | F9 | F A C Eb G | F9/A F9/C F9/Eb |  |  |  |
| F#/Gb | F#9 | F# A# C# E G# | F#9/A# F#9/C# F#9/E | Gb9 | Gb Bb Db Fb Ab | Gb9/Bb Gb9/Db Gb9/Fb |
| G | G9 | G B D F A | G9/B G9/D G9/F |  |  |  |
| G#/Ab | Ab9 | Ab C Eb Gb Bb | Ab9/C Ab9/Eb Ab9/Gb | G#9 | G# B# D# F# A# | G#9/B# G#9/D# G#9/F# |
| A | A9 | A C# E G B | A9/C# A9/E A9/G |  |  |  |
| A#/Bb | Bb9 | Bb D F Ab C | Bb9/D Bb9/F Bb9/Ab | A#9 (not offered) | A# C## E# G# B# | A#9/C## A#9/E# A#9/G# |
| B | B9 | B D# F# A C# | B9/D# B9/F# B9/A |  |  |  |

## Major 9th

Formula: 1 3 5 7 9. Symbol: `maj9`. Also: `M9`, `△9`. URL: `maj9`. Read in: Major. Inversions: 1st on the 3, 2nd on the 5, 3rd on the 7.

| Root | Auto | Notes | Inversions | Other | Notes | Inversions |
|---|---|---|---|---|---|---|
| C | Cmaj9 | C E G B D | Cmaj9/E Cmaj9/G Cmaj9/B |  |  |  |
| C#/Db | Dbmaj9 | Db F Ab C Eb | Dbmaj9/F Dbmaj9/Ab Dbmaj9/C | C#maj9 | C# E# G# B# D# | C#maj9/E# C#maj9/G# C#maj9/B# |
| D | Dmaj9 | D F# A C# E | Dmaj9/F# Dmaj9/A Dmaj9/C# |  |  |  |
| D#/Eb | Ebmaj9 | Eb G Bb D F | Ebmaj9/G Ebmaj9/Bb Ebmaj9/D | D#maj9 (not offered) | D# F## A# C## E# | D#maj9/F## D#maj9/A# D#maj9/C## |
| E | Emaj9 | E G# B D# F# | Emaj9/G# Emaj9/B Emaj9/D# |  |  |  |
| F | Fmaj9 | F A C E G | Fmaj9/A Fmaj9/C Fmaj9/E |  |  |  |
| F#/Gb | F#maj9 | F# A# C# E# G# | F#maj9/A# F#maj9/C# F#maj9/E# | Gbmaj9 | Gb Bb Db F Ab | Gbmaj9/Bb Gbmaj9/Db Gbmaj9/F |
| G | Gmaj9 | G B D F# A | Gmaj9/B Gmaj9/D Gmaj9/F# |  |  |  |
| G#/Ab | Abmaj9 | Ab C Eb G Bb | Abmaj9/C Abmaj9/Eb Abmaj9/G | G#maj9 (not offered) | G# B# D# F## A# | G#maj9/B# G#maj9/D# G#maj9/F## |
| A | Amaj9 | A C# E G# B | Amaj9/C# Amaj9/E Amaj9/G# |  |  |  |
| A#/Bb | Bbmaj9 | Bb D F A C | Bbmaj9/D Bbmaj9/F Bbmaj9/A | A#maj9 (not offered) | A# C## E# G## B# | A#maj9/C## A#maj9/E# A#maj9/G## |
| B | Bmaj9 | B D# F# A# C# | Bmaj9/D# Bmaj9/F# Bmaj9/A# |  |  |  |

## Minor 9th

Formula: 1 b3 5 b7 9. Symbol: `m9`. Also: `min9`, `-9`. URL: `m9`. Read in: Natural minor. Inversions: 1st on the b3, 2nd on the 5, 3rd on the b7.

| Root | Auto | Notes | Inversions | Other | Notes | Inversions |
|---|---|---|---|---|---|---|
| C | Cm9 | C Eb G Bb D | Cm9/Eb Cm9/G Cm9/Bb |  |  |  |
| C#/Db | C#m9 | C# E G# B D# | C#m9/E C#m9/G# C#m9/B | Dbm9 (not offered) | Db Fb Ab Cb Eb | Dbm9/Fb Dbm9/Ab Dbm9/Cb |
| D | Dm9 | D F A C E | Dm9/F Dm9/A Dm9/C |  |  |  |
| D#/Eb | Ebm9 | Eb Gb Bb Db F | Ebm9/Gb Ebm9/Bb Ebm9/Db | D#m9 | D# F# A# C# E# | D#m9/F# D#m9/A# D#m9/C# |
| E | Em9 | E G B D F# | Em9/G Em9/B Em9/D |  |  |  |
| F | Fm9 | F Ab C Eb G | Fm9/Ab Fm9/C Fm9/Eb |  |  |  |
| F#/Gb | F#m9 | F# A C# E G# | F#m9/A F#m9/C# F#m9/E | Gbm9 (not offered) | Gb Bbb Db Fb Ab | Gbm9/Bbb Gbm9/Db Gbm9/Fb |
| G | Gm9 | G Bb D F A | Gm9/Bb Gm9/D Gm9/F |  |  |  |
| G#/Ab | G#m9 | G# B D# F# A# | G#m9/B G#m9/D# G#m9/F# | Abm9 | Ab Cb Eb Gb Bb | Abm9/Cb Abm9/Eb Abm9/Gb |
| A | Am9 | A C E G B | Am9/C Am9/E Am9/G |  |  |  |
| A#/Bb | Bbm9 | Bb Db F Ab C | Bbm9/Db Bbm9/F Bbm9/Ab | A#m9 | A# C# E# G# B# | A#m9/C# A#m9/E# A#m9/G# |
| B | Bm9 | B D F# A C# | Bm9/D Bm9/F# Bm9/A |  |  |  |

## Dominant 11th

Formula: 1 5 b7 9 11. Symbol: `11`. Also: `dom11`. URL: `11`. Read in: Mixolydian. Inversions: 2nd on the 5, 3rd on the b7.

| Root | Auto | Notes | Inversions | Other | Notes | Inversions |
|---|---|---|---|---|---|---|
| C | C11 | C G Bb D F | C11/G C11/Bb |  |  |  |
| C#/Db | C#11 | C# G# B D# F# | C#11/G# C#11/B | Db11 | Db Ab Cb Eb Gb | Db11/Ab Db11/Cb |
| D | D11 | D A C E G | D11/A D11/C |  |  |  |
| D#/Eb | Eb11 | Eb Bb Db F Ab | Eb11/Bb Eb11/Db | D#11 (not offered) | D# A# C# E# G# | D#11/A# D#11/C# |
| E | E11 | E B D F# A | E11/B E11/D |  |  |  |
| F | F11 | F C Eb G Bb | F11/C F11/Eb |  |  |  |
| F#/Gb | F#11 | F# C# E G# B | F#11/C# F#11/E | Gb11 | Gb Db Fb Ab Cb | Gb11/Db Gb11/Fb |
| G | G11 | G D F A C | G11/D G11/F |  |  |  |
| G#/Ab | Ab11 | Ab Eb Gb Bb Db | Ab11/Eb Ab11/Gb | G#11 | G# D# F# A# C# | G#11/D# G#11/F# |
| A | A11 | A E G B D | A11/E A11/G |  |  |  |
| A#/Bb | Bb11 | Bb F Ab C Eb | Bb11/F Bb11/Ab | A#11 (not offered) | A# E# G# B# D# | A#11/E# A#11/G# |
| B | B11 | B F# A C# E | B11/F# B11/A |  |  |  |

## Minor 11th

Formula: 1 b3 5 b7 9 11. Symbol: `m11`. Also: `min11`, `-11`. URL: `m11`. Read in: Natural minor. Inversions: 1st on the b3, 2nd on the 5, 3rd on the b7.

| Root | Auto | Notes | Inversions | Other | Notes | Inversions |
|---|---|---|---|---|---|---|
| C | Cm11 | C Eb G Bb D F | Cm11/Eb Cm11/G Cm11/Bb |  |  |  |
| C#/Db | C#m11 | C# E G# B D# F# | C#m11/E C#m11/G# C#m11/B | Dbm11 (not offered) | Db Fb Ab Cb Eb Gb | Dbm11/Fb Dbm11/Ab Dbm11/Cb |
| D | Dm11 | D F A C E G | Dm11/F Dm11/A Dm11/C |  |  |  |
| D#/Eb | Ebm11 | Eb Gb Bb Db F Ab | Ebm11/Gb Ebm11/Bb Ebm11/Db | D#m11 | D# F# A# C# E# G# | D#m11/F# D#m11/A# D#m11/C# |
| E | Em11 | E G B D F# A | Em11/G Em11/B Em11/D |  |  |  |
| F | Fm11 | F Ab C Eb G Bb | Fm11/Ab Fm11/C Fm11/Eb |  |  |  |
| F#/Gb | F#m11 | F# A C# E G# B | F#m11/A F#m11/C# F#m11/E | Gbm11 (not offered) | Gb Bbb Db Fb Ab Cb | Gbm11/Bbb Gbm11/Db Gbm11/Fb |
| G | Gm11 | G Bb D F A C | Gm11/Bb Gm11/D Gm11/F |  |  |  |
| G#/Ab | G#m11 | G# B D# F# A# C# | G#m11/B G#m11/D# G#m11/F# | Abm11 | Ab Cb Eb Gb Bb Db | Abm11/Cb Abm11/Eb Abm11/Gb |
| A | Am11 | A C E G B D | Am11/C Am11/E Am11/G |  |  |  |
| A#/Bb | Bbm11 | Bb Db F Ab C Eb | Bbm11/Db Bbm11/F Bbm11/Ab | A#m11 | A# C# E# G# B# D# | A#m11/C# A#m11/E# A#m11/G# |
| B | Bm11 | B D F# A C# E | Bm11/D Bm11/F# Bm11/A |  |  |  |

## Dominant 13th

Formula: 1 3 5 b7 9 13. Symbol: `13`. Also: `dom13`. URL: `13`. Read in: Mixolydian. Inversions: 1st on the 3, 2nd on the 5, 3rd on the b7.

| Root | Auto | Notes | Inversions | Other | Notes | Inversions |
|---|---|---|---|---|---|---|
| C | C13 | C E G Bb D A | C13/E C13/G C13/Bb |  |  |  |
| C#/Db | C#13 | C# E# G# B D# A# | C#13/E# C#13/G# C#13/B | Db13 | Db F Ab Cb Eb Bb | Db13/F Db13/Ab Db13/Cb |
| D | D13 | D F# A C E B | D13/F# D13/A D13/C |  |  |  |
| D#/Eb | Eb13 | Eb G Bb Db F C | Eb13/G Eb13/Bb Eb13/Db | D#13 (not offered) | D# F## A# C# E# B# | D#13/F## D#13/A# D#13/C# |
| E | E13 | E G# B D F# C# | E13/G# E13/B E13/D |  |  |  |
| F | F13 | F A C Eb G D | F13/A F13/C F13/Eb |  |  |  |
| F#/Gb | F#13 | F# A# C# E G# D# | F#13/A# F#13/C# F#13/E | Gb13 | Gb Bb Db Fb Ab Eb | Gb13/Bb Gb13/Db Gb13/Fb |
| G | G13 | G B D F A E | G13/B G13/D G13/F |  |  |  |
| G#/Ab | Ab13 | Ab C Eb Gb Bb F | Ab13/C Ab13/Eb Ab13/Gb | G#13 | G# B# D# F# A# E# | G#13/B# G#13/D# G#13/F# |
| A | A13 | A C# E G B F# | A13/C# A13/E A13/G |  |  |  |
| A#/Bb | Bb13 | Bb D F Ab C G | Bb13/D Bb13/F Bb13/Ab | A#13 (not offered) | A# C## E# G# B# F## | A#13/C## A#13/E# A#13/G# |
| B | B13 | B D# F# A C# G# | B13/D# B13/F# B13/A |  |  |  |

## Major 13th

Formula: 1 3 5 7 9 13. Symbol: `maj13`. Also: `M13`, `△13`. URL: `maj13`. Read in: Major. Inversions: 1st on the 3, 2nd on the 5, 3rd on the 7.

| Root | Auto | Notes | Inversions | Other | Notes | Inversions |
|---|---|---|---|---|---|---|
| C | Cmaj13 | C E G B D A | Cmaj13/E Cmaj13/G Cmaj13/B |  |  |  |
| C#/Db | Dbmaj13 | Db F Ab C Eb Bb | Dbmaj13/F Dbmaj13/Ab Dbmaj13/C | C#maj13 | C# E# G# B# D# A# | C#maj13/E# C#maj13/G# C#maj13/B# |
| D | Dmaj13 | D F# A C# E B | Dmaj13/F# Dmaj13/A Dmaj13/C# |  |  |  |
| D#/Eb | Ebmaj13 | Eb G Bb D F C | Ebmaj13/G Ebmaj13/Bb Ebmaj13/D | D#maj13 (not offered) | D# F## A# C## E# B# | D#maj13/F## D#maj13/A# D#maj13/C## |
| E | Emaj13 | E G# B D# F# C# | Emaj13/G# Emaj13/B Emaj13/D# |  |  |  |
| F | Fmaj13 | F A C E G D | Fmaj13/A Fmaj13/C Fmaj13/E |  |  |  |
| F#/Gb | F#maj13 | F# A# C# E# G# D# | F#maj13/A# F#maj13/C# F#maj13/E# | Gbmaj13 | Gb Bb Db F Ab Eb | Gbmaj13/Bb Gbmaj13/Db Gbmaj13/F |
| G | Gmaj13 | G B D F# A E | Gmaj13/B Gmaj13/D Gmaj13/F# |  |  |  |
| G#/Ab | Abmaj13 | Ab C Eb G Bb F | Abmaj13/C Abmaj13/Eb Abmaj13/G | G#maj13 (not offered) | G# B# D# F## A# E# | G#maj13/B# G#maj13/D# G#maj13/F## |
| A | Amaj13 | A C# E G# B F# | Amaj13/C# Amaj13/E Amaj13/G# |  |  |  |
| A#/Bb | Bbmaj13 | Bb D F A C G | Bbmaj13/D Bbmaj13/F Bbmaj13/A | A#maj13 (not offered) | A# C## E# G## B# F## | A#maj13/C## A#maj13/E# A#maj13/G## |
| B | Bmaj13 | B D# F# A# C# G# | Bmaj13/D# Bmaj13/F# Bmaj13/A# |  |  |  |

## Minor 13th

Formula: 1 b3 5 b7 9 13. Symbol: `m13`. Also: `min13`, `-13`. URL: `m13`. Read in: Natural minor. Inversions: 1st on the b3, 2nd on the 5, 3rd on the b7.

| Root | Auto | Notes | Inversions | Other | Notes | Inversions |
|---|---|---|---|---|---|---|
| C | Cm13 | C Eb G Bb D A | Cm13/Eb Cm13/G Cm13/Bb |  |  |  |
| C#/Db | C#m13 | C# E G# B D# A# | C#m13/E C#m13/G# C#m13/B | Dbm13 (not offered) | Db Fb Ab Cb Eb Bb | Dbm13/Fb Dbm13/Ab Dbm13/Cb |
| D | Dm13 | D F A C E B | Dm13/F Dm13/A Dm13/C |  |  |  |
| D#/Eb | Ebm13 | Eb Gb Bb Db F C | Ebm13/Gb Ebm13/Bb Ebm13/Db | D#m13 | D# F# A# C# E# B# | D#m13/F# D#m13/A# D#m13/C# |
| E | Em13 | E G B D F# C# | Em13/G Em13/B Em13/D |  |  |  |
| F | Fm13 | F Ab C Eb G D | Fm13/Ab Fm13/C Fm13/Eb |  |  |  |
| F#/Gb | F#m13 | F# A C# E G# D# | F#m13/A F#m13/C# F#m13/E | Gbm13 (not offered) | Gb Bbb Db Fb Ab Eb | Gbm13/Bbb Gbm13/Db Gbm13/Fb |
| G | Gm13 | G Bb D F A E | Gm13/Bb Gm13/D Gm13/F |  |  |  |
| G#/Ab | G#m13 | G# B D# F# A# E# | G#m13/B G#m13/D# G#m13/F# | Abm13 | Ab Cb Eb Gb Bb F | Abm13/Cb Abm13/Eb Abm13/Gb |
| A | Am13 | A C E G B F# | Am13/C Am13/E Am13/G |  |  |  |
| A#/Bb | Bbm13 | Bb Db F Ab C G | Bbm13/Db Bbm13/F Bbm13/Ab | A#m13 | A# C# E# G# B# F## | A#m13/C# A#m13/E# A#m13/G# |
| B | Bm13 | B D F# A C# G# | Bm13/D Bm13/F# Bm13/A |  |  |  |

## Suspended 2nd

Formula: 1 2 5. Symbol: `sus2`. Also: none. URL: `sus2`. Read in: Major. Inversions: 1st on the 2, 2nd on the 5.

| Root | Auto | Notes | Inversions | Other | Notes | Inversions |
|---|---|---|---|---|---|---|
| C | Csus2 | C D G | Csus2/D Csus2/G |  |  |  |
| C#/Db | Dbsus2 | Db Eb Ab | Dbsus2/Eb Dbsus2/Ab | C#sus2 | C# D# G# | C#sus2/D# C#sus2/G# |
| D | Dsus2 | D E A | Dsus2/E Dsus2/A |  |  |  |
| D#/Eb | Ebsus2 | Eb F Bb | Ebsus2/F Ebsus2/Bb | D#sus2 (not offered) | D# E# A# | D#sus2/E# D#sus2/A# |
| E | Esus2 | E F# B | Esus2/F# Esus2/B |  |  |  |
| F | Fsus2 | F G C | Fsus2/G Fsus2/C |  |  |  |
| F#/Gb | F#sus2 | F# G# C# | F#sus2/G# F#sus2/C# | Gbsus2 | Gb Ab Db | Gbsus2/Ab Gbsus2/Db |
| G | Gsus2 | G A D | Gsus2/A Gsus2/D |  |  |  |
| G#/Ab | Absus2 | Ab Bb Eb | Absus2/Bb Absus2/Eb | G#sus2 (not offered) | G# A# D# | G#sus2/A# G#sus2/D# |
| A | Asus2 | A B E | Asus2/B Asus2/E |  |  |  |
| A#/Bb | Bbsus2 | Bb C F | Bbsus2/C Bbsus2/F | A#sus2 (not offered) | A# B# E# | A#sus2/B# A#sus2/E# |
| B | Bsus2 | B C# F# | Bsus2/C# Bsus2/F# |  |  |  |

## Suspended 4th

Formula: 1 4 5. Symbol: `sus4`. Also: `sus`. URL: `sus4`. Read in: Major. Inversions: 1st on the 4, 2nd on the 5.

| Root | Auto | Notes | Inversions | Other | Notes | Inversions |
|---|---|---|---|---|---|---|
| C | Csus4 | C F G | Csus4/F Csus4/G |  |  |  |
| C#/Db | Dbsus4 | Db Gb Ab | Dbsus4/Gb Dbsus4/Ab | C#sus4 | C# F# G# | C#sus4/F# C#sus4/G# |
| D | Dsus4 | D G A | Dsus4/G Dsus4/A |  |  |  |
| D#/Eb | Ebsus4 | Eb Ab Bb | Ebsus4/Ab Ebsus4/Bb | D#sus4 (not offered) | D# G# A# | D#sus4/G# D#sus4/A# |
| E | Esus4 | E A B | Esus4/A Esus4/B |  |  |  |
| F | Fsus4 | F Bb C | Fsus4/Bb Fsus4/C |  |  |  |
| F#/Gb | F#sus4 | F# B C# | F#sus4/B F#sus4/C# | Gbsus4 | Gb Cb Db | Gbsus4/Cb Gbsus4/Db |
| G | Gsus4 | G C D | Gsus4/C Gsus4/D |  |  |  |
| G#/Ab | Absus4 | Ab Db Eb | Absus4/Db Absus4/Eb | G#sus4 (not offered) | G# C# D# | G#sus4/C# G#sus4/D# |
| A | Asus4 | A D E | Asus4/D Asus4/E |  |  |  |
| A#/Bb | Bbsus4 | Bb Eb F | Bbsus4/Eb Bbsus4/F | A#sus4 (not offered) | A# D# E# | A#sus4/D# A#sus4/E# |
| B | Bsus4 | B E F# | Bsus4/E Bsus4/F# |  |  |  |

## Added 9th

Formula: 1 3 5 9. Symbol: `add9`. Also: `add2`. URL: `add9`. Read in: Major. Inversions: 1st on the 3, 2nd on the 5, 3rd on the 9.

| Root | Auto | Notes | Inversions | Other | Notes | Inversions |
|---|---|---|---|---|---|---|
| C | Cadd9 | C E G D | Cadd9/E Cadd9/G Cadd9/D |  |  |  |
| C#/Db | Dbadd9 | Db F Ab Eb | Dbadd9/F Dbadd9/Ab Dbadd9/Eb | C#add9 | C# E# G# D# | C#add9/E# C#add9/G# C#add9/D# |
| D | Dadd9 | D F# A E | Dadd9/F# Dadd9/A Dadd9/E |  |  |  |
| D#/Eb | Ebadd9 | Eb G Bb F | Ebadd9/G Ebadd9/Bb Ebadd9/F | D#add9 (not offered) | D# F## A# E# | D#add9/F## D#add9/A# D#add9/E# |
| E | Eadd9 | E G# B F# | Eadd9/G# Eadd9/B Eadd9/F# |  |  |  |
| F | Fadd9 | F A C G | Fadd9/A Fadd9/C Fadd9/G |  |  |  |
| F#/Gb | F#add9 | F# A# C# G# | F#add9/A# F#add9/C# F#add9/G# | Gbadd9 | Gb Bb Db Ab | Gbadd9/Bb Gbadd9/Db Gbadd9/Ab |
| G | Gadd9 | G B D A | Gadd9/B Gadd9/D Gadd9/A |  |  |  |
| G#/Ab | Abadd9 | Ab C Eb Bb | Abadd9/C Abadd9/Eb Abadd9/Bb | G#add9 (not offered) | G# B# D# A# | G#add9/B# G#add9/D# G#add9/A# |
| A | Aadd9 | A C# E B | Aadd9/C# Aadd9/E Aadd9/B |  |  |  |
| A#/Bb | Bbadd9 | Bb D F C | Bbadd9/D Bbadd9/F Bbadd9/C | A#add9 (not offered) | A# C## E# B# | A#add9/C## A#add9/E# A#add9/B# |
| B | Badd9 | B D# F# C# | Badd9/D# Badd9/F# Badd9/C# |  |  |  |

## Minor added 9th

Formula: 1 b3 5 9. Symbol: `madd9`. Also: `m(add9)`, `madd2`. URL: `madd9`. Read in: Natural minor. Inversions: 1st on the b3, 2nd on the 5, 3rd on the 9.

| Root | Auto | Notes | Inversions | Other | Notes | Inversions |
|---|---|---|---|---|---|---|
| C | Cmadd9 | C Eb G D | Cmadd9/Eb Cmadd9/G Cmadd9/D |  |  |  |
| C#/Db | C#madd9 | C# E G# D# | C#madd9/E C#madd9/G# C#madd9/D# | Dbmadd9 (not offered) | Db Fb Ab Eb | Dbmadd9/Fb Dbmadd9/Ab Dbmadd9/Eb |
| D | Dmadd9 | D F A E | Dmadd9/F Dmadd9/A Dmadd9/E |  |  |  |
| D#/Eb | Ebmadd9 | Eb Gb Bb F | Ebmadd9/Gb Ebmadd9/Bb Ebmadd9/F | D#madd9 | D# F# A# E# | D#madd9/F# D#madd9/A# D#madd9/E# |
| E | Emadd9 | E G B F# | Emadd9/G Emadd9/B Emadd9/F# |  |  |  |
| F | Fmadd9 | F Ab C G | Fmadd9/Ab Fmadd9/C Fmadd9/G |  |  |  |
| F#/Gb | F#madd9 | F# A C# G# | F#madd9/A F#madd9/C# F#madd9/G# | Gbmadd9 (not offered) | Gb Bbb Db Ab | Gbmadd9/Bbb Gbmadd9/Db Gbmadd9/Ab |
| G | Gmadd9 | G Bb D A | Gmadd9/Bb Gmadd9/D Gmadd9/A |  |  |  |
| G#/Ab | G#madd9 | G# B D# A# | G#madd9/B G#madd9/D# G#madd9/A# | Abmadd9 | Ab Cb Eb Bb | Abmadd9/Cb Abmadd9/Eb Abmadd9/Bb |
| A | Amadd9 | A C E B | Amadd9/C Amadd9/E Amadd9/B |  |  |  |
| A#/Bb | Bbmadd9 | Bb Db F C | Bbmadd9/Db Bbmadd9/F Bbmadd9/C | A#madd9 | A# C# E# B# | A#madd9/C# A#madd9/E# A#madd9/B# |
| B | Bmadd9 | B D F# C# | Bmadd9/D Bmadd9/F# Bmadd9/C# |  |  |  |

## 6th added 9th

Formula: 1 3 5 6 9. Symbol: `6/9`. Also: `69`, `6add9`. URL: `6-9`. Read in: Major. Inversions: 1st on the 3, 2nd on the 5, 3rd on the 6.

| Root | Auto | Notes | Inversions | Other | Notes | Inversions |
|---|---|---|---|---|---|---|
| C | C6/9 | C E G A D | C6/9/E C6/9/G C6/9/A |  |  |  |
| C#/Db | Db6/9 | Db F Ab Bb Eb | Db6/9/F Db6/9/Ab Db6/9/Bb | C#6/9 | C# E# G# A# D# | C#6/9/E# C#6/9/G# C#6/9/A# |
| D | D6/9 | D F# A B E | D6/9/F# D6/9/A D6/9/B |  |  |  |
| D#/Eb | Eb6/9 | Eb G Bb C F | Eb6/9/G Eb6/9/Bb Eb6/9/C | D#6/9 (not offered) | D# F## A# B# E# | D#6/9/F## D#6/9/A# D#6/9/B# |
| E | E6/9 | E G# B C# F# | E6/9/G# E6/9/B E6/9/C# |  |  |  |
| F | F6/9 | F A C D G | F6/9/A F6/9/C F6/9/D |  |  |  |
| F#/Gb | F#6/9 | F# A# C# D# G# | F#6/9/A# F#6/9/C# F#6/9/D# | Gb6/9 | Gb Bb Db Eb Ab | Gb6/9/Bb Gb6/9/Db Gb6/9/Eb |
| G | G6/9 | G B D E A | G6/9/B G6/9/D G6/9/E |  |  |  |
| G#/Ab | Ab6/9 | Ab C Eb F Bb | Ab6/9/C Ab6/9/Eb Ab6/9/F | G#6/9 (not offered) | G# B# D# E# A# | G#6/9/B# G#6/9/D# G#6/9/E# |
| A | A6/9 | A C# E F# B | A6/9/C# A6/9/E A6/9/F# |  |  |  |
| A#/Bb | Bb6/9 | Bb D F G C | Bb6/9/D Bb6/9/F Bb6/9/G | A#6/9 (not offered) | A# C## E# F## B# | A#6/9/C## A#6/9/E# A#6/9/F## |
| B | B6/9 | B D# F# G# C# | B6/9/D# B6/9/F# B6/9/G# |  |  |  |

## 7th flat 9

Formula: 1 3 5 b7 b9. Symbol: `7b9`. Also: `7(b9)`. URL: `7b9`. Read in: Mixolydian. Inversions: 1st on the 3, 2nd on the 5, 3rd on the b7.

| Root | Auto | Notes | Inversions | Other | Notes | Inversions |
|---|---|---|---|---|---|---|
| C | C7b9 | C E G Bb Db | C7b9/E C7b9/G C7b9/Bb |  |  |  |
| C#/Db | C#7b9 | C# E# G# B D | C#7b9/E# C#7b9/G# C#7b9/B | Db7b9 | Db F Ab Cb Ebb | Db7b9/F Db7b9/Ab Db7b9/Cb |
| D | D7b9 | D F# A C Eb | D7b9/F# D7b9/A D7b9/C |  |  |  |
| D#/Eb | Eb7b9 | Eb G Bb Db Fb | Eb7b9/G Eb7b9/Bb Eb7b9/Db | D#7b9 (not offered) | D# F## A# C# E | D#7b9/F## D#7b9/A# D#7b9/C# |
| E | E7b9 | E G# B D F | E7b9/G# E7b9/B E7b9/D |  |  |  |
| F | F7b9 | F A C Eb Gb | F7b9/A F7b9/C F7b9/Eb |  |  |  |
| F#/Gb | F#7b9 | F# A# C# E G | F#7b9/A# F#7b9/C# F#7b9/E | Gb7b9 | Gb Bb Db Fb Abb | Gb7b9/Bb Gb7b9/Db Gb7b9/Fb |
| G | G7b9 | G B D F Ab | G7b9/B G7b9/D G7b9/F |  |  |  |
| G#/Ab | Ab7b9 | Ab C Eb Gb Bbb | Ab7b9/C Ab7b9/Eb Ab7b9/Gb | G#7b9 | G# B# D# F# A | G#7b9/B# G#7b9/D# G#7b9/F# |
| A | A7b9 | A C# E G Bb | A7b9/C# A7b9/E A7b9/G |  |  |  |
| A#/Bb | Bb7b9 | Bb D F Ab Cb | Bb7b9/D Bb7b9/F Bb7b9/Ab | A#7b9 (not offered) | A# C## E# G# B | A#7b9/C## A#7b9/E# A#7b9/G# |
| B | B7b9 | B D# F# A C | B7b9/D# B7b9/F# B7b9/A |  |  |  |

## 7th sharp 9

Formula: 1 3 5 b7 #9. Symbol: `7#9`. Also: `7(#9)`. URL: `7s9`. Read in: Mixolydian. Inversions: 1st on the 3, 2nd on the 5, 3rd on the b7.

| Root | Auto | Notes | Inversions | Other | Notes | Inversions |
|---|---|---|---|---|---|---|
| C | C7#9 | C E G Bb D# | C7#9/E C7#9/G C7#9/Bb |  |  |  |
| C#/Db | C#7#9 | C# E# G# B D## | C#7#9/E# C#7#9/G# C#7#9/B | Db7#9 | Db F Ab Cb E | Db7#9/F Db7#9/Ab Db7#9/Cb |
| D | D7#9 | D F# A C E# | D7#9/F# D7#9/A D7#9/C |  |  |  |
| D#/Eb | Eb7#9 | Eb G Bb Db F# | Eb7#9/G Eb7#9/Bb Eb7#9/Db | D#7#9 (not offered) | D# F## A# C# E## | D#7#9/F## D#7#9/A# D#7#9/C# |
| E | E7#9 | E G# B D F## | E7#9/G# E7#9/B E7#9/D |  |  |  |
| F | F7#9 | F A C Eb G# | F7#9/A F7#9/C F7#9/Eb |  |  |  |
| F#/Gb | F#7#9 | F# A# C# E G## | F#7#9/A# F#7#9/C# F#7#9/E | Gb7#9 | Gb Bb Db Fb A | Gb7#9/Bb Gb7#9/Db Gb7#9/Fb |
| G | G7#9 | G B D F A# | G7#9/B G7#9/D G7#9/F |  |  |  |
| G#/Ab | Ab7#9 | Ab C Eb Gb B | Ab7#9/C Ab7#9/Eb Ab7#9/Gb | G#7#9 | G# B# D# F# A## | G#7#9/B# G#7#9/D# G#7#9/F# |
| A | A7#9 | A C# E G B# | A7#9/C# A7#9/E A7#9/G |  |  |  |
| A#/Bb | Bb7#9 | Bb D F Ab C# | Bb7#9/D Bb7#9/F Bb7#9/Ab | A#7#9 (not offered) | A# C## E# G# B## | A#7#9/C## A#7#9/E# A#7#9/G# |
| B | B7#9 | B D# F# A C## | B7#9/D# B7#9/F# B7#9/A |  |  |  |

## 7th flat 5

Formula: 1 3 b5 b7. Symbol: `7b5`. Also: `7(b5)`. URL: `7b5`. Read in: Mixolydian. Inversions: 1st on the 3, 2nd on the b5, 3rd on the b7.

| Root | Auto | Notes | Inversions | Other | Notes | Inversions |
|---|---|---|---|---|---|---|
| C | C7b5 | C E Gb Bb | C7b5/E C7b5/Gb C7b5/Bb |  |  |  |
| C#/Db | C#7b5 | C# E# G B | C#7b5/E# C#7b5/G C#7b5/B | Db7b5 | Db F Abb Cb | Db7b5/F Db7b5/Abb Db7b5/Cb |
| D | D7b5 | D F# Ab C | D7b5/F# D7b5/Ab D7b5/C |  |  |  |
| D#/Eb | Eb7b5 | Eb G Bbb Db | Eb7b5/G Eb7b5/Bbb Eb7b5/Db | D#7b5 (not offered) | D# F## A C# | D#7b5/F## D#7b5/A D#7b5/C# |
| E | E7b5 | E G# Bb D | E7b5/G# E7b5/Bb E7b5/D |  |  |  |
| F | F7b5 | F A Cb Eb | F7b5/A F7b5/Cb F7b5/Eb |  |  |  |
| F#/Gb | F#7b5 | F# A# C E | F#7b5/A# F#7b5/C F#7b5/E | Gb7b5 | Gb Bb Dbb Fb | Gb7b5/Bb Gb7b5/Dbb Gb7b5/Fb |
| G | G7b5 | G B Db F | G7b5/B G7b5/Db G7b5/F |  |  |  |
| G#/Ab | Ab7b5 | Ab C Ebb Gb | Ab7b5/C Ab7b5/Ebb Ab7b5/Gb | G#7b5 | G# B# D F# | G#7b5/B# G#7b5/D G#7b5/F# |
| A | A7b5 | A C# Eb G | A7b5/C# A7b5/Eb A7b5/G |  |  |  |
| A#/Bb | Bb7b5 | Bb D Fb Ab | Bb7b5/D Bb7b5/Fb Bb7b5/Ab | A#7b5 (not offered) | A# C## E G# | A#7b5/C## A#7b5/E A#7b5/G# |
| B | B7b5 | B D# F A | B7b5/D# B7b5/F B7b5/A |  |  |  |

## 7th sharp 5

Formula: 1 3 #5 b7. Symbol: `7#5`. Also: `aug7`, `+7`. URL: `7s5`. Read in: Mixolydian. Inversions: 1st on the 3, 2nd on the #5, 3rd on the b7.

| Root | Auto | Notes | Inversions | Other | Notes | Inversions |
|---|---|---|---|---|---|---|
| C | C7#5 | C E G# Bb | C7#5/E C7#5/G# C7#5/Bb |  |  |  |
| C#/Db | C#7#5 | C# E# G## B | C#7#5/E# C#7#5/G## C#7#5/B | Db7#5 | Db F A Cb | Db7#5/F Db7#5/A Db7#5/Cb |
| D | D7#5 | D F# A# C | D7#5/F# D7#5/A# D7#5/C |  |  |  |
| D#/Eb | Eb7#5 | Eb G B Db | Eb7#5/G Eb7#5/B Eb7#5/Db | D#7#5 (not offered) | D# F## A## C# | D#7#5/F## D#7#5/A## D#7#5/C# |
| E | E7#5 | E G# B# D | E7#5/G# E7#5/B# E7#5/D |  |  |  |
| F | F7#5 | F A C# Eb | F7#5/A F7#5/C# F7#5/Eb |  |  |  |
| F#/Gb | F#7#5 | F# A# C## E | F#7#5/A# F#7#5/C## F#7#5/E | Gb7#5 | Gb Bb D Fb | Gb7#5/Bb Gb7#5/D Gb7#5/Fb |
| G | G7#5 | G B D# F | G7#5/B G7#5/D# G7#5/F |  |  |  |
| G#/Ab | Ab7#5 | Ab C E Gb | Ab7#5/C Ab7#5/E Ab7#5/Gb | G#7#5 | G# B# D## F# | G#7#5/B# G#7#5/D## G#7#5/F# |
| A | A7#5 | A C# E# G | A7#5/C# A7#5/E# A7#5/G |  |  |  |
| A#/Bb | Bb7#5 | Bb D F# Ab | Bb7#5/D Bb7#5/F# Bb7#5/Ab | A#7#5 (not offered) | A# C## E## G# | A#7#5/C## A#7#5/E## A#7#5/G# |
| B | B7#5 | B D# F## A | B7#5/D# B7#5/F## B7#5/A |  |  |  |

## 7th sharp 11

Formula: 1 3 5 b7 #11. Symbol: `7#11`. Also: `7(#11)`. URL: `7s11`. Read in: Mixolydian. Inversions: 1st on the 3, 2nd on the 5, 3rd on the b7.

| Root | Auto | Notes | Inversions | Other | Notes | Inversions |
|---|---|---|---|---|---|---|
| C | C7#11 | C E G Bb F# | C7#11/E C7#11/G C7#11/Bb |  |  |  |
| C#/Db | C#7#11 | C# E# G# B F## | C#7#11/E# C#7#11/G# C#7#11/B | Db7#11 | Db F Ab Cb G | Db7#11/F Db7#11/Ab Db7#11/Cb |
| D | D7#11 | D F# A C G# | D7#11/F# D7#11/A D7#11/C |  |  |  |
| D#/Eb | Eb7#11 | Eb G Bb Db A | Eb7#11/G Eb7#11/Bb Eb7#11/Db | D#7#11 (not offered) | D# F## A# C# G## | D#7#11/F## D#7#11/A# D#7#11/C# |
| E | E7#11 | E G# B D A# | E7#11/G# E7#11/B E7#11/D |  |  |  |
| F | F7#11 | F A C Eb B | F7#11/A F7#11/C F7#11/Eb |  |  |  |
| F#/Gb | F#7#11 | F# A# C# E B# | F#7#11/A# F#7#11/C# F#7#11/E | Gb7#11 | Gb Bb Db Fb C | Gb7#11/Bb Gb7#11/Db Gb7#11/Fb |
| G | G7#11 | G B D F C# | G7#11/B G7#11/D G7#11/F |  |  |  |
| G#/Ab | Ab7#11 | Ab C Eb Gb D | Ab7#11/C Ab7#11/Eb Ab7#11/Gb | G#7#11 | G# B# D# F# C## | G#7#11/B# G#7#11/D# G#7#11/F# |
| A | A7#11 | A C# E G D# | A7#11/C# A7#11/E A7#11/G |  |  |  |
| A#/Bb | Bb7#11 | Bb D F Ab E | Bb7#11/D Bb7#11/F Bb7#11/Ab | A#7#11 (not offered) | A# C## E# G# D## | A#7#11/C## A#7#11/E# A#7#11/G# |
| B | B7#11 | B D# F# A E# | B7#11/D# B7#11/F# B7#11/A |  |  |  |

## 7th flat 13

Formula: 1 3 5 b7 b13. Symbol: `7b13`. Also: `7(b13)`. URL: `7b13`. Read in: Mixolydian. Inversions: 1st on the 3, 2nd on the 5, 3rd on the b7.

| Root | Auto | Notes | Inversions | Other | Notes | Inversions |
|---|---|---|---|---|---|---|
| C | C7b13 | C E G Bb Ab | C7b13/E C7b13/G C7b13/Bb |  |  |  |
| C#/Db | C#7b13 | C# E# G# B A | C#7b13/E# C#7b13/G# C#7b13/B | Db7b13 | Db F Ab Cb Bbb | Db7b13/F Db7b13/Ab Db7b13/Cb |
| D | D7b13 | D F# A C Bb | D7b13/F# D7b13/A D7b13/C |  |  |  |
| D#/Eb | Eb7b13 | Eb G Bb Db Cb | Eb7b13/G Eb7b13/Bb Eb7b13/Db | D#7b13 (not offered) | D# F## A# C# B | D#7b13/F## D#7b13/A# D#7b13/C# |
| E | E7b13 | E G# B D C | E7b13/G# E7b13/B E7b13/D |  |  |  |
| F | F7b13 | F A C Eb Db | F7b13/A F7b13/C F7b13/Eb |  |  |  |
| F#/Gb | F#7b13 | F# A# C# E D | F#7b13/A# F#7b13/C# F#7b13/E | Gb7b13 | Gb Bb Db Fb Ebb | Gb7b13/Bb Gb7b13/Db Gb7b13/Fb |
| G | G7b13 | G B D F Eb | G7b13/B G7b13/D G7b13/F |  |  |  |
| G#/Ab | Ab7b13 | Ab C Eb Gb Fb | Ab7b13/C Ab7b13/Eb Ab7b13/Gb | G#7b13 | G# B# D# F# E | G#7b13/B# G#7b13/D# G#7b13/F# |
| A | A7b13 | A C# E G F | A7b13/C# A7b13/E A7b13/G |  |  |  |
| A#/Bb | Bb7b13 | Bb D F Ab Gb | Bb7b13/D Bb7b13/F Bb7b13/Ab | A#7b13 (not offered) | A# C## E# G# F# | A#7b13/C## A#7b13/E# A#7b13/G# |
| B | B7b13 | B D# F# A G | B7b13/D# B7b13/F# B7b13/A |  |  |  |

## Altered dominant

Formula: 1 3 b7 b9 #9 #11 b13. Symbol: `7alt`. Also: `alt`. URL: `7alt`. Read in: Mixolydian. Inversions: 1st on the 3, 3rd on the b7.

| Root | Auto | Notes | Inversions | Other | Notes | Inversions |
|---|---|---|---|---|---|---|
| C | C7alt | C E Bb Db D# F# Ab | C7alt/E C7alt/Bb |  |  |  |
| C#/Db | C#7alt | C# E# B D D## F## A | C#7alt/E# C#7alt/B | Db7alt | Db F Cb Ebb E G Bbb | Db7alt/F Db7alt/Cb |
| D | D7alt | D F# C Eb E# G# Bb | D7alt/F# D7alt/C |  |  |  |
| D#/Eb | Eb7alt | Eb G Db Fb F# A Cb | Eb7alt/G Eb7alt/Db | D#7alt (not offered) | D# F## C# E E## G## B | D#7alt/F## D#7alt/C# |
| E | E7alt | E G# D F F## A# C | E7alt/G# E7alt/D |  |  |  |
| F | F7alt | F A Eb Gb G# B Db | F7alt/A F7alt/Eb |  |  |  |
| F#/Gb | F#7alt | F# A# E G G## B# D | F#7alt/A# F#7alt/E | Gb7alt | Gb Bb Fb Abb A C Ebb | Gb7alt/Bb Gb7alt/Fb |
| G | G7alt | G B F Ab A# C# Eb | G7alt/B G7alt/F |  |  |  |
| G#/Ab | Ab7alt | Ab C Gb Bbb B D Fb | Ab7alt/C Ab7alt/Gb | G#7alt | G# B# F# A A## C## E | G#7alt/B# G#7alt/F# |
| A | A7alt | A C# G Bb B# D# F | A7alt/C# A7alt/G |  |  |  |
| A#/Bb | Bb7alt | Bb D Ab Cb C# E Gb | Bb7alt/D Bb7alt/Ab | A#7alt (not offered) | A# C## G# B B## D## F# | A#7alt/C## A#7alt/G# |
| B | B7alt | B D# A C C## E# G | B7alt/D# B7alt/A |  |  |  |
