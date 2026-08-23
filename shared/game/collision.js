export function tankOverlap(tank1, tank2, width, height) {
    return (
        tank1.x < tank2.x + width &&
        tank1.x + width > tank2.x &&
        tank1.y < tank2.y + height &&
        tank1.y + height > tank2.y
    );
}
