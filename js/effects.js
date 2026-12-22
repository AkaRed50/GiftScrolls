// Spawn sparkle particles at click position
function spawnSparkles(x, y) {
    const colors = ['#c8962e', '#e5be5c', '#b91c1c', '#8f1414'];

    for (let i = 0; i < 14; i++) {
        const dot = document.createElement('span');
        const angle = (Math.PI * 2 * i) / 14;
        const dist = 36 + Math.random() * 52;
        const size = `${5 + Math.random() * 4}px`;

        dot.className = 'sparkle';
        dot.style.left = `${x}px`;
        dot.style.top = `${y}px`;
        dot.style.width = size;
        dot.style.height = size;
        dot.style.backgroundColor = colors[i % colors.length];
        dot.style.setProperty('--tx', `${Math.cos(angle) * dist}px`);
        dot.style.setProperty('--ty', `${Math.sin(angle) * dist}px`);

        document.body.appendChild(dot);
        setTimeout(() => dot.remove(), 880);
    }
}