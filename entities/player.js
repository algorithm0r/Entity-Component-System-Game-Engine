// Player entity factory - builds the player out of components and adds it to the game
// An entity is just an object; each property is one component
function createPlayer(game, x, y) {
    const entity = {
        removeFromWorld: false,
        position: new Position(x, y),
        velocity: new Velocity(0, 0),
        playerControlled: new PlayerControlled(200),
        box: new Box(32, 32, "steelblue")
    };

    return game.addEntity(entity);
}
