const gameEngine = new GameEngine();

const ASSET_MANAGER = new AssetManager();

// Queue your images here, before downloadAll, e.g.
// ASSET_MANAGER.queueDownload("./sprites/player.png");

ASSET_MANAGER.downloadAll(() => {
	const canvas = document.getElementById("gameWorld");
	const ctx = canvas.getContext("2d");

	gameEngine.init(ctx);

	// Systems run in this order every frame, so order matters:
	// read input, then move, then draw what moved
	gameEngine.addSystem(new PlayerInputSystem());
	gameEngine.addSystem(new MovementSystem());
	gameEngine.addSystem(new RenderSystem());

	// Entities
	createPlayer(gameEngine, 496, 368);

	canvas.focus(); // Keyboard input goes to the canvas, so give it focus
	gameEngine.start();
});
