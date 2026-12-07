/*
 * The cues of the UI sound engine: each a few short, soft synthesized notes,
 * no sample files. A note is an oscillator under a gain envelope:
 *   wave          the oscillator wave (only soft ones: sine, triangle)
 *   frequency     the pitch the note starts on, in Hz
 *   endFrequency  the pitch it glides to by its end (the start pitch when omitted)
 *   offset        seconds from the cue's start to the note's start
 *   duration      seconds the note sounds
 *   peak          the loudest the note gets, before the master volume
 * A whole cue ends within CUE_MAX_SECONDS, so nothing lingers after a press.
 */
export const CUE_MAX_SECONDS = 0.12;
export const CUE_NAMES = Object.freeze([
	'press',
	'select',
	'on',
	'off',
	'open',
	'close',
]);
/*
 * When one gesture raises several cues, the highest rank plays: the cue that
 * says the most. A press is the plainest, a switch says which way it went, a
 * pick names a choice, and a surface that opens or closes outranks the press
 * that moved it.
 */
export const CUE_RANK = Object.freeze({
	press: 1,
	on: 2,
	off: 2,
	select: 3,
	open: 4,
	close: 4,
});
function freezeCue(notes) {
	return Object.freeze(notes.map(Object.freeze));
}
export const SOUND_CUES = Object.freeze({
	// A short tap that settles a little lower.
	press: freezeCue([
		{
			wave: 'sine',
			frequency: 520,
			endFrequency: 400,
			offset: 0,
			duration: 0.045,
			peak: 0.5,
		},
	]),
	// A small lift: a choice landed.
	select: freezeCue([
		{
			wave: 'triangle',
			frequency: 660,
			endFrequency: 720,
			offset: 0,
			duration: 0.06,
			peak: 0.4,
		},
	]),
	// Two notes climbing.
	on: freezeCue([
		{
			wave: 'sine',
			frequency: 520,
			offset: 0,
			duration: 0.05,
			peak: 0.45,
		},
		{
			wave: 'sine',
			frequency: 780,
			offset: 0.05,
			duration: 0.065,
			peak: 0.45,
		},
	]),
	// Two notes falling.
	off: freezeCue([
		{
			wave: 'sine',
			frequency: 700,
			offset: 0,
			duration: 0.05,
			peak: 0.45,
		},
		{
			wave: 'sine',
			frequency: 460,
			offset: 0.05,
			duration: 0.065,
			peak: 0.45,
		},
	]),
	// A surface rises into view.
	open: freezeCue([
		{
			wave: 'sine',
			frequency: 340,
			endFrequency: 520,
			offset: 0,
			duration: 0.11,
			peak: 0.4,
		},
	]),
	// A surface sinks away.
	close: freezeCue([
		{
			wave: 'sine',
			frequency: 520,
			endFrequency: 330,
			offset: 0,
			duration: 0.09,
			peak: 0.4,
		},
	]),
});
