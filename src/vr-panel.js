/**
 * Babylon.js VR UI Panel System
 *
 * Create draggable, interactive UI panels in VR space with button grids
 * Compatible with Babylon.js WebXR
 */

class VRPanel {
    /**
     * Create a draggable VR panel with button grid
     *
     * @param {Object} options Configuration options
     * @param {BABYLON.Scene} options.scene - Babylon.js scene
     * @param {string} options.name - Panel identifier
     * @param {number} options.width - Panel width (default: 4)
     * @param {number} options.height - Panel height (default: 4.5)
     * @param {Array} options.buttons - Button configuration array
     * @param {Object} options.position - Initial position {x, y, z}
     * @param {boolean} options.draggable - Enable dragging (default: true)
     * @param {Function} options.onButtonClick - Button click callback
     * @param {Function} options.onHover - Button hover callback
     * @param {Object} options.style - Panel styling options
     */
    constructor(options = {}) {
        if (!options.scene) {
            throw new Error('Babylon.js scene is required');
        }

        this.scene = options.scene;
        this.name = options.name || 'vrPanel';
        this.width = options.width || 4;
        this.height = options.height || 4.5;
        this.buttons = options.buttons || [];
        this.position = options.position || { x: 0, y: 0, z: 10 };
        this.draggable = options.draggable !== false;
        this.onButtonClick = options.onButtonClick || null;
        this.onHover = options.onHover || null;

        // Styling
        this.style = Object.assign({
            backgroundColor: '#000000',
            borderColor: '#333333',
            borderThickness: 2,
            cornerRadius: 50,
            alpha: 0.5,
            handleColor: '#333333',
            handleHoverColor: '#ffffff',
            buttonColor: '#000000',
            buttonHoverColor: '#333333',
            buttonBorderColor: '#333333',
            buttonBorderThickness: 2,
            buttonCornerRadius: 20
        }, options.style || {});

        // Internal state
        this.container = null;
        this.handle = null;
        this.panel = null;
        this.buttonMeshes = [];
        this.dragBehavior = null;

        // Build the panel
        this._build();
    }

    /**
     * Build the complete panel structure
     */
    _build() {
        // Create draggable handle
        this.handle = this._createHandle();

        // Create panel content
        this.panel = this._createPanel();

        // Create buttons
        if (this.buttons.length > 0) {
            this._createButtons();
        }

        // Position the panel
        this.setPosition(this.position.x, this.position.y, this.position.z);
    }

    /**
     * Create draggable handle
     */
    _createHandle() {
        const handle = {
            container: BABYLON.MeshBuilder.CreatePlane(`${this.name}_handleContainer`, {
                width: this.width * 2.5,
                height: 1,
                sideOrientation: BABYLON.Mesh.DOUBLESIDE,
            }, this.scene)
        };

        handle.material = BABYLON.GUI.AdvancedDynamicTexture.CreateForMesh(handle.container);
        handle.container.position.z = -1;
        handle.container.renderingGroupId = 2;

        // Create handle indicator
        handle.rectangleContainer = BABYLON.MeshBuilder.CreatePlane(`${this.name}_handleRect`, {
            width: 3,
            height: 2.5,
            sideOrientation: BABYLON.Mesh.DOUBLESIDE,
        }, this.scene);

        handle.rectangleContainer.position.z = 0;
        handle.rectangleContainer.position.y = -1.7;
        handle.rectangleContainer.renderingGroupId = 0;

        handle.rectangleMaterial = BABYLON.GUI.AdvancedDynamicTexture.CreateForMesh(handle.rectangleContainer);
        handle.rectangle = new BABYLON.GUI.Rectangle();
        handle.rectangle.verticalAlignment = BABYLON.GUI.Button.VERTICAL_ALIGNMENT_TOP;
        handle.rectangle.width = 1;
        handle.rectangle.height = 0.06;
        handle.rectangle.thickness = 0;
        handle.rectangle.cornerRadius = 200;
        handle.rectangle.background = this.style.handleColor;
        handle.rectangle.alpha = 1;
        handle.rectangleMaterial.addControl(handle.rectangle);
        handle.rectangleContainer.parent = handle.container;
        handle.rectangleContainer.isPickable = false;

        // Create draggable button
        handle.buttonContainer = BABYLON.MeshBuilder.CreatePlane(`${this.name}_handleButton`, {
            width: 3.4,
            height: 0.4,
            sideOrientation: BABYLON.Mesh.DOUBLESIDE,
        }, this.scene);

        handle.buttonContainer.position.z = -1;
        handle.buttonContainer.position.y = -0.15;
        handle.buttonMaterial = BABYLON.GUI.AdvancedDynamicTexture.CreateForMesh(handle.buttonContainer);
        handle.button = BABYLON.GUI.Button.CreateSimpleButton(`${this.name}_handleBtn`, '');
        handle.button.verticalAlignment = BABYLON.GUI.Rectangle.VERTICAL_ALIGNMENT_TOP;
        handle.button.width = 1;
        handle.button.height = 1;
        handle.button.thickness = 0;
        handle.button.alpha = 1;
        handle.buttonMaterial.addControl(handle.button);
        handle.buttonContainer.parent = handle.container;

        // Add drag behavior
        if (this.draggable) {
            handle.dragBehavior = new BABYLON.SixDofDragBehavior();
            handle.dragBehavior.rotateDraggedObject = true;
            handle.container.addBehavior(handle.dragBehavior);
            handle.dragBehavior.disableMovement = true;

            // Handle interaction events
            handle.button.onPointerEnterObservable.add(() => {
                handle.rectangle.background = this.style.handleHoverColor;
                this._vibrateControllers();
            });

            handle.button.onPointerOutObservable.add(() => {
                handle.rectangle.background = this.style.handleColor;
            });

            handle.button.onPointerDownObservable.add(() => {
                handle.dragBehavior.disableMovement = false;
            });

            handle.button.onPointerUpObservable.add(() => {
                handle.rectangle.background = this.style.handleColor;
                handle.dragBehavior.disableMovement = true;
            });

            this.dragBehavior = handle.dragBehavior;
        }

        return handle;
    }

    /**
     * Create panel background
     */
    _createPanel() {
        const panel = {
            container: BABYLON.MeshBuilder.CreatePlane(`${this.name}_panelContainer`, {
                width: this.width,
                height: this.height,
                sideOrientation: BABYLON.Mesh.DOUBLESIDE,
            }, this.scene)
        };

        panel.container.renderingGroupId = 0;
        panel.containerMaterial = BABYLON.GUI.AdvancedDynamicTexture.CreateForMesh(
            panel.container,
            400,
            Math.floor(350 * (this.height / 4))
        );

        // Create background rectangle
        panel.containerRectangle = new BABYLON.GUI.Rectangle();
        panel.containerRectangle.thickness = this.style.borderThickness;
        panel.containerRectangle.cornerRadius = this.style.cornerRadius;
        panel.containerRectangle.background = this.style.backgroundColor;
        panel.containerRectangle.color = this.style.borderColor;
        panel.containerRectangle.alpha = this.style.alpha;
        panel.containerMaterial.addControl(panel.containerRectangle);

        panel.container.alphaIndex = 1;
        panel.container.parent = this.handle.container;
        panel.container.isPickable = false;

        return panel;
    }

    /**
     * Create button grid
     */
    _createButtons() {
        const rows = Math.max(...this.buttons.map(b => b.row)) + 1;
        const cols = Math.max(...this.buttons.map(b => b.col)) + 1;

        const spacingX = (this.width * 0.8) / cols;
        const spacingY = (this.height * 0.7) / rows;
        const startX = -(spacingX * (cols - 1)) / 2;
        const startY = (this.height / 2) - 0.5;

        this.buttons.forEach((config) => {
            const button = this._createButton(config, startX, startY, spacingX, spacingY);
            this.buttonMeshes.push(button);
        });
    }

    /**
     * Create individual button
     */
    _createButton(config, startX, startY, spacingX, spacingY) {
        // Create button container mesh
        const buttonContainer = BABYLON.MeshBuilder.CreatePlane(
            `${this.name}_button_${config.id}`,
            {
                width: spacingX * 0.9,
                height: spacingY * 0.9,
                sideOrientation: BABYLON.Mesh.DOUBLESIDE,
            },
            this.scene
        );

        buttonContainer.renderingGroupId = 0;

        // Create material
        const containerMaterial = new BABYLON.StandardMaterial(
            `${this.name}_buttonMat_${config.id}`,
            this.scene
        );
        containerMaterial.alpha = 0; // Transparent container
        containerMaterial.disableLighting = true;
        buttonContainer.material = containerMaterial;
        buttonContainer.alphaIndex = 10;
        buttonContainer.isPickable = true;

        // Position button in grid
        const posX = startX + (config.col * spacingX);
        const posY = startY - (config.row * spacingY);

        buttonContainer.position.set(posX, posY, -0.1);
        buttonContainer.parent = this.panel.container;

        // Create GUI button
        const buttonMaterial = BABYLON.GUI.AdvancedDynamicTexture.CreateForMesh(buttonContainer);
        let guiButton;

        if (config.texture) {
            // Image button
            guiButton = BABYLON.GUI.Button.CreateImageOnlyButton(
                `${this.name}_guiBtn_${config.id}`,
                config.texture
            );

            if (guiButton.image) {
                guiButton.image.width = 0.8;
                guiButton.image.height = 0.8;
                guiButton.image.alpha = 1.0;
                guiButton.image.horizontalAlignment = BABYLON.GUI.Control.HORIZONTAL_ALIGNMENT_CENTER;
                guiButton.image.verticalAlignment = BABYLON.GUI.Control.VERTICAL_ALIGNMENT_CENTER;
                guiButton.image.detectPointerOnOpaqueOnly = true;
            }
        } else {
            // Text button
            guiButton = BABYLON.GUI.Button.CreateSimpleButton(
                `${this.name}_guiBtn_${config.id}`,
                config.label || config.id
            );
            guiButton.color = config.textColor || 'white';
            guiButton.fontSize = config.fontSize || 24;
        }

        guiButton.cornerRadius = this.style.buttonCornerRadius;
        guiButton.thickness = this.style.buttonBorderThickness;
        guiButton.color = this.style.buttonBorderColor;
        guiButton.background = this.style.buttonColor;
        guiButton.alpha = 1.0;
        guiButton.isEnabled = true;

        buttonMaterial.addControl(guiButton);

        // Add hover effects
        guiButton.onPointerEnterObservable.add(() => {
            guiButton.background = this.style.buttonHoverColor;
            this._vibrateControllers();

            if (this.onHover) {
                this.onHover(config);
            }
        });

        guiButton.onPointerOutObservable.add(() => {
            guiButton.background = this.style.buttonColor;
        });

        // Add click handling
        guiButton.onPointerClickObservable.add(() => {
            guiButton.background = '#666666';
            this._vibrateControllers();

            if (this.onButtonClick) {
                this.onButtonClick(config);
            }

            // Reset after short delay
            setTimeout(() => {
                guiButton.background = this.style.buttonColor;
            }, 200);
        });

        return {
            container: buttonContainer,
            guiButton: guiButton,
            config: config
        };
    }

    /**
     * Haptic feedback via controller vibration
     */
    _vibrateControllers() {
        // Attempt to vibrate controllers if available
        try {
            const xrHelper = this.scene.xrHelper || this.scene._xrHelper;
            if (xrHelper && xrHelper.input) {
                xrHelper.input.controllers.forEach(controller => {
                    if (controller.motionController && controller.motionController.pulse) {
                        controller.motionController.pulse(0.7, 50);
                    }
                });
            }
        } catch (e) {
            // Silently fail if controllers not available
        }
    }

    /**
     * Set panel position
     */
    setPosition(x, y, z) {
        if (this.handle && this.handle.container) {
            this.handle.container.position.set(x, y, z);
        }
    }

    /**
     * Show panel
     */
    show() {
        if (this.handle && this.handle.container) {
            this.handle.container.setEnabled(true);
        }
    }

    /**
     * Hide panel
     */
    hide() {
        if (this.handle && this.handle.container) {
            this.handle.container.setEnabled(false);
        }
    }

    /**
     * Destroy panel and clean up resources
     */
    dispose() {
        // Dispose button meshes
        this.buttonMeshes.forEach(button => {
            if (button.container) {
                button.container.dispose();
            }
        });

        // Dispose panel
        if (this.panel && this.panel.container) {
            this.panel.container.dispose();
        }

        // Dispose handle
        if (this.handle) {
            if (this.handle.buttonContainer) this.handle.buttonContainer.dispose();
            if (this.handle.rectangleContainer) this.handle.rectangleContainer.dispose();
            if (this.handle.container) this.handle.container.dispose();
        }

        this.buttonMeshes = [];
        this.panel = null;
        this.handle = null;
        this.container = null;
    }

    /**
     * Get button by ID
     */
    getButton(id) {
        return this.buttonMeshes.find(b => b.config.id === id);
    }

    /**
     * Update button state
     */
    updateButton(id, updates) {
        const button = this.getButton(id);
        if (!button) return;

        if (updates.enabled !== undefined) {
            button.guiButton.isEnabled = updates.enabled;
        }

        if (updates.visible !== undefined) {
            button.container.setEnabled(updates.visible);
        }

        if (updates.label !== undefined && !button.config.texture) {
            button.guiButton.textBlock.text = updates.label;
        }
    }
}

// Export for use in modules or as global
if (typeof module !== 'undefined' && module.exports) {
    module.exports = VRPanel;
} else {
    window.VRPanel = VRPanel;
}
