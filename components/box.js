// Box component - what an entity looks like: a filled rectangle
// Swap this for a Sprite component when your game has art
class Box {
    constructor(width = 32, height = 32, color = "black") {
        this.width = width;
        this.height = height;
        this.color = color;
    }
}
