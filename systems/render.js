// RenderSystem - clears the canvas and draws every entity that has a position and a box
// Add it last, so it draws the world after everything else has moved it
class RenderSystem {
    update(deltaTime, game) {
        const ctx = game.ctx;
        ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);

        for (const entity of game.entities) {
            if (entity.position && entity.box) {
                ctx.fillStyle = entity.box.color;
                ctx.fillRect(entity.position.x, entity.position.y, entity.box.width, entity.box.height);
            }
        }
    }
}
