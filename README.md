# Entity Component System Game Engine (TCSS 491)

This is the starting point for your game in TCSS 491. It is a small engine for browser games written in plain JavaScript on an HTML canvas. There is no build step and nothing to install, so the game runs anywhere a browser can open `index.html` (including GitHub Pages). The engine is organized as an Entity-Component-System, or ECS. This document explains that pattern for someone who has never seen it, and then shows you how to grow the example into your own game. If you prefer to build your game from objects that each have their own `update` and `draw` methods, the [Object-Oriented Game Engine](https://github.com/algorithm0r/Object-Oriented-Game-Engine) is the same engine without ECS.

If you open `index.html` you will see a blue square in the middle of a 1024x768 canvas. You can move it with the arrow keys, with WASD, or with a game controller. The square is the whole example (one entity, its four components and three systems in `entities/`, `components/` and `systems/`), and the rest of the repository is the engine.

## Entities, components and systems

An ECS game splits every object in the game into three kinds of pieces.

- Entity - a thing in the game world (the player, an enemy, a coin, a bullet). In this engine an entity is a plain JavaScript object. It has no methods and does nothing on its own.
- Component - one piece of data about an entity, such as where it is or how fast it is moving. Each component is a small class in `components/` that only holds values. An entity has a component if it has a property with that component's name.
- System - the code that makes things happen. Each system is a class in `systems/` with one method, `update(deltaTime, game)`. Every frame it looks through `game.entities` for the entities that have the components it cares about, and it changes them.

The blue square is built by `createPlayer` in `entities/player.js`.

```js
const entity = {
    removeFromWorld: false,
    position: new Position(x, y),
    velocity: new Velocity(0, 0),
    playerControlled: new PlayerControlled(200),
    box: new Box(32, 32, "steelblue")
};
```

Three systems give it behavior. `PlayerInputSystem` sets the velocity of every entity with `playerControlled` and `velocity` from the keys that are down. `MovementSystem` moves every entity with `position` and `velocity`. `RenderSystem` clears the canvas and draws every entity with `position` and `box`. Each system finds its entities with a plain check like `if (entity.position && entity.velocity)`.

The purpose of this split is that behavior comes from which components an entity has. If you give an enemy a `position`, a `velocity` and a `box` it will move and be drawn, because the movement and render systems do not care what kind of thing it is. If you take `playerControlled` off the square the keyboard stops moving it and nothing else changes. In an object-oriented engine you would usually get this kind of reuse through inheritance (an `Enemy` that extends `Character` that extends `Sprite`). In ECS the same reuse comes from components, so the player and an enemy both move because both have a `velocity`.

## The game loop

Every frame the engine (`gameengine.js`) does four things in this order.

1. Ask the timer how many seconds have passed since the last frame (`deltaTime`, at most 0.05).
2. Check the game controller and press or release the matching keys.
3. Call `update(deltaTime, game)` on each system, in the order the systems were added.
4. Remove every entity whose `removeFromWorld` is `true`.

The systems are added in `main.js`, and that order is the order they run in.

```js
gameEngine.addSystem(new PlayerInputSystem());
gameEngine.addSystem(new MovementSystem());
gameEngine.addSystem(new RenderSystem());
```

The systems have to run in this order because input has to set the velocity before movement uses it, and drawing has to come last so it shows where things ended up this frame. There is no separate draw step in this engine. Drawing is just a system, so make sure the render system (and anything else that draws, such as a score display) is added after the systems that change the world.

## Adding a falling ball

Suppose you want a ball that falls. You will need one new component, one new system and one new entity.

1. Make the `Gravity` component. Create `components/gravity.js` with a class that holds the strength of gravity.

    ```js
    class Gravity {
        constructor(strength = 600) {
            this.strength = strength; // Pixels per second, per second
        }
    }
    ```

2. Make `GravitySystem`. Create `systems/gravity.js` with a system that speeds up every entity that has gravity and a velocity.

    ```js
    class GravitySystem {
        update(deltaTime, game) {
            for (const entity of game.entities) {
                if (entity.gravity && entity.velocity) {
                    entity.velocity.dy += entity.gravity.strength * deltaTime;
                }
            }
        }
    }
    ```

3. Make the `createBall` factory. Create `entities/ball.js` with a factory function that builds the ball from components and adds it to the game.

    ```js
    function createBall(game, x, y) {
        return game.addEntity({
            removeFromWorld: false,
            position: new Position(x, y),
            velocity: new Velocity(0, 0),
            gravity: new Gravity(),
            box: new Box(16, 16, "tomato")
        });
    }
    ```

4. Add script tags to `index.html`. Add a `<script>` tag for each file to `index.html` under the matching comment. Components load before systems and entities, and `main.js` always loads last.

5. Add the system and the entity in `main.js`. The gravity system goes before the movement system so the ball moves at its new speed in the same frame. Then call `createBall(gameEngine, 100, 0)`.

The ball has no movement or drawing code of its own. It moves because it has a `velocity`, and it is drawn because it has a `box`. The ball is not given `playerControlled` (if it were, the input system would reset its velocity every frame and gravity would never build up).

## File and naming conventions

A few conventions will keep the code easy to follow as the game grows.

- One class per file. Each component, system and factory function gets its own file, and the file is named after what it holds.
- Components hold data. If you find yourself writing a method on a component, that code probably belongs in a system.
- Name the property after the class. The property for a `PlayerControlled` component is `playerControlled`, so you can always tell which class a property holds.
- Set `removeFromWorld` to remove an entity. Any system can set `entity.removeFromWorld = true`, and the engine removes the entity at the end of the frame, after every system has run.
- Put shared state on `game`. Things that are not about one entity (the current level, the score, the camera) can live as properties on `game`, for instance `game.score`.

## Keyboard, mouse and controller input

The engine records input on the `game` object, and any system can read it.

- Keyboard - `game.keys` holds `true` for every key that is down, by its name (`game.keys["ArrowUp"]`, `game.keys["w"]`, `game.keys[" "]` for the space bar). The canvas must have focus to receive keys, so click the canvas if the keys stop working.
- Mouse - `game.mouse` is the latest `{x, y}` position on the canvas. `game.click` and `game.rightclick` are the position of the last left and right click, and `game.wheel` is the last wheel event. These keep their last value until you clear them, so set `game.click = null` after your game has handled a click.
- Controller - `game.gamepad` is `null` when no controller is connected. Otherwise it holds `true` or `false` for each button name (`a`, `b`, `x`, `y`, `l`, `r`, `select`, `start`, `up`, `down`, `left`, `right`). The left stick also counts as the directional pad. Chrome only reports a controller after one of its buttons has been pressed.

The controller also presses keyboard keys for you (the d-pad presses the arrow keys, A presses space, Start presses Enter and Select presses Escape). This is why the example works with a controller without any controller code in its systems, and why a keyboard game can run on an arcade cabinet where an arcade stick and buttons take the place of a keyboard. You can change which key each button presses in `gamepadKeys` in `gameengine.js`. If your controller reports different button numbers, create the engine with `new GameEngine({ debugging: true })` and the console will print the number of each button you press. Then change `gamepadButtons` to match.

## Loading images and using deltaTime

Images are loaded before the game starts. In `main.js`, call `ASSET_MANAGER.queueDownload("./sprites/player.png")` for each image before `downloadAll`. Inside your code, `ASSET_MANAGER.getAsset("./sprites/player.png")` returns the loaded image for `ctx.drawImage`. When your game has art you will probably replace the `Box` component with a `Sprite` component that holds an image, and draw it in the render system.

Every system receives `deltaTime`, the seconds since the last frame. Multiply speeds by it (as `MovementSystem` does) so the game runs at the same speed on a fast computer and a slow one. The total time since the game started is `game.timer.gameTime`.

## Repository layout

| File or folder | Contents |
|---|---|
| `index.html` | The page with the 1024x768 canvas. It loads every script in order. |
| `main.js` | Starts the game. It queues images, adds the systems in order and creates the first entities. |
| `gameengine.js` | The loop, the entity and system lists, and keyboard, mouse and controller input. |
| `assetmanager.js` | Loads images before the game starts. |
| `timer.js` | Measures the time between frames. |
| `util.js` | Small helpers (`randomInt`, `rgb`, `hsl`, `getDistance`) and the `params` object for game settings. |
| `components/` | One data class per file (`Position`, `Velocity`, `PlayerControlled`, `Box`). |
| `systems/` | One system per file (`PlayerInputSystem`, `MovementSystem`, `RenderSystem`). |
| `entities/` | Factory functions that build entities from components (`createPlayer`). |

Note: the engine was modified from Seth Ladd's "Bad Aliens" game shell from Google I/O 2011. The ECS layout follows the Legend of Zelda demo from TCSS 491 in 2026.
