// MovementSystem - moves every entity that has a position and a velocity
class MovementSystem {
    update(deltaTime, game) {
        for (const entity of game.entities) {
            if (entity.position && entity.velocity) {
                // Velocity is per second, so multiply by the seconds since the last frame
                entity.position.x += entity.velocity.dx * deltaTime;
                entity.position.y += entity.velocity.dy * deltaTime;
            }
        }
    }
}
