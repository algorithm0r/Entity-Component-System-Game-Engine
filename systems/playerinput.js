// PlayerInputSystem - turns the arrow keys (or WASD) into velocity for player-controlled entities
// A controller works too: the engine presses the arrow keys for its d-pad and left stick
class PlayerInputSystem {
    update(deltaTime, game) {
        for (const entity of game.entities) {
            if (entity.playerControlled && entity.velocity) {
                const speed = entity.playerControlled.speed;

                entity.velocity.dx = 0;
                entity.velocity.dy = 0;

                if (game.keys["ArrowUp"] || game.keys["w"]) entity.velocity.dy -= speed;
                if (game.keys["ArrowDown"] || game.keys["s"]) entity.velocity.dy += speed;
                if (game.keys["ArrowLeft"] || game.keys["a"]) entity.velocity.dx -= speed;
                if (game.keys["ArrowRight"] || game.keys["d"]) entity.velocity.dx += speed;
            }
        }
    }
}
