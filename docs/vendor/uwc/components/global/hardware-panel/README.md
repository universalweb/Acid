<i0-component-readme name="hardware-panel" tag="ui-hardware-panel" version="1.1.0">

# hardware-panel — `ui-hardware-panel`

| Field | Value |
| --- | --- |
| **Tag** | `ui-hardware-panel` |
| **Class** | `UIHardwarePanel` |
| **Version** | 1.1.0 |
| **Author** | Universal Web |
| **Date** | 2026-12-04 |

A card for one piece of hardware: its type icon, name, operating system and status, with readings such as CPU, memory and battery. It opens in place onto the full breakdown, and it paints state without calling the device.

## Installation / Usage

### Basic

```html
  <ui-hardware-panel .state.id=${'mbp-16'} .state.phase=${'online'} .state.device=${{ kind: 'laptop', name: 'MacBook Pro', os: 'macOS', osVersion: '15.1' }} .state.cpuPercent=${34}></ui-hardware-panel>
```

```js
  import { UIHardwarePanel } from './index.js';
  const host = new UIHardwarePanel({ id: 'mbp-16', phase: 'online', device: { kind: 'laptop', name: 'MacBook Pro', os: 'macOS' } });
  document.body.append(host);
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | string | `''` | The device id. Every event carries it, the window lists it as the device ID, and a blank id renders nothing. |
| `device` | object | `null` | The hardware itself. kind picks the face's glyph and the type word, name is the heading, vendor and model sit under it after the type, and os with osVersion leads the readings with its brand mark. A part left out is not drawn.<br>`kind?` string — The device type, such as laptop, smartphone, server or router. Any word icon/devices.js does not name draws the generic glyph.<br>`name?` string — The device name. It is the heading unless heading is set.<br>`os?` string — The operating system, such as macOS, Windows or Linux. One the icons do not name shows as written.<br>`osVersion?` string — The operating system version, shown after its name.<br>`vendor?` string — Who made it, such as Apple.<br>`model?` string — The model, such as MacBook Pro 16. |
| `phase` | string | `''` | The device's status. It sets the status cell (glyph, words, tone), the ring round the face and the top edge: online is green, offline neutral, sleeping blue and error red with a pulse. Any other word is a neutral cell with its own words.<br>Values: `'online'`, `'offline'`, `'sleeping'`, `'error'` |
| `cpuPercent` | number\|null | `null` | Processor use, 0 to 100, drawn with a bar. Null leaves the reading out, or shows the core count alone, with no bar, when cpuCores is set. |
| `cpuCores` | number\|null | `null` | How many cores the processor has. The tooltip and the window show it beside the use. |
| `memoryUsed` | number\|null | `null` | Memory in use, in bytes. With memoryTotal the reading draws a bar and the tooltip adds the percent; alone it shows the size. |
| `memoryTotal` | number\|null | `null` | All the memory, in bytes. |
| `storageUsed` | number\|null | `null` | Storage in use, in bytes. With storageTotal the reading draws a bar and the tooltip adds the percent; alone it shows the size. |
| `storageTotal` | number\|null | `null` | All the storage, in bytes. |
| `temperature` | number\|null | `null` | Degrees Celsius. Null leaves the reading out. |
| `networkDown` | number\|null | `null` | Download speed, in bytes per second. |
| `networkUp` | number\|null | `null` | Upload speed, in bytes per second. |
| `batteryPercent` | number\|null | `null` | Charge, 0 to 100. Null is a device with no battery, and the reading is left out. The glyph follows the charge. |
| `batteryCharging` | boolean | `false` | The device is on power. The battery glyph shows charging and the window adds the word. |
| `uptimeSeconds` | number\|null | `null` | Seconds since the device started, shown as days and minutes. |
| `words` | object | `HARDWARE_WORDS` | Every word the card paints, merged over the defaults: phase-online, phase-offline, phase-sleeping and phase-error with a -detail form each, reading-cpu, reading-memory, reading-storage, reading-temperature, reading-network, reading-battery and reading-uptime, cores, charging, open, stamp-prefix, the window's section-device, section-readings and detail-* labels, and the device type and OS names of ui-ai-worker. A new object replaces the last whole, so pass every key you set. |

## Events

| Name | Data |
| --- | --- |
| `hardware-panel:maximize` | `maximized: boolean` |
| `hardware-panel:open` | `id: string` |
| `hardware-panel:pin` | `id: string, pinned: boolean` |
| `hardware-panel:lock` | `id: string, locked: boolean` |

## Status

Each status has a glyph in the status cell and a ring round the face. online is a check on a green ring, offline a power-off mark on a neutral one, sleeping a moon on a blue one, and error an alert on a red ring that pulses (reduced motion stops the pulse). The cell's tooltip says what the status means, and each word is replaceable through words.

## Device and operating system

The face is the glyph of device.kind, and the heading is device.name. The line under it reads the type, then the vendor and model: Laptop · Apple MacBook Pro 16. The operating system leads the readings under it, with its brand mark and version. An operating system the icons do not name shows as written, and one with no brand mark shows its glyph. The type and system names come from icon/devices.js and are words, so a host replaces any of them.

## Readings

A reading shows only when its value is given: CPU (with the core count), memory, storage, temperature, network (down and up), battery and uptime. The card draws them in two groups. The figures come first, in one row that wraps: the operating system, then each reading with no bar, a glyph and its value, with the name in the tooltip and for a screen reader. The gauges follow: CPU with its use, and memory and storage with both the used and the total, each on its own line with its name and value over a bar, so the bars line up. A gauge's bar runs toward the heat colours as it fills. Byte counts read as 16 GB or 1.5 KB. Every reading's tooltip holds its full figure, and the open window lists them again under Readings: the gauges as on the card, then a row for each figure.

## Opening

A press anywhere on the card, other than its controls, opens the full breakdown in the same window the AI worker opens. The window shows the device's name, type, vendor, model, operating system, id and status, when it was added and last seen (lastEventAt), and the readings, each value whole under its name. A device has no halt or delete, so the card has no toolbar, and the footer's device area is left out because the face already shows the device.

## Related

- `ui-ai-worker`
- `ui-ai-record-card`
- `ui-agent-icon`
- `ui-progress-bar`
- `ui-detail-list`
- `ui-status-cell`

</i0-component-readme>
