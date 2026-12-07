<i0-component-readme name="terminal-output" tag="ui-terminal-output" version="1.3.5">

# terminal-output — `ui-terminal-output`

| Field | Value |
| --- | --- |
| **Tag** | `ui-terminal-output` |
| **Class** | `UITerminalOutput` |
| **Version** | 1.3.5 |
| **Author** | Universal Web |
| **Date** | 2026-12-02 |

Run-in-terminal row: command, streamed plain-text output, and outcome.

## Installation / Usage

### Basic

```html
  <ui-terminal-output .state.command=${'npm test'} .state.cwd=${'~/uwc'} .state.status=${'done'} .state.exitCode=${0} .state.durationMs=${840} .state.expanded=${true}></ui-terminal-output>
```

```js
  import { UITerminalOutput } from './index.js';
  const host = new UITerminalOutput();
  host.state.command = 'npm test';
  host.state.status = 'running';
  host.appendOutput('ok 1\n');
  document.body.append(host);
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `command` | string | `''` | The shell command. Shown on the summary line and after the $ prompt. |
| `cwd` | string | `''` | Working directory, dimmed on the prompt line. Empty leaves it out. |
| `output` | string | `''` | Raw terminal text, ANSI included. The pane and Copy output strip it at display time. Never parsed as HTML. |
| `status` | string | `''` | Empty hides the mark. error with an exit code says Failed (exit N). done with an exit code adds exit N to the meta. approval mounts ui-ai-approval and does not decide. Rerun shows for done, error and cancelled. Any other word is capitalized.<br>Values: `''`, `'running'`, `'active'`, `'pending'`, `'done'`, `'ok'`, `'error'`, `'approval'`, `'cancelled'` |
| `exitCode` | number\|null | `null` | Error verb is Failed (exit N). Done meta shows exit N. |
| `durationMs` | number\|null | `null` | Shown in the summary meta when set. |
| `expanded` | boolean | `false` | Opens the prompt, output, and approval body. |
| `callId` | string | `''` | Carried on terminal-output:stop, terminal-output:rerun, and the composed approval. |
| `rerunnable` | boolean | `true` | false leaves Rerun out whatever the status, for a host that cannot run the command again, such as a read-only log. |
| `stoppable` | boolean | `true` | false leaves Stop out while the command runs, for a host that cannot stop it. |

## Events

| Name | Data |
| --- | --- |
| `terminal-output:stop` | `callId: string, command: string` |
| `terminal-output:rerun` | `callId: string, command: string` |

## Methods

| Method | Returns | Description |
| --- | --- | --- |
| `appendOutput(chunk)` |  | Add text at the end of the output. The view strips colour codes when it draws.<br>`chunk` string — The text to add. A value that is not a string, or an empty one, is ignored. |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--terminal-output-stop-size` | `1.75rem` | Fine-pointer Stop hit size. Applied as --button-hit only under pointer: fine. Coarse pointers keep --hit-minimum. |

## Status colour

The status sets data-tone from the shared status table (ai-tool-call/status.js aiStatusView): running accent, done success, error danger, approval warning, cancelled neutral. The verb and status icon read var(--tone-fill), and running and error tint the border from it. A theme reskins the tones through --cyan and the --color-* tokens.

## Streaming

appendOutput(chunk) appends the raw chunk. The pane and Copy output run stripAnsi on the whole buffer, dropping a dangling partial escape at the end so a split sequence does not flash. The pane paints the text as sealed blocks (core/text/textBlocks.js), so a chunk lays out only the open block at the end of a long log. While status is running the pane follows new text once a frame unless the reader has scrolled up. That pin is StickToBottom, the same helper ui-ai-chat uses. Copy command and Copy output are ui-copy-button controls (shared ghost xs button rules) with a toast (Command copied / Output copied). Stop emits terminal-output:stop and leaves status for the host. Rerun is shown only when status is done, error, or cancelled. The click emits terminal-output:rerun { callId, command } and does not run the command.

</i0-component-readme>
