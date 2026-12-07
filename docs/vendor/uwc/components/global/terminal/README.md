<i0-component-readme name="terminal" tag="ui-terminal" version="1.2.8">

# terminal — `ui-terminal`

| Field | Value |
| --- | --- |
| **Tag** | `ui-terminal` |
| **Class** | `UITerminal` |
| **Version** | 1.2.8 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-terminal — a terminal window. A title bar with three decorative dots, the title and a copy button, over a screen that scrolls and follows new output. By default it shows a command and what it printed: the prompt is painted text, and a cursor pulses while running is set. interactive puts a real input on the prompt line: the reader types, Enter runs a command the developer registered, and what the command prints goes on the screen.

## Installation / Usage

### Running

```html
<ui-terminal
  .state.title=${'Build'}
  .state.cwd=${'~/uwc'}
  .state.command=${'pnpm test'}
  .state.output=${this.state.output}
  .state.running=${this.state.running}></ui-terminal>
```

```js
static state = {
  output: 'ok\n1 passed',
  running: false,
};
```

## Examples

### Interactive

```html
<ui-terminal
  .state.interactive=${true}
  .state.cwd=${'~/uwc'}
  .state.placeholder=${'Type help'}
  .commands=${this.commandRecords}
  @terminal:submit=${this.handleSubmit}></ui-terminal>
```

```js
// terminal:submit detail.data is value, command, args. Cancel the event to keep the command from running.
// terminal:complete detail.data is value, command, ok.
// terminal:interrupt detail.data is value, command.
// A handler is not state. The template would call a function it was handed.
commandRecords = [
  {
    name: 'echo',
    description: 'Repeat the words',
    handler(run) {
      return run.args.join(' ');
    },
  },
];
handleSubmit(domEvent) {
  this.state.line = domEvent.detail.data.value;
}
static state = {
  line: '',
};
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | string | `''` | The words on the bar. Empty shows the cwd there. The bar starts on them and ends on copy. |
| `windowControls` | boolean | `false` | Three window dots at the start of the bar, with the title on the centre line. Decoration only: hidden from a screen reader, and they press nothing. |
| `prompt` | string | `'$'` | The mark before the command. Empty leaves it out. |
| `cwd` | string | `''` | The working directory, in the accent colour before the prompt. |
| `command` | string | `''` | The command line, painted as text. |
| `output` | string | `''` | What the command printed. ANSI colour codes are stripped. Line breaks are kept and long lines wrap. |
| `running` | boolean | `false` | Shows the cursor after the output. An interactive terminal sets it while a command is in flight, and does not draw the input line for that time. |
| `interactive` | boolean | `false` | Puts a real input on the prompt line and shows the session under the seeded command. Off, the terminal carries no input. |
| `draft` | string | `''` | The line being typed. Two-way with the input. |
| `entries` | array | `[]` | The session, oldest first. Its container is in the DOM in both modes, empty until something is printed. The terminal writes it: an echoed line is { kind: 'command', cwd, mark, text } and a printed block is { kind: 'output', text }. Read it; write through run, print and clear.<br>`id?` number — The line id. The terminal writes it.<br>`kind` string — command for an echoed line. output for a printed block.<br>`text` string — The line's words. Colour codes are already stripped.<br>`cwd?` string — The directory on an echoed line.<br>`mark?` string — The prompt on an echoed line. |
| `scrollback` | number | `500` | The most entries the session keeps. Older ones leave from the top. |
| `inputLabel` | string | `'Command'` | Names the input for a screen reader. |
| `placeholder` | string | `''` | The hint in the empty input. |
| `unknownText` | string | `'command not found'` | Printed after the name of a command nobody registered. |

## Events

| Name | Data |
| --- | --- |
| `terminal:submit` | `value: string, command: string, args: Array<string>` |
| `terminal:complete` | `value: string, command: string, ok: boolean` |
| `terminal:interrupt` | `value: string, command: string` |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--terminal-max-block-size` | `20rem` | The tallest the screen grows before it scrolls. |

## The screen

The screen follows new output while it is at the end, and stops following once the reader scrolls away. It takes focus so a keyboard can scroll it. Copy takes every command as typed and what each printed.

In a default terminal the screen is a log region named by the bar words, so a screen reader hears appended output. In an interactive one the session is the log, and the screen is the group around the session and the input, so typing is not read out as output.

## Interactive

interactive puts a real input on the prompt line. Enter runs the typed line. The line is echoed with the cwd and the prompt it was typed at, the first word picks the command, and the rest are its arguments. Quotes keep a phrase together, and a backslash keeps the next character. What the command prints follows, and the input comes back.

While a command runs the input line is not drawn and a cursor pulses. The input keeps focus, so a phone keeps its keyboard. What is typed then waits for the prompt, and Enter is refused until the command ends. A blank line runs nothing. A name nobody registered prints the name and unknownText. The session keeps the newest scrollback entries.

A seeded command and output stay on the screen above the session. With nothing seeded that block hides, so the session shows one prompt. A click on the screen goes to the input, unless it ended a text selection. Host focus() lands on the input. On a coarse pointer the screen text is at least 16px, so a phone does not zoom when the input takes focus.

## Commands

A command is a record: { name, handler, description, receiver }. name is one word. Bind an array of records to the commands property (.commands=${records}), or call addCommand(record) and removeCommand(name). Both return whether they took effect. commands is a property, not state: a handler is a function, and a template binding calls a function it is handed. Assigning commands replaces the developer's commands. help and clear are built in, and a record with either name takes its place.

The handler is called with receiver as this, or the terminal when there is none, and one argument, the run: run.args (the words after the name), run.line, run.command, run.terminal, run.signal, run.print(text) and run.clear(). A returned string or number is printed. An async handler keeps the terminal busy until it settles. A handler that throws or rejects does not take the terminal down: the name and the message are printed, and terminal:complete carries ok false.

To handle every line yourself, listen for terminal:submit and call preventDefault(). The line is still echoed, no command runs, and you print through event.detail.source.print(text). Set running yourself while your own work is in flight, and clear it when the work ends. While it is set the input line is not drawn and a second line is refused. Ctrl+C then prints ^C, clears running and emits terminal:interrupt, and you stop the work on that event.

## Keys

Enter runs the line. The Enter that ends an IME composition does not. ArrowUp and ArrowDown walk the lines that were run, the last 100, and come back to the line being typed.

Ctrl+C interrupts the work in flight and gives the prompt back: ^C is printed and terminal:interrupt is emitted. For a registered command run.signal aborts, and anything the command prints afterwards is dropped. With nothing running, Ctrl+C drops the typed line. Ctrl+C is left alone while text is selected, so it still copies.

Tab completes the command name while the line is one word that starts a registered name: one match takes the name and a space, several take the start they share, and when that adds nothing their names are printed under the line. On an empty line, past the first word, or with no match, Tab is not taken and moves focus as usual, and Shift+Tab always does, so the terminal is never a keyboard trap.

## Methods

run(line) runs a line as if it was typed. It resolves true once the line has run, and false when the line was blank or running was set. print(text) writes one block at the end of the session, with colour codes stripped. clear() empties the screen, the seeded block included. interrupt() stops the work in flight and returns whether there was any.

## Not a shell

There is no PTY, no process, no pipes, no tabs and no split, and a command cannot ask for a line while it runs. A command inside a conversation, with approval, status and stop, is ui-terminal-output. The two share the ANSI stripper and the follow helper and nothing else. A fenced code sample is ui-code-block.

## Notes

The dots are decoration and are hidden from the accessibility tree. Their colours are the danger, warning and success tone fills. The cursor uses the shared pulse class and rests under reduced motion. The input has no field chrome: it is text on the screen with the accent caret. REJECTED: an xterm wrapper; a window variant of the chat row; keyframes in this sheet; Tab completion, which traps focus; commands as a state key.

## Related

- `ui-terminal-output`
- `ui-code-block`
- `ui-copy-button`

</i0-component-readme>
