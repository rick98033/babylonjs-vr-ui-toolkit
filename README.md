# Babylon.js VR UI Toolkit

Build interactive, draggable UI panels in VR with button grids, hover effects, and haptic feedback.

## Why This Exists

Creating UI in VR is challenging:
- ✅ Need 3D spatial interfaces
- ✅ Controllers for interaction (pointing, grabbing)
- ❌ Complex GUI setup in Babylon.js
- ❌ Dragging/positioning is tedious
- ❌ Few reusable UI patterns

**This toolkit** provides a clean, high-level API for creating professional VR UI panels with minimal code.

## Features

- **📋 Draggable Panels**: 6DOF dragging with handle-based interaction
- **🔘 Button Grids**: Automatic layout with rows/columns
- **🖼️ Image Buttons**: Support for texture-based buttons
- **✨ Hover Effects**: Visual feedback and controller vibration
- **🎨 Customizable Styling**: Colors, borders, transparency, corner radius
- **🎮 VR Native**: Designed for VR controllers, not mouse/keyboard
- **🔧 Easy API**: Create complex UI with just a few lines of code

## Use Cases

- **🤖 Robot Control Panels**: Control interfaces for VR teleoperation
- **🎮 Game Menus**: In-game settings, inventory, skill trees
- **🛠️ VR Tools**: Selection palettes, tool panels, property editors
- **📊 Data Visualization**: Interactive dashboards in VR
- **🎨 Creative Apps**: Color pickers, brush selectors, layer panels

## Quick Start

### 1. Include Dependencies

```html
<script src="https://cdn.babylonjs.com/babylon.js"></script>
<script src="https://cdn.babylonjs.com/gui/babylon.gui.min.js"></script>
<script src="vr-panel.js"></script>
```

### 2. Create a Scene with VR

```javascript
// Create Babylon.js scene
const scene = new BABYLON.Scene(engine);

// Add VR support
const xrHelper = await scene.createDefaultXRExperienceAsync({
    floorMeshes: [ground]
});
```

### 3. Create a Panel

```javascript
// Define buttons
const buttons = [
    { id: 'play', label: 'Play', row: 0, col: 0 },
    { id: 'pause', label: 'Pause', row: 0, col: 1 },
    { id: 'stop', label: 'Stop', row: 0, col: 2 },
];

// Create panel
const panel = new VRPanel({
    scene: scene,
    name: 'controlPanel',
    buttons: buttons,
    position: { x: 0, y: 0, z: 10 },
    onButtonClick: (config) => {
        console.log('Button clicked:', config.id);
    }
});
```

**Done!** Panel appears in VR with draggable handle and clickable buttons.

## API Reference

### Constructor

```javascript
const panel = new VRPanel(options)
```

### Options

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `scene` | `BABYLON.Scene` | **Required** | Babylon.js scene |
| `name` | `string` | `'vrPanel'` | Panel identifier |
| `width` | `number` | `4` | Panel width |
| `height` | `number` | `4.5` | Panel height |
| `buttons` | `Array` | `[]` | Button configurations |
| `position` | `Object` | `{x:0, y:0, z:10}` | Initial position |
| `draggable` | `boolean` | `true` | Enable dragging |
| `onButtonClick` | `Function` | `null` | Button click callback |
| `onHover` | `Function` | `null` | Button hover callback |
| `style` | `Object` | See below | Panel styling |

### Button Configuration

Each button in the `buttons` array:

```javascript
{
    id: 'unique-id',           // Required: Button identifier
    label: 'Button Text',      // For text buttons
    texture: 'path/to/img.png', // For image buttons (overrides label)
    row: 0,                    // Required: Row index (0-based)
    col: 0,                    // Required: Column index (0-based)
    textColor: 'white',        // Text color (text buttons only)
    fontSize: 24               // Font size (text buttons only)
}
```

### Style Options

```javascript
style: {
    // Panel
    backgroundColor: '#000000',
    borderColor: '#333333',
    borderThickness: 2,
    cornerRadius: 50,
    alpha: 0.5,

    // Handle
    handleColor: '#333333',
    handleHoverColor: '#ffffff',

    // Buttons
    buttonColor: '#000000',
    buttonHoverColor: '#333333',
    buttonBorderColor: '#333333',
    buttonBorderThickness: 2,
    buttonCornerRadius: 20
}
```

### Methods

#### `setPosition(x, y, z)`
Move panel to new position.

```javascript
panel.setPosition(0, 2, 8);
```

---

#### `show()`
Show panel.

```javascript
panel.show();
```

---

#### `hide()`
Hide panel.

```javascript
panel.hide();
```

---

#### `dispose()`
Remove panel and clean up resources.

```javascript
panel.dispose();
```

---

#### `getButton(id)`
Get button object by ID.

```javascript
const button = panel.getButton('play');
```

---

#### `updateButton(id, updates)`
Update button properties.

```javascript
panel.updateButton('play', {
    enabled: false,
    visible: true,
    label: 'Playing...'
});
```

**Update options:**
- `enabled` (boolean): Enable/disable interaction
- `visible` (boolean): Show/hide button
- `label` (string): Update text (text buttons only)

### Callbacks

#### `onButtonClick(config)`
Called when button is clicked.

```javascript
onButtonClick: (config) => {
    console.log('Clicked:', config.id, config.label);
}
```

**Parameters:**
- `config`: Button configuration object

---

#### `onHover(config)`
Called when button is hovered.

```javascript
onHover: (config) => {
    console.log('Hovering:', config.id);
}
```

## Examples

### Basic Text Buttons

```javascript
const panel = new VRPanel({
    scene: scene,
    name: 'menuPanel',
    buttons: [
        { id: 'start', label: 'Start Game', row: 0, col: 0 },
        { id: 'options', label: 'Options', row: 1, col: 0 },
        { id: 'quit', label: 'Quit', row: 2, col: 0 }
    ],
    position: { x: 0, y: 1.5, z: 5 },
    onButtonClick: (config) => {
        if (config.id === 'start') {
            startGame();
        } else if (config.id === 'options') {
            openOptions();
        } else if (config.id === 'quit') {
            quitGame();
        }
    }
});
```

### Image Buttons (Icon Grid)

```javascript
const panel = new VRPanel({
    scene: scene,
    name: 'toolPanel',
    width: 3,
    height: 3,
    buttons: [
        { id: 'brush', texture: 'icons/brush.png', row: 0, col: 0 },
        { id: 'eraser', texture: 'icons/eraser.png', row: 0, col: 1 },
        { id: 'fill', texture: 'icons/fill.png', row: 0, col: 2 },
        { id: 'select', texture: 'icons/select.png', row: 1, col: 0 },
        { id: 'move', texture: 'icons/move.png', row: 1, col: 1 },
        { id: 'rotate', texture: 'icons/rotate.png', row: 1, col: 2 }
    ],
    onButtonClick: (config) => {
        selectTool(config.id);
    }
});
```

### Custom Styling

```javascript
const panel = new VRPanel({
    scene: scene,
    name: 'styledPanel',
    buttons: [...],
    style: {
        backgroundColor: '#1a1a2e',
        borderColor: '#16213e',
        borderThickness: 4,
        alpha: 0.95,
        buttonColor: '#0f3460',
        buttonHoverColor: '#e94560',
        buttonBorderColor: '#16213e'
    }
});
```

### Dynamic Button Updates

```javascript
// Create panel
const panel = new VRPanel({
    scene: scene,
    buttons: [
        { id: 'toggle', label: 'Off', row: 0, col: 0 }
    ],
    onButtonClick: (config) => {
        if (config.id === 'toggle') {
            const button = panel.getButton('toggle');
            const isOn = button.config.label === 'Off';

            panel.updateButton('toggle', {
                label: isOn ? 'On' : 'Off'
            });

            // Toggle something
            toggleFeature(isOn);
        }
    }
});
```

### Multiple Panels

```javascript
// Control panel
const controlPanel = new VRPanel({
    scene: scene,
    name: 'controls',
    buttons: [...],
    position: { x: -2, y: 1.5, z: 8 }
});

// Info panel
const infoPanel = new VRPanel({
    scene: scene,
    name: 'info',
    buttons: [...],
    position: { x: 2, y: 1.5, z: 8 },
    draggable: false  // Fixed position
});
```

### Disable/Enable Buttons

```javascript
// Disable button
panel.updateButton('submit', { enabled: false });

// Re-enable after async operation
submitData().then(() => {
    panel.updateButton('submit', { enabled: true });
});
```

## Interaction Guide

### For VR Users

**Dragging:**
1. Point controller at handle (top bar)
2. Pull trigger to grab
3. Move controller while holding trigger
4. Release trigger to drop

**Clicking Buttons:**
1. Point controller at button
2. Button highlights on hover (vibration feedback)
3. Pull trigger to click

### Controller Support

- ✅ Meta Quest 1/2/3/Pro
- ✅ Valve Index
- ✅ HTC Vive
- ✅ Windows Mixed Reality

Any controller with WebXR support works.

## Layout Guide

### Button Grid

Buttons are laid out in rows and columns:

```javascript
buttons: [
    { id: 'btn1', label: 'A', row: 0, col: 0 },  // Top-left
    { id: 'btn2', label: 'B', row: 0, col: 1 },  // Top-center
    { id: 'btn3', label: 'C', row: 0, col: 2 },  // Top-right
    { id: 'btn4', label: 'D', row: 1, col: 0 },  // Middle-left
    // ...
]
```

**Result:**
```
┌─────────────┐
│  A   B   C  │
│  D          │
└─────────────┘
```

### Grid Sizing

- Auto-calculated based on max row/col
- Spacing adjusts to panel size
- Buttons fill 80% of available space

### Recommended Layouts

- **3×3**: Perfect for tool palettes
- **4×2**: Good for media controls
- **2×3**: Vertical menus
- **4×4**: Large control panels

## Best Practices

### Positioning

```javascript
// Place panel in front of user at comfortable height
panel.setPosition(0, 1.5, 8);  // x=centered, y=eye level, z=arm's reach
```

### Button Text

- Keep labels short (1-2 words)
- Use icons instead of text when possible
- Ensure sufficient contrast

### Performance

- Limit to 3-4 panels per scene
- Use `dispose()` when panels are no longer needed
- Reuse panels instead of creating/destroying repeatedly

### Accessibility

- Use large buttons (default spacing is good)
- Provide hover feedback (included by default)
- Consider color-blind friendly color schemes

## Troubleshooting

### Panel not visible

**Check:**
- ✅ In VR mode (panels designed for VR)
- ✅ Position is in front of camera: `panel.setPosition(0, 0, 10)`
- ✅ Panel not behind other objects

**Test:**
```javascript
panel.show();  // Ensure not hidden
console.log(panel.handle.container.position);  // Check position
```

### Buttons not clicking

**Check:**
- ✅ Buttons have unique IDs
- ✅ `onButtonClick` callback is set
- ✅ Buttons are enabled: `panel.updateButton(id, { enabled: true })`
- ✅ Controller pointing at button (watch for hover effect)

### Panel not draggable

**Check:**
- ✅ `draggable: true` in options
- ✅ Grabbing the handle (top bar), not the panel body
- ✅ Using VR controller, not mouse

### Haptic feedback not working

Controllers must support haptic feedback API. Some browsers/controllers don't support vibration. This is normal - visual feedback still works.

### Performance issues

**Solutions:**
- Reduce number of buttons per panel
- Use simpler button textures (smaller images)
- Limit total number of panels

## Browser Compatibility

| Browser | Support | Notes |
|---------|---------|-------|
| **Meta Quest Browser** | ✅ | Best performance |
| **Chrome (Desktop)** | ⚠️ | Works with VR headset connected |
| **Edge** | ⚠️ | Works with VR headset connected |
| **Firefox** | ❌ | Limited WebXR support |

**Requirements:**
- WebXR-compatible browser
- VR headset
- Controllers

## Examples Included

- `simple-panel.html` - Basic panel with text buttons
- `image-buttons.html` - Panel with icon buttons (TODO)
- `multiple-panels.html` - Managing multiple panels (TODO)
- `dynamic-updates.html` - Button state updates (TODO)

## Technical Details

### Architecture

```
VRPanel
├── Handle (draggable)
│   ├── Visual indicator (bar)
│   └── Button (interaction area)
└── Panel (content)
    ├── Background
    └── Buttons (grid)
        ├── Container (3D mesh)
        └── GUI (2D texture)
```

### Rendering

- Uses `BABYLON.GUI.AdvancedDynamicTexture` for 2D UI in 3D space
- Separate rendering groups for proper layering
- Alpha blending for transparency

### Interaction

- Ray casting from controller
- `onPointerEnter/Out/Click` events
- Vibration via `motionController.pulse()`

## Credits

Built for VR teleoperation research with Babylon.js WebXR.

## Contributing

Contributions welcome! Please:
- Test on actual VR hardware
- Follow existing code style
- Update documentation

## License

MIT - Use freely in your projects

## Related Projects

- **Babylon.js**: https://www.babylonjs.com
- **WebXR Device API**: https://www.w3.org/TR/webxr/
